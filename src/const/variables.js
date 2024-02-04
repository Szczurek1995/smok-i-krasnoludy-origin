// 38 kart smoka
// 38 kart krasnoludów

const roundInfo = [
    { round: 0, info: 'Wybierz krasnoluda, a następnie umieść na jasnych polach planszy.' },
    { round: 1, info: '- Zaczyna SMOK, ma tylko jeden ruch w pierwszej rundzie <br> - KRASNOLUDY mają dwa ruchy' },
    { round: 2, info: '- Dwa ruchy na przemian' }
];

const arrayCharacters = [
    { name: 'dwarf1', group: 'dwarves', life: 100, selected: false, disabled: false },
    { name: 'dwarf2', group: 'dwarves', life: 100, selected: false, disabled: false },
    { name: 'dwarf3', group: 'dwarves', life: 100, selected: false, disabled: false },
    { name: 'dragon', group: 'dragon', life: 100, selected: false, disabled: true }
];

const arrayFields = [
    // { id: 1, character: 'dwarf1', selected: false, disabled: false, accessField: [2, 4, 5] },
    { id: 1, character: '', selected: false, disabled: false, accessField: [2, 4, 5] },
    // { id: 2, character: 'dwarf2', selected: false, disabled: false, accessField: [1, 3, 5, 6] },
    { id: 2, character: '', selected: false, disabled: false, accessField: [1, 3, 5, 6] },
    // { id: 3, character: 'dwarf3', selected: false, disabled: false, accessField: [2, 6, 7] },
    { id: 3, character: '', selected: false, disabled: false, accessField: [2, 6, 7] },
    { id: 4, character: '', selected: false, disabled: false, accessField: [1, 5, 8, 9] },
    { id: 5, character: '', selected: false, disabled: true, accessField: [1, 2, 4, 6, 9, 10] },
    { id: 6, character: '', selected: false, disabled: true, accessField: [2, 3, 5, 7, 10, 11] },
    { id: 7, character: '', selected: false, disabled: false, accessField: [3, 6, 11, 12] },
    { id: 8, character: '', selected: false, disabled: false, accessField: [4, 9, 13] },
    { id: 9, character: '', selected: false, disabled: true, accessField: [4, 5, 8, 10, 13, 14] },
    { id: 10, character: 'dragon', selected: false, disabled: true, accessField: [5, 6, 9, 11, 14, 15] },
    { id: 11, character: '', selected: false, disabled: true, accessField: [6, 7, 10, 12, 15, 16] },
    { id: 12, character: '', selected: false, disabled: false, accessField: [7, 11, 16] },
    { id: 13, character: '', selected: false, disabled: false, accessField: [8, 9, 14, 17] },
    { id: 14, character: '', selected: false, disabled: true, accessField: [9, 10, 13, 15, 17, 18] },
    { id: 15, character: '', selected: false, disabled: true, accessField: [10, 11, 14, 16, 18, 19] },
    { id: 16, character: '', selected: false, disabled: false, accessField: [11, 12, 15, 19] },
    { id: 17, character: '', selected: false, disabled: false, accessField: [13, 14, 18] },
    { id: 18, character: '', selected: false, disabled: false, accessField: [14, 15, 17, 19] },
    { id: 19, character: '', selected: false, disabled: false, accessField: [15, 16, 18] }
];

const arrayDwarvesActions = [
    { name: 'single-move', group: 'move', type: 'single', descritpion: 'Przesunięcie<br> o jedno pole', selected: false, character: 'dwarves' },
    { name: 'double-move', group: 'move', type: 'double', descritpion: 'Przesunięcie<br> o dwa pola', selected: false, character: 'dwarves' },
    { name: 'single-hit', group: 'attack', type: 'single', descritpion: 'Pojedyncze uderzenie', selected: false, character: 'dwarves' },
    { name: 'double-hit', group: 'attack', type: 'double', descritpion: 'Podwójne uderzenie', selected: false, character: 'dwarves' }
]

const arrayDragonActions = [
    { name: 'custom-move', group: 'move', type: 'custom', descritpion: 'Leć w dowolne miejsce', selected: false, character: 'dragon' },
    { name: 'single-move', group: 'move', type: 'single', descritpion: 'Przesunięcie<br> o jedno pole', selected: false, character: 'dragon' },
    { name: 'double-move', group: 'move', type: 'double', descritpion: 'Przesunięcie<br> o dwa pola', selected: false, character: 'dragon' },
    { name: 'single-hit', group: 'attack', type: 'single', descritpion: 'Pojedyncze uderzenie', selected: false, character: 'dragon' },
    { name: 'double-hit', group: 'attack', type: 'double', descritpion: 'Podwójne uderzenie', selected: false, character: 'dragon' }
]

export { roundInfo, arrayCharacters, arrayFields, arrayDwarvesActions, arrayDragonActions };