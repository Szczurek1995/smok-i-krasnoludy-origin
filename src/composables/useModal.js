const useModal = () => {
    const _openModalConfirm = () => {
        return new Promise((resolve) => {
            const modal = document.querySelector('#game-modal-action');
            const close = modal.querySelector('.close');
            const accept = modal.querySelector('.accept');
            const discard = modal.querySelector('.cancel');

            modal.classList.add('active');

            const handleAction = (actionResult) => {
                modal.classList.remove('active');
                resolve(actionResult);
            };

            const handleAccept = () => handleAction(true);
            const handleDiscard = () => handleAction(false);

            accept.addEventListener('click', handleAccept);
            discard.addEventListener('click', handleDiscard);
            if (close) close.addEventListener('click', handleDiscard);

            const cleanup = () => {
                accept.removeEventListener('click', handleAccept);
                discard.removeEventListener('click', handleDiscard);
                if (close) close.removeEventListener('click', handleDiscard);
            };

            modal.addEventListener('animationend', cleanup);
        });
    };

    const _openModalNotification = () => {
        let timeout = null;
        const modal = document.querySelector('#game-modal-notification');
        const close = modal.querySelector('.close');

        const handleClose = () => {
            modal.classList.remove('active');
            close.removeEventListener('click', handleClose);
            clearTimeout(timeout);
        };

        timeout = setTimeout(handleClose, 1500);

        modal.classList.add('active');

        close.addEventListener('click', handleClose);
    };
    return {
        _openModalConfirm,
        _openModalNotification
    };
};

export default useModal;