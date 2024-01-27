import store from '@/main.js';

const useActionType = () => {
    const _openModal = async () => {
        return new Promise(function (resolve) {
            let modal = document.querySelector('.game-modal');
            let accept = modal.querySelector('.game-modal__yes');
            let discard = modal.querySelector('.game-modal__no');

            modal.classList.add('active');

            accept.onclick = function () {
                modal.classList.remove('active');
                resolve(true);
            };

            discard.onclick = function () {
                modal.classList.remove('active');
                resolve(false);
            };
        });
    }

    const _defense = () => {
        store.dispatch('setGameMode', 'defense');

        return _openModal().then((defenseConfirm) => {            
            store.dispatch('setGameMode', null);

            return defenseConfirm;
        });
    };

    const _hit = (searchCharacter, type) => {
        store.dispatch('setGameMode', 'attack');

        return _openModal().then((modalAccepted) => {
            if (modalAccepted) {
                return _defense().then((defenseConfirm) => {
                    if (!defenseConfirm) {
                        if (type === 'single') {
                            searchCharacter.life -= 10;
                        } else {
                            searchCharacter.life -= 20;
                        }
                    }
                })
            }
        });
    };

    return {
        _hit
    }
}

export default useActionType;