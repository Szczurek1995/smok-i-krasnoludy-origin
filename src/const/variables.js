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
    { id: '15', name: 'crossbow', type: ['crossbow'], attack: 1, selected: false, chosen: '', disabled: false },
    { id: '16', name: 'crossbow', type: ['crossbow'], attack: 1, selected: false, chosen: '', disabled: false },
    { id: '17', name: 'attack1crossbow', type: ['attack', 'crossbow'], attack: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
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
    { id: '29', name: 'move2crossbow', type: ['crossbow', 'move'], move: 2, attack: 1, selected: false, chosen: '', disabled: false },
    { id: '30', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '31', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '32', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '33', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '34', name: 'movedoubledefense', type: ['move'], doublemove: 1, defense: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '35', name: 'movedoublenet', type: ['move', 'net'], doublemove: 1, net: 1, attackRange: 'short', selected: false, chosen: '', disabled: false },
    { id: '36', name: 'movedoublecrossbow', type: ['crossbow', 'move'], doublemove: 1, attack: 1, selected: false, chosen: '', disabled: false },
    { id: '37', name: 'netdefense', type: ['net'], defense: 1, net: 1, attackRange: 'short', selected: false, chosen: '', disabled: false }
]

const arrayCharacters = [
    { name: 'dwarf1', group: 'dwarves', action: 'crossbow', life: 5, startlife: 5, selected: false, disabled: false },
    { name: 'dwarf2', group: 'dwarves', action: 'net', life: 4, startlife: 4, selected: false, disabled: false },
    { name: 'dwarf3', group: 'dwarves', action: 'eye', life: 6, startlife: 6, selected: false, disabled: false },
    { name: 'dragon', group: 'dragon', action: null, life: 11, startlife: 11, selected: false, disabled: true }
];

const boardRowSizes = [3, 4, 5, 4, 3];
const dragonStartField = 10;
// Double the column coordinate so that staggered rows still use integers.
const hexDirections = [[0, -2], [0, 2], [-1, -1], [-1, 1], [1, -1], [1, 1]];
const boardCoordinates = boardRowSizes.flatMap((size, row) =>
    Array.from({ length: size }, (_, column) => ({ row, column: 2 * column - size + 1 })));
const idByCoordinate = new Map(boardCoordinates.map(({ row, column }, index) => [`${row},${column}`, index + 1]));

const arrayFields = boardCoordinates.map(({ row, column }, index) => {
    const id = index + 1;
    const attackRays = hexDirections.map(([rowStep, columnStep]) => {
        const ray = [];
        for (let distance = 1; ; distance += 1) {
            const nextId = idByCoordinate.get(`${row + distance * rowStep},${column + distance * columnStep}`);
            if (nextId === undefined) break;
            ray.push(nextId);
        }
        return ray;
    }).filter(ray => ray.length);
    const accessFields = attackRays.map(ray => ray[0]);

    return {
        id, row, column, selected: false, accessFields, attackRays,
        character: id === dragonStartField ? 'dragon' : '',
        disabled: id === dragonStartField || accessFields.includes(dragonStartField)
    };
});

export { arrayCharacters, arrayFields, arrayDwarvesCards, arrayDragonCards, boardRowSizes };
