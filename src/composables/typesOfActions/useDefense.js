import store from '@/main.js';
import useModal from '@/composables/useModal.js';

const { _openModal } = useModal();

const useDefense = () => {
    const _defense = async () => {
        store.dispatch('setGameMode', 'defense');

        try {
            const defenseConfirm = await _openModal();
            return defenseConfirm;
        } finally {
            store.dispatch('setGameMode', null);
            store.state.numberOfMoves += 1;
            store.dispatch('changeStep');
        }
    };

    return {
        _defense,
    };
};

export default useDefense;