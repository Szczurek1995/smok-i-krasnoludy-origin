<template>
    <game-fields />
    <game-toolbox />
</template>

<script setup>
import { onMounted } from 'vue';
import { useStore } from 'vuex';
import GameToolbox from './components/GameToolbox.vue'
import GameFields from './components/GameFields.vue'
import './assets/css/style.scss';

const store = useStore();

onMounted(() => {
    randomizeCards();
})

const randomizeCards = () => {
    store.dispatch('randomizeCards');
};
</script>