<template>
    <dialog id="game-end" ref="dialog" class="game-end__wrapper" aria-labelledby="game-end-title"
        aria-describedby="game-end-result" @cancel.prevent>
        <div v-if="game.result" class="game-end__content">
            <h2 id="game-end-title" class="game-end__header">{{ copy.title }}</h2>
            <p id="game-end-result" class="game-end__result">{{ resultMessage }}</p>

            <div class="game-end__statistics">
                <table class="game-end__table" :aria-label="statsCopy.title">
                    <thead>
                        <tr>
                            <th scope="col">{{ statsCopy.title }}</th>
                            <th v-for="{ side } in statistics" :key="side" scope="col" :class="`game-end__side--${side}`">
                                {{ settings.messages.sides[side] }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="key in statRows" :key="key">
                            <th scope="row">{{ statsCopy[key] }}</th>
                            <td v-for="entry in statistics" :key="entry.side">{{ entry[key] }}</td>
                        </tr>
                    </tbody>
                </table>

                <dl class="game-end__survival">
                    <div>
                        <dt class="game-end__side--dragon">{{ statsCopy.dragonLife }}</dt>
                        <dd>{{ statsCopy.outOf(dragon.life, dragon.startlife) }}</dd>
                    </div>
                    <div>
                        <dt class="game-end__side--dwarves">{{ statsCopy.dwarvesAlive }}</dt>
                        <dd>{{ statsCopy.outOf(dwarvesAlive, dwarves.length) }}</dd>
                    </div>
                </dl>

                <details class="game-end__details">
                    <summary tabindex="0">{{ statsCopy.more }}</summary>
                    <div class="game-end__detail-groups">
                        <section v-for="entry in statistics" :key="entry.side">
                            <h3 :class="`game-end__side--${entry.side}`">{{ settings.messages.sides[entry.side] }}</h3>
                            <dl>
                                <div v-for="key in detailRows[entry.side]" :key="key">
                                    <dt>{{ statsCopy[key] }}</dt>
                                    <dd>{{ entry[key] }}</dd>
                                </div>
                            </dl>
                        </section>
                    </div>
                </details>
            </div>

            <div class="game-modal__btn-wrapper">
                <button v-if="canReplay" type="button" class="button reload" autofocus @click="replay">{{ copy.replay }}</button>
                <button v-if="leaveLabel" type="button" class="button danger" @click="$emit('leave')">{{ leaveLabel }}</button>
            </div>
        </div>
    </dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { DAMAGE_FEEDBACK_MS, REDUCED_DAMAGE_FEEDBACK_MS } from '@/composables/useBoardFeedback.js';
import { findCharacter } from '@/game/characters.js';
import { useGameView } from '@/network/gameView.js';
import { useSettingsStore } from '@/store/settings.js';

const statRows = ['attacks', 'blocks', 'damage', 'moves', 'playedCards', 'discardedCards'];
const detailRows = { dragon: ['flights', 'fireBreaths'], dwarves: ['nets', 'crossbowShots', 'furyUses'] };
defineProps({ canReplay: { type: Boolean, default: true }, leaveLabel: String });
defineEmits(['leave']);
const game = useGameView();
const settings = useSettingsStore();
const dialog = ref(null);
const copy = computed(() => settings.messages.result);
const statsCopy = computed(() => copy.value.statistics);
const statistics = computed(() => Object.entries(game.statistics).map(([side, counts]) => ({
    side,
    ...counts,
    playedCards: game.spentCards[side] - counts.discardedCards,
    ...(side === 'dwarves' ? { furyUses: Number(game.eyeUsed) } : {})
})));
const dragon = computed(() => findCharacter(game, 'dragon'));
const dwarves = computed(() => game.arrayCharacters.filter(character => character.group === 'dwarves'));
const dwarvesAlive = computed(() => dwarves.value.filter(character => character.life > 0).length);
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
    padding: clamp(12px, 3vw, 24px);
    background: radial-gradient(ellipse at center, #242619 0, rgba(8, 11, 8, 0.9607843137) 75%);
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    border: 0;
    overflow: auto;
    color: var(--text);
}
.game-end__wrapper[open] {
    display: flex;
    animation: game-end-appear 200ms ease-out both;
}
.game-end__wrapper::backdrop {
    background: transparent;
}
.game-end__content {
    display: grid;
    justify-items: center;
    gap: 12px;
    width: min(100%, 530px);
    margin: auto;
}
.game-end__header {
    margin: 0;
    color: var(--gold-light);
    font: 700 clamp(32px, 7vw, 72px)/1 var(--display-font);
    text-align: center;
    text-shadow: 0 4px 20px #000;
}
.game-end__result {
    margin: 0;
    font-size: clamp(14px, 3.5vw, 18px);
    text-align: center;
}
.game-end__statistics {
    width: 100%;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: linear-gradient(155deg, var(--panel), var(--panel-dark));
}
.game-end__table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
}
.game-end__table :is(th, td) {
    padding: 6px clamp(8px, 2.2vw, 16px);
    border-bottom: 1px solid var(--line-soft);
    line-height: 1.35;
    text-align: center;
}
.game-end__table thead th {
    padding-block: 10px;
}
.game-end__table th:first-child {
    width: 52%;
    text-align: start;
}
.game-end__table tbody th {
    color: var(--muted);
    font-weight: 400;
}
.game-end__side--dragon {
    color: var(--rust);
}
.game-end__side--dwarves {
    color: var(--teal);
}
.game-end__survival {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    margin: 0;
    padding: 8px;
    text-align: center;
}
.game-end__statistics dd {
    margin: 0;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}
.game-end__details {
    padding: 0 10px;
    border-top: 1px solid var(--line-soft);
}
.game-end__details summary {
    padding: 10px 4px;
    border-radius: 4px;
    color: var(--gold-light);
    cursor: pointer;
    font-weight: 700;
}
.game-end__details summary:focus-visible {
    outline: 2px solid var(--gold-light);
    outline-offset: -2px;
}
.game-end__detail-groups {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 175px), 1fr));
    gap: 8px 16px;
    padding: 0 4px 10px;
}
.game-end__detail-groups h3 {
    margin: 0 0 4px;
    font-size: inherit;
}
.game-end__detail-groups dl {
    margin: 0;
    color: var(--muted);
}
.game-end__detail-groups dl div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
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
