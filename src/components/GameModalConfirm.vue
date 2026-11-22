<template>
    <dialog id="game-modal-card" ref="dialog" class="game-modal" aria-labelledby="game-modal-title"
        :aria-describedby="stage === 'net' ? 'game-net-confirmation' : null"
        data-arrow-navigation @cancel.prevent="answerConfirmation(false)">
        <div class="game-modal__inner">
            <button v-show="isConfirmation" type="button" class="button close"
                :aria-label="stage === 'net' ? 'Anuluj użycie sieci' : 'Anuluj atak'" @click="answerConfirmation(false)">
                &#x2715;
            </button>
            <h2 id="game-modal-title" class="game-modal__header">{{ title }}</h2>
            <div class="game-modal__text game-modal__text--small" v-if="stage === 'attack'">
                Czy chcesz wykonać atak?
                <p v-if="confirmation?.targetNames?.length > 1">Postacie objęte atakiem to {{ confirmation.targetNames.map(name => characterLabels[name]).join(', ') }}.</p>
                <p v-else-if="confirmation?.hitCount > 1">Smok musi obronić się przed dwoma osobnymi trafieniami.</p>
            </div>
            <p v-else-if="stage === 'net'" id="game-net-confirmation" class="game-modal__text game-modal__text--small">
                Sieć unieruchomi smoka. Użycie karty kosztuje jedną akcję krasnoludów.
            </p>
            <div class="game-modal__text game-modal__text--small" v-if="stage === 'defense'">
                Czy chcesz obronić tę postać przed atakiem?
                <strong v-if="confirmation?.targetName">{{ characterLabels[confirmation.targetName] }}</strong>
                <p v-if="confirmation?.hitCount > 1">Trafienie {{ confirmation.hitNumber }} z {{ confirmation.hitCount }}</p>
                <label v-if="confirmation?.defenseCards">
                    <span>Wybierz kartę obrony</span>
                    <select ref="defenseControl" v-model="selectedDefenseId">
                        <option v-for="(card, index) in confirmation.defenseCards" :key="card.id" :value="card.id">
                            {{ index + 1 }}. {{ card.type.includes('move') ? 'Obrona i ruch' : card.net ? 'Obrona i sieć' : 'Obrona' }}
                        </option>
                    </select>
                </label>
            </div>
            <div v-if="stage === 'wounds'" class="game-modal__text game-modal__text--small">
                Gracz smoka przydziela obrażenia po wyczerpaniu pancerza.
                <label v-if="confirmation?.woundOptions">
                    <span>Wybierz zdolność (pozostało {{ confirmation.woundsRemaining }} pkt. obrażeń)</span>
                    <select ref="woundControl" v-model="selectedWoundId">
                        <option v-for="option in confirmation.woundOptions" :key="option.id" :value="option.id">
                            {{ option.label }} ({{ option.spaces }} wol.)
                        </option>
                    </select>
                </label>
            </div>
            <p v-if="modeHint" class="game-modal__hint">{{ modeHint }}</p>
            <div class="game-modal__btn-wrapper">
                <button v-if="stage === 'wounds'" class="button accept" :disabled="!selectedWoundId"
                    @click="game.assignDragonWound(selectedWoundId)">Przydziel obrażenie</button>
                <template v-else-if="stage === 'defense'">
                    <button class="button accept" :disabled="selectedDefenseId === null" @click="game.chooseDefense(selectedDefenseId)">TAK</button>
                    <button class="button cancel" @click="game.chooseDefense(null)">NIE</button>
                </template>
                <template v-else-if="isConfirmation">
                    <button class="button accept" @click="answerConfirmation(true)">{{ stage === 'net' ? 'Użyj sieci' : 'TAK' }}</button>
                    <button ref="declineControl" class="button cancel" @click="answerConfirmation(false)">{{ stage === 'net' ? 'Anuluj' : 'NIE' }}</button>
                </template>
            </div>
        </div>
    </dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { getConfirmationHint } from '@/ui/gameHints.js';
import { characterLabels } from '@/game/characters.js';
import { useGameStore } from '@/store/game.js';

const game = useGameStore();
const { combatPrompt: confirmation } = storeToRefs(game);
const stage = computed(() => confirmation.value?.stage);
const isConfirmation = computed(() => stage.value === 'attack' || stage.value === 'net');
const selectedDefenseId = ref(null);
const selectedWoundId = ref(null);
const dialog = ref(null);
const declineControl = ref(null);
const defenseControl = ref(null);
const woundControl = ref(null);
let previousFocus = null;

const answerConfirmation = (accepted) => {
    if (stage.value === 'net') game.confirmNet(accepted);
    else if (stage.value === 'attack') game.confirmAttack(accepted);
};

watch(stage, (current, previous) => {
    if (current && !previous) previousFocus = document.activeElement;
}, { flush: 'sync' });

watch(confirmation, (pending) => {
    selectedDefenseId.value = pending?.defenseCards?.[0]?.id ?? null;
    selectedWoundId.value = pending?.woundOptions?.[0]?.id ?? null;
}, { immediate: true });

watch(confirmation, (pending) => {
    if (!pending) {
        dialog.value.close();
        if (previousFocus instanceof HTMLElement && previousFocus !== document.body
            && previousFocus.isConnected && !previousFocus.matches(':disabled') && previousFocus.getClientRects().length) {
            previousFocus.focus();
        } else {
            document.querySelector('.toolbox__header')?.focus();
        }
        previousFocus = null;
        return;
    }

    if (!dialog.value.open) dialog.value.showModal();
    const control = { attack: declineControl, net: declineControl, defense: defenseControl, wounds: woundControl }[pending.stage];
    control?.value?.focus();
}, { flush: 'post' });

const title = computed(() => ({ attack: 'Atak', net: 'Użyć sieci?', defense: 'Obrona', wounds: 'Obrażenia smoka' })[stage.value]);
const modeHint = computed(() => getConfirmationHint(stage.value));
</script>

<style>
.game-modal {
    display: none;
    align-items: center;
    justify-content: center;
    background: transparent;
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    border: 0;
    padding: 14px;
}
.game-modal[open] {
    display: flex;
}
.game-modal::backdrop {
    background-color: #080b08cf;
    backdrop-filter: blur(3px);
}
.game-modal__inner {
    position: relative;
    width: min(100%, 440px);
    max-height: 100%;
    overflow-y: auto;
    padding: 36px 22px 22px;
    border: 1px solid #8c754d;
    border-radius: 12px;
    background: linear-gradient(155deg, #292c22, var(--panel-dark) 75%);
    color: var(--text);
    box-shadow: 0 18px 54px rgba(0, 0, 0, 0.6666666667);
}
.game-modal__header {
    margin: 0 0 12px;
    color: var(--gold-light);
    font: 700 27px/1.2 var(--display-font);
    text-align: center;
}
.game-modal__btn-wrapper {
    display: flex;
    justify-content: center;
    gap: 8px;
}
.game-modal__hint {
    margin: 0 0 16px;
    padding: 10px 12px;
    border: 1px solid #8e744b;
    border-radius: 6px;
    background-color: #383024;
    color: var(--text);
    line-height: 1.45;
}
.game-modal__text {
    text-align: center;
    font-size: 16px;
}
.game-modal__text--small {
    margin-bottom: 15px;
}
.game-modal__text--small label {
    display: grid;
    gap: 6px;
    margin-top: 12px;
}
.game-modal__text--small select {
    min-height: 36px;
    padding: 4px 8px;
    border: 1px solid #6d5e42;
    border-radius: 5px;
    background: var(--panel-dark);
    color: var(--text);
    font: inherit;
}
</style>
