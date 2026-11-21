import useModal from '@/composables/useModal.js';

const { _openModalConfirm } = useModal();

export const chooseDefense = async (game, target, usedCards, hit) => {
    const defenseCards = game[target.group + 'Cards'].filter(card => card.defense && !card.disabled && !usedCards.has(card.id));
    if (!defenseCards.length) return null;

    game.modeGame = 'defense';
    const choice = await _openModalConfirm({ defenseCards, targetName: target.name, ...hit });
    return defenseCards.some(card => card.id === choice) ? choice : null;
};
