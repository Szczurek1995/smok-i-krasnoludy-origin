import { createPinia } from 'pinia';
import { findCharacter } from '@/game/characters.js';
import { canEscapeNet, canUseEye } from '@/game/dwarfTactics.js';
import { useGameStore } from '@/store/game.js';

export const otherSide = (side) => side === 'dragon' ? 'dwarves' : 'dragon';

function decisionOwner(game) {
    const combat = game.pendingCombat;
    if (combat?.stage === 'wounds') return 'dragon';
    if (combat?.stage === 'defense') return findCharacter(game, combat.targets[combat.reactions.length]).group;
    return game.activeSide ?? 'dwarves';
}

function project(game, side) {
    const owner = decisionOwner(game);
    const privateTurn = side === (game.activeSide ?? 'dwarves');
    const privateDecision = side === owner;
    const combatStage = game.pendingCombat?.stage ?? null;
    return JSON.parse(JSON.stringify({
        activeSide: game.activeSide, round: game.round, numberOfMoves: game.numberOfMoves,
        arrayFields: game.arrayFields.map(field => ({
            ...field, selected: privateTurn && field.selected,
            disabled: privateTurn && field.disabled
        })),
        arrayCharacters: game.arrayCharacters.map(character => ({ ...character, selected: privateTurn && character.selected })),
        [side + 'Cards']: game[side + 'Cards'],
        spentCards: game.spentCards, handDeckSize: game['all' + (side === 'dragon' ? 'Dragon' : 'Dwarves') + 'Cards'].length,
        statistics: game.statistics, result: game.result, lastMovement: game.lastMovement, lastDamage: game.lastDamage,
        dragonTrapped: game.dragonTrapped, dragonPassed: game.dragonPassed, dragonWounds: game.dragonWounds,
        eyeUsed: game.eyeUsed, eyeBonusMove: game.eyeBonusMove,
        firstTeamMover: privateTurn ? game.firstTeamMover : null,
        doubleMove: privateTurn ? game.doubleMove : 1,
        supportFieldId: privateTurn ? game.supportFieldId : null,
        discardSelection: privateTurn ? game.discardSelection : null,
        pendingCombat: combatStage ? { stage: combatStage } : null,
        combatPrompt: privateDecision ? game.combatPrompt : null,
        canConfirmSetup: privateTurn && game.canConfirmSetup,
        canFinishSelectedMove: privateTurn && game.canFinishSelectedMove,
        drawCount: privateTurn ? game.drawCount : 0,
        canPlayTurn: privateTurn && !combatStage && !game.result,
        waitingFor: game.result || privateDecision ? null : (['defense', 'wounds'].includes(combatStage) ? combatStage : 'opponent')
    }));
}

function applyAction(game, action, value) {
    switch (game.pendingCombat?.stage) {
        case 'net':
            if (action !== 'confirmNet' || typeof value !== 'boolean') return false;
            game.confirmNet(value);
            return true;
        case 'attack':
            if (action !== 'confirmAttack' || typeof value !== 'boolean') return false;
            game.confirmAttack(value, true);
            return true;
        case 'defense':
            if (action !== 'chooseDefense' || (value !== null && !game.combatPrompt.defenseCards.some(card => card.id === value))) return false;
            game.chooseDefense(value);
            return true;
        case 'wounds':
            if (action !== 'assignDragonWound' || !game.combatPrompt.woundOptions.some(option => option.id === value)) return false;
            game.assignDragonWound(value);
            return true;
    }
    if (game.activeSide === null) {
        if (action === 'setPositionCharacter' && findCharacter(game, value)?.group === 'dwarves') game.setPositionCharacter(value);
        else if (action === 'cardField' && Number.isInteger(value)) game.cardField(value);
        else if (action === 'confirmSetup' && game.canConfirmSetup) game.confirmSetup();
        else return false;
        return true;
    }
    if (action === 'selectCard') {
        const card = game[game.activeSide + 'Cards'].find(card => card.id === value?.id);
        if (!card || game.doubleMove > 1 || (value.chosen !== null && !card.type.includes(value.chosen))) return false;
        game.selectCard({ id: card.id, character: game.activeSide, chosen: value.chosen });
    } else if (game.discardSelection) {
        if (action !== 'confirmDiscard' || game.discardSelection.ids.length !== game.discardSelection.count) return false;
        game.confirmDiscard();
    } else if (action === 'cardField' && Number.isInteger(value)) game.cardField(value);
    else if (action === 'randomizeCards' && game.drawCount && game.doubleMove === 1) game.randomizeCards();
    else if (action === 'finishSelectedMove' && game.canFinishSelectedMove) game.finishSelectedMove();
    else if (action === 'useEye' && canUseEye(game)) game.useEye();
    else if (action === 'escapeNet' && canEscapeNet(game)) game.escapeNet();
    else return false;
    return true;
}

export function createNetworkMatch(hostSide, game = useGameStore(createPinia())) {
    let revision = 0;
    let match = 1;
    if (game.dwarvesCards === null) game.randomizeCards();

    return {
        snapshot: (side) => ({ revision, match, state: project(game, side) }),
        play(side, command) {
            if (command?.revision !== revision) return false;
            if (command.action === 'startNewGame' && game.result && side === hostSide) {
                game.startNewGame();
                match += 1;
            } else if (game.result || side !== decisionOwner(game) || !applyAction(game, command.action, command.value)) {
                return false;
            }
            revision += 1;
            return true;
        }
    };
}
