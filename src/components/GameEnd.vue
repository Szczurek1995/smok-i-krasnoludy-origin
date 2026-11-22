<template>
    <dialog id="game-end" ref="dialog" class="game-end__wrapper" aria-labelledby="game-end-title"
        aria-describedby="game-end-result" @cancel.prevent>
        <h2 id="game-end-title" class="game-end__header">{{ copy.title }}</h2>
        <p id="game-end-result" class="game-end__result">{{ resultMessage }}</p>
        <button type="button" class="button reload" autofocus @click="replay">{{ copy.replay }}</button>
    </dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { DAMAGE_FEEDBACK_MS, REDUCED_DAMAGE_FEEDBACK_MS } from '@/composables/useBoardFeedback.js';
import { useGameStore } from '@/store/game.js';
import { useSettingsStore } from '@/store/settings.js';

const game = useGameStore();
const settings = useSettingsStore();
const dialog = ref(null);
const copy = computed(() => settings.messages.result);
const resultMessage = computed(() => {
    const result = game.result;
    if (!result) return '';
    return `${copy.value[result.winner]} ${copy.value.reasons[result.reason]}`;
});

watch([() => game.result, () => game.lastDamage], ([result, damage], [, previousDamage], onCleanup) => {
    if (!result) {
        dialog.value.close();
        return;
    }
    if (!damage || damage === previousDamage) {
        dialog.value.showModal();
        return;
    }

    const duration = settings.reducedMotion ? REDUCED_DAMAGE_FEEDBACK_MS : DAMAGE_FEEDBACK_MS;
    const timer = window.setTimeout(() => dialog.value.showModal(), duration);
    onCleanup(() => window.clearTimeout(timer));
}, { flush: 'post' });

const replay = async () => {
    dialog.value.close();
    game.startNewGame();
    await nextTick();
    document.querySelector('.toolbox__header')?.focus();
};
</script>

<style>
.game-end__wrapper {
    display: none;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 18px;
    background: radial-gradient(ellipse at center, #242619 0, rgba(8, 11, 8, 0.9607843137) 75%);
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    border: 0;
}
.game-end__wrapper[open] {
    display: flex;
    flex-flow: wrap column;
    animation: game-end-appear 200ms ease-out both;
}
.game-end__wrapper::backdrop {
    background: transparent;
}
.game-end__header {
    margin: 0;
    color: var(--gold-light);
    font: 700 clamp(34px, 8vw, 96px)/1 var(--display-font);
    text-align: center;
    text-shadow: 0 4px 20px #000;
}
.game-end__result {
    margin: 0;
    color: var(--text);
    font-size: 20px;
    padding: 0 16px;
    text-align: center;
}

@keyframes game-end-appear {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}
:root[data-reduced-motion] .game-end__wrapper[open] {
    animation: none;
}
</style>
