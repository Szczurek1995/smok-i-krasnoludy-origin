<template>
    <div class="cards__wrapper" :class="[`cards__wrapper--${hand.side}`, {
        disabled: !hand.active, 'cards__wrapper--discarding': hand.active && discardSelection
    }]"
        :data-guide="`hand-${hand.side}`" :style="handStyle" @keydown="navigateCards">
        <div class="cards__header">
            <h2>{{ hand.side === 'dragon' ? 'Smok' : 'Krasnoludy' }}</h2>
            <div class="cards__counts">
                <span>W ręce {{ hand.entries.length }} / {{ HAND_LIMIT }}</span>
                <span>Zużyte {{ hand.spent }} / {{ hand.deckSize }}</span>
            </div>
        </div>
        <ActionCard v-for="(entry, index) in hand.entries" :key="entry.card.id" :entry="entry" :index="index"
            :side="hand.side" :active-hand="hand.active" :locked="locked" :discarding="Boolean(discardSelection)"
            :selected-for-discard="hand.active && discardSelection?.ids.includes(entry.card.id)"
            @select="$emit('select', $event)" />
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { HAND_LIMIT } from '@/game/cards.js';
import ActionCard from './ActionCard.vue';

const props = defineProps({
    hand: { type: Object, required: true },
    locked: Boolean,
    discardSelection: Object
});
defineEmits(['select']);

const handStyle = computed(() => props.discardSelection && props.hand.active
    ? { '--cards-per-row': props.hand.entries.length } : undefined);

const navigateCards = (event) => {
    if (!props.hand.active || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    const currentCard = event.target.closest('.card')?.querySelector('.card__select');
    const cards = [...event.currentTarget.querySelectorAll('.card__select:enabled')];
    const currentIndex = cards.indexOf(currentCard);
    if (currentIndex === -1) return;

    event.preventDefault();
    if (cards.length === 1) return;
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    cards[(currentIndex + direction + cards.length) % cards.length].focus();
};
</script>
