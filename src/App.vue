<template>
    <game-header />
    <game-fields />
    <game-toolbox :hands-covered="handsCovered" />
    <game-modal-confirm :awaiting-defender="privateCombat && !defenderHasDevice" @defender-ready="defenderHasDevice = true" />
    <game-end />
    <game-turn-handover v-if="handoverActive" :side="game.activeSide" :resuming="awaitingHandover === 'resume'"
        @start="awaitingHandover = null" />
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { useGameStore } from './store/game.js';
import { useSettingsStore } from './store/settings.js';
import { findSelectedCard } from './game/cards.js';
import { findSelectedCharacter } from './game/characters.js';
import { useGameKeyboard } from './composables/useGameKeyboard.js';
import GameToolbox from './components/GameToolbox.vue';
import GameFields from './components/GameFields.vue';
import GameHeader from './components/GameHeader.vue';
import GameModalConfirm from './components/GameModalConfirm.vue';
import GameEnd from './components/GameEnd.vue';
import GameTurnHandover from './components/GameTurnHandover.vue';
import './assets/css/style.css';

const game = useGameStore();
const settings = useSettingsStore();
const awaitingHandover = ref(null);
const defenderHasDevice = ref(false);
const privateCombat = computed(() => Boolean(game.pendingCombat?.requireDefenseResponse));
const handoverActive = computed(() => Boolean(awaitingHandover.value && !game.pendingCombat && !game.result));
const handsCovered = computed(() => handoverActive.value || privateCombat.value || defenderHasDevice.value);
const turn = computed(() => game.activeSide && `${game.round}:${game.activeSide}`);
const setupPositions = computed(() => game.activeSide === null
    ? game.arrayFields.map(field => field.character).join(',') : null);
const boardStep = computed(() => {
    if (game.activeSide === null) return findSelectedCharacter(game)?.name;
    const card = findSelectedCard(game);
    return card?.chosen ? `${card.id}:${card.chosen}` : null;
});

watch([turn, privateCombat, () => game.result], ([current, defending, result], [previous]) => {
    if (current !== previous) {
        awaitingHandover.value = current && !result && settings.preferences.turnHandover ? 'start' : null;
    }
    if (!defending && !result && defenderHasDevice.value) {
        defenderHasDevice.value = false;
        if (current && current === previous) awaitingHandover.value = 'resume';
    }
});

watchEffect(() => {
    document.documentElement.lang = settings.preferences.language;
    document.documentElement.toggleAttribute('data-reduced-motion', settings.reducedMotion);
    document.documentElement.toggleAttribute('data-game-landscape', settings.landscapeMode);
    document.title = settings.messages.title.join(' ');
});

let scrollFrame = 0;
let handScrollTurn = null;
const scheduleGameScroll = () => {
    if (!settings.mobile || scrollFrame) return;
    // Reset after the game and its focus handlers have updated the view.
    scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        const showHand = handScrollTurn && handScrollTurn === turn.value && !game.result;
        if (showHand && handsCovered.value) return;

        handScrollTurn = null;
        const gameElement = document.getElementById('game');
        const activeHand = showHand && gameElement?.querySelector(`[data-guide="hand-${game.activeSide}"]`);
        if (activeHand) {
            activeHand.scrollIntoView({ block: 'start', inline: 'nearest' });
            return;
        }
        const scroller = settings.landscapeMode ? gameElement : document.scrollingElement;
        scroller?.scrollTo(0, 0);
    });
};

watch([
    turn, setupPositions, handsCovered, () => game.numberOfMoves, () => game.lastMovement,
    () => game.lastDamage, () => game.pendingCombat?.stage
], scheduleGameScroll, { flush: 'post' });
watch(boardStep, (step) => { if (step) scheduleGameScroll(); }, { flush: 'post' });
watch(() => game.discardSelection, (selection, previous) => {
    if (!settings.mobile || selection || !previous || !turn.value || game.result) return;
    handScrollTurn = turn.value;
    scheduleGameScroll();
}, { flush: 'post' });

useGameKeyboard(game);
onMounted(() => game.randomizeCards());
onBeforeUnmount(() => window.cancelAnimationFrame(scrollFrame));
</script>
