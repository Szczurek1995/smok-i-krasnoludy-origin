import { defineStore } from 'pinia';
import { getDrawCount } from '@/game/cards.js';
import { getSelectedMoveCard } from '@/game/cardRules.js';
import { getUnplacedDwarves } from '@/game/characters.js';
import { arrayCharacters, arrayFields, arrayDwarvesCards, arrayDragonCards } from '@/const/variables.js';
import { getCombatPrompt } from '@/game/combat.js';
import actions from './gameActions.js';

const initialStatistics = { attacks: 0, blocks: 0, damage: 0, moves: 0, discardedCards: 0 };

export const useGameStore = defineStore('game', {
    state: () => structuredClone({
        activeSide: null,
        numberOfMoves: 1,
        round: 0,
        arrayCharacters,
        arrayFields,
        dwarvesCards: null,
        dragonCards: null,
        allDwarvesCards: arrayDwarvesCards,
        allDragonCards: arrayDragonCards,
        spentCards: { dwarves: 0, dragon: 0 },
        statistics: {
            dragon: { ...initialStatistics, flights: 0, fireBreaths: 0 },
            dwarves: { ...initialStatistics, nets: 0, crossbowShots: 0 }
        },
        pendingCombat: null,
        discardSelection: null,
        supportFieldId: null,
        dragonTrapped: false,
        dragonPassed: false,
        dragonWounds: { fly: 0, move: 0, fire: 0 },
        eyeUsed: false,
        eyeBonusMove: false,
        doubleMove: 1,
        firstTeamMover: null,
        lastMovement: null,
        lastDamage: null,
        result: null
    }),
    getters: {
        characterLifeName: (state) => (name) => state.arrayCharacters.find(character => character.name === name).life,
        drawCount: getDrawCount,
        combatPrompt: getCombatPrompt,
        canConfirmSetup: (state) => state.activeSide === null && getUnplacedDwarves(state).length === 0,
        canFinishSelectedMove: (state) => Boolean(getSelectedMoveCard(state))
    },
    actions
});
