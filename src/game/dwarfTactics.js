export const getDwarfTactic = (card, action = card?.chosen) => {
    if (action === 'move' && card.doublemove) return 'teamMove';
    if (action === 'attack' && card.doubleattack) return 'flank';
    return null;
};

export const canCastNet = (state) => state.activeSide === 'dwarves' && !state.dragonTrapped
    && state.arrayCharacters.some(character => character.action === 'net' && character.life > 0);

export const canEscapeNet = (state) => state.activeSide === 'dragon' && state.dragonTrapped
    && state.round > 1 && state.numberOfMoves === 1 && state.doubleMove === 1;

const isLivingDwarf = (state, field, ability) => state.arrayCharacters.some(character =>
    character.name === field.character && character.group === 'dwarves' && character.life > 0
    && (!ability || character.action === ability));

export const canShootCrossbow = (state) => state.arrayCharacters.some(character =>
    character.action === 'crossbow' && character.life > 0);

export const canUseDwarfCardFrom = (state, field, action) =>
    isLivingDwarf(state, field, action === 'crossbow' ? 'crossbow' : undefined);

const targetsFromSource = (state, tactic, source) => {
    if (tactic === 'teamMove') {
        if (source.character === state.firstTeamMover) return [];
        return state.arrayFields.filter(field => source.accessFields.includes(field.id) && !field.character);
    }

    const dragon = state.arrayFields.find(field => field.character === 'dragon');
    if (!dragon || !dragon.accessFields.includes(source.id)) return [];
    const partners = state.arrayFields.filter(field => field.id !== source.id && dragon.accessFields.includes(field.id)
        && isLivingDwarf(state, field));
    return state.supportFieldId == null ? partners
        : partners.some(field => field.id === state.supportFieldId) ? [dragon] : [];
};

export const getDwarfTacticTargets = (state, tactic, source) => {
    if (source) return isLivingDwarf(state, source) ? targetsFromSource(state, tactic, source) : [];

    return state.arrayFields.filter(field => isLivingDwarf(state, field) && targetsFromSource(state, tactic, field).length);
};

export const canUseEye = (state) => state.activeSide === 'dwarves' && !state.result && !state.eyeUsed
    && !state.pendingCombat && !state.discardSelection && state.doubleMove === 1
    && state.arrayCharacters.some(character => character.action === 'eye' && character.life > 0);
