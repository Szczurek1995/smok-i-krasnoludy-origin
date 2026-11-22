<template>
    <header class="game-masthead" :class="{ 'game-masthead--collapsed': collapsed }">
        <div id="game-masthead-content" class="game-masthead__content">
            <span class="game-masthead__mark" aria-hidden="true"></span>
            <h1>Smok <span>i</span> krasnoludy</h1>
            <game-rulebook />
        </div>
        <button type="button" class="button game-masthead__toggle" aria-controls="game-masthead-content"
            :aria-expanded="!collapsed" :aria-label="collapsed ? 'Rozwiń nagłówek' : 'Zwiń nagłówek'"
            @click="collapsed = !collapsed">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path :d="collapsed ? 'm6 9 6 6 6-6' : 'm6 15 6-6 6 6'" />
            </svg>
        </button>
    </header>
</template>

<script setup>
import { ref } from 'vue';
import GameRulebook from './GameRulebook.vue';

const collapsed = ref(false);
</script>
