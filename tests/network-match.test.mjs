import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { createPinia } from 'pinia';

registerHooks({
    resolve(specifier, context, nextResolve) {
        const source = specifier.startsWith('@/') ? new URL(`../src/${specifier.slice(2)}`, import.meta.url).href : specifier;
        return nextResolve(source, context);
    }
});

const { useGameStore } = await import('../src/store/game.js');
const { createNetworkMatch } = await import('../src/network/match.js');
const play = (match, side, action, value) => match.play(side, { revision: match.snapshot(side).revision, action, value });

test('role projections keep hands, selections, discard choices and combat options private', () => {
    const game = useGameStore(createPinia());
    game.activeSide = 'dragon';
    game.round = 2;
    game.dragonCards = [game.allDragonCards[19]];
    game.dwarvesCards = [game.allDwarvesCards[11]];
    for (const field of game.arrayFields) {
        field.disabled = false;
        if (field.id === 9) field.character = 'dwarf1';
        if (field.id === 8) field.character = 'dwarf2';
    }
    const match = createNetworkMatch('dragon', game);
    const state = side => match.snapshot(side).state;
    assert.equal(state('dwarves').dragonCards, undefined);
    assert.equal(state('dwarves').allDwarvesCards, undefined);
    assert.equal(state('dragon').dwarvesCards, undefined);
    assert.equal(play(match, 'dwarves', 'randomizeCards'), false);
    const selection = { action: 'selectCard', value: { id: '19', chosen: 'attack' }, revision: 0 };
    assert.equal(match.play('dragon', selection), true);
    assert.equal(match.play('dragon', selection), false);
    assert.ok(state('dragon').arrayFields.some(field => field.disabled));
    assert.ok(state('dwarves').arrayFields.every(field => !field.disabled && !field.selected));
    assert.equal(play(match, 'dragon', 'cardField', 8), true);
    assert.equal(state('dwarves').combatPrompt, null);
    assert.equal(play(match, 'dragon', 'confirmAttack', true), true);
    assert.equal(state('dragon').waitingFor, 'defense');
    assert.deepEqual(state('dragon').pendingCombat, { stage: 'defense' });
    assert.equal(state('dragon').combatPrompt, null);
    assert.equal(state('dwarves').combatPrompt.hitCount, 2);
    assert.equal(play(match, 'dragon', 'chooseDefense', null), false);
    assert.equal(play(match, 'dwarves', 'chooseDefense', 'other-card'), false);
    assert.equal(play(match, 'dwarves', 'chooseDefense', '11'), true);
    assert.deepEqual(state('dwarves').combatPrompt.defenseCards, []);
    assert.equal(state('dwarves').combatPrompt.hitNumber, 2);
    assert.equal(play(match, 'dwarves', 'chooseDefense', null), true);
    assert.equal(state('dragon').lastDamage.hits[0].character, 'dwarf2');

    game.dragonCards = game.allDragonCards.slice(0, 5);
    assert.equal(play(match, 'dragon', 'randomizeCards'), true);
    assert.equal(state('dragon').discardSelection.count, 1);
    assert.equal(state('dwarves').discardSelection, null);
    assert.equal(play(match, 'dwarves', 'confirmDiscard'), false);
    assert.equal(play(match, 'dragon', 'selectCard', { id: '0', chosen: null }), true);
    assert.equal(play(match, 'dragon', 'confirmDiscard'), true);
    assert.equal(state('dragon').dragonCards.length, 6);
});

test('only the host can start a rematch and old commands cannot reach the new game', () => {
    const game = useGameStore(createPinia());
    game.startNewGame();
    game.result = { winner: 'dragon', reason: 'dwarvesEliminated' };
    const match = createNetworkMatch('dwarves', game);
    assert.equal(play(match, 'dragon', 'startNewGame'), false);
    assert.equal(play(match, 'dwarves', 'startNewGame'), true);
    assert.equal(match.snapshot('dragon').match, 2);
    assert.equal(match.snapshot('dragon').state.result, null);
    assert.equal(match.snapshot('dwarves').state.dwarvesCards.length, 4);
    assert.equal(match.play('dwarves', { revision: 0, action: 'cardField', value: 4 }), false);
});

test('only the dragon sees and assigns its wounds after declining defense', () => {
    const game = useGameStore(createPinia());
    game.activeSide = 'dwarves';
    game.round = 2;
    game.dragonCards = [game.allDragonCards[1]];
    game.dwarvesCards = [game.allDwarvesCards[4]];
    game.arrayCharacters.find(character => character.name === 'dragon').life = 7;
    game.arrayFields.forEach(field => { field.disabled = false; });
    game.arrayFields.find(field => field.id === 9).character = 'dwarf1';
    const match = createNetworkMatch('dwarves', game);
    assert.equal(play(match, 'dwarves', 'selectCard', { id: '4', chosen: 'attack' }), true);
    assert.equal(play(match, 'dwarves', 'cardField', 9), true);
    assert.equal(play(match, 'dwarves', 'cardField', 10), true);
    assert.equal(play(match, 'dwarves', 'confirmAttack', true), true);
    assert.equal(play(match, 'dragon', 'chooseDefense', null), true);
    assert.equal(match.snapshot('dragon').state.combatPrompt.woundsRemaining, 2);
    assert.equal(match.snapshot('dwarves').state.combatPrompt, null);
    assert.equal(play(match, 'dwarves', 'assignDragonWound', 'fly'), false);
    assert.equal(play(match, 'dragon', 'assignDragonWound', 'fly'), true);
    assert.equal(play(match, 'dragon', 'assignDragonWound', 'fly'), true);
    assert.equal(match.snapshot('dwarves').state.dragonWounds.fly, 2);
});
