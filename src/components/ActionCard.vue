<template>
    <div class="card" :class="{ active: selected, disabled }">
        <button ref="cardButton" type="button" class="card__select" :disabled="!activeHand || (!discarding && (locked || disabled))"
            :aria-label="cardLabel" :aria-pressed="selected"
            @click="select(!discarding && card.type.length === 1 ? card.type[0] : null)">
            <span class="card__img-wrapper">
                <img :src="cardImageUrl(card.name)" class="card-front" alt="">
                <img :src="cardImageUrl(`${side}back`)" class="card-back" alt="">
            </span>
        </button>
        <div v-if="showActions" class="card__types-wrapper" data-guide="card-actions">
            <button v-for="action in card.type" :key="action" type="button"
                :disabled="locked || !entry.enabledActions.includes(action)" :aria-pressed="card.chosen === action"
                :class="[action === 'crossbow' ? 'attack' : action, { active: card.chosen === action }]"
                @click="select(action)">
                {{ actionLabels[action] }}
            </button>
            <button type="button" class="card__deselect" aria-label="Odznacz kartę" :disabled="locked" @click="deselect">
                Odznacz
            </button>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
    entry: { type: Object, required: true },
    side: { type: String, required: true },
    index: { type: Number, required: true },
    activeHand: Boolean,
    locked: Boolean,
    discarding: Boolean,
    selectedForDiscard: Boolean
});
const emit = defineEmits(['select']);
const actionLabels = { attack: 'Atak', crossbow: 'Kusza', move: 'Ruch', net: 'Sieć', fly: 'Lot', defense: 'Obrona' };

const cardButton = ref(null);
const card = computed(() => props.entry.card);
const selected = computed(() => props.discarding ? props.selectedForDiscard : card.value.selected);
const disabled = computed(() => !props.discarding && !props.entry.selectable);
const showActions = computed(() => card.value.type.length > 1 && !props.discarding && selected.value && props.activeHand);

const cardImageUrl = (name) => `${import.meta.env.BASE_URL}images/${props.side}/${name}.webp`;
const select = (chosen) => emit('select', { id: card.value.id, character: props.side, chosen });
const deselect = () => {
    select(null);
    cardButton.value.focus({ preventScroll: true });
};
const describeAction = (card, action) => {
    if (action === 'move') {
        if (card.doublemove) return 'Ruch dwóch krasnoludów';
        return card.move === 1 ? 'Ruch o jedno pole' : 'Ruch do dwóch pól';
    }
    if (action === 'attack') {
        if (card.doubleattack) return 'Podwójny atak';
        const label = card.attackRange === 'long' ? 'Zianie ogniem' : 'Atak';
        return `${label} (${card.attack} pkt. obrażeń)`;
    }
    return actionLabels[action];
};

const cardLabel = computed(() => {
    const label = `Karta ${props.index + 1}`;
    if (!props.activeHand) return `${label}. Zakryta`;
    const actions = card.value.type.map(action => describeAction(card.value, action)).join(', ');
    return `${label}${props.discarding ? ' do odrzucenia' : ''}. ${actions}`;
});
</script>
