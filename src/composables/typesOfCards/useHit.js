import useModal from '@/composables/useModal.js';
import { chooseDefense } from './useDefense.js';

const { _openModalConfirm } = useModal();

export const takeAttack = async (game, targets, card) => {
    game.modeGame = 'attack';

    try {
        const targetNames = [...new Set(targets.map(target => target.name))];
        const hitCount = targets.length;
        if (!await _openModalConfirm({ targetNames, hitCount })) return;

        const defenses = new Set();
        const reactions = [];
        for (const target of targets) {
            const defenseCardId = await chooseDefense(game, target, defenses, { hitNumber: reactions.length + 1, hitCount });
            if (defenseCardId != null) defenses.add(defenseCardId);
            reactions.push({ targetName: target.name, defenseCardId });
        }
        await game.resolveAttack({ attackerCardId: card.id, reactions });
    } finally {
        game.modeGame = null;
    }
};
