const useCharacter = () => {    
    const _searchCharacter = (state, payload) => {
        return state.find(character => character.name == payload);
    }

    const _characterSelected = (state) => {
        return state.find(character => character.selected === true);
    }

    return {
        _searchCharacter,
        _characterSelected
    }
}

export default useCharacter;