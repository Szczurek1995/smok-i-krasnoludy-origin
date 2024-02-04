<template>
    <div class="field" :data-id="props.field.id" @click="handleActionField(props.field.id, props.field.character)"
        :class="{ 'disabled': field.disabled, 'active': field.selected }" :disabled="field.disabled">
        <div class="character dragon" v-if="isDragon && characterLifeName > 0">
            <b class="character__life">{{ characterLifeName }}hp</b>
        </div>
        <div class="character dwarf" :class="props.field.character" v-if="isDwarf && characterLifeName > 0">
            <b class="character__life">{{ characterLifeName }}hp</b>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

const props = defineProps({
    field: Object
})

// Computed properties
const characterLifeName = computed(() => props.field.character ? store.getters.characterLifeName(props.field.character) : 0);
const isDwarf = computed(() => props.field.character.includes('dwarf'));
const isDragon = computed(() => props.field.character === 'dragon');

// Methods
const handleActionField = (id, characterName) => {
    store.dispatch('actionField', { id: id, characterName: characterName })
}
</script>

