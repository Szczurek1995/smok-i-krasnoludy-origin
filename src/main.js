import { createApp } from 'vue';
import { createStore } from 'vuex';
import App from './App.vue'

import { roundInfo, arrayCharacters, arrayFields, arrayDwarvesActions, arrayDragonActions } from './const/variables.js';

import getters from './store/getters.js'
import mutations from './store/mutations.js'
import actions from './store/actions.js'

const store = createStore({
    state() {
        return {
            stepDragon: false,
            stepDwarves: false,
            numberOfMoves: 1,
            setCharacterCount: 0,
            round: 0,
            // stepDragon: false,
            // stepDwarves: true,
            // numberOfMoves: 1,
            // setCharacterCount: 3,
            // round: 1,
            roundInfo: roundInfo,
            arrayCharacters: arrayCharacters,
            arrayFields: arrayFields,
            dwarvesActions: arrayDwarvesActions,
            dragonActions: arrayDragonActions,
            activeAction: null,
            modeGame: null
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