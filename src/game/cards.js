export const HAND_LIMIT = 6;

export const getActiveCards = (state) => {
    if (state.activeSide === null) return { hand: null, deck: null, group: null };
    return state.activeSide === 'dragon'
        ? { hand: state.dragonCards, deck: state.allDragonCards, group: 'dragon' }
        : { hand: state.dwarvesCards, deck: state.allDwarvesCards, group: 'dwarves' };
};

export const findSelectedCard = (state) => getActiveCards(state).hand?.find(card => card.selected);

export const getAvailableCards = (deck, hand) => {
    const handIds = new Set(hand.map(card => card.id));
    return deck.filter(card => !card.disabled && !handIds.has(card.id));
};

export const getDrawCount = (state) => {
    const { hand, deck } = getActiveCards(state);
    return hand ? Math.min(2, getAvailableCards(deck, hand).length) : 0;
};

export const drawCards = (deck, hand, requestedCount) => {
    const available = getAvailableCards(deck, hand);
    const drawn = [];
    const count = Math.min(requestedCount, available.length);
    while (drawn.length < count) {
        const index = Math.floor(Math.random() * available.length);
        drawn.push(available.splice(index, 1)[0]);
    }
    return drawn;
};

export const discardCard = (state, group, id) => {
    const hand = state[group + 'Cards'];
    const index = hand.findIndex(card => card.id === id);
    if (index === -1) return;

    const [card] = hand.splice(index, 1);
    card.selected = false;
    card.disabled = true;
    card.chosen = null;
    state.spentCards[group] += 1;
    return card;
};

export const disableCrossbowCards = (state) => {
    for (const card of [...state.dwarvesCards, ...state.allDwarvesCards]) {
        if (card.type.length === 1 && card.type[0] === 'crossbow') card.disabled = true;
    }
};
