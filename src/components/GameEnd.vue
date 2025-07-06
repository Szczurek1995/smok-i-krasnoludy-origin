<template>
    <div id="game-end" class="game-end__wrapper" :class="{ 'active': endGame }">
        <p class="game-end__header">KONIEC GRY!</p>
        <button class="button reload" @click="reload">Zagraj ponownie</button>
    </div>
</template>

<script setup>
import { computed, watch, ref } from 'vue';
import { useStore } from 'vuex';

const endGame = computed(() => store.getters.endGame);
const dwarvesKilled = ref(0);
const store = useStore();

const characters = computed(() => store.getters.characters);

watch(characters, (newCharacters) => {
    dwarvesKilled.value = 0;

    for (const character of newCharacters) {
        if (character.life <= 0) {
            setDisableCards(character.action, character.group);

            if (character.name === 'dragon' || (character.group === 'dwarves' && ++dwarvesKilled.value === 3)) {
                
                store.dispatch('changeEndGame', true);
                break;
            }
        }
    }
}, { deep: true });

const reload = () => {
    location.reload();
}

// Methods
const setDisableCards = (characterAction, characterGroup) => {
    store.dispatch('setDisableCards', { characterAction, characterGroup });
};
</script>

<style lang="scss">
.game-end {
    &__wrapper {
        display: none;
        align-items: center;
        justify-content: center;
        background-color: rgb(0 0 0 / 95%);
        position: fixed;
        top: 0;
        left: 0;
        z-index: 99;
        width: 100vw;
        height: 100vh;

        &.active {
            display: flex;
            flex-flow: wrap column;
        }
    }

    &__header {
        font-size: 120px;
        color: white;
        font-weight: bold;
        margin-bottom: 0;
        margin-top: 0;
        text-shadow: 6px 0 0 #bbba00;
        transition: .3s linear text-shadow;

        &:hover {
            transition: .3s linear text-shadow;
            text-shadow: -4px -4px 0 #bbba00;
        }
    }
}
</style>