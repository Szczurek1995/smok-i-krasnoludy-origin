const roundInfo = [
    { round: 0, info: "Wybierz krasnoluda, a następnie umieść go na planszy." },
    { round: 1, info: "- Zaczyna SMOK, ma tylko jeden ruch w pierwszej rundzie <br> - KRASNOLUDY mają dwa ruchy" },
    { round: 2, info: "Dwa ruchy na przemian" }
];

const arrayCharacters = [
    { name: 'dwarf1', life: 100, selected: false, disabled: false },
    { name: 'dwarf2', life: 100, selected: false, disabled: false },
    { name: 'dwarf3', life: 100, selected: false, disabled: false },
    { name: 'dragon', life: 100, selected: false, disabled: false }
];

const arrayFields = [
    { id: '1', character: '', disabled: false, accessField: [2, 4, 5] },
    { id: '2', character: '', disabled: false, accessField: [1, 3, 5, 6] },
    { id: '3', character: '', disabled: false, accessField: [2, 6, 7] },
    { id: '4', character: '', disabled: false, accessField: [1, 5, 8, 9] },
    { id: '5', character: '', disabled: true, accessField: [1, 2, 4, 6, 9, 10] },
    { id: '6', character: '', disabled: true, accessField: [2, 3, 5, 7, 10, 11] },
    { id: '7', character: '', disabled: false, accessField: [3, 6, 11, 12] },
    { id: '8', character: '', disabled: false, accessField: [4, 9, 13] },
    { id: '9', character: '', disabled: true, accessField: [4, 5, 8, 10, 13, 14] },
    { id: '10', character: 'dragon', disabled: true, accessField: [5, 6, 9, 11, 14, 15] },
    { id: '11', character: '', disabled: true, accessField: [6, 7, 10, 12, 15, 16] },
    { id: '12', character: '', disabled: false, accessField: [7, 11, 16] },
    { id: '13', character: '', disabled: false, accessField: [8, 9, 14, 17] },
    { id: '14', character: '', disabled: true, accessField: [9, 10, 13, 15, 17, 18] },
    { id: '15', character: '', disabled: true, accessField: [10, 11, 14, 16, 18, 19] },
    { id: '16', character: '', disabled: false, accessField: [11, 12, 15, 19] },
    { id: '17', character: '', disabled: false, accessField: [13, 14, 18] },
    { id: '18', character: '', disabled: false, accessField: [14, 15, 17, 19] },
    { id: '19', character: '', disabled: false, accessField: [15, 16, 18] }
];

const dwarfsActions = [
    { name: 'single-move', descritpion: 'Przesunięcie o jedno pole', selected: false },
    { name: 'double-move', descritpion: 'Przesunięcie o dwa pola', selected: false },
    { name: 'single-hit', descritpion: 'Pojedyncze uderzenie', selected: false },
    { name: 'double-hit', descritpion: 'Podwójne uderzenie', selected: false }
]

const dragonActions = [
    { name: 'custom-move', descritpion: 'Leć w dowolne miejsce', selected: false },
    { name: 'single-move', descritpion: 'Przesunięcie o jedno pole', selected: false },
    { name: 'double-move', descritpion: 'Przesunięcie o dwa pola', selected: false },
    { name: 'single-hit', descritpion: 'Pojedyncze uderzenie', selected: false },
    { name: 'double-hit', descritpion: 'Podwójne uderzenie', selected: false }
]

export { roundInfo, arrayCharacters, arrayFields, dwarfsActions, dragonActions };