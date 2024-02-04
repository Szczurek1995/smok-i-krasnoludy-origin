import store from '@/main.js';
import useFields from '@/composables/useFields.js';
const { _selectedField, _enablingDisabledFields, _availableFieldsToAction } = useFields();

const useMove = () => {
    const _move = async (searchField, type) => {
        const selectedField = _selectedField();

        searchField.character = selectedField.character;
        selectedField.character = '';
        selectedField.selected = false;

        if (type === 'double' && store.state.doubleMove !== 2) {
            searchField.selected = true;

            store.state.doubleMove += 1;
            _availableFieldsToAction();
        } else {
            _enablingDisabledFields();
            store.state.doubleMove = 1;
            store.state.numberOfMoves += 1;
            store.dispatch('changeStep');
        }
    };

    return {
        _move,
        _enablingDisabledFields
    };
};

export default useMove;