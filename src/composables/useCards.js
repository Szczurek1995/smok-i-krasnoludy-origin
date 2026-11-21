import { takeAttack } from '@/composables/typesOfCards/useHit.js';
import { canCastNet, canShootCrossbow, canUseDwarfCardFrom, getDwarfTactic, getDwarfTacticTargets } from './dwarfTactics.js';
import { isDragonActionBlocked } from './dragonAbilities.js';
import { moveCharacter } from './typesOfCards/useMove.js';
import { findCharacter } from './useCharacter.js';
import {
    clearFieldSelection, findActionSource, findCharacterField, findSelectedField, getDragonActionTargets, getDwarfActionTargets,
    getFieldsAlongRay, highlightCardFields, toggleSelectedField
} from './useFields.js';

export const getActiveCards = (state) => state.stepDragon
    ? { hand: state.dragonCards, deck: state.allDragonCards, group: 'dragon' }
    : { hand: state.dwarvesCards, deck: state.allDwarvesCards, group: 'dwarves' };

export const HAND_LIMIT = 6;

export const getAvailableCards = (deck, hand) => {
    const handIds = new Set(hand.map(card => card.id));
    return deck.filter(card => !card.disabled && !handIds.has(card.id));
};

const isAttack = (action) => action === 'attack' || action === 'crossbow';

export const getDrawCount = (state) => {
    const { hand, deck } = getActiveCards(state);
    return hand ? Math.min(2, getAvailableCards(deck, hand).length) : 0;
};

const canWalkDragon = (state, card) => !isDragonActionBlocked(state, card, 'move') && Boolean(findCharacterField(state, 'dragon'));

export const getAvailableDragonActions = (state, card) => card.type.filter(action =>
    action === 'move' ? canWalkDragon(state, card) : getDragonActionTargets(state, card, action).length > 0);

export const isDragonCardBlocked = (state, card, action) => isDragonActionBlocked(state, card, action)
    || (card.type.some(type => isDragonActionBlocked(state, card, type)) && !getAvailableDragonActions(state, card).length);

export const hasDragonBoardAction = (state) =>
    state.dragonCards.some(card => !card.disabled && getAvailableDragonActions(state, card).length > 0);

export const hasDwarvesBoardAction = (state) => {
    const fields = state.arrayFields;
    return state.dwarvesCards.some(card => !card.disabled && card.type.some(action => {
        if (action === 'net') return canCastNet(state);
        if (action === 'move') return fields.some(source => canUseDwarfCardFrom(state, source, action));
        const tactic = getDwarfTactic(card, action);
        if (tactic) return getDwarfTacticTargets(state, tactic, null).length > 0;
        return isAttack(action) && fields.some(source => getDwarfActionTargets(state, source, action).length > 0);
    }));
};

const findSelectedCard = (state) => getActiveCards(state).hand?.find(card => card.selected);

export const getSelectedMoveCard = (state) => {
    if (!state.round || state.endGame || state.modeGame || state.discardSelection) return null;
    const card = findSelectedCard(state);
    if (card?.chosen !== 'move' || card.disabled) return null;

    const available = state.stepDragon ? canWalkDragon(state, card)
        : state.stepDwarves && state.arrayFields.some(field => canUseDwarfCardFrom(state, field, 'move'));
    return available ? card : null;
};

export const clearSelectedCard = (state) => {
    const card = findSelectedCard(state);
    if (card) {
        card.selected = false;
        card.chosen = null;
    }
    clearFieldSelection(state);
};

export const changeSelectedCard = (state, card) => {
    if (state.round === 0 || state.endGame || state.modeGame || state.doubleMove > 1) return;

    const { group, hand } = getActiveCards(state);
    if (card.character !== group) return;

    const searchCard = hand.find(item => item.id === card.id);
    if (!searchCard) return;

    if (state.discardSelection) {
        const { count, ids } = state.discardSelection;
        const index = ids.indexOf(card.id);
        if (index !== -1) {
            ids.splice(index, 1);
        } else if (ids.length < count) {
            ids.push(card.id);
        }
        return;
    }

    if (searchCard.disabled || card.chosen === 'defense' || (card.chosen && !searchCard.type.includes(card.chosen))) return;
    if (group === 'dragon' && isDragonCardBlocked(state, searchCard, card.chosen)) return;
    if (card.chosen === 'crossbow' && !canShootCrossbow(state)) return;
    if (group === 'dwarves' && card.chosen === 'net') {
        state.castNet(searchCard.id);
        return;
    }

    const selectedCard = findSelectedCard(state);
    const keepSelected = selectedCard !== searchCard || (card.chosen != null && searchCard.chosen !== card.chosen);
    clearSelectedCard(state);
    if (!keepSelected) return;

    searchCard.selected = true;
    searchCard.chosen = card.chosen;

    if (group === 'dragon') {
        if (!searchCard.chosen) {
            const actions = getAvailableDragonActions(state, searchCard);
            if (actions.length === 1) searchCard.chosen = actions[0];
        }

        const source = findActionSource(state);
        if (source && searchCard.chosen) {
            source.selected = true;
            highlightCardFields(state, searchCard);
        }
    } else if (getDwarfTactic(searchCard) || searchCard.chosen === 'crossbow') {
        highlightCardFields(state, searchCard);
    }
};

const takeDwarfTactic = async (game, field, character, card, tactic) => {
    const source = findSelectedField(game);

    if (source === field) {
        clearFieldSelection(game);
        highlightCardFields(game, card);
        return;
    }
    if (!getDwarfTacticTargets(game, tactic, source).includes(field)) return;

    if (!source) {
        toggleSelectedField(game, field);
        highlightCardFields(game, card);
    } else if (tactic === 'teamMove') {
        moveCharacter(game, source, field, card);
    } else if (game.supportFieldId == null) {
        game.supportFieldId = field.id;
        highlightCardFields(game, card);
    } else {
        await takeAttack(game, [character, character], card);
    }
};

export const takeCard = async (game, field, character) => {
    if (game.endGame || game.modeGame || game.discardSelection) return;

    const card = findSelectedCard(game);
    if (!card?.chosen || card.disabled) return;

    const source = findActionSource(game);
    if (game.stepDragon) {
        const targets = getDragonActionTargets(game, card, card.chosen, source);
        if (!targets.includes(field)) return;

        if (card.chosen === 'attack') {
            const hitFields = card.attackRange === 'long'
                ? getFieldsAlongRay(game, source, field).filter(cell => targets.includes(cell)) : [field];
            await takeAttack(game, hitFields.map(cell => findCharacter(game, cell.character)), card);
        } else {
            moveCharacter(game, source, field, card);
        }
        return;
    }

    const tactic = getDwarfTactic(card);
    if (tactic) {
        await takeDwarfTactic(game, field, character, card, tactic);
        return;
    }

    const action = card.chosen;
    if (character?.group === 'dwarves') {
        if (game.doubleMove > 1 || !canUseDwarfCardFrom(game, field, action)) return;
        toggleSelectedField(game, field);
        highlightCardFields(game, card);
    } else if (source && getDwarfActionTargets(game, source, action).includes(field)) {
        if (isAttack(action)) await takeAttack(game, [character], card);
        else moveCharacter(game, source, field, card);
    }
};

export const drawCards = (deck, hand, requestedCount) => {
    const drawn = [];
    const availableCards = getAvailableCards(deck, hand);
    const count = Math.min(requestedCount, availableCards.length);

    while (drawn.length < count) {
        const randomIndex = Math.floor(Math.random() * availableCards.length);
        drawn.push(availableCards.splice(randomIndex, 1)[0]);
    }

    return drawn;
};

export const discardCard = (state, group, id) => {
    const hand = state[group + 'Cards'];
    const index = hand.findIndex(card => card.id === id);
    if (index === -1) return;

    const [card] = hand.splice(index, 1);
    card.selected = false;
    card.disabled = true;
    card.chosen = null;
    state.spentCards[group] += 1;
};

export const disableCharacterCards = (state, { characterGroup, characterAction }) => {
    // Cards with another action are still usable after the specialist dies.
    if (characterAction !== 'crossbow') return;

    const hand = state[characterGroup + 'Cards'];
    const deck = characterGroup === 'dragon' ? state.allDragonCards : state.allDwarvesCards;
    for (const card of [...hand, ...deck]) {
        if (card.type.length === 1 && card.type[0] === characterAction) card.disabled = true;
    }
};
