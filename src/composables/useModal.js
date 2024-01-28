const useModal = () => {
    const _openModal = () => {
        return new Promise((resolve) => {
            const modal = document.querySelector('.game-modal');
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

            const cleanup = () => {
                accept.removeEventListener('click', handleAccept);
                discard.removeEventListener('click', handleDiscard);
            };

            modal.addEventListener('animationend', cleanup);
        });
    };

    return {
        _openModal
    };
};

export default useModal;