<template>
    <div class="characters__wrapper" data-guide="setup-figures">
        <button v-for="figure in figures" :key="figure.name" type="button" class="character dwarf"
            :class="[figure.name, { selected: figure.selected }]" :aria-pressed="figure.selected"
            @click="$emit('select', figure.name)">
            <span class="characters__figure" aria-hidden="true"></span>
            <span>{{ settings.messages.characters[figure.name] }}</span>
        </button>
    </div>
</template>

<script setup>
import { useSettingsStore } from '@/store/settings.js';

defineProps({ figures: { type: Array, required: true } });
defineEmits(['select']);
const settings = useSettingsStore();
</script>
