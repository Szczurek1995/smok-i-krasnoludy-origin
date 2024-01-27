<template>
    <div class="game-wrapper">
        <div class="row">
            <game-single-field v-for="(field, index) in fields" :key="field.id" :id="field.id"
                :class="field.disabled && 'disabled'" :character="field.character" :disabled="field.disabled"></game-single-field>
        </div>
    </div>
</template>

<script setup>
import GameSingleField from './GameSingleField.vue';
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

// Computed properties
const fields = computed(() => store.getters.fields);
</script>

