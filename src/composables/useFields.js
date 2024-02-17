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

    const _availableFieldsToCard = (selectedCard) => {
        const selectedField = _selectedField();

        if (!selectedField) {
            _enablingDisabledFields();
            return;
        }

        if (selectedCard.chosen === 'fly') return;

        store.state.arrayFields.forEach(field => field.disabled = true);
        console.log('selectedCard');
        console.log(selectedCard);
        if (selectedCard.chosen === 'attack') {
            let typeFields = 'accessFields';

            if (selectedCard.attackRange === 'long') {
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

    const _changeSelectedField = (field, selectedField) => {
        if (selectedField) {
            selectedField.selected = false;
        }

        if (!selectedField || selectedField.id !== selectedField.id) {
            field.selected = true;
        }
    };

    return {
        _searchField,
        _selectedField,
        _enablingDisabledFields,
        _availableFieldsToCard,
        _searchFieldCharacter,
        _changeSelectedField
    }
}

export default useFields;