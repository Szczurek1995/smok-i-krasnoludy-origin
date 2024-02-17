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

    // const _takeCard = async (searchField, characterInField) => {
    //     const selectedCard = _selectedCard();
    //     const selectedField = _selectedField();
    //     const { group } = characterInField;
    //     const isDwarfGroup = group === 'dwarves';
    //     const isDragonGroup = group === 'dragon';
    //     const isStepDragon = store.state.stepDragon;
    //     const isStepDwarves = store.state.stepDwarves;
    //     const isValid = (isDragonGroup && isStepDragon) || (isDwarfGroup && isStepDwarves);

    //     if (!selectedCard.chosen) {
    //         _openModalNotification();
    //         return;
    //     }
        
    //     if (selectedCard.chosen && isValid && selectedCard.chosen !== 'defense') {
    //         _changeSelectedField(searchField, selectedField);
    //         _availableFieldsToCard(selectedCard);
    //     } else {
    //         if (selectedCard.chosen === 'attack' && selectedField && characterInField && !isValid) {
    //             console.log(characterInField);
    //             _hit(characterInField, selectedCard);
    //         } else if (!characterInField && selectedField && selectedCard.chosen !== 'attack' && selectedCard.chosen !== 'defense') {
    //             _move(searchField, selectedCard);
    //         }
    //     }
    // };

    const _takeCard = async (searchField, characterInField) => {
        const selectedCard = _selectedCard();
        const selectedField = _selectedField();

        if (!selectedCard.chosen) {
            _openModalNotification();
            return;
        }

        if (characterInField) {
            const isDwarfGroup = characterInField.group === 'dwarves';
            const isDragonGroup = characterInField.group === 'dragon';
            const isStepDragon = store.state.stepDragon;
            const isStepDwarves = store.state.stepDwarves;
            const isValid = (isDragonGroup && isStepDragon) || (isDwarfGroup && isStepDwarves);

            switch (selectedCard.chosen) {
                case 'move':
                case 'fly':
                    if (isValid) {
                        _changeSelectedField(searchField, selectedField);
                        _availableFieldsToCard(selectedCard);
                    }
                    break;
                case 'attack':
                    if (isValid) {
                        _changeSelectedField(searchField, selectedField);
                        _availableFieldsToCard(selectedCard);
                    } else if (selectedField) {
                        _hit(characterInField, selectedCard);
                    }
                    break;
                default:
                    console.log('default - selectCard');
                    break;
            }
        } else if (selectedField && selectedCard.chosen !== 'attack') {
            _move(searchField, selectedCard);
        }
    };

    const _randomizeCards = (array, count) => {
        var newArray = [];

        if (array.length <= count) {
            return array;
        }

        while (newArray.length < count) {
            var randomIndex = Math.floor(Math.random() * array.length);
            var randomElement = array.splice(randomIndex, 1)[0];
            newArray.push(randomElement);
        }

        return newArray;
    };

    const _removeUsedCard = () => {
        const dwarvesIndex = store.state.dwarvesCards.findIndex(card => card.selected);
        const dragonIndex = store.state.dragonCards.findIndex(card => card.selected);

        if (dwarvesIndex !== -1) {
            store.state.dwarvesCards.splice(dwarvesIndex, 1);
        } else if (dragonIndex !== -1) {
            store.state.dragonCards.splice(dragonIndex, 1);
        }
    };

    return {
        _selectedCard,
        _searchCard,
        _changeSelectedCard,
        _takeCard,
        _randomizeCards,
        _removeUsedCard
    };
};

export default useCards;