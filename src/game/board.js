import { canUseDwarfCardFrom, getDwarfTactic, getDwarfTacticTargets } from './dwarfTactics.js';
import { isDragonActionBlocked } from './dragonAbilities.js';

export const findField = (state, id) => state.arrayFields.find(field => field.id === Number(id));

export const findCharacterField = (state, name) => state.arrayFields.find(field => field.character === name);

export const findSelectedField = (state) => state.arrayFields.find(field => field.selected);

export const findActionSource = (state) => state.stepDragon ? findCharacterField(state, 'dragon') : findSelectedField(state);

const rayTo = (source, target) => source.attackRays.find(ray => ray.includes(target.id));

export const getFieldsAlongRay = (state, source, target) =>
    (rayTo(source, target) ?? []).map(id => findField(state, id));

const isMoveDestination = (source, target, action) =>
    !target.character && (action === 'fly' || source.accessFields.includes(target.id));

const getDragonActionTargets = (state, card, action, source = findCharacterField(state, 'dragon')) => {
    if (!source || isDragonActionBlocked(state, card, action)) return [];
    if (action === 'attack') {
        const opponents = state.arrayCharacters.filter(character => character.group === 'dwarves' && character.life > 0);
        return state.arrayFields.filter(field => opponents.some(character => character.name === field.character)
            && (card.attackRange === 'long' ? rayTo(source, field) : source.accessFields.includes(field.id)));
    }

    if (action !== 'move' && action !== 'fly') return [];
    return state.arrayFields.filter(field => isMoveDestination(source, field, action));
};

export const clearFieldSelection = (state) => {
    state.supportFieldId = null;
    state.arrayFields.forEach(field => {
        field.disabled = false;
        field.selected = false;
    });
};

const getDwarfActionTargets = (state, source, action) => {
    if (!canUseDwarfCardFrom(state, source, action)) return [];
    if (action === 'move') return state.arrayFields.filter(field => isMoveDestination(source, field, action));

    const dragon = findCharacterField(state, 'dragon');
    if (!dragon) return [];
    if (action === 'attack') return source.accessFields.includes(dragon.id) ? [dragon] : [];
    if (action !== 'crossbow') return [];

    const ray = rayTo(source, dragon);
    if (!ray) return [];
    const blockers = ray.slice(0, ray.indexOf(dragon.id));
    return blockers.every(id => !findField(state, id)?.character) ? [dragon] : [];
};

export const getCardActionTargets = (state, card, action, group, source) => {
    if (group === 'dragon') return getDragonActionTargets(state, card, action, source);
    const tactic = getDwarfTactic(card, action);
    if (tactic) return getDwarfTacticTargets(state, tactic, source);
    return source ? getDwarfActionTargets(state, source, action) : [];
};

export const highlightCardFields = (state, card) => {
    const selected = findActionSource(state);
    const group = state.stepDragon ? 'dragon' : 'dwarves';
    if (!selected && !state.stepDragon && !getDwarfTactic(card)) {
        if (card.chosen === 'crossbow') {
            state.arrayFields.forEach(field => { field.disabled = !canUseDwarfCardFrom(state, field, 'crossbow'); });
        } else {
            clearFieldSelection(state);
        }
        return;
    }

    const targets = getCardActionTargets(state, card, card.chosen, group, selected);
    state.arrayFields.forEach(field => {
        field.disabled = field !== selected && !targets.includes(field);
    });
};

export const toggleSelectedField = (state, field) => {
    const selected = findSelectedField(state);
    if (selected) selected.selected = false;
    if (selected !== field) field.selected = true;
};
