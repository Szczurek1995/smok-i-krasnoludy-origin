<template>
    <div id="game-modal-notification" class="game-modal">
        <div class="game-modal__inner">
            <button class="button close">
                &#x2715;
            </button>
            <div class="game-modal__text">
                <p>
                    Najpierw wybierz kartę z akcją.<br>
                    <strong v-if="stepDragon">Ruch SMOKA</strong>
                    <strong v-if="stepDwarves">Ruch KRASNOLUDÓW</strong>
                </p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

// Computed properties
const stepDwarves = computed(() => store.getters.stepDwarves);
const stepDragon = computed(() => store.getters.stepDragon);

</script>

<style lang="scss" scoped>
.game-modal {
    &__inner {
        padding-bottom: 50px;
    }

    &__text {
        p {
            margin: 0;
            line-height: 2;
        }

        strong {
            color: #e5202e;
            font-size: 32px;
            text-transform: uppercase;
            text-decoration: underline;
        }
    }
}
</style>