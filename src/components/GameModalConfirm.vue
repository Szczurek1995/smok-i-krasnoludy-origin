<template>
    <div id="game-modal-card" class="game-modal" :class="{ active: confirmation }" role="dialog" aria-modal="true" aria-labelledby="game-modal-title">
        <div class="game-modal__inner">
            <button class="button close" v-show="stage === 'attack'" @click="game.confirmAttack(false)">
                &#x2715;
            </button>
            <h2 id="game-modal-title" class="game-modal__header">{{ title }}</h2>
            <div class="game-modal__text game-modal__text--small" v-if="stage === 'attack'">
                Czy chcesz wykonać atak?
                <p v-if="confirmation?.targetNames?.length > 1">Postacie objęte atakiem to {{ confirmation.targetNames.map(name => characterLabels[name]).join(', ') }}.</p>
                <p v-else-if="confirmation?.hitCount > 1">Smok musi obronić się przed dwoma osobnymi trafieniami.</p>
            </div>
            <div class="game-modal__text game-modal__text--small" v-if="stage === 'defense'">
                Czy chcesz obronić tę postać przed atakiem?
                <strong v-if="confirmation?.targetName">{{ characterLabels[confirmation.targetName] }}</strong>
                <p v-if="confirmation?.hitCount > 1">Trafienie {{ confirmation.hitNumber }} z {{ confirmation.hitCount }}</p>
                <label v-if="confirmation?.defenseCards">
                    <span>Wybierz kartę obrony</span>
                    <select v-model="selectedDefenseId">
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
                    <select v-model="selectedWoundId">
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
                <template v-else-if="stage === 'attack'">
                    <button class="button accept" @click="game.confirmAttack(true)">TAK</button>
                    <button class="button cancel" @click="game.confirmAttack(false)">NIE</button>
                </template>
            </div>
        </div>
    </div>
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
const selectedDefenseId = ref(null);
const selectedWoundId = ref(null);

watch(confirmation, (pending) => {
    selectedDefenseId.value = pending?.defenseCards?.[0]?.id ?? null;
    selectedWoundId.value = pending?.woundOptions?.[0]?.id ?? null;
}, { immediate: true });

const title = computed(() => ({ attack: 'Atak', defense: 'Obrona', wounds: 'Obrażenia smoka' })[stage.value]);
const modeHint = computed(() => getConfirmationHint(stage.value));
</script>

<style lang="scss">
.game-modal {
    display: none;
    align-items: center;
    justify-content: center;
    background-color: #080b08cf;
    backdrop-filter: blur(3px);
    position: fixed;
    inset: 0;
    z-index: 99;
    padding: 14px;

    &.active {
        display: flex;
    }

    &__inner {
        position: relative;
        width: min(100%, 440px);
        max-height: 100%;
        overflow-y: auto;
        padding: 36px 22px 22px;
        border: 1px solid #8c754d;
        border-radius: 12px;
        background: linear-gradient(155deg, #292c22, var(--panel-dark) 75%);
        color: var(--text);
        box-shadow: 0 18px 54px #000a;
    }

    &__header {
        margin: 0 0 12px;
        color: var(--gold-light);
        font: 700 27px/1.2 var(--display-font);
        text-align: center;
    }

    &__btn {
        &-wrapper {
            display: flex;
            justify-content: center;
            gap: 8px;
        }
    }

    &__hint {
        margin: 0 0 16px;
        padding: 10px 12px;
        border: 1px solid #8e744b;
        border-radius: 6px;
        background-color: #383024;
        color: var(--text);
        line-height: 1.45;
    }

    &__text {
        text-align: center;
        font-size: 16px;

        &--small {
            margin-bottom: 15px;

            label {
                display: grid;
                gap: 6px;
                margin-top: 12px;
            }

            select {
                min-height: 36px;
                padding: 4px 8px;
                border: 1px solid #6d5e42;
                border-radius: 5px;
                background: var(--panel-dark);
                color: var(--text);
                font: inherit;
            }
        }
    }
}
</style>
