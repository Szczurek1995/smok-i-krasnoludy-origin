import useCharacter from '@/composables/useCharacter.js';
import useFields from '@/composables/useFields.js';
import useCards from '@/composables/useCards.js';

const { _searchCharacter, _characterSelected } = useCharacter();
const { _searchField, _selectedField } = useFields();
const { _selectedAction, _searchAction, _changeSelected, _takeAction } = useCards();

export default {
    actionField(state, payload) {
        const objActions = { 'dwarfsActions': state.dwarfsActions, 'dragonActions': state.dragonActions };
        const characterSelected = _characterSelected(state.arrayCharacters);
        const searchField = _searchField(state.arrayFields, payload.id);
        const fieldSelected = _selectedField(state.arrayFields);
        const actionSelected = _selectedAction(objActions);

        if (state.round === 0) {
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
                    });
                }
            }
        } else {
            // // Disable active fields
            // state.arrayFields.forEach((field) => {
            //     if (!field.disabled) field.disabled = true;
            // });

            // // Enable available fields
            // searchField.accessField.forEach((idField) => {
            //     const fieldTest = state.arrayFields.find((field) => field.id == idField);
            //     fieldTest.disabled = false;
            // });

            // // Enable selected field
            // searchField.disabled = false;

            // if (actionSelected) {
            //     console.log('actionField searchField');
            _changeSelected(searchField, fieldSelected);

            if (searchField.character === 'dragon' && state.stepDragon) {
                console.log('dragon');
            }

            if (searchField.character.includes('dwarf') && state.stepDwarfs) {
                console.log('dwarf');
            }
            // }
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
        const searchCharacter = _searchCharacter(state.arrayCharacters, state.stepDwarfs ? 'dragon' : 'dwarf1');

        _changeSelected(searchAction, actionSelected);

        if (state.activeAction === payload.nameAction) {
            state.activeAction = null;
        } else {
            state.activeAction = payload.nameAction;

            _takeAction(state, payload, searchCharacter);
        }
    },
    updateGameMode(state, payload) {
        state.modeGame = payload;
    },
    handleRoundEnd(state) {
        const objActions = { 'dwarfsActions': state.dwarfsActions, 'dragonActions': state.dragonActions };
        const searchAction = _searchAction(objActions, state.stepDragon ? 'dragon' : 'dwarfs');

        searchAction.selected = false;
        state.activeAction = null

        if (state.numberOfMoves >= 3 && state.stepDwarfs) {
            state.round += 1;
        }

        if ((state.numberOfMoves === 2 && state.stepDragon && state.round === 1) || state.numberOfMoves === 3) {
            state.stepDragon = !state.stepDragon;
            state.stepDwarfs = !state.stepDwarfs;
            state.numberOfMoves = 1;
        }
    }
};
