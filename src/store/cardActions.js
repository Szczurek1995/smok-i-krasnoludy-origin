import { canUseDwarfCardFrom, getDwarfTactic } from '@/game/dwarfTactics.js';
import { findSelectedCard, getActiveCards } from '@/game/cards.js';
import { canSelectCardAction, getAvailableDragonActions, isDragonCardBlocked } from '@/game/cardRules.js';
import {
    clearFieldSelection, findActionSource, findSelectedField, getCardActionTargets,
    getFieldsAlongRay, highlightCardFields, toggleSelectedField
} from '@/game/board.js';

export const clearSelectedCard = (state) => {
    const card = findSelectedCard(state);
    if (card) {
        card.selected = false;
        card.chosen = null;
    }
    clearFieldSelection(state);
};

export const changeSelectedCard = (state, card) => {
    if (state.activeSide === null || state.result || state.pendingCombat || state.doubleMove > 1) return;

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

    if (searchCard.disabled) return;
    if (card.chosen && !canSelectCardAction(state, searchCard, group, card.chosen)) return;
    if (!card.chosen && group === 'dragon' && isDragonCardBlocked(state, searchCard)) return;
    if (group === 'dwarves' && card.chosen === 'net') {
        state.pendingCombat = { stage: 'net', cardId: searchCard.id };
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

const beginAttack = (state, targets, attackerCardId) => {
    state.pendingCombat = { stage: 'attack', targets, attackerCardId, reactions: [] };
};

const moveCharacter = (state, source, destination, card) => {
    destination.character = source.character;
    source.character = '';
    source.selected = false;
    const isFlight = card.chosen === 'fly';
    const statistics = state.statistics[state.activeSide];
    statistics.moves += 1;
    if (isFlight) statistics.flights += 1;
    state.lastMovement = {
        id: (state.lastMovement?.id ?? 0) + 1,
        characters: [destination.character],
        kind: isFlight ? 'fly' : 'walk'
    };

    if (card.doublemove && state.doubleMove === 1) {
        state.firstTeamMover = destination.character;
        state.doubleMove = 2;
        highlightCardFields(state, card);
    } else if (card.move > 1 && state.doubleMove === 1) {
        destination.selected = true;
        state.doubleMove += 1;
        highlightCardFields(state, card);
    } else {
        state.finishMove(card.id);
    }
};

const takeDwarfTactic = (game, field, character, card, tactic) => {
    const source = findSelectedField(game);

    if (source === field) {
        clearFieldSelection(game);
        highlightCardFields(game, card);
        return;
    }
    if (!getCardActionTargets(game, card, card.chosen, 'dwarves', source).includes(field)) return;

    if (!source) {
        toggleSelectedField(game, field);
        highlightCardFields(game, card);
    } else if (tactic === 'teamMove') {
        moveCharacter(game, source, field, card);
    } else if (game.supportFieldId == null) {
        game.supportFieldId = field.id;
        highlightCardFields(game, card);
    } else {
        beginAttack(game, [character.name, character.name], card.id);
    }
};

export const playCardOnField = (game, field, character) => {
    const card = findSelectedCard(game);
    if (!card?.chosen || card.disabled) return;

    const source = findActionSource(game);
    if (game.activeSide === 'dragon') {
        const targets = getCardActionTargets(game, card, card.chosen, 'dragon', source);
        if (!targets.includes(field)) return;

        if (card.chosen === 'attack') {
            const hitFields = card.attackRange === 'long'
                ? getFieldsAlongRay(game, source, field).filter(cell => targets.includes(cell)) : [field];
            beginAttack(game, hitFields.map(cell => cell.character), card.id);
        } else {
            moveCharacter(game, source, field, card);
        }
        return;
    }

    const tactic = getDwarfTactic(card);
    if (tactic) {
        takeDwarfTactic(game, field, character, card, tactic);
        return;
    }

    const action = card.chosen;
    if (character?.group === 'dwarves') {
        if (game.doubleMove > 1 || !canUseDwarfCardFrom(game, field, action)) return;
        toggleSelectedField(game, field);
        highlightCardFields(game, card);
    } else if (getCardActionTargets(game, card, action, 'dwarves', source).includes(field)) {
        if (action === 'attack' || action === 'crossbow') beginAttack(game, [character.name], card.id);
        else moveCharacter(game, source, field, card);
    }
};
