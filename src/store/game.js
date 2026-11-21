import { defineStore } from 'pinia';
import { getDrawCount, getSelectedMoveCard } from '@/composables/useCards.js';
import { arrayCharacters, arrayFields, arrayDwarvesCards, arrayDragonCards } from '@/const/variables.js';
import actions from './gameActions.js';

export const useGameStore = defineStore('game', {
    state: () => structuredClone({
        stepDragon: false,
        stepDwarves: false,
        numberOfMoves: 1,
        round: 0,
        arrayCharacters,
        arrayFields,
        dwarvesCards: null,
        dragonCards: null,
        allDwarvesCards: arrayDwarvesCards,
        allDragonCards: arrayDragonCards,
        spentCards: { dwarves: 0, dragon: 0 },
        modeGame: null,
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
        endGame: false,
        endGameReason: null
    }),
    getters: {
        characterLifeName: (state) => (name) => state.arrayCharacters.find(character => character.name === name).life,
        drawCount: getDrawCount,
        canFinishSelectedMove: (state) => Boolean(getSelectedMoveCard(state))
    },
    actions
});
