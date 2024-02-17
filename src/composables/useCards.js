import hitAction from '@/composables/typesOfActions/useHit.js';
import store from '@/main.js';
import useMove from './typesOfActions/useMove';
import useFields from './useFields';
import useModal from './useModal';

const { _hit } = hitAction();
const { _move } = useMove();
const { _selectedField, _availableFieldsToAction } = useFields();
const { _openModalNotification } = useModal();

const useCards = () => {
    const _selectedAction = () => {
        const dwarves = store.state.dwarvesActions.find(action => action.selected);
        const dragon = store.state.dragonActions.find(action => action.selected);

        return dwarves || dragon;
    };

    const _searchAction = (payload) => {
        return store.state[payload.character + 'Actions'].find(action => action.id === payload.actionId);
    };

    const _changeSelected = (search, selectedEl, chosenAction) => {
        const resetSelection = (item) => {
            item.selected = false;
            item.chosen = '';
        };

        const selectItem = (item) => {
            resetSelection(item);
            item.selected = true;
            item.chosen = chosenAction;
        };

        if (search && search.selected) {
            resetSelection(search);
        } else {
            if (selectedEl) {
                resetSelection(selectedEl);
            }
            if (search) {
                selectItem(search);
            }
        }
    };

    const _takeAction = async (searchField, characterInField) => {
        const selectedAction = _selectedAction();
        const selectedField = _selectedField();

        if (!selectedAction) {
            _openModalNotification();
            return;
        }

        if (characterInField) {
            const { group } = characterInField;
            const isDwarfGroup = group === 'dwarves';
            const isDragonGroup = group === 'dragon';
            const isStepDragon = store.state.stepDragon;
            const isStepDwarves = store.state.stepDwarves;
            const isValid = (isDragonGroup && isStepDragon) || (isDwarfGroup && isStepDwarves);

            if (isValid) {
                _changeSelected(searchField, selectedField);
                _availableFieldsToAction(selectedAction);
            }

            if (selectedAction.chosen === 'attack' && !isValid && selectedField) {
                _hit(characterInField, selectedAction);
            }

        } else if (selectedField && selectedAction.chosen !== 'attack') {
            _move(searchField, selectedAction);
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

    const _removeUsedAction = () => {
        const dwarvesIndex = store.state.dwarvesActions.findIndex(action => action.selected);
        const dragonIndex = store.state.dragonActions.findIndex(action => action.selected);

        if (dwarvesIndex !== -1) {
            store.state.dwarvesActions.splice(dwarvesIndex, 1);
        } else if (dragonIndex !== -1) {
            store.state.dragonActions.splice(dragonIndex, 1);
        }
    };

    return {
        _selectedAction,
        _searchAction,
        _changeSelected,
        _takeAction,
        _randomizeCards,
        _removeUsedAction
    };
};

export default useCards;