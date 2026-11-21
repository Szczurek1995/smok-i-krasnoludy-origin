import { shallowRef } from 'vue';

const confirmation = shallowRef(null);

const useModal = () => {
    const _openModalConfirm = (options = {}) => new Promise((resolve) => {
        confirmation.value = { ...options, resolve };
    });

    const closeConfirmation = (result) => {
        const pending = confirmation.value;
        if (!pending) return;

        confirmation.value = null;
        pending.resolve(result);
    };

    return {
        confirmation,
        closeConfirmation,
        _openModalConfirm
    };
};

export default useModal;
