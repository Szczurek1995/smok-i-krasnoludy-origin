<template>
    <div class="card" :class="{ active: selected, disabled }">
        <button ref="cardButton" type="button" class="card__select" :disabled="!activeHand || (!discarding && (locked || disabled))"
            :aria-label="cardLabel" :aria-pressed="selected"
            @click="select(!discarding && card.type.length === 1 ? card.type[0] : null)">
            <span v-if="covered" class="card__img-wrapper">
                <img :src="backImage" alt="">
            </span>
            <span v-else class="card__img-wrapper">
                <img :src="cardImageUrl(card.name)" class="card-front" alt="">
                <img :src="backImage" class="card-back" alt="">
            </span>
        </button>
        <div v-if="showActions" class="card__types-wrapper" data-guide="card-actions">
            <button v-for="action in card.type" :key="action" type="button"
                :disabled="locked || !entry.enabledActions.includes(action)" :aria-pressed="card.chosen === action"
                :class="[action === 'crossbow' ? 'attack' : action, { active: card.chosen === action }]"
                @click="select(action)">
                {{ settings.messages.actions[action] }}
            </button>
            <button type="button" class="card__deselect" :aria-label="copy.deselectCard" :disabled="locked" @click="deselect">
                {{ copy.deselect }}
            </button>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useSettingsStore } from '@/store/settings.js';

const props = defineProps({
    entry: { type: Object, required: true },
    side: { type: String, required: true },
    index: { type: Number, required: true },
    activeHand: Boolean,
    covered: Boolean,
    locked: Boolean,
    discarding: Boolean,
    selectedForDiscard: Boolean
});
const emit = defineEmits(['select']);
const settings = useSettingsStore();
const copy = computed(() => settings.messages.cards);

const cardButton = ref(null);
const card = computed(() => props.entry.card);
const selected = computed(() => !props.covered && (props.discarding ? props.selectedForDiscard : card.value.selected));
const disabled = computed(() => !props.discarding && !props.entry.selectable);
const showActions = computed(() => card.value.type.length > 1 && !props.discarding && selected.value && props.activeHand);

const cardImageUrl = (name) => `${import.meta.env.BASE_URL}images/${props.side}/${name}.webp`;
const backImage = computed(() => cardImageUrl(`${props.side}back`));
const select = (chosen) => emit('select', { id: card.value.id, character: props.side, chosen });
const deselect = () => {
    select(null);
    cardButton.value.focus({ preventScroll: true });
};
const describeAction = (card, action) => {
    if (action === 'move') {
        if (card.doublemove) return copy.value.teamMove;
        return card.move === 1 ? copy.value.moveOne : copy.value.moveTwo;
    }
    if (action === 'attack') {
        if (card.doubleattack) return copy.value.flank;
        const label = card.attackRange === 'long' ? copy.value.fire : settings.messages.actions.attack;
        return copy.value.damage(label, card.attack);
    }
    return settings.messages.actions[action];
};

const cardLabel = computed(() => {
    const index = props.index + 1;
    if (!props.activeHand) return copy.value.hidden(index);
    const actions = card.value.type.map(action => describeAction(card.value, action)).join(', ');
    return props.discarding ? copy.value.discardLabel(index, actions) : copy.value.label(index, actions);
});
</script>
