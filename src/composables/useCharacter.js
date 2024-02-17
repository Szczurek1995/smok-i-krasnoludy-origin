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

    const _changeSelectedCharacter = (character) => {
        const searchCharacter = _searchCharacter(character);
        const selectedCharacter = _selectedCharacter();

        if (selectedCharacter) {
            selectedCharacter.selected = false;
        }
    
        if (!selectedCharacter || selectedCharacter.name !== searchCharacter.name) {
            searchCharacter.selected = true;
        }
    };

    return {
        _searchCharacter,
        _selectedCharacter,
        _disabledCharacter,
        _changeSelectedCharacter
    }
}

export default useCharacter;