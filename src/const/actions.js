const _openModal = async () => {
    return new Promise(function (resolve) {
        let modal = document.querySelector('.game-modal');
        let accept = modal.querySelector('.game-modal__yes');
        let discard = modal.querySelector('.game-modal__no');

        modal.classList.add('active');

        accept.onclick = function () {
            modal.classList.remove('active');
            resolve(1);
        };

        discard.onclick = function () {
            modal.classList.remove('active');
            resolve(0);
        };
    });
}

// const _closeModal = () => {
//     modal.classList.remove('active');
// }

// const _defense = async () => {
//     return _openModal();
// }

const _hitDwarf = async (searchCharacter) => {
    const test = await _openModal();

    if (test) {
        console.log('_hitDwarf');

        searchCharacter.life = searchCharacter.life - 10;
    }
}

const _doubleHitDwarf = (searchCharacter) => {
    for (let i = 0; i < 2; i++) {
        _hitDwarf(searchCharacter);
    }
}

export { _hitDwarf, _doubleHitDwarf }
