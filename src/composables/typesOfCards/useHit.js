import store from '@/main.js';
import useModal from '@/composables/useModal.js';
import useDefense from '@/composables/typesOfCards/useDefense.js';
import useFields from '@/composables/useFields';

const { _openModalConfirm } = useModal();
const { _defense } = useDefense();
const { _selectedField, _enablingDisabledFields, _searchFieldCharacter } = useFields();

const hitCard = () => {
    const _hit = async (searchCharacter, selectedCard) => {
        store.dispatch('setGameMode', 'attack');

        const selectedField = _selectedField();
        const searchFieldCharacter = _searchFieldCharacter(searchCharacter.name);
        const modalAccepted = await _openModalConfirm();

        if (modalAccepted) {
            const defenseConfirm = await _defense();
            if (!defenseConfirm) {
                if (selectedCard.attack === 1 || selectedCard.doubleattack === 1) {
                    searchCharacter.life -= 1;
                } else if (selectedCard.attack === 2) {
                    searchCharacter.life -= 2;
                } else if (selectedCard.attack === 3) {
                    searchCharacter.life -= 3;
                }

                if (searchCharacter.life <= 0) {
                    searchFieldCharacter.character = '';
                    searchCharacter.life = 0;
                }
            }

            if (selectedField) selectedField.selected = false;
            _enablingDisabledFields();
        }
    };

    return { _hit };
};

export default hitCard;