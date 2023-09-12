import { createApp } from 'vue';
import { createStore } from 'vuex';
import App from './App.vue'

import { roundInfo, arrayCharacters, arrayFields, dwarfsActions, dragonActions } from './const/constRoundInfo.js';

const store = createStore({
    state() {
        return {
            stepDragon: false,
            stepDwarfs: false,
            numberOfMoves: 1,
            setCharacterCount: 0,
            round: 0,
            roundInfo: roundInfo,
            arrayCharacters: arrayCharacters,
            arrayFields: arrayFields,
            dwarfsActions: dwarfsActions,
            dragonActions: dragonActions
        }
    },
    getters: {
        fields(state) {
            return state.arrayFields;
        },
        characters(state) {
            return state.arrayCharacters;
        },
        characterLifeName: (state) => (name) => {
            return state.arrayCharacters.find(character => character.name === name).life;
        },
        dragonActions(state) {
            return state.dragonActions;
        },
        dwarfsActions(state) {
            return state.dwarfsActions;
        },
        round(state) {
            return state.round;
        },
        numberOfMoves(state) {
            return state.numberOfMoves;
        },
        stepDwarfs(state) {
            return state.stepDwarfs;
        },
        stepDragon(state) {
            return state.stepDragon;
        },
        roundInfo(state) {
            return state.roundInfo;
        }
    },
    mutations: {
        actionField(state, payload) {
            const characterSelected = state.arrayCharacters.find(character => character.selected === true);
            const searchField = state.arrayFields.find(field => field.id == payload.id);

            if (state.round == '0') {
                if (characterSelected && !searchField.character) {
                    searchField.character = characterSelected.name;
                    characterSelected.selected = false;
                    characterSelected.disabled = true;
                    state.setCharacterCount = state.setCharacterCount + 1;

                    if (state.setCharacterCount == 3) {
                        state.round = 1;
                        state.stepDragon = true;

                        state.arrayFields.forEach((field) => {
                            field.disabled = false;
                        })
                    }
                }
            } else {
                state.arrayFields.forEach((field) => {
                    field.disabled = true;
                })

                searchField.accessField.forEach((idField) => {
                    const fieldTest = state.arrayFields.find(field => field.id == idField);
                    fieldTest.disabled = false;
                });

                searchField.disabled = false;

                if (searchField.character === 'dragon') {
                    console.log('dragon')
                }

                if (searchField.character != 'dragon' && searchField.character != '') {
                    console.log('dwarf')
                }
            }
        },
        setCharacter(state, payload) {
            const characterSelected = state.arrayCharacters.find(character => character.selected === true);
            const searchCharacter = state.arrayCharacters.find(character => character.name == payload);

            if (searchCharacter.selected) {
                searchCharacter.selected = false;
            } else {
                if (characterSelected) {
                    characterSelected.selected = false;
                }
                searchCharacter.selected = true;
            }
        },
        selectActionDwarf(state, payload) {
            console.log('selectActionDwarf');
            console.log(payload);

            const actionSelected = state.dwarfsActions.find(action => action.selected === true);
            const searchAction = state.dwarfsActions.find(action => action.name == payload);

            if (searchAction.selected) {
                searchAction.selected = false;
            } else {
                if (actionSelected) {
                    actionSelected.selected = false;
                }
                searchAction.selected = true;
                state.numberOfMoves = state.numberOfMoves + 1;
            }

            if (state.numberOfMoves == '3') {
                // Do zrobienia usunięcie klasy z kart po wykonaniu akcji
                // if (actionSelected) {
                //     actionSelected.selected = false;
                // }
                state.stepDragon = true;
                state.stepDwarfs = false;
                state.numberOfMoves = 1;

                state.round = state.round + 1;
            }
        },
        selectActionDragon(state, payload) {
            console.log('selectActionDragon');
            const actionSelected = state.dragonActions.find(action => action.selected === true);
            const searchAction = state.dragonActions.find(action => action.name == payload);

            if (searchAction.selected) {
                searchAction.selected = false;
            } else {
                if (actionSelected) {
                    actionSelected.selected = false;
                }
                searchAction.selected = true;
                state.numberOfMoves = state.numberOfMoves + 1;
            }

            if (state.round == '1') {
                if (state.numberOfMoves == '2') {
                    // Do zrobienia usunięcie klasy z kart po wykonaniu akcji
                    // if (actionSelected) {
                    //     actionSelected.selected = false;
                    // }
                    state.stepDragon = false;
                    state.stepDwarfs = true;
                    state.numberOfMoves = 1;
                }

            } else {
                if (state.numberOfMoves == '3') {
                    // Do zrobienia usunięcie klasy z kart po wykonaniu akcji
                    // if (actionSelected) {
                    //     actionSelected.selected = false;
                    // }
                    state.stepDragon = false;
                    state.stepDwarfs = true;
                    state.numberOfMoves = 1;
                }
            }
        }
    },
    actions: {
        actionField(context, payload) {
            context.commit('actionField', payload);
        },
        setCharacter(context, payload) {
            context.commit('setCharacter', payload);
        },
        selectActionDwarf(context, payload) {
            context.commit('selectActionDwarf', payload);
        },
        selectActionDragon(context, payload) {
            context.commit('selectActionDragon', payload);
        }
    }
});

const app = createApp(App);

app.use(store);
app.mount('#game');