export default {
    actionField(context, payload) {
        context.commit('actionField', payload);
    },
    setPositionCharacter(context, payload) {
        context.commit('setPositionCharacter', payload);
    },
    selectAction(context, payload) {
        context.commit('selectAction', payload);
    },
    setGameMode(context, payload) {
        context.commit('updateGameMode', payload);
    },
    changeStep(context, payload) {
        context.commit('handleRoundEnd', payload);
    },
    randomizeCards(context, payload) {
        context.commit('randomizeCards', payload);
    }
}