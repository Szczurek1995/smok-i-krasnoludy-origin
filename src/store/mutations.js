import useCharacter from '@/composables/useCharacter.js';
import useFields from '@/composables/useFields.js';
import useCards from '@/composables/useCards.js';
import useModal from '@/composables/useModal';

const { _searchCharacter, _characterSelected } = useCharacter();
const { _searchField, _selectedField } = useFields();
const { _selectedAction, _searchAction, _changeSelected, _takeAction } = useCards();
const { _openModalNotification } = useModal();

export default {
    actionField(state, payload) {
        const characterSelected = _characterSelected();
        const searchField = _searchField(payload.id);
        const fieldSelected = _selectedField();
        const actionSelected = _selectedAction();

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

            if (actionSelected && searchCharacter) {
                const isDwarfGroup = searchCharacter.group === 'dwarfs';
                const isDragonGroup = searchCharacter.group === 'dragon';
            
                if ((isDwarfGroup && state.stepDragon) || (isDragonGroup && state.stepDwarfs)) {
                    _changeSelected(searchField, fieldSelected);
                    _takeAction(actionSelected.name, searchCharacter);
                }
            } else {
                if (!actionSelected) _openModalNotification();
            }
        }
    },
    setPositionCharacter(state, payload) {
        const searchCharacter = _searchCharacter(payload);
        const characterSelected = _characterSelected();

        _changeSelected(searchCharacter, characterSelected);
    },
    selectAction(state, payload) {
        const searchAction = _searchAction(payload);
        const actionSelected = _selectedAction();

        _changeSelected(searchAction, actionSelected);

        state.activeAction = (state.activeAction === payload.nameAction) ? null : payload.nameAction;
    },
    updateGameMode(state, payload) {
        state.modeGame = payload;
    },
    handleRoundEnd(state) {
        const actionSelected = _selectedAction();

        if (actionSelected) actionSelected.selected = false;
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
