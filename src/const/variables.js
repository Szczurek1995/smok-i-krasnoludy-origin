const roundInfo = [
    { info: 'Wybierz krasnoluda, a następnie umieść na jasnych polach planszy.' },
    { info: '- Zaczyna <span style="color: #cb0000;">SMOK</span>, ma tylko <span style="color: #cb0000;">jeden ruch</span> w pierwszej rundzie <br> - <span style="color: #cb0000;">KRASNOLUDY</span> mają <span style="color: #cb0000;">dwa ruchy</span>' },
    { info: '- Dwa ruchy na przemian' },
    { info: '1. Wybierz kartę.<br> 2. Wybierz bohatera którym chcesz wykonać akcję, a następnie: <br> - Jeśli chcesz się przemieścić wybierz dostępne miejsce na planszy<br> - Jeśli chcesz zatakować wybierz oponenta w zasięgu ataku' }
];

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

const arrayDragonCards = [
    { id: '0', name: 'move2attack2', type: ['attack', 'move'], move: 2, attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '1', name: 'move1', type: ['move'], move: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '2', name: 'move2', type: ['move'], move: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '3', name: 'move2', type: ['move'], move: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '4', name: 'fly', type: ['fly'], fly: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '5', name: 'fly', type: ['fly'], fly: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '6', name: 'fly', type: ['fly'], fly: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '7', name: 'fly', type: ['fly'], fly: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '8', name: 'fly', type: ['fly'], fly: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '9', name: 'attack3', type: ['attack'], attack: 3, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '10', name: 'attack3', type: ['attack'], attack: 3, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '11', name: 'attack3', type: ['attack'], attack: 3, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '12', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '13', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '14', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '15', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '16', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '17', name: 'fire1', type: ['attack'], attack: 1, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '18', name: 'fire1', type: ['attack'], attack: 1, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '19', name: 'fire2', type: ['attack'], attack: 2, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '20', name: 'fire2', type: ['attack'], attack: 2, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '21', name: 'fire2', type: ['attack'], attack: 2, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '22', name: 'move1attack2', type: ['attack', 'move'], move: 1, attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '23', name: 'move1attack2', type: ['attack', 'move'], move: 1, attack: 2, elected: false, chosen: '', disabled: false },
    { id: '24', name: 'move1attack2', type: ['attack', 'move'], move: 1, attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '25', name: 'move1attack2', type: ['attack', 'move'], move: 1, attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '26', name: 'move1attack2', type: ['attack', 'move'], move: 1, attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '27', name: 'move1attack2', type: ['attack', 'move'], move: 1, attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '28', name: 'move1defense', type: ['move'], move: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '29', name: 'move1defense', type: ['move'], move: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '30', name: 'move1defense', type: ['move'], move: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '31', name: 'move2attack1', type: ['attack', 'move'], move: 2, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '32', name: 'move2attack1', type: ['attack', 'move'], move: 2, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '33', name: 'move2attack1', type: ['attack', 'move'], move: 2, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '34', name: 'move2attack1', type: ['attack', 'move'], move: 2, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '35', name: 'move2attack1', type: ['attack', 'move'], move: 2, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '36', name: 'move2attack1', type: ['attack', 'move'], move: 2, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '37', name: 'move2attack1', type: ['attack', 'move'], move: 2, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false }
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

const arrayDwarvesCards = [
    { id: '0', name: 'net', type: ['net'], net: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '1', name: 'move2dwarves', type: ['move'], doublemove: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '2', name: 'move2dwarves', type: ['move'], doublemove: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '3', name: 'attack1', type: ['attack'], attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '4', name: 'attack2', type: ['attack'], attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '5', name: 'attack2', type: ['attack'], attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '6', name: 'attack2', type: ['attack'], attack: 2, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '7', name: 'attackdouble', type: ['attack'], doubleattack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '8', name: 'attackdouble', type: ['attack'], doubleattack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '9', name: 'attackdouble', type: ['attack'], doubleattack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '10', name: 'attackdouble', type: ['attack'], doubleattack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '11', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '12', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '13', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '14', name: 'defense', type: ['defense'], defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '15', name: 'crossbow', type: ['attack'], attack: 1, crossbow: 1, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '16', name: 'crossbow', type: ['attack'], attack: 1, crossbow: 1, attackRange: 'long', selected: false, chosen: '', disabled: false },
    // id:17 - attackRange zmienić na tablicę, dwie różne długości ataku
    { id: '17', name: 'attack1crossbow', type: ['attack'], attack: 1, crossbow: 1, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '18', name: 'move1attack1', type: ['attack', 'move'], move: 1, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '19', name: 'move1attack1', type: ['attack', 'move'], move: 1, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '20', name: 'move1attack1', type: ['attack', 'move'], move: 1, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '21', name: 'move1attack1', type: ['attack', 'move'], move: 1, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '22', name: 'move1attack1', type: ['attack', 'move'], move: 1, attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '23', name: 'move1defense', type: ['move'], move: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '24', name: 'move1defense', type: ['move'], move: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '25', name: 'move2defense', type: ['move'], move: 2, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '26', name: 'move2defense', type: ['move'], move: 2, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '27', name: 'move2defense', type: ['move'], move: 2, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '28', name: 'move2defense', type: ['move'], move: 2, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '29', name: 'move2crossbow', type: ['attack', 'move'], move: 2, attack: 1, crossbow: 1, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '30', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '31', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '32', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '33', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '34', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '35', name: 'movedoublenet', type: ['move', 'net'], doublemove: 1, net: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '36', name: 'movedoublecrossbow', type: ['attack', 'move'], doublemove: 1, attack: 1, crossbow: 1, attackRange: 'long', selected: false, chosen: '', disabled: false },
    { id: '37', name: 'netdefense', type: ['net'], defense: 1, net: 1, attackRange: 'short', selected: false, chosen: '', disabled: false }
]

const arrayCharacters = [
    { name: 'dwarf1', group: 'dwarves', action: 'crossbow', life: 5, startlife: 5, selected: false, disabled: false },
    { name: 'dwarf2', group: 'dwarves', action: 'net', life: 4, startlife: 4, selected: false, disabled: false },
    { name: 'dwarf3', group: 'dwarves', action: 'eye', life: 6, startlife: 6, selected: false, disabled: false },
    { name: 'dragon', group: 'dragon', action: null, life: 11, startlife: 11, selected: false, disabled: true }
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
    { id: 11, character: '', selected: false, disabled: true, accessFields: [6, 7, 10, 12, 15, 16], attackFields: [2, 6, 7, 8, 9, 10, 12, 15, 16, 18, 19] },
    { id: 12, character: '', selected: false, disabled: false, accessFields: [7, 11, 16], attackFields: [8, 9, 10, 11, 3, 7, 16, 19] },
    { id: 13, character: '', selected: false, disabled: false, accessFields: [8, 9, 14, 17], attackFields: [8, 17, 14, 15, 16, 9, 5, 2] },
    { id: 14, character: '', selected: false, disabled: true, accessFields: [9, 10, 13, 15, 17, 18], attackFields: [4, 9, 18, 13, 15, 16, 3, 6, 10, 17] },
    { id: 15, character: '', selected: false, disabled: true, accessFields: [10, 11, 14, 16, 18, 19], attackFields: [13, 14, 16, 7, 11, 18, 1, 5, 10, 19] },
    { id: 16, character: '', selected: false, disabled: false, accessFields: [11, 12, 15, 19], attackFields: [13, 14, 15, 12, 19, 2, 6, 11] },
    { id: 17, character: '', selected: false, disabled: false, accessFields: [13, 14, 18], attackFields: [3, 6, 10, 14, 8, 13, 18, 19] },
    { id: 18, character: '', selected: false, disabled: false, accessFields: [14, 15, 17, 19], attackFields: [17, 19, 4, 9, 14, 7, 11, 15] },
    { id: 19, character: '', selected: false, disabled: false, accessFields: [15, 16, 18], attackFields: [12, 16, 17, 18, 1, 5, 10, 15] }
];

export { roundInfo, arrayCharacters, arrayFields, arrayDwarvesCards, arrayDragonCards };