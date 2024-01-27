const useAction = () => {
    const _selectedAction = (state, type) => {
        const dwarfs = state.dwarfsActions.find(action => action.selected === true);
        const dragon = state.dragonActions.find(action => action.selected === true);
    
        if (type == 'dwarfs') {
            return dwarfs;
        } else if (type == 'dragon') {
            return dragon;
        } else {
            if (dwarfs || dragon) return true;
        }
    }
    
    const _searchAction = (state, payload) => {
        if (payload.type == 'dwarfs') {
            return state.dwarfsActions.find(action => action.name == payload.nameAction);
        } else if (payload.type == 'dragon') {
            return state.dragonActions.find(action => action.name == payload.nameAction);
        }
    }
    
    const _changeSelected = (search, selectedEl, type = null, state = null) => {
        console.log('_changeSelected');
        console.log(search);
        console.log(selectedEl);
        console.log(type);
        console.log(state);

        if (search.selected) {
            search.selected = false;
        } else {
            if (selectedEl) {
                selectedEl.selected = false;
            }
            
            search.selected = true;
    
            if (type == 'action' && state) state.numberOfMoves += 1;
        }
    }

    return {
        _selectedAction,
        _searchAction,
        _changeSelected
    }
}

export default useAction;