const useFields = () => {
    const _searchField = (state, payload) => {
        return state.find(field => field.id == payload);
    }

    const _selectedField = (state) => {
        return state.find(field => field.selected === true);
    }
    
    return {
        _searchField,
        _selectedField
    }
}

export default useFields;