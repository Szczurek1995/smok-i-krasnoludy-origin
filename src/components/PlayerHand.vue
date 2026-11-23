<template>
    <div class="cards__wrapper" :class="[`cards__wrapper--${hand.side}`, { disabled: !hand.active }]"
        :data-guide="`hand-${hand.side}`" :style="handStyle" @keydown="navigateCards">
        <div class="cards__header">
            <h2>{{ settings.messages.sides[hand.side] }}</h2>
            <div v-if="showHandCounts" class="cards__counts">
                <span>{{ settings.messages.cards.inHand(hand.entries.length, HAND_LIMIT) }}</span>
                <span>{{ settings.messages.cards.spent(hand.spent, hand.deckSize) }}</span>
            </div>
        </div>
        <div v-if="!covered && (hand.active || privateHand) && hand.entries.length" class="cards__entries">
            <ActionCard v-for="(entry, index) in hand.entries" :key="entry.card.id" :entry="entry" :index="index"
                :side="hand.side" :active-hand="hand.active || privateHand" :locked="locked" :discarding="Boolean(discardSelection)"
                :selected-for-discard="hand.active && discardSelection?.ids.includes(entry.card.id)"
                @select="$emit('select', $event)" />
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { HAND_LIMIT } from '@/game/cards.js';
import { useSettingsStore } from '@/store/settings.js';
import ActionCard from './ActionCard.vue';

const props = defineProps({
    hand: { type: Object, required: true },
    locked: Boolean,
    covered: Boolean,
    privateHand: Boolean,
    discardSelection: Object
});
const settings = useSettingsStore();
defineEmits(['select']);

const showHandCounts = computed(() => !props.covered && (props.privateHand || !settings.preferences.turnHandover || props.hand.active));
const handStyle = computed(() => props.discardSelection && props.hand.active
    ? { '--cards-per-row': props.hand.entries.length } : undefined);

const navigateCards = (event) => {
    if (!props.hand.active || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    const currentCard = event.target.closest('.card')?.querySelector('.card__select');
    if (!currentCard || getComputedStyle(currentCard).visibility === 'hidden') return;
    const cards = [...event.currentTarget.querySelectorAll('.card__select:enabled')];
    const currentIndex = cards.indexOf(currentCard);
    if (currentIndex === -1) return;

    event.preventDefault();
    if (cards.length === 1) return;
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    cards[(currentIndex + direction + cards.length) % cards.length].focus();
};
</script>
