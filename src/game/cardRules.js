import { findCharacterField, getCardActionTargets } from './board.js';
import { findSelectedCard } from './cards.js';
import { isDragonActionBlocked } from './dragonAbilities.js';
import { canCastNet, canShootCrossbow, canUseDwarfCardFrom, getDwarfTactic } from './dwarfTactics.js';

const canWalkDragon = (state, card) => !isDragonActionBlocked(state, card, 'move')
    && Boolean(findCharacterField(state, 'dragon'));
const canMoveAnyDwarf = (state) => state.arrayFields.some(field => canUseDwarfCardFrom(state, field, 'move'));

export const getAvailableDragonActions = (state, card) => card.type.filter(action =>
    action === 'move' ? canWalkDragon(state, card) : getCardActionTargets(state, card, action, 'dragon').length > 0);

export const isDragonCardBlocked = (state, card, action) => isDragonActionBlocked(state, card, action)
    || (card.type.some(type => isDragonActionBlocked(state, card, type)) && !getAvailableDragonActions(state, card).length);

export const canSelectCardAction = (state, card, group, action) => {
    if (card.disabled || action === 'defense' || !card.type.includes(action)) return false;
    if (group === 'dragon') return !isDragonCardBlocked(state, card, action);
    if (action === 'net') return canCastNet(state);
    if (action === 'crossbow') return canShootCrossbow(state);
    return true;
};

export const getPlayableActions = (state, card, group) => {
    if (card.disabled) return [];
    if (group === 'dragon') return getAvailableDragonActions(state, card);

    return card.type.filter(action => {
        if (!canSelectCardAction(state, card, group, action)) return false;
        if (action === 'net') return true;
        if (action === 'move') return canMoveAnyDwarf(state);
        if (getDwarfTactic(card, action)) return getCardActionTargets(state, card, action, group).length > 0;
        return state.arrayFields.some(source => getCardActionTargets(state, card, action, group, source).length > 0);
    });
};

export const getSelectedMoveCard = (state) => {
    if (state.activeSide === null || state.result || state.pendingCombat || state.discardSelection) return null;
    const card = findSelectedCard(state);
    if (card?.chosen !== 'move' || card.disabled) return null;

    const available = state.activeSide === 'dragon' ? canWalkDragon(state, card) : canMoveAnyDwarf(state);
    return available ? card : null;
};
