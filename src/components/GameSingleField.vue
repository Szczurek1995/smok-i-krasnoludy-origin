<template>
  <div class="field" :data-id="props.id" @click="handleActionField(props.id, props.character)">
    <div class="character dragon" v-if="props.character === 'dragon'">
      <div>dragon</div>
      <div><b><span>{{ characterLifeName }}</span>hp</b></div>
    </div>
    <div class="character dwarf" :class="props.character" v-if="props.character && props.character !== 'dragon'">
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

// Methods
const handleActionField = (id, characterName) => {
    store.dispatch('actionField', { id: id, characterName: characterName })
}
</script>

