const _searchField = (state, payload) => {
    return state.find(field => field.id == payload);
}

const _fieldSelected = (state) => {
    return state.find(field => field.selected === true);
}

const _searchCharacter = (state, payload) => {
    return state.find(character => character.name == payload);
}

const _characterSelected = (state) => {
    return state.find(character => character.selected === true);
}

const _actionSelected = (state, type) => {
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
    if (search.selected) {
        search.selected = false;
    } else {
        if (selectedEl) {
            selectedEl.selected = false;
        }
        
        search.selected = true;

        // if (type == 'action' && state) state.numberOfMoves = state.numberOfMoves + 1;
    }
}

export { _searchField, _fieldSelected, _characterSelected, _searchCharacter, _actionSelected, _searchAction, _changeSelected }