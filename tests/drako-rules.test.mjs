import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { describe, test as nodeTest } from 'node:test';
import { createPinia } from 'pinia';

// Resolve the Vite alias when running directly in Node.
const sourceRoot = new URL('../src/', import.meta.url);
registerHooks({
    resolve(specifier, context, nextResolve) {
        const source = specifier.startsWith('@/') ? new URL(specifier.slice(2), sourceRoot).href : specifier;
        return nextResolve(source, context);
    }
});

const { useGameStore } = await import('../src/store/game.js');
const { getAvailableCards } = await import('../src/game/cards.js');
const { getAvailableDragonActions, isDragonCardBlocked } = await import('../src/game/cardRules.js');
const { getGameHint } = await import('../src/ui/gameHints.js');

function newGame() {
    return useGameStore(createPinia());
}

function card(game, group, id) {
    const deck = group === 'dragon' ? game.allDragonCards : game.allDwarvesCards;
    const result = deck.find(entry => entry.id === String(id));
    assert.ok(result, `Nie ma karty ${group}:${id} w talii testowej`);
    return result;
}

function hand(game, group, ids) {
    game[`${group}Cards`] = ids.map(id => card(game, group, id));
}

function position({
    turn = 'dragon', round = 2, dragon = [1], dwarves = [3], squares = [10, 8, 12, 17]
} = {}) {
    const game = newGame();
    const names = ['dragon', 'dwarf1', 'dwarf2', 'dwarf3'];
    for (const field of game.arrayFields) {
        field.character = names[squares.indexOf(field.id)] ?? '';
        field.disabled = false;
    }
    hand(game, 'dragon', dragon);
    hand(game, 'dwarves', dwarves);
    game.round = round;
    game.activeSide = turn;
    return game;
}

function placeDwarves(game) {
    for (const [name, field] of [['dwarf1', 8], ['dwarf2', 12], ['dwarf3', 17]]) {
        game.setPositionCharacter(name);
        game.cardField(field);
    }
    game.confirmSetup();
}

function available(game, group) {
    const deck = group === 'dragon' ? game.allDragonCards : game.allDwarvesCards;
    return getAvailableCards(deck, game[`${group}Cards`]);
}

function exhaustDeck(game, group, keep = []) {
    for (const entry of available(game, group)) {
        if (!keep.includes(Number(entry.id))) entry.disabled = true;
    }
}

function select(game, id, chosen) {
    const character = game.activeSide;
    game.selectCard({ id: String(id), character, chosen });
}

function fieldOf(game, character) {
    return game.arrayFields.find(field => field.character === character)?.id;
}

function startAttack(game, target) {
    game.cardField(target);
    assert.equal(game.combatPrompt?.stage, 'attack', `Gra nie pozwala zaatakować pola ${target}`);
    game.confirmAttack(true);
}

function attack(game, target, defenses = []) {
    startAttack(game, target);
    let prompt = 0;
    while (game.combatPrompt?.stage === 'defense') {
        const id = defenses[prompt++];
        if (id != null) {
            assert.ok(game.combatPrompt.defenseCards.some(entry => entry.id === String(id)));
        }
        game.chooseDefense(id == null ? null : String(id));
    }
}

function flank(game) {
    select(game, 7, 'attack');
    game.cardField(5);
    game.cardField(11);
}

function test(name, run) {
    nodeTest(name, { timeout: 2000 }, run);
}

describe('Przygotowanie partii — s. 2–3, 9–10', () => {
    test('dwie talie po 38 unikalnych kart', () => {
        const game = newGame();
        for (const deck of [game.allDragonCards, game.allDwarvesCards]) {
            assert.equal(deck.length, 38);
            assert.equal(new Set(deck.map(entry => entry.id)).size, 38);
        }
    });

    test('na otwarcie obie strony otrzymują po cztery karty', () => {
        const game = newGame();
        game.randomizeCards();
        assert.deepEqual([game.dragonCards.length, game.dwarvesCards.length], [4, 4]);
    });

    test('smok zaczyna w środku, a krasnoludy nie zajmują pól sąsiednich ani zajętych', () => {
        const game = newGame();
        game.randomizeCards();
        assert.equal(fieldOf(game, 'dragon'), 10);
        game.setPositionCharacter('dwarf1');
        for (const forbidden of [5, 6, 9, 10, 11, 14, 15]) game.cardField(forbidden);
        assert.equal(fieldOf(game, 'dwarf1'), undefined);
        game.cardField(8);
        game.setPositionCharacter('dwarf2');
        game.cardField(8);
        assert.equal(fieldOf(game, 'dwarf1'), 8);
        assert.equal(fieldOf(game, 'dwarf2'), undefined);
        game.cardField(12);
        game.confirmSetup();
        assert.equal(game.round, 0);
        assert.equal(game.activeSide, null);
        game.setPositionCharacter('dwarf3');
        game.cardField(17);
        assert.equal(game.activeSide, null);
        assert.equal(game.canConfirmSetup, true);

        game.cardField(8);
        game.cardField(9);
        game.cardField(12);
        assert.equal(fieldOf(game, 'dwarf1'), 8);
        assert.equal(fieldOf(game, 'dwarf2'), 12);
        game.cardField(1);
        assert.equal(fieldOf(game, 'dwarf1'), 1);
        assert.equal(game.arrayFields.find(field => field.id === 8).character, '');
        game.cardField(1);
        game.confirmSetup();
        assert.equal(game.activeSide, 'dragon');
        assert.equal(game.round, 1);
        assert.equal(game.arrayCharacters.some(character => character.selected), false);
        assert.equal(game.arrayFields.some(field => field.disabled), false);
    });

    test('życie postaci odpowiada liczbie pól na kartach postaci', () => {
        const game = newGame();
        assert.deepEqual(['dragon', 'dwarf1', 'dwarf2', 'dwarf3'].map(game.characterLifeName), [11, 5, 4, 6]);
    });
});

describe('Tury i karty — s. 4', () => {
    test('smok zaczyna jedną akcją, później strony wykonują na zmianę po dwie', async () => {
        const game = newGame();
        hand(game, 'dragon', [1]);
        hand(game, 'dwarves', [3]);
        placeDwarves(game);
        select(game, 1, 'move');
        await game.cardField(5);
        assert.equal(game.activeSide, 'dwarves');
        assert.equal(game.numberOfMoves, 1);
        game.randomizeCards();
        assert.equal(game.activeSide, 'dwarves');
        assert.equal(game.numberOfMoves, 2);
        game.randomizeCards();
        assert.equal(game.activeSide, 'dragon');
        assert.equal(game.round, 2);
        game.randomizeCards();
        assert.equal(game.activeSide, 'dragon');
        assert.equal(game.numberOfMoves, 2);
        game.randomizeCards();
        assert.equal(game.activeSide, 'dwarves');
    });

    test('dobranie dwóch kart zużywa jedną akcję', () => {
        const game = position({ dragon: [1, 2, 4, 9] });
        game.randomizeCards();
        assert.equal(game.dragonCards.length, 6);
        assert.equal(game.numberOfMoves, 2);
        assert.equal(available(game, 'dragon').length, 32);
    });

    test('dobranie ostatniej dostępnej karty zużywa jedną akcję', () => {
        const game = position({ dragon: [1] });
        exhaustDeck(game, 'dragon', [4]);
        game.randomizeCards();
        assert.deepEqual(game.dragonCards.map(entry => entry.id), ['1', '4']);
        assert.equal(game.numberOfMoves, 2);
        assert.equal(available(game, 'dragon').length, 0);
    });

    for (const size of [5, 6]) {
        test(`przy ${size} kartach w ręce dobiera się dwie i odrzuca nadmiar`, () => {
            const game = position({ dragon: [1, 2, 4, 9, 10, 11].slice(0, size) });
            const deckSize = available(game, 'dragon').length;
            game.randomizeCards();
            const drawnHand = game.dragonCards.map(entry => entry.id);
            const excess = size + 2 - 6;
            assert.equal(drawnHand.length, size + 2);
            assert.equal(game.discardSelection?.count, excess);
            game.confirmDiscard();
            game.randomizeCards();
            assert.deepEqual(game.dragonCards.map(entry => entry.id), drawnHand);
            assert.equal(game.numberOfMoves, 1);

            const toDiscard = [drawnHand[0], drawnHand.at(-1)].slice(0, excess);
            toDiscard.forEach(id => select(game, id));
            select(game, drawnHand[1]);
            assert.deepEqual(game.discardSelection.ids, toDiscard);
            game.confirmDiscard();

            assert.deepEqual(game.dragonCards.map(entry => entry.id), drawnHand.filter(id => !toDiscard.includes(id)));
            assert.equal(game.dragonCards.length, 6);
            assert.equal(available(game, 'dragon').length, deckSize - 2, 'Z talii muszą zejść dwie karty');
            assert.equal(game.spentCards.dragon, excess);
            assert.equal(game.statistics.dragon.discardedCards, excess);
            assert.equal(game.statistics.dragon.moves, 0);
            assert.equal(game.numberOfMoves, 2);
            assert.equal(game.discardSelection, null);
        });
    }

    test('w trakcie gry wymiana kart nie jest dodatkową akcją', () => {
        const game = position({ dragon: [1, 2, 4, 9, 10, 11] });
        assert.equal(typeof game.changeCards, 'undefined');
        game.confirmDiscard();
        assert.equal(game.numberOfMoves, 1);
        assert.deepEqual(game.dragonCards.map(entry => entry.id), ['1', '2', '4', '9', '10', '11']);
    });

    test('smok bez kart pasuje, gdy krasnoludy nadal mogą grać', () => {
        const game = position({ turn: 'dwarves', dragon: [], dwarves: [3, 4] });
        exhaustDeck(game, 'dragon');
        game.randomizeCards();
        game.randomizeCards();
        assert.equal(game.result, null, 'Brak kart smoka nie rozstrzyga partii');
        assert.equal(game.activeSide, 'dwarves');
        assert.equal(game.numberOfMoves, 1);
        assert.equal(game.round, 3);
        assert.equal(game.dragonPassed, true);
    });
});

describe('Ruch i obrona — s. 5–8', () => {
    test('zwykły ruch wymaga wolnego pola sąsiedniego', async () => {
        const game = position({ squares: [10, 5, 12, 17] });
        select(game, 1, 'move');
        await game.cardField(5);
        await game.cardField(1);
        assert.equal(fieldOf(game, 'dragon'), 10);
        await game.cardField(6);
        assert.equal(fieldOf(game, 'dragon'), 6);
        assert.equal(game.dragonCards.length, 0);
        assert.equal(game.numberOfMoves, 2);
    });

    test('ruch o dwa pola wykonuje się po sąsiednich polach jedną kartą', async () => {
        const game = position({ dragon: [2] });
        select(game, 2, 'move');
        await game.cardField(1);
        assert.equal(fieldOf(game, 'dragon'), 10);
        await game.cardField(5);
        await game.cardField(1);
        assert.equal(fieldOf(game, 'dragon'), 1);
        assert.equal(game.spentCards.dragon, 1);
        assert.equal(game.statistics.dragon.moves, 2);
        assert.equal(game.numberOfMoves, 2);
    });

    test('można zagrać kartę ruchu i pozostać na miejscu', () => {
        const game = position({ squares: [1, 2, 4, 5] });
        assert.ok(getAvailableDragonActions(game, card(game, 'dragon', 1)).includes('move'),
            'Opcja ruchu powinna istnieć nawet bez wolnego sąsiedniego pola');
        select(game, 1, 'move');
        assert.equal(game.canFinishSelectedMove, true);
        game.finishSelectedMove();
        assert.equal(fieldOf(game, 'dragon'), 1);
        assert.equal(game.spentCards.dragon, 1);
        assert.equal(game.statistics.dragon.moves, 0);
        assert.equal(game.numberOfMoves, 2);
    });

    test('można zakończyć ruch po pierwszym z dwóch dostępnych kroków', async () => {
        const game = position({ dragon: [2] });
        select(game, 2, 'move');
        await game.cardField(5);
        assert.equal(game.canFinishSelectedMove, true);
        game.finishSelectedMove();
        assert.equal(fieldOf(game, 'dragon'), 5);
        assert.equal(game.spentCards.dragon, 1);
        assert.equal(game.numberOfMoves, 2);
        assert.equal(game.canFinishSelectedMove, false);
    });

    test('lot sięga odległego wolnego pola i omija pola zajęte', async () => {
        const game = position({ dragon: [4] });
        select(game, 4, 'fly');
        await game.cardField(17);
        assert.equal(fieldOf(game, 'dragon'), 10);
        await game.cardField(1);
        assert.equal(fieldOf(game, 'dragon'), 1);
        assert.equal(game.spentCards.dragon, 1);
        assert.equal(game.statistics.dragon.moves, 1);
        assert.equal(game.statistics.dragon.flights, 1);
    });

    test('wielofunkcyjna karta smoka realizuje tylko wybrany symbol', async () => {
        const game = position({ dragon: [22], squares: [10, 5, 12, 17] });
        select(game, 22, 'move');
        await game.cardField(6);
        assert.equal(fieldOf(game, 'dragon'), 6);
        assert.equal(game.characterLifeName('dwarf1'), 5);
        assert.equal(game.spentCards.dragon, 1);
    });

    test('atak wręcz smoka wymaga sąsiedztwa i zadaje obrażenia z karty', async () => {
        const game = position({ dragon: [9], squares: [10, 5, 12, 17] });
        select(game, 9, 'attack');
        await game.cardField(12);
        assert.equal(game.pendingCombat, null);
        await attack(game, 5);
        assert.equal(game.characterLifeName('dwarf1'), 2);
        assert.equal(game.characterLifeName('dwarf2'), 4);
        assert.equal(game.spentCards.dragon, 1);
    });

    test('obrona z karty wielofunkcyjnej blokuje cały atak i nie zabiera akcji obrońcy', async () => {
        const game = position({ round: 1, dragon: [9], dwarves: [23], squares: [10, 5, 12, 17] });
        select(game, 9, 'attack');
        await attack(game, 5, [23]);
        assert.equal(game.characterLifeName('dwarf1'), 5);
        assert.deepEqual({ ...game.spentCards }, { dragon: 1, dwarves: 1 });
        assert.equal(game.statistics.dragon.attacks, 1);
        assert.equal(game.statistics.dragon.damage, 0);
        assert.equal(game.statistics.dwarves.blocks, 1);
        assert.equal(game.statistics.dwarves.discardedCards, 0);
        assert.equal(game.activeSide, 'dwarves');
        assert.equal(game.numberOfMoves, 1);
    });

    test('anulowanie ataku zachowuje kartę, wybór i ruch', () => {
        const game = position({ dragon: [9], squares: [10, 5, 12, 17] });
        select(game, 9, 'attack');
        game.cardField(5);
        assert.equal(game.combatPrompt?.stage, 'attack');
        game.randomizeCards();
        game.finishMove('9');
        game.confirmAttack(false);

        assert.equal(game.pendingCombat, null);
        assert.equal(game.dragonCards.length, 1);
        assert.equal(game.dragonCards[0].chosen, 'attack');
        assert.equal(game.dragonCards[0].selected, true);
        assert.equal(game.arrayFields.find(field => field.id === 10).selected, true);
        assert.equal(game.spentCards.dragon, 0);
        assert.equal(game.numberOfMoves, 1);
        assert.equal(game.lastDamage, null);
        assert.equal(game.statistics.dragon.attacks, 0);
    });

    test('dwie partie rozstrzygają jednoczesne ataki niezależnie', () => {
        const first = position({ dragon: [9], squares: [10, 5, 12, 17] });
        const second = position({ dragon: [9], squares: [10, 5, 12, 17] });
        for (const game of [first, second]) {
            select(game, 9, 'attack');
            game.cardField(5);
            assert.equal(game.combatPrompt?.stage, 'attack');
        }

        second.confirmAttack(false);
        assert.equal(second.pendingCombat, null);
        assert.equal(first.combatPrompt?.stage, 'attack');
        first.confirmAttack(true);
        first.confirmAttack(true);
        assert.equal(first.pendingCombat, null);
        assert.equal(first.spentCards.dragon, 1);
        assert.equal(first.numberOfMoves, 2);
        assert.equal(second.spentCards.dragon, 0);
        assert.equal(second.lastDamage, null);
    });
});

describe('Symbole krasnoludów — s. 6–7, 10', () => {
    test('dwóch krasnoludów może wykonać niezależne ruchy po jednym polu', async () => {
        const game = position({ turn: 'dwarves', dwarves: [1] });
        select(game, 1, 'move');
        await game.cardField(8);
        await game.cardField(4);
        assert.equal(game.spentCards.dwarves, 0);
        assert.equal(game.numberOfMoves, 1);
        await game.cardField(4);
        await game.cardField(1);
        assert.equal(fieldOf(game, 'dwarf1'), 4);
        await game.cardField(12);
        await game.cardField(7);
        assert.deepEqual([fieldOf(game, 'dwarf1'), fieldOf(game, 'dwarf2')], [4, 7]);
        assert.equal(game.spentCards.dwarves, 1);
        assert.equal(game.statistics.dwarves.moves, 2);
        assert.equal(game.numberOfMoves, 2);
    });

    test('kartę ruchu dwóch krasnoludów można zakończyć po ruchu jednej figury', async () => {
        const game = position({ turn: 'dwarves', dwarves: [1, 23] });
        select(game, 1, 'move');
        await game.cardField(8);
        await game.cardField(4);
        assert.equal(game.canFinishSelectedMove, true);
        select(game, 23, 'move');
        game.finishSelectedMove();
        assert.deepEqual([fieldOf(game, 'dwarf1'), fieldOf(game, 'dwarf2')], [4, 12]);
        assert.deepEqual(game.dwarvesCards.map(entry => entry.id), ['23']);
        assert.equal(game.numberOfMoves, 2);
    });

    for (const defenses of [[], [12], [12, 13]]) {
        test(`podwójny atak przy ${defenses.length} kartach obrony`, async () => {
            const game = position({ turn: 'dwarves', dragon: defenses, dwarves: [7], squares: [10, 5, 11, 17] });
            flank(game);
            await attack(game, 10, defenses);
            const expectedDamage = 2 - defenses.length;
            assert.deepEqual({ damage: 11 - game.characterLifeName('dragon'), defenses: game.spentCards.dragon },
                { damage: expectedDamage, defenses: defenses.length });
            assert.deepEqual(game.lastDamage?.hits ?? [], expectedDamage ? [{ fieldId: 10, character: 'dragon', amount: expectedDamage }] : []);
            assert.equal(game.spentCards.dwarves, 1);
            assert.equal(game.statistics.dwarves.attacks, 1);
            assert.equal(game.statistics.dwarves.damage, expectedDamage);
            assert.equal(game.statistics.dragon.blocks, defenses.length);
        });
    }

    test('obrona przy przekazaniu wymaga decyzji dla drugiego trafienia po zużyciu ostatniej karty', () => {
        const game = position({ turn: 'dwarves', dragon: [12], dwarves: [7], squares: [10, 5, 11, 17] });
        flank(game);
        game.cardField(10);
        game.confirmAttack(true, true);
        assert.equal(game.combatPrompt.defendingSide, 'dragon');
        assert.equal(game.combatPrompt.attackPower, 1);
        game.chooseDefense('12');
        assert.equal(game.combatPrompt.stage, 'defense');
        assert.equal(game.combatPrompt.hitNumber, 2);
        assert.equal(game.combatPrompt.attackPower, 1);
        assert.deepEqual(game.combatPrompt.defenseCards, []);
        game.chooseDefense(null);
        assert.equal(game.combatPrompt, null);
        assert.equal(game.characterLifeName('dragon'), 10);
    });

    test('kusznik może strzelić wzdłuż pustej linii', async () => {
        const game = position({ turn: 'dwarves', dwarves: [15], dragon: [] });
        select(game, 15, 'crossbow');
        await game.cardField(8);
        await attack(game, 10);
        assert.equal(game.characterLifeName('dragon'), 10);
        assert.equal(game.statistics.dwarves.crossbowShots, 1);
    });

    test('krasnolud stojący pomiędzy kusznikiem a smokiem blokuje strzał', async () => {
        const game = position({ turn: 'dwarves', dwarves: [15], squares: [10, 8, 9, 17] });
        select(game, 15, 'crossbow');
        await game.cardField(8);
        void game.cardField(10);
        assert.equal(game.pendingCombat, null, 'Gra oferuje potwierdzenie strzału przez figurkę');
    });

    test('krasnolud bez zdolności strzelania nie może korzystać z kuszy', async () => {
        const game = position({ turn: 'dwarves', dwarves: [15], squares: [10, 17, 8, 12] });
        select(game, 15, 'crossbow');
        await game.cardField(8);
        void game.cardField(10);
        assert.equal(game.pendingCombat, null);
        assert.equal(game.characterLifeName('dragon'), 11);
        assert.equal(game.spentCards.dwarves, 0);
    });

    test('symbol ataku wręcz na karcie z kuszą jest dostępny dla innego krasnoluda', async () => {
        const game = position({ turn: 'dwarves', dwarves: [17], squares: [10, 8, 5, 17] });
        select(game, 17, 'attack');
        await game.cardField(5);
        await attack(game, 10);
        assert.equal(game.characterLifeName('dragon'), 10);
    });

    test('zwykłym symbolem ruchu na karcie z kuszą może poruszyć się inny krasnolud', async () => {
        const game = position({ turn: 'dwarves', dwarves: [29] });
        select(game, 29, 'move');
        await game.cardField(12);
        await game.cardField(7);
        await game.cardField(3);
        assert.equal(fieldOf(game, 'dwarf2'), 3);
        assert.equal(game.spentCards.dwarves, 1);
    });

    test('po śmierci kusznika karta z kuszą i ruchem zachowuje symbol ruchu', async () => {
        const game = position({ round: 1, dragon: [9], dwarves: [15, 29], squares: [10, 5, 12, 17] });
        game.arrayCharacters.find(character => character.name === 'dwarf1').life = 3;
        select(game, 9, 'attack');
        await attack(game, 5);
        assert.equal(game.activeSide, 'dwarves');
        assert.equal(card(game, 'dwarves', 15).disabled, true);
        select(game, 29, 'crossbow');
        assert.equal(card(game, 'dwarves', 29).selected, false);
        select(game, 29, 'move');
        await game.cardField(12);
        await game.cardField(7);
        await game.cardField(3);
        assert.equal(fieldOf(game, 'dwarf2'), 3);
        assert.equal(game.spentCards.dwarves, 1);
    });

    test('sieć działa z oddali i nie pozwala na obronę kartą', () => {
        const game = position({ turn: 'dwarves', dragon: [12], dwarves: [0] });
        select(game, 0, 'net');
        assert.equal(game.combatPrompt.stage, 'net');
        assert.equal(game.dragonTrapped, false);
        assert.equal(game.spentCards.dwarves, 0);
        assert.equal(game.numberOfMoves, 1);
        game.confirmNet(true);
        assert.equal(game.dragonTrapped, true);
        assert.equal(game.pendingCombat, null);
        assert.equal(game.dragonCards.length, 1);
        assert.equal(game.spentCards.dwarves, 1);
        assert.equal(game.statistics.dwarves.nets, 1);
        assert.equal(game.statistics.dwarves.attacks, 0);
        assert.equal(game.numberOfMoves, 2);
    });

    test('anulowanie sieci z karty wielofunkcyjnej zachowuje kartę, ruch i wybraną akcję', () => {
        const game = position({ turn: 'dwarves', dwarves: [35] });
        select(game, 35, 'move');
        select(game, 35, 'net');
        assert.equal(game.combatPrompt.stage, 'net');
        game.finishSelectedMove();
        game.randomizeCards();
        game.confirmNet(false);

        assert.equal(game.pendingCombat, null);
        assert.equal(game.dragonTrapped, false);
        assert.equal(game.numberOfMoves, 1);
        assert.equal(game.spentCards.dwarves, 0);
        assert.equal(game.statistics.dwarves.nets, 0);
        assert.deepEqual(game.dwarvesCards.map(entry => entry.id), ['35']);
        assert.equal(game.dwarvesCards[0].selected, true);
        assert.equal(game.dwarvesCards[0].chosen, 'move');
    });

    test('sieć nie działa po śmierci krasnoluda z siecią', () => {
        const game = position({ turn: 'dwarves', dwarves: [0], squares: [10, 8, null, 17] });
        game.arrayCharacters.find(character => character.name === 'dwarf2').life = 0;
        select(game, 0, 'net');
        assert.equal(game.pendingCombat, null);
        assert.equal(game.dragonTrapped, false);
        assert.equal(game.spentCards.dwarves, 0);
    });

    test('furia daje trzecią akcję tylko raz na partię', async () => {
        const game = position({ turn: 'dwarves', dwarves: [18, 19, 20], squares: [10, 5, 12, 17] });
        game.useEye();
        for (const id of [18, 19, 20]) {
            assert.equal(game.activeSide, 'dwarves');
            select(game, id, 'attack');
            await game.cardField(5);
            await attack(game, 10);
        }
        assert.equal(game.activeSide, 'dragon');
        game.randomizeCards();
        game.randomizeCards();
        assert.equal(game.activeSide, 'dwarves');
        game.useEye();
        assert.equal(game.eyeBonusMove, false);
    });

    test('furia kosztuje jedno obrażenie krasnoluda z tą zdolnością', () => {
        const game = position({ turn: 'dwarves' });
        game.useEye();
        assert.equal(game.characterLifeName('dwarf3'), 5);
        assert.equal(game.eyeUsed, true);
        assert.equal(game.statistics.dragon.damage, 0);
        assert.equal(game.statistics.dwarves.damage, 0);
        assert.equal(game.numberOfMoves, 1);
    });

    test('śmiertelny koszt furii usuwa figurę i zachowuje dodatkową akcję drużyny', () => {
        const game = position({ turn: 'dwarves' });
        game.arrayCharacters.find(character => character.name === 'dwarf3').life = 1;
        game.useEye();
        assert.equal(game.characterLifeName('dwarf3'), 0);
        assert.equal(fieldOf(game, 'dwarf3'), undefined);
        assert.equal(game.eyeBonusMove, true);
        assert.equal(game.numberOfMoves, 1);
    });
});

describe('Sieć i zdolności smoka — s. 5–6, 8–9', () => {
    test('sieć blokuje wybór ruchu i lotu do chwili uwolnienia smoka', () => {
        const game = position({ turn: 'dwarves', dragon: [1, 2, 4, 22, 28], dwarves: [0], squares: [10, 5, 12, 17] });
        game.randomizeCards();
        select(game, 0, 'net');
        game.confirmNet(true);
        assert.equal(game.activeSide, 'dragon');
        assert.equal(game.dragonTrapped, true);

        for (const [id, action] of [[1, 'move'], [2, 'move'], [4, 'fly'], [28, 'move']]) {
            const blocked = card(game, 'dragon', id);
            assert.equal(isDragonCardBlocked(game, blocked), true);
            select(game, id, action);
            assert.equal(blocked.selected, false);
            assert.equal(blocked.disabled, false);
        }

        const mixed = card(game, 'dragon', 22);
        assert.equal(isDragonCardBlocked(game, mixed), false);
        select(game, 22, 'move');
        assert.equal(mixed.selected, false);
        select(game, 22);
        assert.equal(mixed.selected, true);
        assert.equal(mixed.chosen, 'attack');

        game.escapeNet();
        game.randomizeCards();
        game.randomizeCards();
        assert.equal(game.activeSide, 'dragon');
        for (const [id, action] of [[1, 'move'], [4, 'fly']]) {
            select(game, id, action);
            assert.equal(card(game, 'dragon', id).selected, true);
        }
    });

    test('uwięziony smok może wybrać karty ruchu i lotu do odrzucenia', () => {
        const game = position({ dragon: [1, 2, 4, 9, 22, 28] });
        game.dragonTrapped = true;
        const mixed = card(game, 'dragon', 22);
        assert.equal(isDragonCardBlocked(game, mixed), true);
        select(game, 22);
        assert.equal(mixed.selected, false);

        game.randomizeCards();
        select(game, 1, 'move');
        select(game, 4, 'fly');
        game.confirmDiscard();
        assert.equal(game.discardSelection, null);
        assert.equal(game.dragonCards.length, 6);
        assert.equal(game.spentCards.dragon, 2);
    });

    test('smok w sieci może atakować i dobierać, ale nie chodzi ani nie lata', async () => {
        const game = position({ dragon: [1, 4, 9], squares: [10, 5, 12, 17] });
        game.dragonTrapped = true;
        assert.deepEqual(getAvailableDragonActions(game, card(game, 'dragon', 1)), []);
        assert.deepEqual(getAvailableDragonActions(game, card(game, 'dragon', 4)), []);
        game.randomizeCards();
        assert.equal(game.dragonCards.length, 5);
        select(game, 9, 'attack');
        await attack(game, 5);
        assert.equal(game.characterLifeName('dwarf1'), 2);
        assert.equal(game.dragonTrapped, true);
    });

    test('uwolnienie z sieci zużywa dwie akcje smoka', () => {
        const game = position();
        game.dragonTrapped = true;
        game.escapeNet();
        assert.equal(game.dragonTrapped, false);
        assert.equal(game.activeSide, 'dwarves');
        assert.equal(game.numberOfMoves, 1);
        assert.equal(game.spentCards.dragon, 0);
    });

    for (const defense of [false, true]) {
        test(`ogień trafia wszystkich w wybranym kierunku${defense ? ' z osobną obroną każdego celu' : ''}`, async () => {
            const game = position({ dragon: [19], dwarves: defense ? [11] : [], squares: [10, 9, 8, 11] });
            select(game, 19, 'attack');
            await attack(game, 9, defense ? [11] : []);
            assert.deepEqual(['dwarf1', 'dwarf2', 'dwarf3'].map(game.characterLifeName), [defense ? 5 : 3, 2, 6]);
            assert.equal(game.spentCards.dragon, 1);
            assert.equal(game.numberOfMoves, 2);
            assert.deepEqual(game.lastDamage.hits.map(hit => hit.fieldId), defense ? [8] : [9, 8]);
            assert.equal(game.statistics.dragon.attacks, 1);
            assert.equal(game.statistics.dragon.fireBreaths, 1);
            assert.equal(game.statistics.dragon.damage, defense ? 2 : 4);
            assert.equal(game.statistics.dwarves.blocks, Number(defense));
        });
    }

    test('można zachować kartę obrony dla drugiego celu na linii ognia', async () => {
        const game = position({ dragon: [19], dwarves: [11], squares: [10, 9, 8, 11] });
        select(game, 19, 'attack');
        await attack(game, 8, [null, 11]);
        assert.deepEqual(['dwarf1', 'dwarf2', 'dwarf3'].map(game.characterLifeName), [3, 4, 6]);
        assert.equal(game.spentCards.dwarves, 1);
    });

    test('ogień może sięgnąć pola w prostej linii po skosie', async () => {
        const game = position({ dragon: [19], dwarves: [], squares: [9, 2, 12, 17] });
        select(game, 19, 'attack');
        await attack(game, 2);
        assert.equal(game.characterLifeName('dwarf1'), 3);
    });

    test('ogień nie może trafić poza prostą linią', () => {
        const game = position({ dragon: [19], squares: [11, 19, 8, 17] });
        select(game, 19, 'attack');
        void game.cardField(19);
        assert.equal(game.pendingCombat, null, 'Gra pozwala celować w pole 19 z pola 11');
    });

    test('pierwsze cztery obrażenia smoka nie wyłączają żadnej zdolności', async () => {
        const game = position({ turn: 'dwarves', dragon: [1, 4, 19], dwarves: [4, 5], squares: [10, 5, 12, 17] });
        for (const id of [4, 5]) {
            select(game, id, 'attack');
            await game.cardField(5);
            await attack(game, 10);
        }
        assert.equal(game.characterLifeName('dragon'), 7);
        for (const [id, action] of [[1, 'move'], [4, 'fly'], [19, 'attack']]) {
            assert.ok(getAvailableDragonActions(game, card(game, 'dragon', id)).includes(action));
        }
    });

    test('jedno trafienie może wyczerpać pancerz i zranić zdolność', async () => {
        const game = position({ turn: 'dwarves', dragon: [4], dwarves: [4], squares: [10, 5, 12, 17] });
        game.arrayCharacters.find(character => character.name === 'dragon').life = 8;
        select(game, 4, 'attack');
        await game.cardField(5);
        startAttack(game, 10);
        assert.equal(game.combatPrompt?.woundsRemaining, 1);
        game.assignDragonWound('fly');
        assert.equal(game.characterLifeName('dragon'), 6);
        assert.equal(game.dragonWounds.fly, 1);
        assert.deepEqual(getAvailableDragonActions(game, card(game, 'dragon', 4)), ['fly']);
    });

    for (const [ability, label, attackIds, disabledCardId, availableIds] of [
        ['fly', 'latania', [4], 4, [1, 9, 19]], ['fire', 'ziania ogniem', [4], 19, [1, 4, 9]], ['move', 'chodzenia', [4, 3], 1, [4, 9, 19]]
    ]) {
        test(`pełne zapełnienie toru ${label} wyłącza tylko tę zdolność`, async () => {
            const game = position({ turn: 'dwarves', dragon: [1, 4, 9, 19], dwarves: attackIds, squares: [10, 5, 12, 17] });
            game.arrayCharacters.find(character => character.name === 'dragon').life = 7;
            for (const id of attackIds) {
                select(game, id, 'attack');
                await game.cardField(5);
                startAttack(game, 10);
                for (let points = id === 4 ? 2 : 1; points > 0; points -= 1) {
                    assert.equal(game.combatPrompt?.stage, 'wounds');
                    assert.equal(game.combatPrompt?.woundsRemaining, points);
                    assert.ok(game.combatPrompt.woundOptions.some(option => option.id === ability));
                    game.assignDragonWound(ability);
                }
            }
            assert.equal(game.characterLifeName('dragon'), ability === 'move' ? 4 : 5);
            if (game.activeSide === 'dwarves') game.randomizeCards();
            assert.equal(game.activeSide, 'dragon');
            const blockedCard = card(game, 'dragon', disabledCardId);
            assert.equal(isDragonCardBlocked(game, blockedCard), true);
            assert.deepEqual(getAvailableDragonActions(game, blockedCard), []);
            select(game, disabledCardId, blockedCard.type[0]);
            assert.equal(blockedCard.selected, false);

            for (const id of availableIds) {
                const playable = card(game, 'dragon', id);
                assert.equal(isDragonCardBlocked(game, playable), false);
                assert.equal(getAvailableDragonActions(game, playable).length, 1);
            }
        });
    }

    test('utrata chodzenia zostawia atak i obronę na kartach wielofunkcyjnych', () => {
        const game = position({ dragon: [22, 28], squares: [10, 5, 12, 17] });
        game.dragonWounds.move = 3;

        const attackAndMove = card(game, 'dragon', 22);
        select(game, 22, 'move');
        assert.equal(attackAndMove.selected, false);
        select(game, 22);
        assert.equal(attackAndMove.selected, true);
        assert.equal(attackAndMove.chosen, 'attack');

        const defenseAndMove = card(game, 'dragon', 28);
        assert.equal(isDragonCardBlocked(game, defenseAndMove), true);
        assert.equal(defenseAndMove.disabled, false);
    });
});

describe('Podpowiedzi rozgrywki', () => {
    for (const [side, cardId] of [['dragon', 1], ['dwarves', 23]]) {
        test(`podpowiedź prowadzi z ręki do planszy dla strony ${side}`, () => {
            const game = position({ turn: side, [side]: [cardId] });
            assert.equal(getGameHint(game).target, `hand-${side}`);
            select(game, cardId, 'move');
            assert.equal(getGameHint(game).target, 'board');
        });
    }

    test('karta z kilkoma legalnymi trybami wymaga wyboru akcji przed wskazaniem planszy', () => {
        const game = position({ dragon: [22], squares: [10, 5, 12, 17] });
        select(game, 22);
        assert.equal(getGameHint(game).target, 'card-actions');
        select(game, 22, 'attack');
        assert.equal(getGameHint(game).target, 'board');
    });
});

describe('Koniec gry — s. 11', () => {
    test('śmiertelne trafienie smoka usuwa go z planszy i kończy grę', async () => {
        const game = position({ turn: 'dwarves', dwarves: [3], squares: [10, 5, 12, 17] });
        exhaustDeck(game, 'dwarves');
        game.arrayCharacters.find(character => character.name === 'dragon').life = 1;
        select(game, 3, 'attack');
        await game.cardField(5);
        await attack(game, 10);
        assert.equal(game.characterLifeName('dragon'), 0);
        assert.equal(fieldOf(game, 'dragon'), undefined);
        assert.deepEqual(game.result, { winner: 'dwarves', reason: 'dragonEliminated' });
        assert.equal(game.spentCards.dwarves, 1);
    });

    test('śmierć ostatniego krasnoluda kończy grę', async () => {
        const game = position({ dragon: [9], squares: [10, 5, null, null] });
        for (const character of game.arrayCharacters.filter(entry => entry.group === 'dwarves')) {
            character.life = character.name === 'dwarf1' ? 1 : 0;
        }
        select(game, 9, 'attack');
        await attack(game, 5);
        assert.equal(fieldOf(game, 'dwarf1'), undefined);
        assert.deepEqual(game.result, { winner: 'dragon', reason: 'dwarvesEliminated' });
    });

    test('partia trwa do zagrania ostatniej karty krasnoludów, także karty ruchu', async () => {
        const game = position({ round: 1, dwarves: [23] });
        exhaustDeck(game, 'dwarves');
        select(game, 1, 'move');
        await game.cardField(5);
        assert.equal(game.activeSide, 'dwarves');
        assert.equal(game.result, null, 'Gra kończy się, chociaż krasnoludy mają jeszcze kartę ruchu');
        select(game, 23, 'move');
        await game.cardField(8);
        await game.cardField(4);
        assert.equal(game.dwarvesCards.length, 0);
        assert.deepEqual(game.result, { winner: 'dragon', reason: 'dwarvesNoActions' });
        assert.equal(game.characterLifeName('dragon'), 11);
    });

    test('ostatnia nieśmiertelna karta krasnoludów kończy grę także przy drugiej akcji', async () => {
        const game = position({ turn: 'dwarves', dwarves: [3, 4], squares: [10, 5, 12, 17] });
        exhaustDeck(game, 'dwarves');
        for (const id of [3, 4]) {
            select(game, id, 'attack');
            await game.cardField(5);
            await attack(game, 10);
            assert.equal(Boolean(game.result), id === 4);
        }
        assert.equal(game.characterLifeName('dragon'), 8);
        assert.deepEqual(game.result, { winner: 'dragon', reason: 'dwarvesNoActions' });
    });

    test('smok z samymi kartami obrony przegrywa, gdy nie może dobrać', () => {
        const game = position({ turn: 'dwarves', dragon: [12], dwarves: [23] });
        exhaustDeck(game, 'dragon');
        game.numberOfMoves = 2;
        select(game, 23, 'move');
        game.finishSelectedMove();
        assert.deepEqual(game.result, { winner: 'dwarves', reason: 'dragonNoActions' });
    });

    test('rewanż przywraca rozstawianie, rozdanie, figury i liczniki', () => {
        const game = position({ turn: 'dwarves', dwarves: [3], squares: [10, 5, 12, 17] });
        game.arrayCharacters.find(character => character.name === 'dragon').life = 1;
        game.dragonTrapped = true;
        select(game, 3, 'attack');
        game.cardField(5);
        attack(game, 10);
        assert.equal(game.result.winner, 'dwarves');
        assert.equal(game.statistics.dwarves.attacks, 1);
        assert.equal(game.statistics.dwarves.damage, 1);

        game.startNewGame();
        assert.equal(game.result, null);
        assert.equal(game.activeSide, null);
        assert.equal(game.round, 0);
        assert.equal(game.numberOfMoves, 1);
        assert.equal(game.dragonTrapped, false);
        assert.equal(game.pendingCombat, null);
        assert.equal(game.lastDamage, null);
        assert.deepEqual(game.spentCards, { dwarves: 0, dragon: 0 });
        assert.deepEqual(game.statistics, newGame().statistics);
        assert.deepEqual([game.dragonCards.length, game.dwarvesCards.length], [4, 4]);
        assert.equal(card(game, 'dwarves', 3).disabled, false);
        assert.equal(game.characterLifeName('dragon'), 11);
        assert.deepEqual(game.arrayFields.filter(field => field.character).map(field => field.id), [10]);
        assert.equal(getGameHint(game).target, 'setup-figures');
    });
});
