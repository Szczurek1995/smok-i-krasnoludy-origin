import { getAvailableCards, getDrawCount } from './cards.js';
import { getPlayableActions } from './cardRules.js';
import { canEscapeNet } from './dwarfTactics.js';

export const getTurnMoveLimit = (state) => {
    if (state.stepDragon && state.round === 1) return 1;
    return state.stepDwarves && state.eyeBonusMove ? 3 : 2;
};

export const nextTurn = (state) => {
    if (state.stepDwarves) state.round += 1;
    state.stepDragon = !state.stepDragon;
    state.stepDwarves = !state.stepDwarves;
    state.numberOfMoves = 1;
    state.eyeBonusMove = false;
    state.dragonPassed = false;
};

const hasBoardAction = (state, hand, group) => hand.some(card => getPlayableActions(state, card, group).length > 0);

export const checkTurnEnd = (state) => {
    if (state.endGame || state.round === 0 || state.discardSelection) return;

    const dwarvesAlive = state.arrayCharacters.some(character => character.group === 'dwarves' && character.life > 0);
    const dragonAlive = state.arrayCharacters.some(character => character.name === 'dragon' && character.life > 0);
    if (!dragonAlive || !dwarvesAlive) {
        state.endGameReason = null;
        state.endGame = true;
        return;
    }

    if (state.stepDragon && !state.dragonCards.length && !getDrawCount(state)) {
        nextTurn(state);
        state.dragonPassed = true;
    }

    const dwarvesHand = state.dwarvesCards;
    if (!getAvailableCards(state.allDwarvesCards, dwarvesHand).length
        && (!dwarvesHand.length || (state.stepDwarves && !hasBoardAction(state, dwarvesHand, 'dwarves')))) {
        state.endGameReason = 'dwarvesNoActions';
        state.endGame = true;
        return;
    }

    if (!state.stepDragon || canEscapeNet(state) || getDrawCount(state)) return;
    if (!hasBoardAction(state, state.dragonCards, 'dragon')) {
        state.endGameReason = 'dragonNoActions';
        state.endGame = true;
    }
};
