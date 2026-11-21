export const DRAGON_ARMOR = 4;
export const dragonAbilities = {
    fly: { label: 'Latanie', capacity: 2 },
    move: { label: 'Chodzenie', capacity: 3 },
    fire: { label: 'Zianie ogniem', capacity: 2 }
};

export const getArmorRemaining = (dragon) => Math.max(0, DRAGON_ARMOR - (dragon.startlife - dragon.life));

export const hasDragonAbility = (game, ability) => game.dragonWounds[ability] < dragonAbilities[ability].capacity;

export const isDragonActionBlocked = (game, card, action) => {
    if (action === 'move' || action === 'fly') return game.dragonTrapped || !hasDragonAbility(game, action);
    return action === 'attack' && card.attackRange === 'long' && !hasDragonAbility(game, 'fire');
};

export const getDragonWoundPlan = (state, dragon, damage) => {
    if (damage >= dragon.life) {
        return {
            wounds: Object.fromEntries(Object.entries(dragonAbilities).map(([id, track]) => [id, track.capacity])),
            woundsRemaining: 0
        };
    }

    return { wounds: { ...state.dragonWounds }, woundsRemaining: Math.max(0, damage - getArmorRemaining(dragon)) };
};

export const getWoundOptions = (wounds) => Object.entries(dragonAbilities)
    .filter(([id, track]) => wounds[id] < track.capacity)
    .map(([id, track]) => ({ id, label: track.label, spaces: track.capacity - wounds[id] }));
