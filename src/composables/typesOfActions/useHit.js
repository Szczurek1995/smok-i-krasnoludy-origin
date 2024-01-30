import store from '@/main.js';
import useModal from '@/composables/useModal.js';
import useDefense from '@/composables/typesOfActions/useDefense.js';

const { _openModalConfirm } = useModal();
const { _defense } = useDefense();

const hitAction = () => {
    const _hit = async (searchCharacter, type) => {
        store.dispatch('setGameMode', 'attack');

        const modalAccepted = await _openModalConfirm();

        if (modalAccepted) {
            const defenseConfirm = await _defense();

            if (!defenseConfirm) {
                if (type === 'single') {
                    searchCharacter.life -= 10;
                } else {
                    searchCharacter.life -= 20;
                }
            }
        }
    };

    return { _hit };
};

export default hitAction;