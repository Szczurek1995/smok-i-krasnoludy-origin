const useModal = () => {
    const _openModal = () => {
        return new Promise((resolve) => {
            const modal = document.querySelector('#game-modal-action');
            const close = document.querySelector('.game-modal__close');
            const accept = modal.querySelector('.game-modal__yes');
            const discard = modal.querySelector('.game-modal__no');

            modal.classList.add('active');

            const handleAccept = () => {
                modal.classList.remove('active');
                resolve(true);
            };

            const handleDiscard = () => {
                modal.classList.remove('active');
                resolve(false);
            };

            accept.addEventListener('click', handleAccept);
            discard.addEventListener('click', handleDiscard);
            close.addEventListener('click', handleDiscard);

            const cleanup = () => {
                accept.removeEventListener('click', handleAccept);
                discard.removeEventListener('click', handleDiscard);
                close.removeEventListener('click', handleDiscard);
            };

            modal.addEventListener('animationend', cleanup);
        });
    };

    const _openModalNotification = () => {
        const modal = document.querySelector('#game-modal-notification');
        const close = document.querySelector('.game-modal__close');

        const handleClose = () => {
            modal.classList.remove('active');
            close.removeEventListener('click', handleClose);
        };

        modal.classList.add('active');

        close.addEventListener('click', handleClose);

        setTimeout(() => {
            handleClose();
        }, 1500);
    };
    return {
        _openModal,
        _openModalNotification
    };
};

export default useModal;