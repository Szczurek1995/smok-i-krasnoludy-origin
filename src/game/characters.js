export const characterLabels = { dwarf1: 'Kusznik', dwarf2: 'Sieciarz', dwarf3: 'Zwiadowca', dragon: 'Smok' };

export const findCharacter = (state, name) => state.arrayCharacters.find(character => character.name === name);

export const findSelectedCharacter = (state) => state.arrayCharacters.find(character => character.selected);

export const selectCharacter = (state, character) => {
    const selected = findSelectedCharacter(state);
    if (selected) selected.selected = false;
    if (selected !== character) character.selected = true;
};
