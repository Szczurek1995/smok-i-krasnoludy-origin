import { _characterSelected, _fieldSelected, _searchField, _searchCharacter, _actionSelected, _searchAction, _changeSelected } from '../const/functions.js';

import { _hitDwarf, _doubleHitDwarf } from '../const/actions.js'

export default {
    actionField(state, payload) {
        const objActions = { 'dwarfsActions': state.dwarfsActions, 'dragonActions': state.dragonActions };
        const characterSelected = _characterSelected(state.arrayCharacters);
        const searchField = _searchField(state.arrayFields, payload.id);
        const fieldSelected = _fieldSelected(state.arrayFields);
        const actionSelected = _actionSelected(objActions);

        if (state.round == '0') {
            if (characterSelected && !searchField.character) {
                searchField.character = characterSelected.name;
                characterSelected.selected = false;
                characterSelected.disabled = true;
                state.setCharacterCount = state.setCharacterCount + 1;

                if (state.setCharacterCount == '3') {
                    state.round = 1;
                    state.stepDragon = true;

                    state.arrayFields.forEach((field) => {
                        field.disabled = false;
                    })
                }
            }
        }
        else {
            // state.arrayFields.forEach((field) => {
            //     field.disabled = true;
            // })

            // searchField.accessField.forEach((idField) => {
            //     const fieldTest = state.arrayFields.find(field => field.id == idField);
            //     fieldTest.disabled = false;
            // });

            // searchField.disabled = false;

            if (actionSelected) {
                console.log('actionField searchField');

                _changeSelected(searchField, fieldSelected);

                if (searchField.character === 'dragon') {
                    console.log('dragon');
                }

                if (searchField.character.includes('dwarf')) {
                    console.log('dwarf');
                }
            }
        }
    },
    setPositionCharacter(state, payload) {
        const characterSelected = _characterSelected(state.arrayCharacters);
        const searchCharacter = _searchCharacter(state.arrayCharacters, payload);

        _changeSelected(searchCharacter, characterSelected);
    },
    selectAction(state, payload) {
        const objActions = { 'dwarfsActions': state.dwarfsActions, 'dragonActions': state.dragonActions };
        const actionSelected = _actionSelected(objActions, payload.type);
        const searchAction = _searchAction(objActions, payload);
        const searchCharacter = _searchCharacter(state.arrayCharacters, 'dragon');

        _changeSelected(searchAction, actionSelected, 'action', state);

        if (state.activeAction == payload.nameAction) {
            state.activeAction = null
        } else {
            state.activeAction = payload.nameAction;

            if (payload.type == 'dwarfs') {

                if (payload.nameAction == 'single-move') {
                    console.log('sm')
                }

                if (payload.nameAction == 'double-move') {
                    console.log('dm')
                }

                if (payload.nameAction == 'single-hit') {
                    // console.log('sh')

                    _hitDwarf(searchCharacter)
                }

                if (payload.nameAction == 'double-hit') {
                    // console.log('dh')

                    _doubleHitDwarf(searchCharacter);
                }
            }

            if (payload.nameAction == 'dragon') {

            }
        }

        // console.log('selectAction');
        // console.log(payload);


        // if (state.numberOfMoves == '3' && payload.type == 'dwarfs') {
        //     state.round = state.round + 1;
        // }

        // if ((state.numberOfMoves == '2' && payload.type == 'dragon' && state.round == '1') || state.numberOfMoves == '3') {
        //     state.stepDragon = !state.stepDragon;
        //     state.stepDwarfs = !state.stepDwarfs;
        //     state.numberOfMoves = 1;
        //     searchAction.selected = false;
        // }
    }
}