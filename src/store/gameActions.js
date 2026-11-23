import { getDragonWoundPlan, getWoundOptions } from '@/game/dragonAbilities.js';
import { getDefenseCards, getUnblockedDamage } from '@/game/combat.js';
import { findCharacter, findSelectedCharacter, selectCharacter } from '@/game/characters.js';
import { findCharacterField, findField } from '@/game/board.js';
import { canEscapeNet, canUseEye } from '@/game/dwarfTactics.js';
import { disableCrossbowCards, discardCard, drawCards, getActiveCards, HAND_LIMIT } from '@/game/cards.js';
import { canSelectCardAction, getSelectedMoveCard } from '@/game/cardRules.js';
import { checkTurnEnd, getTurnMoveLimit, nextTurn } from '@/game/turn.js';
import { changeSelectedCard, clearSelectedCard, playCardOnField } from './cardActions.js';

const damageCharacter = (state, name, damage) => {
    const character = findCharacter(state, name);
    const field = findCharacterField(state, name);
    if (!field || !character.life || damage <= 0) return null;

    const amount = Math.min(damage, character.life);
    character.life -= amount;
    if (character.life === 0) {
        field.character = '';
        if (character.action === 'crossbow') disableCrossbowCards(state);
    }
    return { fieldId: field.id, character: name, amount };
};

const recordDamage = (state, hits) => {
    if (hits.length) state.lastDamage = { id: (state.lastDamage?.id ?? 0) + 1, hits };
};

const finishMove = (state, cardId) => {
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
};

const completeCombat = (state, damage) => {
    const { attackerCardId, reactions, wounds } = state.pendingCombat;
    const { group, hand } = getActiveCards(state);
    const card = hand.find(entry => entry.id === attackerCardId);
    const statistics = state.statistics[group];
    statistics.attacks += 1;
    if (group === 'dragon' && card.attackRange === 'long') statistics.fireBreaths += 1;
    if (card.chosen === 'crossbow') statistics.crossbowShots += 1;

    for (const { targetName, defenseCardId } of reactions) {
        if (defenseCardId === null) continue;
        const defendingSide = findCharacter(state, targetName).group;
        discardCard(state, defendingSide, defenseCardId);
        state.statistics[defendingSide].blocks += 1;
    }
    if (wounds) state.dragonWounds = wounds;
    const hits = Array.from(damage, ([name, amount]) => damageCharacter(state, name, amount)).filter(Boolean);
    statistics.damage += hits.reduce((total, hit) => total + hit.amount, 0);
    recordDamage(state, hits);
    finishMove(state, attackerCardId);
    state.pendingCombat = null;
};

const recordDefense = (combat, defenseCardId) => {
    combat.reactions.push({ targetName: combat.targets[combat.reactions.length], defenseCardId });
};

const advanceCombat = (state) => {
    const combat = state.pendingCombat;
    while (combat.reactions.length < combat.targets.length) {
        if (combat.requireDefenseResponse || getDefenseCards(state).length) {
            combat.stage = 'defense';
            return;
        }
        recordDefense(combat, null);
    }

    const damage = getUnblockedDamage(state);
    if (damage.has('dragon')) {
        Object.assign(combat, getDragonWoundPlan(state, findCharacter(state, 'dragon'), damage.get('dragon')));
        if (combat.woundsRemaining > 0) {
            combat.stage = 'wounds';
            return;
        }
    }
    completeCombat(state, damage);
};

export default {
    startNewGame() {
        this.$reset();
        this.randomizeCards();
    },
    randomizeCards() {
        const state = this;
        if (state.activeSide === null) {
            state.dwarvesCards ??= drawCards(state.allDwarvesCards, [], 4);
            state.dragonCards ??= drawCards(state.allDragonCards, [], 4);
            return;
        }

        if (state.result || state.pendingCombat || state.discardSelection || state.doubleMove > 1) return;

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
        if (!field || field.disabled || state.result || state.pendingCombat || state.discardSelection) return;
        if (state.activeSide !== null) return playCardOnField(this, field, findCharacter(state, field.character));

        const character = findSelectedCharacter(state);
        if (field.character) {
            if (!character || field.character === character.name) this.setPositionCharacter(field.character);
            return;
        }
        if (!character) return;

        const previous = findCharacterField(state, character.name);
        if (previous) previous.character = '';
        field.character = character.name;
        character.selected = false;
        character.disabled = true;
    },
    confirmSetup() {
        if (!this.canConfirmSetup) return;
        const selected = findSelectedCharacter(this);
        if (selected) selected.selected = false;
        this.round = 1;
        this.activeSide = 'dragon';
        this.arrayFields.forEach(field => { field.disabled = false; });
        checkTurnEnd(this);
    },
    confirmDiscard() {
        const state = this;
        const selection = state.discardSelection;
        if (state.result || state.pendingCombat || !selection || selection.ids.length !== selection.count) return;

        const { group } = getActiveCards(state);
        for (const id of selection.ids) {
            if (discardCard(state, group, id)) state.statistics[group].discardedCards += 1;
        }
        state.discardSelection = null;
        this.finishMove();
    },
    setPositionCharacter(name) {
        const character = findCharacter(this, name);
        if (this.activeSide !== null || character?.group !== 'dwarves') return;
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
        if (this.activeSide !== null && !this.result && !this.pendingCombat) finishMove(this, cardId);
    },
    useEye() {
        if (!canUseEye(this)) return;

        this.eyeBonusMove = true;
        this.eyeUsed = true;
        const dwarf = this.arrayCharacters.find(character => character.action === 'eye');
        const hit = damageCharacter(this, dwarf.name, 1);
        if (hit) {
            recordDamage(this, [hit]);
            checkTurnEnd(this);
        }
    },
    confirmNet(accepted) {
        const pending = this.pendingCombat;
        if (pending?.stage !== 'net') return;

        this.pendingCombat = null;
        if (!accepted || this.result || this.discardSelection) return;

        const card = this.dwarvesCards?.find(entry => entry.id === pending.cardId);
        if (!card || !canSelectCardAction(this, card, 'dwarves', 'net')) return;

        this.dragonTrapped = true;
        this.statistics.dwarves.nets += 1;
        this.finishMove(card.id);
    },
    escapeNet() {
        if (!canEscapeNet(this) || this.result || this.pendingCombat || this.discardSelection) return;

        this.dragonTrapped = false;
        clearSelectedCard(this);
        nextTurn(this);
        checkTurnEnd(this);
    },
    confirmAttack(accepted, requireDefenseResponse = false) {
        if (this.pendingCombat?.stage !== 'attack') return;
        if (!accepted) {
            this.pendingCombat = null;
            return;
        }
        this.pendingCombat.requireDefenseResponse = requireDefenseResponse;
        advanceCombat(this);
    },
    chooseDefense(cardId) {
        const combat = this.pendingCombat;
        if (combat?.stage !== 'defense') return;
        if (cardId !== null && !getDefenseCards(this).some(card => card.id === cardId)) return;
        recordDefense(combat, cardId);
        advanceCombat(this);
    },
    assignDragonWound(abilityId) {
        const combat = this.pendingCombat;
        if (combat?.stage !== 'wounds' || !getWoundOptions(combat.wounds).some(option => option.id === abilityId)) return;
        combat.wounds[abilityId] += 1;
        combat.woundsRemaining -= 1;
        if (!combat.woundsRemaining) completeCombat(this, getUnblockedDamage(this));
    }
};
