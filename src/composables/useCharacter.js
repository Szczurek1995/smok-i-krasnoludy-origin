import store from '@/main.js';

const useCharacter = () => {
    const _searchCharacter = (nameCharacter) => {
        return store.state.arrayCharacters.find(character => character.name === nameCharacter);
    }

    const _characterSelected = () => {
        return store.state.arrayCharacters.find(character => character.selected);
    }

    return {
        _searchCharacter,
        _characterSelected
    }
}

export default useCharacter;