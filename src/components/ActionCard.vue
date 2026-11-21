<template>
    <div class="card" :class="{ active: selected, disabled }" :aria-disabled="side === 'dragon' ? disabled : undefined"
        :role="discardable ? 'button' : undefined" :tabindex="discardable ? 0 : undefined"
        :aria-label="discardable ? `Karta ${index + 1} do odrzucenia` : undefined"
        :aria-pressed="discardable ? selected : undefined"
        @click="select(!discarding && card.type.length === 1 ? card.type[0] : null)" @keydown="onDiscardKey">
        <div v-if="showActions" class="card__types-wrapper" data-guide="card-actions">
            <button v-for="action in card.type" :key="action" type="button"
                :disabled="locked || !entry.enabledActions.includes(action)" :aria-pressed="card.chosen === action"
                :aria-label="action === 'defense' ? 'Obrona' : undefined"
                :class="[action === 'crossbow' ? 'attack' : action, { active: card.chosen === action }]"
                @click.stop="select(action)">
                {{ actionLabels[action] }}
            </button>
        </div>
        <div class="card__img-wrapper">
            <img :src="cardImageUrl(card.name)" class="card-front">
            <img :src="cardImageUrl(`${side}back`)" class="card-back">
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';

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
const actionLabels = { attack: 'Atak', crossbow: 'Kusza', move: 'Ruch', net: 'Sieć', fly: 'Lot' };

const card = computed(() => props.entry.card);
const discardable = computed(() => props.discarding && props.activeHand);
const selected = computed(() => props.discarding ? props.selectedForDiscard : card.value.selected);
const disabled = computed(() => !props.discarding && !props.entry.selectable);
const showActions = computed(() => card.value.type.length === 2 && !props.discarding
    && (props.side === 'dwarves' || (card.value.selected && props.activeHand)));

const cardImageUrl = (name) => `${import.meta.env.BASE_URL}images/${props.side}/${name}.webp`;
const select = (chosen) => emit('select', { id: card.value.id, character: props.side, chosen });
const onDiscardKey = (event) => {
    if (!discardable.value || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    if (!event.repeat) select(null);
};
</script>
