<template>
    <div id="game-modal-action" class="game-modal">
        <div class="game-modal__inner">
            <button class="button close" v-if="modeGame === 'attack'">
                &#x2715;
            </button>
            <div class="game-modal__header">
                Potwierdź wybór - <u>{{ modeGamePL }}</u>
            </div>
            <div class="game-modal__text game-modal__text--small" v-if="modeGame === 'attack'">
                Czy chcesz wykonać atak?
            </div>
            <div class="game-modal__text game-modal__text--small" v-if="modeGame === 'defense'">
                Czy chcesz obronić się przed atakiem?
            </div>
            <div class="game-modal__btn-wrapper">
                <button class="button accept">TAK</button>
                <button class="button cancel">NIE</button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

// Computed properties
const modeGame = computed(() => store.getters.modeGame);
const modeGamePL = computed(() => modeGame.value === 'attack' ? 'Atak' : 'Obrona');
</script>

<style lang="scss">
.game-modal {
    display: none;
    align-items: center;
    justify-content: center;
    background-color: rgb(0 0 0 / 75%);
    position: fixed;
    top: 0;
    left: 0;
    z-index: 99;
    width: 100vw;
    height: 100vh;

    &.active {
        display: flex;
    }

    &__inner {
        position: relative;
        background-color: #fff;
        width: 450px;
        border-radius: 10px;
        padding: 50px 15px 35px 15px;
    }

    &__header {
        font-size: 28px;
        font-weight: 600;
        text-transform: uppercase;
        text-align: center;

        &+.game-modal__btn-wrapper {
            margin-top: 30px;
        }
    }

    &__btn {
        &-wrapper {
            text-align: center;
        }
    }

    &__text {
        text-align: center;
        font-size: 24px;

        &--small {
            font-size: 18px;
            margin-bottom: 15px;
        }
    }
}
</style>
