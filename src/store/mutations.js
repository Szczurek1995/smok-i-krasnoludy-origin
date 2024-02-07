import useCharacter from '@/composables/useCharacter.js';
import useFields from '@/composables/useFields.js';
import useCards from '@/composables/useCards.js';
import useMove from '@/composables/typesOfActions/useMove';
import { arrayDwarvesActions, arrayDragonActions } from '@/const/variables.js';

const { _searchCharacter, _selectedCharacter } = useCharacter();
const { _searchField, _enablingDisabledFields } = useFields();
const { _selectedAction, _searchAction, _changeSelected, _takeAction, _randomizeCards } = useCards();

export default {
    randomizeCards(state) {
        state.dwarvesActions = _randomizeCards(arrayDwarvesActions, 6);
        state.dragonActions = _randomizeCards(arrayDragonActions, 6);
    },
    actionField(state, payload) {
        const characterSelected = _selectedCharacter();
        const searchField = _searchField(payload.id);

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
            const searchCharacter = _searchCharacter(searchField.character);

            _takeAction(searchField, searchCharacter);
        }
    },
    setPositionCharacter(state, payload) {
        const searchCharacter = _searchCharacter(payload);
        const characterSelected = _selectedCharacter();

        _changeSelected(searchCharacter, characterSelected);
    },
    selectAction(state, payload) {
        console.log('selectAction');
        console.log(payload);
        state.stepDragon = !state.stepDragon;
        state.stepDwarves = !state.stepDwarves;
        // const searchAction = _searchAction(payload);
        // const actionSelected = _selectedAction();

        // _enablingDisabledFields();

        // _changeSelected(searchAction, actionSelected);

        // state.activeAction = (state.activeAction === payload.nameAction) ? null : payload.nameAction;
    },
    handleRoundEnd(state) {
        const actionSelected = _selectedAction();

        if (actionSelected) actionSelected.selected = false;
        state.activeAction = null

        if (state.numberOfMoves >= 3 && state.stepDwarves) {
            state.round += 1;
        }

        if ((state.numberOfMoves === 2 && state.stepDragon && state.round === 1) || state.numberOfMoves === 3) {
            state.stepDragon = !state.stepDragon;
            state.stepDwarves = !state.stepDwarves;
            state.numberOfMoves = 1;
        }
    },
    updateGameMode(state, payload) {
        state.modeGame = payload;
    }
};
