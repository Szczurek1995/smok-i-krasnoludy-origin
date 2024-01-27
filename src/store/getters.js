export default {
    fields(state) {
        return state.arrayFields;
    },
    characters(state) {
        return state.arrayCharacters;
    },
    characterLifeName: (state) => (name) => {
        return state.arrayCharacters.find(character => character.name === name).life;
    },
    dragonActions(state) {
        return state.dragonActions;
    },
    dwarfsActions(state) {
        return state.dwarfsActions;
    },
    round(state) {
        return state.round;
    },
    numberOfMoves(state) {
        return state.numberOfMoves;
    },
    stepDwarfs(state) {
        return state.stepDwarfs;
    },
    stepDragon(state) {
        return state.stepDragon;
    },
    roundInfo(state) {
        return state.roundInfo;
    },    
    modeGame(state) {
        return state.modeGame;
    }
}