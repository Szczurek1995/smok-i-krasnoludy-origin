<template>
    <div id="game-end" class="game-end__wrapper" :class="{ 'active': end }">
        <p class="game-end__header">KONIEC GRY!</p>
        <button class="button reload" @click="reload">Zagraj ponownie</button>
    </div>
</template>

<script setup>
import { computed, watch, ref } from 'vue';
import { useStore } from 'vuex';

const end = ref(false);
const store = useStore();

const characters = computed(() => store.getters.characters);

watch(() => characters.value, (newCharacters) => {
    for (let i = 0; i < newCharacters.length; i++) {
        if (newCharacters[i].life <= 0) {

            //TODO 
            //Sprawdzić czy zostały ubite wszystkie krasnoludy:
            //Tak - koniec gry; Nie - graj dalej
            //Zabity smok = koniec gry

            end.value = true;
        }
    }
}, { deep: true });

const reload = () => {
    location.reload();
}

</script>
<style lang="scss">
.game-end {
    &__wrapper {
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