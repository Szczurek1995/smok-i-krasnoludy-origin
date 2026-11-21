<template>
    <button type="button" class="field" :data-id="field.id" @click="game.cardField(field.id)"
        :class="{ active: field.selected, support: isSupport, target: highlighted, 'enemy-target': isEnemyTarget }"
        :disabled="disabled" :tabindex="tabStop ? 0 : -1" :aria-label="fieldLabel" :aria-pressed="field.selected || isSupport">
        <span v-if="hasNet" class="field__net">Sieć</span>
    </button>
</template>

<script setup>
import { computed } from 'vue';
import { characterLabels } from '@/game/characters.js';
import { useGameStore } from '@/store/game.js';

const game = useGameStore();

const props = defineProps({ field: { type: Object, required: true }, disabled: Boolean, highlighted: Boolean, tabStop: Boolean });

const characterLife = computed(() => props.field.character ? game.characterLifeName(props.field.character) : 0);
const isSupport = computed(() => game.supportFieldId === props.field.id);
const hasNet = computed(() => game.dragonTrapped && props.field.character === 'dragon');
const isEnemyTarget = computed(() => props.highlighted && characterLife.value > 0
    && game.activeSide === (props.field.character === 'dragon' ? 'dwarves' : 'dragon'));
const fieldLabel = computed(() => {
    const name = characterLabels[props.field.character];
    return ['Pole ' + props.field.id, name, hasNet.value ? 'sieć' : ''].filter(Boolean).join(', ');
});
</script>

