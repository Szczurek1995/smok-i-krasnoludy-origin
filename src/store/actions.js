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
    changeEndGame(context, payload) {
        context.commit('changeEndGame', payload);
    },
    randomizeCards(context, payload) {
        context.commit('randomizeCards', payload);
    },
    changeCards(context, payload) {
        context.commit('changeCards', payload);
    },
    setDisableCards(context, payload) {
        context.commit('setDisableCards', payload);
    }
}