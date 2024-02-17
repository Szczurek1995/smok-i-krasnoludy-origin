import store from '@/main.js';

const useFields = () => {
    const _searchField = (id) => {
        return store.state.arrayFields.find(field => field.id == id);
    }

    const _searchFieldCharacter = (nameCharacter) => {
        return store.state.arrayFields.find(field => field.character == nameCharacter);
    }

    const _selectedField = () => {
        return store.state.arrayFields.find(field => field.selected);
    }

    const _enablingDisabledFields = () => {
        store.state.arrayFields.forEach((field) => {
            if (field.disabled) field.disabled = false;
            if (field.selected) field.selected = false;
        })
    };

    const _availableFieldsToAction = (selectedAction) => {
        const selectedField = _selectedField();

        if (!selectedField) {
            _enablingDisabledFields();
            return;
        }

        if (selectedAction.chosen === 'fly') return;

        store.state.arrayFields.forEach(field => field.disabled = true);

        if (selectedAction.chosen ===  'attack') {
            let typeFields = 'accessFields';

            if (selectedAction.attackRange === 'long') {
                typeFields = 'attackFields';
            }

            selectedField[typeFields].forEach((idField) => {
                const field = store.state.arrayFields.find(field => field.id === idField);
                field.disabled = false;
            });
        } else {
            selectedField.accessFields.forEach((idField) => {
                const field = store.state.arrayFields.find(field => field.id === idField && !field.character);
                if (field) field.disabled = false;
            });
        }

        selectedField.disabled = false;
    };

    return {
        _searchField,
        _selectedField,
        _enablingDisabledFields,
        _availableFieldsToAction,
        _searchFieldCharacter
    }
}

export default useFields;