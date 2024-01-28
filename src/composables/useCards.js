import hitAction from '@/composables/typesOfActions/useHit.js';

const { _hit } = hitAction();

const ActionTypes = {
    SINGLE: 'single',
    DOUBLE: 'double',
};

const useCards = () => {
    const _selectedAction = (state, type) => {
        const dwarfs = state.dwarfsActions.find(action => action.selected === true);
        const dragon = state.dragonActions.find(action => action.selected === true);

        if (type === 'dwarfs') {
            return dwarfs;
        } else if (type === 'dragon') {
            return dragon;
        } else {
            if (dwarfs || dragon) return true;
        }
    }

    const _searchAction = (state, payload) => {
        if (payload.type === 'dwarfs' || payload.type === 'dragon') {
            return state[payload.type + 'Actions'].find(action => action.name === payload.nameAction);
        } else if (payload === 'dwarfs' || payload === 'dragon') {
            return state[payload + 'Actions'].find(action => action.selected === true);
        }
    
        return null;
    };

    const _changeSelected = (search, selectedEl) => {
        if (search.selected) {
            search.selected = false;
        } else {
            if (selectedEl) {
                selectedEl.selected = false;
            }

            search.selected = true;
        }
    }

    const _takeAction = async (state, payload, searchCharacter) => {
        if (payload.type === 'dwarfs') {
            // Handle dwarfs action
            switch (payload.nameAction) {
                case 'single-move':
                    console.log('sm');
                    state.numberOfMoves += 1;
                    break;
                case 'double-move':
                    console.log('dm');
                    state.numberOfMoves += 1;
                    break;
                case 'single-hit':
                    console.log('sh');
                    _hit(searchCharacter, ActionTypes.SINGLE);
                    break;
                case 'double-hit':
                    console.log('dh');
                    _hit(searchCharacter, ActionTypes.DOUBLE);
                    break;
                default:
                    console.log('dwarfs default - selectAction')
                    break;
            }
        }

        if (payload.type === 'dragon') {
            // Handle dragon action
            switch (payload.nameAction) {
                case 'custom-move':
                    console.log('cm');
                    state.numberOfMoves += 1;
                    break;
                case 'single-move':
                    console.log('sm');
                    state.numberOfMoves += 1;
                    break;
                case 'double-move':
                    console.log('dm');
                    state.numberOfMoves += 1;
                    break;
                case 'single-hit':
                    console.log('sh');
                    _hit(searchCharacter, ActionTypes.SINGLE);
                    break;
                case 'double-hit':
                    console.log('dh');
                    _hit(searchCharacter, ActionTypes.DOUBLE);
                    break;
                default:
                    console.log('dragon default - selectAction')
                    break;
            }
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