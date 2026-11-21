import { allocateDragonWounds } from '@/composables/dragonAbilities.js';
import { findCharacter, findSelectedCharacter, selectCharacter } from '@/composables/useCharacter.js';
import { findCharacterField, findField } from '@/composables/useFields.js';
import { canCastNet, canEscapeNet, canUseEye } from '@/composables/dwarfTactics.js';
import {
    changeSelectedCard, clearSelectedCard, disableCharacterCards, discardCard, drawCards, getActiveCards, getAvailableCards,
    getDrawCount, getSelectedMoveCard, HAND_LIMIT, hasDragonBoardAction, hasDwarvesBoardAction, takeCard
} from '@/composables/useCards.js';

export const getTurnMoveLimit = (state) => {
    if (state.stepDragon && state.round === 1) return 1;
    return state.stepDwarves && state.eyeBonusMove ? 3 : 2;
};

const nextTurn = (state) => {
    if (state.stepDwarves) state.round += 1;
    state.stepDragon = !state.stepDragon;
    state.stepDwarves = !state.stepDwarves;
    state.numberOfMoves = 1;
    state.eyeBonusMove = false;
    state.dragonPassed = false;
};

const checkTurnEnd = (state) => {
    if (state.endGame || state.round === 0 || state.discardSelection) return;

    if (state.stepDragon && !state.dragonCards.length && !getDrawCount(state)) {
        nextTurn(state);
        state.dragonPassed = true;
    }

    const dwarvesHand = state.dwarvesCards;
    if (!getAvailableCards(state.allDwarvesCards, dwarvesHand).length
        && (!dwarvesHand.length || (state.stepDwarves && !hasDwarvesBoardAction(state)))) {
        state.endGameReason = 'dwarvesNoActions';
        state.endGame = true;
        return;
    }

    if (!state.stepDragon || canEscapeNet(state) || getDrawCount(state)) return;

    const livingDwarves = state.arrayCharacters.filter(character => character.group === 'dwarves' && character.life > 0);
    const dragonAlive = state.arrayCharacters.some(character => character.name === 'dragon' && character.life > 0);
    if (dragonAlive && livingDwarves.length && !hasDragonBoardAction(state)) {
        state.endGameReason = 'dragonNoActions';
        state.endGame = true;
    }
};

const damageCharacter = (state, name, damage) => {
    const character = findCharacter(state, name);
    const field = findCharacterField(state, name);
    if (!field || !character.life || damage <= 0) return null;

    const amount = Math.min(damage, character.life);
    character.life -= amount;
    if (character.life === 0) field.character = '';
    return { fieldId: field.id, character: name, amount };
};

const recordDamage = (state, hits) => {
    if (hits.length) state.lastDamage = { id: (state.lastDamage?.id ?? 0) + 1, hits };
};

export default {
    randomizeCards() {
        const state = this;
        if (state.round === 0) {
            state.dwarvesCards ??= drawCards(state.allDwarvesCards, [], 4);
            state.dragonCards ??= drawCards(state.allDragonCards, [], 4);
            return;
        }

        if (state.endGame || state.modeGame || state.discardSelection || state.doubleMove > 1) return;

        const { hand, deck } = getActiveCards(state);
        const drawn = drawCards(deck, hand, 2);
        if (!drawn.length) return;

        hand.push(...drawn);
        const excess = hand.length - HAND_LIMIT;
        if (excess > 0) {
            clearSelectedCard(state);
            state.discardSelection = { count: excess, ids: [] };
            return;
        }
        this.finishMove();
    },
    cardField(id) {
        const state = this;
        const field = findField(state, id);
        if (!field || field.disabled || state.endGame) return;
        if (state.round !== 0) return takeCard(this, field, findCharacter(state, field.character));

        const character = findSelectedCharacter(state);
        if (!character || field.character) return;

        field.character = character.name;
        character.selected = false;
        character.disabled = true;

        if (state.arrayCharacters.every(character => character.group !== 'dwarves' || character.disabled)) {
            state.round = 1;
            state.stepDragon = true;
            state.arrayFields.forEach(field => { field.disabled = false; });
            checkTurnEnd(state);
        }
    },
    confirmDiscard() {
        const state = this;
        const selection = state.discardSelection;
        if (state.endGame || !selection || selection.ids.length !== selection.count) return;

        const { group } = getActiveCards(state);
        selection.ids.forEach(id => discardCard(state, group, id));
        state.discardSelection = null;
        this.finishMove();
    },
    setPositionCharacter(name) {
        const character = findCharacter(this, name);
        if (this.round !== 0 || character?.disabled !== false) return;
        selectCharacter(this, character);
    },
    selectCard(card) {
        changeSelectedCard(this, card);
    },
    finishSelectedMove() {
        const card = getSelectedMoveCard(this);
        if (card) this.finishMove(card.id);
    },
    finishMove(cardId) {
        const state = this;
        const { group } = getActiveCards(state);
        if (cardId != null) discardCard(state, group, cardId);
        clearSelectedCard(state);
        state.doubleMove = 1;
        state.firstTeamMover = null;

        if (state.numberOfMoves === getTurnMoveLimit(state)) {
            nextTurn(state);
        } else {
            state.numberOfMoves += 1;
        }
        checkTurnEnd(state);
    },
    useEye() {
        if (!canUseEye(this)) return;

        this.eyeBonusMove = true;
        this.eyeUsed = true;
        const dwarf = this.arrayCharacters.find(character => character.action === 'eye');
        const hit = damageCharacter(this, dwarf.name, 1);
        if (hit) recordDamage(this, [hit]);
    },
    castNet(cardId) {
        if (!canCastNet(this)) return;

        this.dragonTrapped = true;
        this.finishMove(cardId);
    },
    escapeNet() {
        if (!canEscapeNet(this) || this.endGame || this.modeGame || this.discardSelection) return;

        this.dragonTrapped = false;
        clearSelectedCard(this);
        nextTurn(this);
        checkTurnEnd(this);
    },
    async resolveAttack({ attackerCardId, reactions }) {
        const state = this;
        const { hand } = getActiveCards(state);
        const attackCard = hand.find(card => card.id === attackerCardId);
        if (state.endGame || !attackCard) return;

        const damage = attackCard.attack ?? attackCard.doubleattack ?? 0;
        const unblockedDamage = new Map();
        const defenses = new Map();
        for (const { targetName, defenseCardId } of reactions) {
            if (!findCharacterField(state, targetName)) continue;

            const target = findCharacter(state, targetName);
            const defenderHand = state[target.group + 'Cards'];
            const defenseCard = defenderHand.find(card => card.id === defenseCardId && card.defense && !card.disabled && !defenses.has(card));
            if (defenseCard) {
                defenses.set(defenseCard, target.group);
            } else {
                unblockedDamage.set(targetName, (unblockedDamage.get(targetName) ?? 0) + damage);
            }
        }

        const dragonDamage = unblockedDamage.get('dragon');
        if (dragonDamage) {
            const wounds = await allocateDragonWounds(state, findCharacter(state, 'dragon'), dragonDamage);
            if (!wounds) return;
            state.dragonWounds = wounds;
        }
        for (const [card, group] of defenses) discardCard(state, group, card.id);
        const hits = Array.from(unblockedDamage, ([name, amount]) => damageCharacter(state, name, amount)).filter(Boolean);
        recordDamage(state, hits);
        this.finishMove(attackerCardId);
    },
    syncEliminations() {
        let dwarvesKilled = 0;
        for (const character of this.arrayCharacters) {
            if (character.life > 0) continue;

            disableCharacterCards(this, { characterAction: character.action, characterGroup: character.group });
            checkTurnEnd(this);

            if (character.name === 'dragon' || (character.group === 'dwarves' && ++dwarvesKilled === 3)) {
                this.endGameReason = null;
                this.endGame = true;
                return;
            }
        }
    }
};
