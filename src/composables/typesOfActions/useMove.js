import store from '@/main.js';
import useFields from '@/composables/useFields.js';
const { _selectedField } = useFields();

const useMove = () => {
    const _enablingDisabledFields = () => {
        store.state.arrayFields.forEach((field) => {
            if (field.disabled) field.disabled = false;
            if (field.selected) field.selected = false;
        })
    };

    const _availableFieldsToMove = (type) => {
        const selectedField = _selectedField();
    
        if (!selectedField) {
            // No selected field, enabling disabled fields
            _enablingDisabledFields();
            return;
        }
    
        if (type === 'custom') {
            return;
        }
    
        // Disabling active fields
        store.state.arrayFields.forEach((field) => {
            if (!field.disabled) field.disabled = true;
        });
    
        // Enabling available fields
        selectedField.accessField.forEach((idField) => {
            const field = store.state.arrayFields.find(field => field.id == idField && !field.character);
            if (field) field.disabled = false;
        });
    
        selectedField.disabled = false;
    };

    const _move = async (searchField, type) => {
        const selectedField = _selectedField();

        searchField.character = selectedField.character;
        selectedField.character = '';
        selectedField.selected = false;

        if (type === 'double' && store.state.doubleMove !== 2) {
            searchField.selected = true;

            store.state.doubleMove += 1;
            _availableFieldsToMove();
        } else {
            _enablingDisabledFields();
            store.state.doubleMove = 1;
            store.state.numberOfMoves += 1;
            store.dispatch('changeStep');
        }
    };

    return {
        _move,
        _availableFieldsToMove,
        _enablingDisabledFields
    };
};

export default useMove;