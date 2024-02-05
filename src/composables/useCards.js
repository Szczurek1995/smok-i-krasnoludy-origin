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
        return store.state[payload.type + 'Actions'].find(action => action.name === payload.nameAction);
    };

    const _changeSelected = (search, selectedEl) => {
        if (search && search.selected) {
            search.selected = false;
        } else {
            if (selectedEl) {
                selectedEl.selected = false;
            }

            search.selected = true;
        }
    }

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

                switch (selectedAction.group) {
                    case 'move':
                        if (isValid) {
                            _changeSelected(searchField, selectedField);
                            _availableFieldsToAction(selectedAction.type);
                        }
                        break;
                    case 'attack':
                        if (isValid) {
                            _changeSelected(searchField, selectedField);

                            if (selectedAction.type === 'single') {
                                _availableFieldsToAction(selectedAction.type);
                            } else {
                                _availableFieldsToAction(selectedAction.group);
                            }
                        } else if (selectedField) {
                            _hit(characterInField, selectedAction.type);
                        }
                        break;
                    default:
                        console.log('default - selectAction')
                        break;
                }
            } else if (!characterInField && selectedField && selectedAction.group !== 'attack') {
                _move(searchField, selectedAction.type);
            }
        } else {
            _openModalNotification();
        }
    }

    const _randomizeCards = (array, count) => {
        return Array.from({ length: count }, () => array[Math.floor(Math.random() * array.length)]);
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