<template>
    <div id="game-end" class="game-end__wrapper" :class="{ active: showEnd }">
        <p class="game-end__header">KONIEC GRY!</p>
        <p v-if="result" class="game-end__result">{{ result }}</p>
        <button class="button reload" @click="reload">Zagraj ponownie</button>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { DAMAGE_FEEDBACK_MS, REDUCED_DAMAGE_FEEDBACK_MS } from '@/composables/boardMotion.js';
import { useGameStore } from '@/store/game.js';

const game = useGameStore();
const result = computed(() => ({
    dragonNoActions: 'Krasnoludy wygrywają. Smok nie ma dostępnych akcji.',
    dwarvesNoActions: 'Smok wygrywa. Krasnoludy nie mają dostępnych akcji.'
})[game.endGameReason]);
const showEnd = ref(false);

watch(() => game.arrayCharacters, () => game.syncEliminations(), { deep: true });
watch([() => game.endGame, () => game.lastDamage], ([ended, damage], [, previousDamage], onCleanup) => {
    if (!ended || !damage || damage === previousDamage) {
        showEnd.value = ended;
        return;
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const timer = window.setTimeout(() => { showEnd.value = true; }, reduceMotion ? REDUCED_DAMAGE_FEEDBACK_MS : DAMAGE_FEEDBACK_MS);
    onCleanup(() => window.clearTimeout(timer));
}, { immediate: true });

const reload = () => {
    location.reload();
};
</script>

<style lang="scss">
.game-end {
    &__wrapper {
        display: none;
        align-items: center;
        justify-content: center;
        gap: 14px;
        padding: 18px;
        background: radial-gradient(ellipse at center, #242619 0, #080b08f5 75%);
        position: fixed;
        inset: 0;
        z-index: 99;

        &.active {
            display: flex;
            flex-flow: wrap column;
            animation: game-end-appear 200ms ease-out both;
        }
    }

    &__header {
        margin: 0;
        color: var(--gold-light);
        font: 700 clamp(34px, 8vw, 96px)/1 var(--display-font);
        text-align: center;
        text-shadow: 0 4px 20px #000;
    }

    &__result {
        margin: 0;
        color: var(--text);
        font-size: 20px;
        padding: 0 16px;
        text-align: center;
    }
}

@keyframes game-end-appear {
    from { opacity: 0; }
    to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
    .game-end__wrapper.active { animation: none; }
}
</style>
