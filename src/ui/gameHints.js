import { canEscapeNet, canUseEye, getDwarfTactic } from '@/game/dwarfTactics.js';
import { dragonAbilities, hasDragonAbility } from '@/game/dragonAbilities.js';
import { findSelectedCard, getActiveCards, getDrawCount } from '@/game/cards.js';
import { findSelectedCharacter, getUnplacedDwarves } from '@/game/characters.js';
import { getPlayableActions } from '@/game/cardRules.js';
import { findActionSource, getCardActionTargets } from '@/game/board.js';
import { pl } from './messages.js';

const actionLabel = (card, action, copy) => {
    const tactic = getDwarfTactic(card, action);
    if (tactic) return copy.tactic[tactic];
    if (action === 'attack') return card.attackRange === 'long' ? copy.action.ranged : copy.action.melee;
    return copy.action[action];
};

const hint = (title, instruction, { options = [], detail = '', target = null } = {}) => ({ title, instruction, options, detail, target });

const occupiedFields = (game, group) => game.arrayFields.filter(field => game.arrayCharacters.some(character =>
    character.name === field.character && character.group === group && character.life > 0));

const getTacticInstruction = (game, tactic, source, copy) => {
    if (tactic === 'teamMove') {
        if (source) return copy.freeField;
        return game.firstTeamMover ? copy.secondMover : copy.firstMover;
    }
    if (!source) return copy.firstAttacker;
    if (game.supportFieldId == null) return copy.secondAttacker;

    return copy.flankTarget;
};

const getSelectedHint = (game, card, group, sources, copy) => {
    const handTarget = `hand-${group}`;
    if (!card.chosen) {
        const options = getPlayableActions(game, card, group).map(action => actionLabel(card, action, copy));
        return options.length
            ? hint(copy.multiAction, copy.chooseAction, { options, target: 'card-actions' })
            : hint(copy.noTarget, copy.chooseAnotherAction, { target: handTarget });
    }

    const action = card.chosen;
    const source = findActionSource(game);
    const label = actionLabel(card, action, copy);
    const ability = action === 'attack' && card.attackRange === 'long' ? 'fire' : action;
    if (group === 'dragon' && dragonAbilities[ability] && !hasDragonAbility(game, ability)) {
        return hint(label, copy.abilityLost, { target: handTarget });
    }
    if (game.dragonTrapped && group === 'dragon' && (action === 'move' || action === 'fly')) {
        return hint(label, copy.dragonTrapped, { target: handTarget });
    }
    const tactic = getDwarfTactic(card);
    const finishHint = () => hint(label,
        game.doubleMove > 1 ? copy.finishMove : copy.skipMove, { target: 'finish-move' });
    if (tactic) {
        if (!getCardActionTargets(game, card, action, group, source).length) {
            return game.canFinishSelectedMove ? finishHint()
                : hint(label, copy.flankImpossible, { target: handTarget });
        }
        return hint(label, getTacticInstruction(game, tactic, source, copy), { detail: copy.tacticDetail[tactic], target: 'board' });
    }

    const candidates = source ? getCardActionTargets(game, card, action, group, source)
        : sources.filter(field => getCardActionTargets(game, card, action, group, field).length);
    if (!candidates.length) {
        if (action === 'move' && game.canFinishSelectedMove) return finishHint();
        if (source && group === 'dwarves' && sources.some(field => getCardActionTargets(game, card, action, group, field).length)) {
            return hint(label, copy.changeDwarf, { target: 'board' });
        }
        return hint(label, copy.noLegalTarget, { target: handTarget });
    }
    if (!source) {
        return hint(label, action === 'crossbow' ? copy.pickCrossbow : copy.pickDwarf, { target: 'board' });
    }

    if (action === 'attack' && group === 'dragon' && card.attackRange === 'long') {
        return hint(label, copy.fire, { detail: copy.fireDetail, target: 'board' });
    }
    if (action === 'attack' || action === 'crossbow') {
        return hint(label, copy.attack, { detail: copy.targets(candidates.length), target: 'board' });
    }
    if (action === 'fly') {
        return hint(label, copy.land, { detail: copy.landingFields(candidates.length), target: 'board' });
    }
    if (game.doubleMove > 1) return hint(copy.secondStep, copy.secondStepInstruction, { target: 'board' });

    return hint(label, copy.adjacentField, { detail: card.move > 1 ? copy.twoSteps : '', target: 'board' });
};

// Kolejność tury, wybór symbolu, cele ruchu i obrona mają podstawę w drako_pl.pdf, s. 3–6 i 8.
export const getGameHint = (game, copy = pl.hints) => {
    if (game.result || game.pendingCombat || (game.networkSide && (!game.canPlayTurn || game.inputLocked))) return null;

    if (game.discardSelection) {
        const { count, ids } = game.discardSelection;
        if (ids.length === count) return hint(copy.discard, copy.confirmDiscard, { target: 'confirm-discard' });
        const group = game.activeSide;
        const instruction = count === 1 ? copy.discardOne : copy.discardTwo;
        return hint(copy.discard, instruction, { target: `hand-${group}` });
    }

    if (game.activeSide === null) {
        const remaining = getUnplacedDwarves(game);
        const figureSelected = Boolean(findSelectedCharacter(game));
        if (!figureSelected && !remaining.length) {
            return hint(copy.setup, copy.confirmSetup, { target: 'confirm-setup' });
        }
        const instruction = figureSelected ? copy.placeFigure : copy.chooseFigure;
        return hint(copy.setup, instruction, {
            detail: remaining.length ? copy.remainingFigures(remaining.length) : '',
            target: figureSelected ? 'board' : 'setup-figures'
        });
    }

    const { group, hand } = getActiveCards(game);
    const selected = findSelectedCard(game);
    if (selected) return getSelectedHint(game, selected, group, occupiedFields(game, group), copy);

    const boardOptions = new Set();
    for (const card of hand ?? []) {
        for (const action of getPlayableActions(game, card, group)) boardOptions.add(actionLabel(card, action, copy));
    }

    const options = [...boardOptions];
    const drawCount = game.drawCount ?? getDrawCount(game);
    if (drawCount > 0) options.push(copy.draw(drawCount));
    const furyAvailable = canUseEye(game);
    const escapeAvailable = canEscapeNet(game);
    if (furyAvailable) options.push(copy.fury);
    if (escapeAvailable) options.push(copy.escape);

    const nextAction = [
        [boardOptions.size, `hand-${group}`, group === 'dragon' ? copy.dragonCard : copy.dwarfCard],
        [escapeAvailable, 'escape', copy.canEscape],
        [drawCount, 'draw', copy.drawInstruction(drawCount)],
        [furyAvailable, 'fury', copy.canFury]
    ].find(([available]) => available);
    const [, target, instruction] = nextAction ?? [false, null, copy.noActions];
    let detail = '';
    if (group === 'dragon' && game.dragonTrapped) {
        detail = escapeAvailable ? copy.escapeCost : copy.escapeNextTurn;
    } else if (group === 'dragon' && game.round === 1) {
        detail = copy.firstTurn;
    } else if (boardOptions.has(copy.action.net)) {
        detail = copy.netEffect;
    }
    return hint(group === 'dragon' ? copy.dragonOptions : copy.dwarfOptions, instruction, { options, detail, target });
};
