import useCharacter from '@/composables/useCharacter.js';
import useFields from '@/composables/useFields.js';
import useCards from '@/composables/useCards.js';

const { _searchCharacter, _selectedCharacter, _disabledCharacter, _changeSelectedCharacter } = useCharacter();
const { _searchField } = useFields();
const { _changeSelectedCard, _takeCard, _randomizeCards, _removeUsedCard, _disableCard, _changeCards } = useCards();

export default {
    randomizeCards(state) {
        const numberOfCards = state.round === 0 ? 6 : 2;
        const { allDwarvesCards, allDragonCards, stepDragon } = state;

        if (state.round === 0 || !stepDragon) {
            const newDwarvesCards = state.dwarvesCards ? [...state.dwarvesCards, ..._randomizeCards(allDwarvesCards, numberOfCards, state.dwarvesCards)] : _randomizeCards(allDwarvesCards, numberOfCards);
            state.dwarvesCards = newDwarvesCards;
        }

        if (state.round === 0 || stepDragon) {
            const newDragonCards = state.dragonCards ? [...state.dragonCards, ..._randomizeCards(allDragonCards, numberOfCards, state.dragonCards)] : _randomizeCards(allDragonCards, numberOfCards);
            state.dragonCards = newDragonCards;
        }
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
    changeCards(state, payload) {
        _changeCards(state, payload);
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
    changeEndGame(state, payload) {
        state.endGame = payload;
    },
    updateGameMode(state, payload) {
        state.modeGame = payload;
    },
    setDisableCards(state, payload) {
        _disableCard(payload);
    }
};
