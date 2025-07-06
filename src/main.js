import { createApp } from 'vue';
import { createStore } from 'vuex';
import App from './App.vue'

import { roundInfo, arrayCharacters, arrayFields, arrayDwarvesCards, arrayDragonCards } from './const/variables.js';

import getters from './store/getters.js'
import mutations from './store/mutations.js'
import actions from './store/actions.js'

const store = createStore({
    state() {
        return {
            stepDragon: false,
            stepDwarves: false,
            numberOfMoves: 1,
            round: 0,
            roundInfo: roundInfo,
            arrayCharacters: arrayCharacters,
            arrayFields: arrayFields,
            dwarvesCards: null,
            dragonCards: null,
            allDwarvesCards: arrayDwarvesCards,
            allDragonCards: arrayDragonCards,
            modeGame: null,
            doubleMove: 1,
            endGame: false
        }
    },
    getters: getters,
    mutations: mutations,
    actions: actions
});

export default store;

const app = createApp(App);

app.use(store);
app.mount('#game');