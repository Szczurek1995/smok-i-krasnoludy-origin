<template>
    <game-header />
    <game-fields />
    <game-toolbox />
    <game-modal-confirm />
    <game-end />
</template>

<script setup>
import { onMounted } from 'vue';
import { useGameStore } from './store/game.js';
import { useGameKeyboard } from './composables/useGameKeyboard.js';
import GameToolbox from './components/GameToolbox.vue';
import GameFields from './components/GameFields.vue';
import GameHeader from './components/GameHeader.vue';
import GameModalConfirm from './components/GameModalConfirm.vue';
import GameEnd from './components/GameEnd.vue';
import './assets/css/style.css';

const game = useGameStore();

useGameKeyboard(game);
onMounted(() => game.randomizeCards());
</script>
