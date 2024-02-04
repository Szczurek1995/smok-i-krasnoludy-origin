import hitAction from '@/composables/typesOfActions/useHit.js';
import store from '@/main.js';
import useMove from './typesOfActions/useMove';
import useFields from './useFields';
import useModal from './useModal';

const { _hit } = hitAction();
const { _move, _enablingDisabledFields } = useMove();
const { _selectedField } = useFields();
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

    const _availableFieldsToAction = (type) => {
        const selectedField = _selectedField();

        if (!selectedField) {
            // No selected field, enabling disabled fields
            _enablingDisabledFields();
            return;
        }

        if (type === 'custom') {
            return;
        }

        // Disabling active fields
        store.state.arrayFields.forEach((field) => {
            if (!field.disabled) field.disabled = true;
        });

        // Enabling available fields
        selectedField.accessField.forEach((idField) => {
            const field = store.state.arrayFields.find(field => field.id == idField && !field.character);
            if (field) field.disabled = false;
        });

        selectedField.disabled = false;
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
                const isValidAttack = (isDwarfGroup && isStepDragon) || (isDragonGroup && isStepDwarves);
                const isValidMove = (isDragonGroup && isStepDragon) || (isDwarfGroup && isStepDwarves);

                switch (selectedAction.group) {
                    case 'move':
                        if (isValidMove) {
                            _changeSelected(searchField, selectedField);
                            _availableFieldsToAction(selectedAction.type);
                        }
                        break;
                    case 'attack':
                        if (isValidAttack) {
                            _hit(characterInField, selectedAction.type);
                        }
                        break;
                    default:
                        console.log('default - selectAction')
                        break;
                }
            } else if (!characterInField && selectedField) {
                _move(searchField, selectedAction.type);
            }
        } else {
            _openModalNotification();
        }
    }

    return {
        _selectedAction,
        _searchAction,
        _changeSelected,
        _takeAction,
        _availableFieldsToAction
    }
}

export default useCards;