<template>
    <div class="field" :data-id="props.id" @click="handleActionField(props.id, props.character)">
        <div class="character dragon" v-if="isDragon && characterLifeName > 0">
            <div>dragon</div>
            <div><b><span>{{ characterLifeName }}</span>hp</b></div>
        </div>
        <div class="character dwarf" :class="props.character" v-if="isDwarf && characterLifeName > 0">
            <div>{{ props.character }}</div>
            <div><b><span>{{ characterLifeName }}</span>hp</b></div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

const props = defineProps({
    id: Number,
    disabled: Boolean,
    character: String,
})

// Computed properties
const characterLifeName = computed(() => store.getters.characterLifeName(props.character));
const isDwarf = computed(() => props.character.includes('dwarf'));
const isDragon = computed(() => props.character === 'dragon');

// Methods
const handleActionField = (id, characterName) => {
    store.dispatch('actionField', { id: id, characterName: characterName })
}
</script>

