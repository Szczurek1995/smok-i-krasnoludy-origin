import useCharacter from '@/composables/useCharacter.js';
import useFields from '@/composables/useFields.js';
import useAction from '@/composables/useAction.js';
import useActionType from '@/composables/useActionType.js';

const {
    _searchCharacter,
    _characterSelected
} = useCharacter();

const {
    _searchField,
    _selectedField
} = useFields();

const {
    _selectedAction,
    _searchAction,
    _changeSelected
} = useAction();

const {
    _hit
} = useActionType();

export default {
    actionField(state, payload) {
        const objActions = { 'dwarfsActions': state.dwarfsActions, 'dragonActions': state.dragonActions };
        const characterSelected = _characterSelected(state.arrayCharacters);
        const searchField = _searchField(state.arrayFields, payload.id);
        const fieldSelected = _selectedField(state.arrayFields);
        const actionSelected = _selectedAction(objActions);
        console.log(state);
        console.log(payload);

        if (state.round == '0') {
            if (characterSelected && !searchField.character) {
                searchField.character = characterSelected.name;
                characterSelected.selected = false;
                characterSelected.disabled = true;
                state.setCharacterCount += 1;

                if (state.setCharacterCount === 3) {
                    state.round = 1;
                    state.stepDragon = true;

                    state.arrayFields.forEach((field) => {
                        field.disabled = false;
                    })
                }
            }
        }
        else {
            //Disabling active fields
            state.arrayFields.forEach((field) => {
                if(!field.disabled) field.disabled = true;
            })

            //Enabling available fields
            searchField.accessField.forEach((idField) => {
                const fieldTest = state.arrayFields.find(field => field.id == idField);
                fieldTest.disabled = false;
            });

            //Enabling selected field
            searchField.disabled = false;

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
        const actionSelected = _selectedAction(objActions, payload.type);
        const searchAction = _searchAction(objActions, payload);
        const searchCharacter = _searchCharacter(state.arrayCharacters, 'dragon');

        _changeSelected(searchAction, actionSelected, 'action', state);

        if (state.activeAction == payload.nameAction) {
            state.activeAction = null
        } else {
            state.activeAction = payload.nameAction;

            if (payload.type === 'dwarfs') {

                if (payload.nameAction === 'single-move') {
                    console.log('sm')
                }

                if (payload.nameAction === 'double-move') {
                    console.log('dm')
                }

                if (payload.nameAction === 'single-hit') {
                    // console.log('sh')

                    _hit(searchCharacter, 'single');
                }

                if (payload.nameAction === 'double-hit') {
                    // console.log('dh')

                    _hit(searchCharacter, 'double');
                }
            }

            if (payload.nameAction === 'dragon') {

            }
        }

        if (state.numberOfMoves === 3 && payload.type === 'dwarfs') {
            state.round += 1;
        }

        if ((state.numberOfMoves === 2 && payload.type === 'dragon' && state.round === 1) || state.numberOfMoves === 3) {
            state.stepDragon = !state.stepDragon;
            state.stepDwarfs = !state.stepDwarfs;
            state.numberOfMoves = 1;
            searchAction.selected = false;
        }
    },
    updateGameMode(state, payload) {
        state.modeGame = payload;
    }
}