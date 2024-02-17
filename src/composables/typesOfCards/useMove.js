import store from '@/main.js';
import useFields from '@/composables/useFields.js';
const { _selectedField, _enablingDisabledFields, _availableFieldsToCard } = useFields();

const useMove = () => {
    const _move = async (searchField, selectedCard) => {
        const selectedField = _selectedField();

        searchField.character = selectedField.character;
        selectedField.character = '';
        selectedField.selected = false;

        if (selectedCard.move > 1 && store.state.doubleMove !== 2) {
            searchField.selected = true;

            store.state.doubleMove += 1;
            _availableFieldsToCard('move', 'double');
        } else {
            _enablingDisabledFields();
            store.state.doubleMove = 1;
            store.state.numberOfMoves += 1;
            store.dispatch('changeStep');
        }
    };

    return {
        _move
    };
};

export default useMove;