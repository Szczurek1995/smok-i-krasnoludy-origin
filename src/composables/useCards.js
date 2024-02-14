import hitAction from '@/composables/typesOfActions/useHit.js';
import store from '@/main.js';
import useMove from './typesOfActions/useMove';
import useFields from './useFields';
import useModal from './useModal';

const { _hit } = hitAction();
const { _move, _enablingDisabledFields } = useMove();
const { _selectedField, _availableFieldsToAction } = useFields();
const { _openModalNotification } = useModal();

const useCards = () => {
    const _selectedAction = () => {
        const dwarves = store.state.dwarvesActions.find(action => action.selected);
        const dragon = store.state.dragonActions.find(action => action.selected);

        return dwarves || dragon;
    }

    const _searchAction = (payload) => {
        return store.state[payload.character + 'Actions'].find(action => action.id === payload.actionId);
    };

    const _changeSelected = (search, selectedEl, chosenAction) => {
        const resetSelection = (item) => {
            item.selected = false;
            if (chosenAction) search.chosen = '';
        };
    
        if (search && search.selected) {
            resetSelection(search);
        } else {
            if (selectedEl) {
                resetSelection(selectedEl);
            }
    
            if (chosenAction) search.chosen = chosenAction;
            search.selected = true;
        }
    };

    const _takeAction = async (searchField, characterInField) => {
        const selectedAction = _selectedAction();
        const selectedField = _selectedField();

        if (selectedAction) {
            if (characterInField) {
                const isDwarfGroup = characterInField.group === 'dwarves';
                const isDragonGroup = characterInField.group === 'dragon';
                const isStepDragon = store.state.stepDragon;
                const isStepDwarves = store.state.stepDwarves;
                const isValid = (isDragonGroup && isStepDragon) || (isDwarfGroup && isStepDwarves);

                switch (selectedAction.chosen) {
                    case 'move':
                    case 'fly':
                        if (isValid) {
                            _changeSelected(searchField, selectedField);
                            _availableFieldsToAction(selectedAction.chosen);
                        }
                        break;
                    case 'attack':
                        if (isValid) {
                            _changeSelected(searchField, selectedField);

                            _availableFieldsToAction('attack', selectedAction.attackRange);
                        } else if (selectedField) {
                            _hit(characterInField, selectedAction);
                        }
                        break;
                    default:
                        console.log('default - selectAction')
                        break;
                }
            } else if (!characterInField && selectedField && selectedAction.chosen !== 'attack') {
                _move(searchField, selectedAction);
            }
        } else {
            _openModalNotification();
        }
    }

    const _randomizeCards = (array, count) => {
        let newArray = [];

        for (let i = 0; i < count; i++) {
            const randomIndex = Math.floor(Math.random() * array.length);
            const randomObject = array.splice(randomIndex, 1)[0];
            newArray.push(randomObject);
        }

        return newArray;
    }

    return {
        _selectedAction,
        _searchAction,
        _changeSelected,
        _takeAction,
        _availableFieldsToAction,
        _randomizeCards
    }
}

export default useCards;