export const findCharacter = (state, name) => state.arrayCharacters.find(character => character.name === name);

export const findSelectedCharacter = (state) => state.arrayCharacters.find(character => character.selected);

export const getUnplacedDwarves = (state) => state.arrayCharacters.filter(character =>
    character.group === 'dwarves' && !character.disabled);

export const selectCharacter = (state, character) => {
    const selected = findSelectedCharacter(state);
    if (selected) selected.selected = false;
    if (selected !== character) character.selected = true;
};
