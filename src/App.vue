<template>
    <game-header>
        <button v-if="networkAvailable && !networkActive" type="button" class="button network-trigger"
            :aria-label="networkCopy.title" :title="networkCopy.title" aria-haspopup="dialog" @click="lobbyOpen = true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" aria-hidden="true">
                <path d="M3 9a14 14 0 0 1 18 0m-15 3a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0m-3 3h.01" />
            </svg>
        </button>
    </game-header>
    <game-fields />
    <game-toolbox :hands-covered="handsCovered">
        <div v-if="networkActive" class="network-turn">
            <p>{{ networkCopy.role(settings.messages.sides[networkSide]) }}</p>
            <p role="status">{{ networkStatusText }}</p>
            <button type="button" class="button" @click="network.leave()">{{ networkCopy.leave }}</button>
        </div>
    </game-toolbox>
    <game-modal-confirm :awaiting-defender="privateCombat && !defenderHasDevice" :paused="networkActive && !networkConnected"
        @defender-ready="defenderHasDevice = true" />
    <game-end :can-replay="!networkActive || (networkHost && networkConnected)" :leave-label="networkActive ? networkCopy.leave : ''"
        @leave="network.leave()" />
    <NetworkLobby :network="network" />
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
import { networkAvailable } from './network/connection.js';
import { provideGameView } from './network/gameView.js';
import { networkMessages } from './network/messages.js';
import { useNetworkGame } from './network/useNetworkGame.js';
import GameToolbox from './components/GameToolbox.vue';
import GameFields from './components/GameFields.vue';
import GameHeader from './components/GameHeader.vue';
import GameModalConfirm from './components/GameModalConfirm.vue';
import GameEnd from './components/GameEnd.vue';
import GameTurnHandover from './components/GameTurnHandover.vue';
import NetworkLobby from './components/NetworkLobby.vue';
import './assets/css/style.css';

const localGame = useGameStore();
const network = useNetworkGame();
const { active: networkActive, lobby: lobbyOpen, side: networkSide, status: networkStatus,
    connected: networkConnected, isHost: networkHost } = network;
const game = provideGameView(localGame, network);
const settings = useSettingsStore();
const networkCopy = computed(() => networkMessages[settings.preferences.language]);
const networkStatusText = computed(() => {
    if (!networkConnected.value) return networkCopy.value[networkStatus.value];
    if (game.waitingFor) return networkCopy.value[game.waitingFor];
    if (game.combatPrompt?.stage === 'defense') return networkCopy.value.defend;
    if (game.combatPrompt?.stage === 'wounds') return networkCopy.value.assignWounds;
    return game.result ? '' : networkCopy.value.yourTurn;
});
const awaitingHandover = ref(null);
const defenderHasDevice = ref(false);
const privateCombat = computed(() => !networkActive.value && Boolean(game.pendingCombat?.requireDefenseResponse));
const handoverActive = computed(() => !networkActive.value && Boolean(awaitingHandover.value && !game.pendingCombat && !game.result));
const handsCovered = computed(() => !networkActive.value && (handoverActive.value || privateCombat.value || defenderHasDevice.value));
const turn = computed(() => game.activeSide && `${game.round}:${game.activeSide}`);
const setupPositions = computed(() => game.activeSide === null
    ? game.arrayFields.map(field => field.character).join(',') : null);
const boardStep = computed(() => {
    if (game.activeSide === null) return findSelectedCharacter(game)?.name;
    const card = findSelectedCard(game);
    return card?.chosen ? `${card.id}:${card.chosen}` : null;
});

watch([turn, privateCombat, () => game.result, networkActive], ([current, defending, result, online], [previous, , , wasOnline]) => {
    if (online) {
        awaitingHandover.value = null;
        defenderHasDevice.value = false;
        return;
    }
    if (current !== previous || wasOnline) {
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
onMounted(() => localGame.randomizeCards());
onBeforeUnmount(() => window.cancelAnimationFrame(scrollFrame));
</script>

<style>
.network-trigger.button { display: inline-grid; place-items: center; padding: 5px; min-width: 34px; min-height: 34px; }
.network-turn { display: grid; justify-items: start; gap: 4px; padding: 8px; border: 1px solid var(--line); border-radius: 6px; }
.network-turn p { margin: 0; }
.network-turn p:first-child { color: var(--gold-light); }
</style>
