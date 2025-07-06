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
    dragonCards(state) {
        return state.dragonCards;
    },
    dwarvesCards(state) {
        return state.dwarvesCards;
    },
    round(state) {
        return state.round;
    },
    numberOfMoves(state) {
        return state.numberOfMoves;
    },
    stepDwarves(state) {
        return state.stepDwarves;
    },
    stepDragon(state) {
        return state.stepDragon;
    },
    roundInfo(state) {
        return state.roundInfo;
    },    
    modeGame(state) {
        return state.modeGame;
    },
    endGame(state) {
        return state.endGame;
    }
}