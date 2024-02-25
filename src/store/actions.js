export default {
    cardField(context, payload) {
        context.commit('cardField', payload);
    },
    setPositionCharacter(context, payload) {
        context.commit('setPositionCharacter', payload);
    },
    selectCard(context, payload) {
        context.commit('selectCard', payload);
    },
    setGameMode(context, payload) {
        context.commit('updateGameMode', payload);
    },
    changeStep(context, payload) {
        context.commit('handleRoundEnd', payload);
    },
    randomizeCards(context, payload) {
        context.commit('randomizeCards', payload);
    },
    setDisableCarts(context, payload) {
        context.commit('setDisableCarts', payload);
    }
}