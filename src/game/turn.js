import { getAvailableCards, getDrawCount } from './cards.js';
import { getPlayableActions } from './cardRules.js';
import { canEscapeNet } from './dwarfTactics.js';

export const getTurnMoveLimit = (state) => {
    if (state.activeSide === 'dragon' && state.round === 1) return 1;
    return state.activeSide === 'dwarves' && state.eyeBonusMove ? 3 : 2;
};

export const nextTurn = (state) => {
    if (state.activeSide === 'dwarves') {
        state.round += 1;
        state.activeSide = 'dragon';
    } else {
        state.activeSide = 'dwarves';
    }
    state.numberOfMoves = 1;
    state.eyeBonusMove = false;
    state.dragonPassed = false;
};

const hasBoardAction = (state, hand, group) => hand.some(card => getPlayableActions(state, card, group).length > 0);

export const checkTurnEnd = (state) => {
    if (state.result || state.activeSide === null || state.discardSelection) return;

    const dwarvesAlive = state.arrayCharacters.some(character => character.group === 'dwarves' && character.life > 0);
    const dragonAlive = state.arrayCharacters.some(character => character.name === 'dragon' && character.life > 0);
    if (!dragonAlive) {
        state.result = { winner: 'dwarves', reason: 'dragonEliminated' };
        return;
    }
    if (!dwarvesAlive) {
        state.result = { winner: 'dragon', reason: 'dwarvesEliminated' };
        return;
    }

    if (state.activeSide === 'dragon' && !state.dragonCards.length && !getDrawCount(state)) {
        nextTurn(state);
        state.dragonPassed = true;
    }

    const dwarvesHand = state.dwarvesCards;
    if (!getAvailableCards(state.allDwarvesCards, dwarvesHand).length
        && (!dwarvesHand.length || (state.activeSide === 'dwarves' && !hasBoardAction(state, dwarvesHand, 'dwarves')))) {
        state.result = { winner: 'dragon', reason: 'dwarvesNoActions' };
        return;
    }

    if (state.activeSide !== 'dragon' || canEscapeNet(state) || getDrawCount(state)) return;
    if (!hasBoardAction(state, state.dragonCards, 'dragon')) {
        state.result = { winner: 'dwarves', reason: 'dragonNoActions' };
    }
};
