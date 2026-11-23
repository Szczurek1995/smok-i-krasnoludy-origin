import { getActiveCards } from './cards.js';
import { findCharacter } from './characters.js';
import { getWoundOptions } from './dragonAbilities.js';

const getAttackPower = (state) => {
    const { attackerCardId } = state.pendingCombat;
    const card = getActiveCards(state).hand?.find(entry => entry.id === attackerCardId);
    return card?.attack ?? card?.doubleattack;
};

export const getDefenseCards = (state) => {
    const { targets, reactions } = state.pendingCombat;
    const target = findCharacter(state, targets[reactions.length]);
    if (!target) return [];

    return state[target.group + 'Cards'].filter(card => card.defense && !card.disabled
        && !reactions.some(reaction => reaction.defenseCardId === card.id));
};

export const getCombatPrompt = (state) => {
    const combat = state.pendingCombat;
    if (!combat) return null;

    const { stage, targets, reactions } = combat;
    if (stage === 'net') return { stage };
    if (stage === 'attack') return { stage, targetNames: [...new Set(targets)], hitCount: targets.length };
    if (stage === 'defense') {
        const targetName = targets[reactions.length];
        return {
            stage,
            targetName,
            defendingSide: findCharacter(state, targetName)?.group,
            attackPower: getAttackPower(state),
            hitNumber: reactions.length + 1,
            hitCount: targets.length,
            defenseCards: getDefenseCards(state)
        };
    }
    return { stage, woundOptions: getWoundOptions(combat.wounds), woundsRemaining: combat.woundsRemaining };
};

export const getUnblockedDamage = (state) => {
    const { reactions } = state.pendingCombat;
    const damage = getAttackPower(state);
    const byTarget = new Map();
    for (const { targetName, defenseCardId } of reactions) {
        if (defenseCardId === null) byTarget.set(targetName, (byTarget.get(targetName) ?? 0) + damage);
    }
    return byTarget;
};
