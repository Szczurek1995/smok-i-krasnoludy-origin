import { inject, provide } from 'vue';
import { useGameStore } from '@/store/game.js';

const gameContext = Symbol('game view');
const commands = new Set([
    'assignDragonWound', 'cardField', 'chooseDefense', 'confirmAttack', 'confirmDiscard', 'confirmNet',
    'confirmSetup', 'escapeNet', 'finishSelectedMove', 'randomizeCards', 'selectCard', 'setPositionCharacter',
    'startNewGame', 'useEye'
]);

export function provideGameView(local, network) {
    const view = new Proxy({}, {
        get(_, key) {
            const state = network.snapshot.value?.state;
            if (!state) return commands.has(key) ? (...args) => local[key](...args) : local[key];
            if (key === 'networkSide') return network.side.value;
            if (key === 'inputLocked') return !network.connected.value || network.awaitingReply.value;
            if (key === 'characterLifeName') return name => state.arrayCharacters.find(character => character.name === name).life;
            if (commands.has(key)) return value => network.play(key, value);
            return state[key];
        }
    });
    provide(gameContext, view);
    return view;
}

export const useGameView = () => inject(gameContext, null) ?? useGameStore();
