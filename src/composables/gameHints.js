import { canCastNet, canEscapeNet, canUseEye, getDwarfTactic, getDwarfTacticTargets } from './dwarfTactics.js';
import { dragonAbilities, hasDragonAbility } from './dragonAbilities.js';
import { getActiveCards, getAvailableDragonActions, getDrawCount } from './useCards.js';
import { findActionSource, getDragonActionTargets, getDwarfActionTargets } from './useFields.js';

const tacticLabels = { teamMove: 'Ruch dwóch krasnoludów', flank: 'Podwójny atak' };
const tacticDetails = {
    teamMove: 'Każdy wybrany krasnolud może przejść o jedno pole.',
    flank: 'Każde trafienie wymaga osobnej karty obrony.'
};

const actionLabel = (card, action) => {
    const tactic = getDwarfTactic(card, action);
    if (tactic) return tacticLabels[tactic];
    if (action === 'attack') return card.attackRange === 'long' ? 'Atak z dystansu' : 'Atak z bliska';
    return { move: 'Ruch', fly: 'Lot', net: 'Sieć', crossbow: 'Strzał z kuszy' }[action];
};

const hint = (title, instruction, { options = [], detail = '', target = null } = {}) => ({ title, instruction, options, detail, target });

const occupiedFields = (game, group) => game.arrayFields.filter(field => game.arrayCharacters.some(character =>
    character.name === field.character && character.group === group && character.life > 0));

const targetFields = (game, source, card, action, group) => group === 'dragon'
    ? getDragonActionTargets(game, card, action, source) : getDwarfActionTargets(game, source, action);

const canPlay = (game, card, action, group, sources) => {
    if (!actionLabel(card, action)) return false;
    if (group === 'dragon') return getAvailableDragonActions(game, card).includes(action);
    if (action === 'net') return canCastNet(game);
    if (action === 'move') return sources.length > 0;

    const tactic = getDwarfTactic(card, action);
    if (tactic) return getDwarfTacticTargets(game, tactic, null).length > 0;
    return sources.some(source => getDwarfActionTargets(game, source, action).length > 0);
};

const getTacticInstruction = (game, tactic, source) => {
    if (tactic === 'teamMove') {
        if (source) return 'Wybierz podświetlone wolne pole.';
        return game.firstTeamMover ? 'Wybierz drugiego krasnoluda lub zakończ ruch.' : 'Wybierz krasnoluda, którego chcesz przesunąć.';
    }
    if (!source) return 'Wybierz pierwszego krasnoluda obok smoka.';
    if (game.supportFieldId == null) return 'Wybierz drugiego krasnoluda.';

    return 'Wybierz smoka, żeby wykonać dwa osobne trafienia.';
};

const getSelectedHint = (game, card, group, sources) => {
    const handTarget = `hand-${group}`;
    if (!card.chosen) {
        const options = card.type.filter(action => canPlay(game, card, action, group, sources))
            .map(action => actionLabel(card, action));
        return options.length
            ? hint('Karta z kilkoma symbolami', 'Wybierz jedną z dostępnych akcji na karcie.', { options, target: 'card-actions' })
            : hint('Brak celu dla tej karty', 'Wybierz inną kartę lub skorzystaj z dostępnych akcji.', { target: handTarget });
    }

    const action = card.chosen;
    const source = findActionSource(game);
    const label = actionLabel(card, action);
    const ability = action === 'attack' && card.attackRange === 'long' ? 'fire' : action;
    if (group === 'dragon' && dragonAbilities[ability] && !hasDragonAbility(game, ability)) {
        return hint(label, 'Smok utracił tę zdolność. Wybierz inną kartę.', { target: handTarget });
    }
    if (game.dragonTrapped && group === 'dragon' && (action === 'move' || action === 'fly')) {
        return hint(label, 'Smok jest w sieci. Wybierz inną kartę.', { target: handTarget });
    }
    const tactic = getDwarfTactic(card);
    const finishHint = () => hint(label,
        game.doubleMove > 1 ? 'Kliknij Zakończ ruch.' : 'Kliknij Zagraj bez ruchu.', { target: 'finish-move' });
    if (tactic) {
        if (!getDwarfTacticTargets(game, tactic, source).length) {
            return game.canFinishSelectedMove ? finishHint()
                : hint(label, 'Do podwójnego ataku potrzeba dwóch krasnoludów obok smoka. Wybierz inną kartę.', { target: handTarget });
        }
        return hint(label, getTacticInstruction(game, tactic, source), { detail: tacticDetails[tactic], target: 'board' });
    }

    const candidates = source ? targetFields(game, source, card, action, group)
        : sources.filter(field => targetFields(game, field, card, action, group).length);
    if (!candidates.length) {
        if (action === 'move' && game.canFinishSelectedMove) return finishHint();
        if (source && group === 'dwarves' && sources.some(field => targetFields(game, field, card, action, group).length)) {
            return hint(label, 'Kliknij ponownie zaznaczoną figurę, aby wybrać innego krasnoluda.', { target: 'board' });
        }
        return hint(label, 'Karta nie ma legalnego celu. Wybierz inną kartę lub akcję.', { target: handTarget });
    }
    if (!source) {
        return hint(label, action === 'crossbow' ? 'Wybierz Kusznika na planszy.' : 'Kliknij krasnoluda, który ma dostępny cel.', { target: 'board' });
    }

    if (action === 'attack' && group === 'dragon' && card.attackRange === 'long') {
        return hint(label, 'Wybierz podświetlonego przeciwnika, aby wskazać linię ognia.', {
            detail: 'Atak obejmie wszystkie cele w tej linii.', target: 'board'
        });
    }
    if (action === 'attack' || action === 'crossbow') {
        return hint(label, 'Wybierz podświetlonego przeciwnika i potwierdź atak.', { detail: `Cele w zasięgu (${candidates.length})`, target: 'board' });
    }
    if (action === 'fly') {
        return hint(label, 'Wybierz podświetlone wolne pole do lądowania.', { detail: `Wolne pola do lądowania (${candidates.length})`, target: 'board' });
    }
    if (game.doubleMove > 1) return hint('Drugi krok', 'Wybierz wolne sąsiednie pole lub kliknij Zakończ ruch.', { target: 'board' });

    return hint(label, 'Wybierz podświetlone sąsiednie pole.', {
        detail: card.move > 1 ? 'Ta karta pozwala wykonać dwa kroki.' : '', target: 'board'
    });
};

// Kolejność tury, wybór symbolu, cele ruchu i obrona mają podstawę w Drako_PL.pdf, s. 3–6 i 8.
export const getGameHint = (game) => {
    if (game.endGame || game.modeGame) return null;

    if (game.discardSelection) {
        const { count, ids } = game.discardSelection;
        if (ids.length === count) return hint('Odrzucanie kart', 'Potwierdź odrzucenie wybranych kart.', { target: 'confirm-discard' });
        const group = game.stepDragon ? 'dragon' : 'dwarves';
        const instruction = count === 1 ? 'Wybierz jedną kartę do odrzucenia.' : 'Wybierz dwie karty do odrzucenia.';
        return hint('Odrzucanie kart', instruction, { target: `hand-${group}` });
    }

    if (game.round === 0) {
        const remaining = game.arrayCharacters.filter(character => character.group === 'dwarves' && !character.disabled);
        const figureSelected = remaining.some(character => character.selected);
        const instruction = figureSelected
            ? 'Umieść wybraną figurę na podświetlonym wolnym polu.'
            : 'Kliknij jednego z krasnoludów pod planszą, żeby go rozstawić.';
        return hint('Rozstawienie', instruction, { detail: `Figury do rozstawienia (${remaining.length})`, target: figureSelected ? 'board' : 'setup-figures' });
    }

    const { group, hand } = getActiveCards(game);
    const sources = occupiedFields(game, group);
    const selected = hand?.find(card => card.selected);
    if (selected) return getSelectedHint(game, selected, group, sources);

    const boardOptions = new Set();
    for (const card of hand ?? []) {
        if (card.disabled) continue;
        for (const action of card.type) {
            if (canPlay(game, card, action, group, sources)) boardOptions.add(actionLabel(card, action));
        }
    }

    const options = [...boardOptions];
    const drawCount = getDrawCount(game);
    if (drawCount > 0) options.push(drawCount === 1 ? 'Dobierz 1 kartę' : 'Dobierz 2 karty');
    const furyAvailable = canUseEye(game);
    const escapeAvailable = canEscapeNet(game);
    if (furyAvailable) options.push('Użyj furii');
    if (escapeAvailable) options.push('Uwolnij smoka');

    const nextAction = [
        [boardOptions.size, `hand-${group}`, group === 'dragon' ? 'Wybierz kartę smoka.' : 'Wybierz kartę krasnoludów.'],
        [escapeAvailable, 'escape', 'Możesz uwolnić smoka z sieci.'],
        [drawCount, 'draw', drawCount === 1 ? 'Dobierz jedną kartę.' : 'Dobierz dwie karty.'],
        [furyAvailable, 'fury', 'Możesz użyć furii.']
    ].find(([available]) => available);
    const [, target, instruction] = nextAction ?? [false, null, 'W tej chwili brak dostępnych akcji.'];
    let detail = '';
    if (group === 'dragon' && game.dragonTrapped) {
        detail = escapeAvailable ? 'Uwolnienie z sieci zużywa obie akcje tej tury.'
            : 'Smok może zdjąć sieć na początku swojej następnej tury.';
    } else if (group === 'dragon' && game.round === 1) {
        detail = 'W pierwszej turze smok ma jedną akcję.';
    } else if (boardOptions.has('Sieć')) {
        detail = 'Zagranie sieci unieruchamia smoka.';
    }
    return hint(group === 'dragon' ? 'Co może zrobić smok?' : 'Co mogą zrobić krasnoludy?', instruction, { options, detail, target });
};

export const getConfirmationHint = (mode) => ({
    attack: 'Po potwierdzeniu obrońca może zareagować, jeśli ma kartę obrony. Anulowanie zachowuje akcję i kartę.',
    defense: 'Wybrana karta zatrzyma trafienie. Możesz ją zagrać w reakcji na atak bez zużywania własnego ruchu.'
})[mode];
