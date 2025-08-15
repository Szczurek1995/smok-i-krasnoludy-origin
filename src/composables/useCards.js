import hitCard from '@/composables/typesOfCards/useHit.js';
import store from '@/main.js';
import useMove from './typesOfCards/useMove';
import useFields from './useFields';
import useModal from './useModal';

const { _hit } = hitCard();
const { _move } = useMove();
const { _selectedField, _availableFieldsToCard, _enablingDisabledFields, _changeSelectedField } = useFields();
const { _openModalNotification } = useModal();

const useCards = () => {
    const _selectedCard = () => {
        const dwarves = store.state.dwarvesCards.find(card => card.selected);
        const dragon = store.state.dragonCards.find(card => card.selected);

        return dwarves || dragon;
    };

    const _searchCard = (payload) => {
        return store.state[payload.character + 'Cards'].find(card => card.id === payload.id);
    };

    const _changeSelectedCard = (card) => {
        const searchCard = _searchCard(card);
        const selectedCard = _selectedCard();

        _enablingDisabledFields();

        if (selectedCard) {
            if (selectedCard.id === card.id && card.chosen != null) {
                if (selectedCard.chosen == null) {
                    searchCard.chosen = card.chosen;
                } else {
                    if (searchCard.chosen === card.chosen) {
                        selectedCard.selected = false;
                        searchCard.chosen = null;
                    } else {
                        searchCard.chosen = card.chosen;
                    }
                }
            } else {
                selectedCard.selected = false;
                selectedCard.chosen = null;
            }
        }

        if (!selectedCard || selectedCard.id !== card.id) {
            searchCard.selected = true;
            searchCard.chosen = card.chosen;
        }
    };

    const _takeCard = async (searchField, characterInField) => {
        const selectedCard = _selectedCard();
        const selectedField = _selectedField();

        if (!selectedCard || !selectedCard.chosen) {
            _openModalNotification();
            return;
        }

        const isMoveOrFly = ['move', 'fly'].includes(selectedCard.chosen);
        const isAttack = selectedCard.chosen === 'attack';

        if (characterInField) {
            const isValid = (() => {
                if (characterInField.group === 'dragon') {
                    return store.state.stepDragon;
                } else if (characterInField.group === 'dwarves') {
                    return store.state.stepDwarves;
                }
                return false;
            })();

            if ((isMoveOrFly || isAttack) && isValid) {
                _changeSelectedField(searchField);
                _availableFieldsToCard(selectedCard);
            } else if (isAttack && selectedField) {
                _hit(characterInField, selectedCard);
            }
        } else if (selectedField && !isAttack) {
            _move(searchField, selectedCard);
        }
    };

    const _randomizeCards = (allCards, numberOfCards, currentCards) => {
        let newArray = [];

        const currentIds = currentCards ? currentCards.map(card => card.id) : [];

        const availableCards = allCards.filter(card => card.disabled === false && !currentIds.includes(card.id));

        if (currentCards && currentCards.length) {
            if (currentCards.length === 5) {
                numberOfCards = 1;
            } else if (currentCards.length === 6) {
                numberOfCards = 0;
            }
        }

        if (availableCards.length === 0) {
            store.dispatch('changeEndGame', true);
            return availableCards;
        }

        if (availableCards.length <= numberOfCards) {
            return availableCards;
        }

        while (newArray.length < numberOfCards) {
            const randomIndex = Math.floor(Math.random() * availableCards.length);
            const randomElement = availableCards.splice(randomIndex, 1)[0];
            newArray.push(randomElement);
        }

        if (numberOfCards === 1 || numberOfCards === 2) {
            store.state.numberOfMoves += 1;
            store.dispatch('changeStep');
        }

        return newArray;
    };

    const _changeCards = (state) => {
        const dwarvesCards = state.dwarvesCards;
        const dragonCards = state.dragonCards;
        const stepDwarves = state.stepDwarves;
        const stepDragon = state.stepDragon;

        

        console.log('_changeCards')
    };

    const _removeUsedCard = () => {
        const dwarvesIndex = store.state.dwarvesCards.findIndex(card => card.selected);
        const dragonIndex = store.state.dragonCards.findIndex(card => card.selected);

        if (dwarvesIndex !== -1) {
            store.state.dwarvesCards[dwarvesIndex].selected = false;
            store.state.dwarvesCards[dwarvesIndex].disabled = true;
            store.state.dwarvesCards.splice(dwarvesIndex, 1);
        } else if (dragonIndex !== -1) {
            store.state.dragonCards[dragonIndex].selected = false;
            store.state.dragonCards[dragonIndex].disabled = true;
            store.state.dragonCards.splice(dragonIndex, 1);
        }
    };

    const _disableCard = (character) => {
        const { characterGroup, characterAction } = character;
        const cardsInHandFound = store.state[characterGroup + 'Cards'].filter(card => card[characterAction]);
        const otherCardsFound = store.state['all' + characterGroup.charAt(0).toUpperCase() + characterGroup.slice(1) + 'Cards'].filter(card => card[characterAction]);

        cardsInHandFound.forEach(card => {
            card.disabled = true;
        });

        otherCardsFound.forEach(card => {
            card.disabled = true;
        });
    };

    return {
        _selectedCard,
        _searchCard,
        _changeSelectedCard,
        _takeCard,
        _randomizeCards,
        _removeUsedCard,
        _disableCard,
        _changeCards
    };
};

export default useCards;