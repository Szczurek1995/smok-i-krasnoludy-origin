import useCharacter from '@/composables/useCharacter.js';
import useFields from '@/composables/useFields.js';
import useCards from '@/composables/useCards.js';

const { _searchCharacter, _selectedCharacter, _disabledCharacter, _changeSelectedCharacter } = useCharacter();
const { _searchField } = useFields();
const { _changeSelectedCard, _takeCard, _randomizeCards, _removeUsedCard } = useCards();

export default {
    randomizeCards(state) {
        state.dwarvesCards = _randomizeCards(state.allDwarvesCards, 6);
        state.dragonCards = _randomizeCards(state.allDragonCards, 6);
    },
    cardField(state, payload) {
        const characterSelected = _selectedCharacter();
        const disabledCharacter = _disabledCharacter();
        const searchField = _searchField(payload.id);

        if (state.round === 0) {
            if (characterSelected && !searchField.character) {
                searchField.character = characterSelected.name;
                characterSelected.selected = false;
                characterSelected.disabled = true;

                if (disabledCharacter.length === 3) {
                    state.round = 1;
                    state.stepDragon = true;

                    state.arrayFields.forEach((field) => {
                        field.disabled = false;
                    });
                }
            }
        } else {
            const searchCharacter = _searchCharacter(searchField.character);

            _takeCard(searchField, searchCharacter);
        }
    },
    setPositionCharacter(state, payload) {
        _changeSelectedCharacter(payload);
    },
    selectCard(state, payload) {
        _changeSelectedCard(payload);
    },
    handleRoundEnd(state) {
        _removeUsedCard();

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
