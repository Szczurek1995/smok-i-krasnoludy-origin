import hitAction from '@/composables/typesOfActions/useHit.js';
import store from '@/main.js';

const { _hit } = hitAction();

const ActionTypes = {
    SINGLE: 'single',
    DOUBLE: 'double',
};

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

    const _takeAction = async (actionName, selectedCharacter) => {
        switch (actionName) {
            case 'custom-move':
                console.log('cm');
                numberOfMoves += 1;
                break;
            case 'single-move':
                console.log('sm');
                numberOfMoves += 1;
                break;
            case 'double-move':
                console.log('dm');
                numberOfMoves += 1;
                break;
            case 'single-hit':
                _hit(selectedCharacter, ActionTypes.SINGLE);
                break;
            case 'double-hit':
                _hit(selectedCharacter, ActionTypes.DOUBLE);
                break;
            default:
                console.log('default - selectAction')
                break;
        }
    }

    return {
        _selectedAction,
        _searchAction,
        _changeSelected,
        _takeAction
    }
}

export default useCards;