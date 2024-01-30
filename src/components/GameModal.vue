<template>
    <div id="game-modal-action" class="game-modal">
        <div class="game-modal__inner">
            <button class="game-modal__close">
                X
            </button>
            <div class="game-modal__header">
                Potwierdź wybór - {{ modeGame }}
            </div>
            <div class="game-modal__btn-wrapper">
                <button class="game-modal__btn game-modal__yes">TAK</button>
                <button class="game-modal__btn game-modal__no">NIE</button>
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
        background-color: #fff;
        width: 450px;
        border-radius: 10px;
        padding: 30px 15px;
    }

    &__header {
        font-size: 32px;
        font-weight: 600;
        text-transform: uppercase;
        text-align: center;
        margin-bottom: 30px;
    }

    &__btn {
        cursor: pointer;
        background-color: green;
        border: none;
        color: white;
        padding: 15px 32px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        margin: 0 10px;
        border-radius: 5px;

        &.game-modal__no {
            background-color: #e5202e;
        }

        &-wrapper {
            text-align: center;
        }
    }

    &__text {
        text-align: center;
    }

    &__close {
        cursor: pointer;
        border: none;
        background-color: transparent;
        font-weight: bold;
        padding: 0;
        margin: 0;
        font-size: 20px;
    }
}
</style>
