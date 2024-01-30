import store from '@/main.js';

const useFields = () => {
    const _searchField = (id) => {
        return store.state.arrayFields.find(field => field.id == id);
    }

    const _selectedField = () => {
        return store.state.arrayFields.find(field => field.selected);
    }

    return {
        _searchField,
        _selectedField
    }
}

export default useFields;