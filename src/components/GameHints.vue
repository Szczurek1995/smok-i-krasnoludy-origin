<template>
    <div v-if="currentHint && (!currentHint.target || currentHint.options.length || currentHint.detail)" class="game-hints">
        <section class="game-hints__panel" aria-labelledby="game-hints-title">
            <h3 id="game-hints-title">{{ currentHint.title }}</h3>
            <p v-if="!currentHint.target" role="status">{{ currentHint.instruction }}</p>
            <ul v-if="currentHint.options.length" class="game-hints__options" :aria-label="settings.messages.hints.actions">
                <li v-for="option in currentHint.options" :key="option">{{ option }}</li>
            </ul>
            <p v-if="currentHint.detail" class="game-hints__detail">{{ currentHint.detail }}</p>
        </section>
    </div>
    <p v-if="currentHint?.target && settings.landscapeMode" class="game-hints__instruction" role="status">
        {{ currentHint.instruction }}
    </p>
    <game-guide v-else-if="currentHint?.target" :instruction="currentHint.instruction" :target="currentHint.target"
        :dragon="game.activeSide === 'dragon'" />
</template>

<script setup>
import { computed } from 'vue';
import { getGameHint } from '@/ui/gameHints.js';
import { useSettingsStore } from '@/store/settings.js';
import { useGameStore } from '@/store/game.js';
import GameGuide from './GameGuide.vue';

const game = useGameStore();
const settings = useSettingsStore();
const currentHint = computed(() => getGameHint(game, settings.messages.hints));
</script>

<style scoped>
.game-hints__instruction {
    grid-area: guide;
    margin: 0;
    padding: 5px 8px;
    border-inline-start: 2px solid var(--gold);
    border-radius: 3px;
    background: #332d21;
    color: var(--gold-light);
    font-size: 12px;
    line-height: 1.35;
}
.game-hints__panel {
    display: grid;
    gap: 8px;
    padding: 12px 14px;
    border: 1px solid #775e3c;
    border-left: 3px solid var(--gold);
    border-radius: 6px;
    background-color: #332d21;
    color: var(--text);
    line-height: 1.45;
}
.game-hints__panel h3, .game-hints__panel p {
    margin: 0;
}
.game-hints__panel h3 {
    color: var(--gold-light);
    font: 700 16px/1.25 var(--display-font);
}
.game-hints__detail {
    color: #d0c2a7;
    font-size: 13px;
}
.game-hints__options {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    padding: 0;
    margin: 0;
    list-style: none;
}
.game-hints__options li {
    padding: 3px 8px;
    border-radius: 5px;
    background-color: #4a412d;
    font-size: 12px;
    font-weight: 600;
}
</style>
