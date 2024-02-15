import store from '@/main.js';

const useCharacter = () => {
    const _searchCharacter = (nameCharacter) => {
        return store.state.arrayCharacters.find(character => character.name === nameCharacter);
    }

    const _disabledCharacter = () => {
        return store.state.arrayCharacters.filter(character => character.disabled);
    }

    const _selectedCharacter = () => {
        return store.state.arrayCharacters.find(character => character.selected);
    }

    return {
        _searchCharacter,
        _selectedCharacter,
        _disabledCharacter
    }
}

export default useCharacter;