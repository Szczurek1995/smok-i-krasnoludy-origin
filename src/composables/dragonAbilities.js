import useModal from './useModal.js';

const { _openModalConfirm } = useModal();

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

export const allocateDragonWounds = async (game, dragon, damage) => {
    const tracks = Object.entries(dragonAbilities);
    if (damage >= dragon.life) return Object.fromEntries(tracks.map(([id, track]) => [id, track.capacity]));

    const wounds = { ...game.dragonWounds };
    for (let remaining = damage - getArmorRemaining(dragon); remaining > 0; remaining -= 1) {
        const woundOptions = tracks.filter(([id, track]) => wounds[id] < track.capacity)
            .map(([id, track]) => ({ id, label: track.label, spaces: track.capacity - wounds[id] }));
        game.modeGame = 'wounds';
        const selected = await _openModalConfirm({ woundOptions, woundsRemaining: remaining });
        if (!woundOptions.some(option => option.id === selected)) return null;
        wounds[selected] += 1;
    }
    return wounds;
};
