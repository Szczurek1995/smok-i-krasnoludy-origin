import { computed, shallowRef, watch } from 'vue';
import { characterLabels } from '@/game/characters.js';

export const DAMAGE_FEEDBACK_MS = 640;
export const REDUCED_DAMAGE_FEEDBACK_MS = 180;

const damageDurations = {
    '--damage-duration': DAMAGE_FEEDBACK_MS + 'ms',
    '--reduced-damage-duration': REDUCED_DAMAGE_FEEDBACK_MS + 'ms'
};

export const useBoardFeedback = (getDamage, positions) => {
    const activeDamage = shallowRef(null);
    watch(getDamage, (damage) => { activeDamage.value = damage; });

    const damagedCharacters = computed(() => new Set(activeDamage.value?.hits.map(hit => hit.character)));
    const impacts = computed(() => (activeDamage.value?.hits ?? []).map(hit => ({
        ...hit,
        damageId: activeDamage.value.id,
        style: positions.value.find(({ field }) => field.id === hit.fieldId)?.style
    })));
    const damageStatus = computed(() => (activeDamage.value?.hits ?? [])
        .map(hit => `${characterLabels[hit.character]} traci punkty życia (${hit.amount}).`).join(' '));

    const hideDamage = (id) => {
        if (activeDamage.value?.id === id) activeDamage.value = null;
    };

    return { activeDamage, damageDurations, damagedCharacters, impacts, damageStatus, hideDamage };
};
