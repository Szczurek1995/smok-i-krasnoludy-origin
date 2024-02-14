// 38 kart smoka
//Ruch smoka - o 1 pole - 1 / o 2 pola - 2
//Latanie - 5
//Atak smoka - za 3 - 3 
//Obrona - 5
//Zianie ogniem - za 1 - 2 / za 2 - 3 

// Multikarty
// Atak za 2 i ruch o 1 pole - 6
// Atak za 1 i ruch o 2 pola - 7
// Atak za 2 i ruch o 2 pola - 1
// Ruch o 1 pole i obrona - 3

const arrayDragonActions = [
    { id: '0', name: 'move2attack2', type: ['attack', 'move'], move: 2, fly: 0, attack: 2, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '1', name: 'move1', type: ['move'], move: 1, fly: 0, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '2', name: 'move2', type: ['move'], move: 2, fly: 0, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '3', name: 'move2', type: ['move'], move: 2, fly: 0, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '4', name: 'fly', type: ['fly'], move: 0, fly: 1, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '5', name: 'fly', type: ['fly'], move: 0, fly: 1, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '6', name: 'fly', type: ['fly'], move: 0, fly: 1, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '7', name: 'fly', type: ['fly'], move: 0, fly: 1, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '8', name: 'fly', type: ['fly'], move: 0, fly: 1, attack: 0, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '9', name: 'attack3', type: ['attack'], move: 0, fly: 0, attack: 3, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '10', name: 'attack3', type: ['attack'], move: 0, fly: 0, attack: 3, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '11', name: 'attack3', type: ['attack'], move: 0, fly: 0, attack: 3, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '12', name: 'defense', type: ['defense'], move: 0, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '13', name: 'defense', type: ['defense'], move: 0, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '14', name: 'defense', type: ['defense'], move: 0, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '15', name: 'defense', type: ['defense'], move: 0, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '16', name: 'defense', type: ['defense'], move: 0, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '17', name: 'fire1', type: ['attack'], move: 0, fly: 0, attack: 1, defense: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '18', name: 'fire1', type: ['attack'], move: 0, fly: 0, attack: 1, defense: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '19', name: 'fire2', type: ['attack'], move: 0, fly: 0, attack: 2, defense: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '20', name: 'fire2', type: ['attack'], move: 0, fly: 0, attack: 2, defense: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '21', name: 'fire2', type: ['attack'], move: 0, fly: 0, attack: 2, defense: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '22', name: 'move1attack2', type: ['attack', 'move'], move: 1, fly: 0, attack: 2, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '23', name: 'move1attack2', type: ['attack', 'move'], move: 1, fly: 0, attack: 2, defense: 0, elected: false, chosen: '' },
    { id: '24', name: 'move1attack2', type: ['attack', 'move'], move: 1, fly: 0, attack: 2, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '25', name: 'move1attack2', type: ['attack', 'move'], move: 1, fly: 0, attack: 2, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '26', name: 'move1attack2', type: ['attack', 'move'], move: 1, fly: 0, attack: 2, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '27', name: 'move1attack2', type: ['attack', 'move'], move: 1, fly: 0, attack: 2, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '28', name: 'move1defense', type: ['move', 'defense'], move: 1, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '29', name: 'move1defense', type: ['move', 'defense'], move: 1, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '30', name: 'move1defense', type: ['move', 'defense'], move: 1, fly: 0, attack: 0, defense: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '31', name: 'move2attack1', type: ['attack', 'move'], move: 2, fly: 0, attack: 1, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '32', name: 'move2attack1', type: ['attack', 'move'], move: 2, fly: 0, attack: 1, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '33', name: 'move2attack1', type: ['attack', 'move'], move: 2, fly: 0, attack: 1, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '34', name: 'move2attack1', type: ['attack', 'move'], move: 2, fly: 0, attack: 1, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '35', name: 'move2attack1', type: ['attack', 'move'], move: 2, fly: 0, attack: 1, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '36', name: 'move2attack1', type: ['attack', 'move'], move: 2, fly: 0, attack: 1, defense: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '37', name: 'move2attack1', type: ['attack', 'move'], move: 2, fly: 0, attack: 1, defense: 0, attackRange: 'short', selected: false, chosen: '' }
]

// 38 kart krasnoludów
//Symbole na kartach krasnoludów:
//Ruch 1 krasnoluda - wszystkie w multi
//Ruch 2 krasnoludów - za 1 - 2
//Atak 1 krasnoluda - za 1 - 1 / za 2 - 3
//Atak 2 krasnoludów - za 1 - 4
//Obrona - 4
//Strzał z kuszy - za 1 - 2
//Sieć - 1

//Multikarty
//Atak za 1 i kusza - 1
//Ruch krasnoluda za 1 i atak za 1 - 5
//Ruch krasnoluda za 1 i obrona - 2
//Ruch krasnoluda za 2 i obrona - 5
//Ruch krasnoluda za 2 i kusza - 1
//Ruch dwóch krasnoludów za 1 i obrona - 4
//Ruch dwóch krasnoludów za 1 i sieć - 1
//Ruch dwóch krasnoludów za 1 i kusza- 1
//Sieć i obrona - 1

const arrayDwarvesActions = [
    { id: '0', name: 'net', type: ['net'], move: 0, doublemove: 0, attack: 0, doubleattack: 0, defense: 0, net: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '1', name: 'move2dwarves', type: ['move'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '2', name: 'move2dwarves', type: ['move'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '3', name: 'attack1', type: ['attack'], move: 0, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '4', name: 'attack2', type: ['attack'], move: 0, doublemove: 0, attack: 2, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '5', name: 'attack2', type: ['attack'], move: 0, doublemove: 0, attack: 2, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '6', name: 'attack2', type: ['attack'], move: 0, doublemove: 0, attack: 2, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '7', name: 'attackdouble', type: ['attack'], move: 0, doublemove: 0, attack: 0, doubleattack: 1, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '8', name: 'attackdouble', type: ['attack'], move: 0, doublemove: 0, attack: 0, doubleattack: 1, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '9', name: 'attackdouble', type: ['attack'], move: 0, doublemove: 0, attack: 0, doubleattack: 1, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '10', name: 'attackdouble', type: ['attack'], move: 0, doublemove: 0, attack: 0, doubleattack: 1, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '11', name: 'defense', type: ['defense'], move: 0, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '12', name: 'defense', type: ['defense'], move: 0, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '13', name: 'defense', type: ['defense'], move: 0, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '14', name: 'defense', type: ['defense'], move: 0, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '15', name: 'crossbow', type: ['attack'], move: 0, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '16', name: 'crossbow', type: ['attack'], move: 0, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '17', name: 'attack1crossbow', type: ['attack'], move: 0, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '18', name: 'move1attack1', type: ['attack', 'move'], move: 1, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '19', name: 'move1attack1', type: ['attack', 'move'], move: 1, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '20', name: 'move1attack1', type: ['attack', 'move'], move: 1, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '21', name: 'move1attack1', type: ['attack', 'move'], move: 1, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '22', name: 'move1attack1', type: ['attack', 'move'], move: 1, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '23', name: 'move1defense', type: ['move', 'defense'], move: 1, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '24', name: 'move1defense', type: ['move', 'defense'], move: 1, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '25', name: 'move2defense', type: ['move', 'defense'], move: 2, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '26', name: 'move2defense', type: ['move', 'defense'], move: 2, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '27', name: 'move2defense', type: ['move', 'defense'], move: 2, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '28', name: 'move2defense', type: ['move', 'defense'], move: 2, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '29', name: 'move2defense', type: ['move', 'defense'], move: 2, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '30', name: 'move2crossbow', type: ['attack', 'move'], move: 2, doublemove: 0, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '31', name: 'movedoubledefense', type: ['move', 'defense'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '32', name: 'movedoubledefense', type: ['move', 'defense'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '33', name: 'movedoubledefense', type: ['move', 'defense'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '34', name: 'movedoubledefense', type: ['move', 'defense'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '35', name: 'movedoubledefense', type: ['move', 'defense'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 1, net: 0, attackRange: 'short', selected: false, chosen: '' },
    { id: '36', name: 'movedoublenet', type: ['move', 'net'], move: 0, doublemove: 1, attack: 0, doubleattack: 0, defense: 0, net: 1, attackRange: 'short', selected: false, chosen: '' },
    { id: '37', name: 'movedoublecrossbow', type: ['attack', 'move'], move: 0, doublemove: 1, attack: 1, doubleattack: 0, defense: 0, net: 0, attackRange: 'long', selected: false, chosen: '' },
    { id: '38', name: 'netdefense', type: ['net', 'defense'], move: 0, doublemove: 0, attack: 0, doubleattack: 0, defense: 1, net: 1, attackRange: 'short', selected: false, chosen: '' }
]

const roundInfo = [
    { round: 0, info: 'Wybierz krasnoluda, a następnie umieść na jasnych polach planszy.' },
    { round: 1, info: '- Zaczyna SMOK, ma tylko jeden ruch w pierwszej rundzie <br> - KRASNOLUDY mają dwa ruchy' },
    { round: 2, info: '- Dwa ruchy na przemian' }
];

const arrayCharacters = [
    { name: 'dwarf1', group: 'dwarves', life: 5, startlife: 5, selected: false, disabled: false },
    { name: 'dwarf2', group: 'dwarves', life: 4, startlife: 4, selected: false, disabled: false },
    { name: 'dwarf3', group: 'dwarves', life: 6, startlife: 6, selected: false, disabled: false },
    { name: 'dragon', group: 'dragon', life: 11, startlife: 11, selected: false, disabled: true }
];

const arrayFields = [
    { id: 1, character: '', selected: false, disabled: false, accessFields: [2, 4, 5], attackFields: [2, 3, 4, 8, 5, 10, 15, 19] },
    { id: 2, character: '', selected: false, disabled: false, accessFields: [1, 3, 5, 6], attackFields: [1, 3, 5, 9, 13, 6, 11, 16] },
    { id: 3, character: '', selected: false, disabled: false, accessFields: [2, 6, 7], attackFields: [1, 2, 6, 10, 14, 17, 7, 12] },
    { id: 4, character: '', selected: false, disabled: false, accessFields: [1, 5, 8, 9], attackFields: [1, 8, 5, 6, 7, 9, 14, 18] },
    { id: 5, character: '', selected: false, disabled: true, accessFields: [1, 2, 4, 6, 9, 10], attackFields: [1, 2, 4, 6, 7, 10, 15, 19, 9, 13] },
    { id: 6, character: '', selected: false, disabled: true, accessFields: [2, 3, 5, 7, 10, 11], attackFields: [2, 3, 4, 5, 7, 10, 14, 17, 11, 16] },
    { id: 7, character: '', selected: false, disabled: false, accessFields: [3, 6, 11, 12], attackFields: [3, 12, 4, 5, 6, 11, 15, 18] },
    { id: 8, character: '', selected: false, disabled: false, accessFields: [4, 9, 13], attackFields: [1, 4, 13, 17, 9, 10, 11, 12] },
    { id: 9, character: '', selected: false, disabled: true, accessFields: [4, 5, 8, 10, 13, 14], attackFields: [8, 4, 13, 10, 11, 12, 14, 18] },
    { id: 10, character: 'dragon', selected: false, disabled: true, accessFields: [5, 6, 9, 11, 14, 15], attackFields: [8, 9, 11, 12, 1, 5, 19, 15, 3, 6, 14, 17] },
    { id: 11, character: '', selected: false, disabled: true, accessFields: [6, 7, 10, 12, 15, 16], attackFields: [8, 9, 10, 14, 8, 13, 18, 19] },
    { id: 12, character: '', selected: false, disabled: false, accessFields: [7, 11, 16], attackFields: [8, 9, 10, 11, 3, 7, 16, 19] },
    { id: 13, character: '', selected: false, disabled: false, accessFields: [8, 9, 14, 17], attackFields: [8, 17, 14, 15, 16, 9, 5, 2] },
    { id: 14, character: '', selected: false, disabled: true, accessFields: [9, 10, 13, 15, 17, 18], attackFields: [4, 9, 18, 13, 15, 16, 3, 6, 10, 17] },
    { id: 15, character: '', selected: false, disabled: true, accessFields: [10, 11, 14, 16, 18, 19], attackFields: [13, 14, 16, 7, 11, 18, 1, 5, 10, 19] },
    { id: 16, character: '', selected: false, disabled: false, accessFields: [11, 12, 15, 19], attackFields: [12, 19, 2, 6, 11] },
    { id: 17, character: '', selected: false, disabled: false, accessFields: [13, 14, 18], attackFields: [3, 6, 10, 14, 8, 13, 19, 19] },
    { id: 18, character: '', selected: false, disabled: false, accessFields: [14, 15, 17, 19], attackFields: [17, 19, 4, 9, 14, 7, 11, 15] },
    { id: 19, character: '', selected: false, disabled: false, accessFields: [15, 16, 18], attackFields: [12, 16, 17, 18, 1, 5, 10, 15] }
];

// const arrayDwarvesActions = [
//     { id: '', name: 'single-move', group: 'move', type: 'single', descritpion: 'Przesunięcie<br> o jedno pole', selected: false, character: 'dwarves' },
//     { id: '', name: 'double-move', group: 'move', type: 'double', descritpion: 'Przesunięcie<br> o dwa pola', selected: false, character: 'dwarves' },
//     { id: '', name: 'single-hit', group: 'attack', type: 'single', descritpion: 'Pojedyncze uderzenie', selected: false, character: 'dwarves' },
//     { id: '', name: 'double-hit', group: 'attack', type: 'double', descritpion: 'Podwójne uderzenie', selected: false, character: 'dwarves' }
// ]

// const arrayDragonActions = [
//     { id: '', name: 'custom-move', group: 'move', type: 'custom', descritpion: 'Leć w dowolne miejsce', selected: false, character: 'dragon' },
//     { id: '', name: 'single-move', group: 'move', type: 'single', descritpion: 'Przesunięcie<br> o jedno pole', selected: false, character: 'dragon' },
//     { id: '', name: 'double-move', group: 'move', type: 'double', descritpion: 'Przesunięcie<br> o dwa pola', selected: false, character: 'dragon' },
//     { id: '', name: 'single-hit', group: 'attack', type: 'single', descritpion: 'Pojedyncze uderzenie', selected: false, character: 'dragon' },
//     { id: '', name: 'double-hit', group: 'attack', type: 'double', descritpion: 'Podwójne uderzenie', selected: false, character: 'dragon' }
// ]

export { roundInfo, arrayCharacters, arrayFields, arrayDwarvesActions, arrayDragonActions };