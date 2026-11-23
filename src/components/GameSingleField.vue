<template>
    <button type="button" class="field" :data-id="field.id" @click="game.cardField(field.id)"
        :class="{ active: isSelected, support: isSupport, target: highlighted, 'enemy-target': isEnemyTarget }"
        :disabled="disabled" :tabindex="tabStop ? 0 : -1" :aria-label="fieldLabel" :aria-pressed="isSelected || isSupport">
        <span v-if="hasNet" class="field__net">{{ settings.messages.actions.net }}</span>
    </button>
</template>

<script setup>
import { computed } from 'vue';
import { findSelectedCharacter } from '@/game/characters.js';
import { useGameView } from '@/network/gameView.js';
import { useSettingsStore } from '@/store/settings.js';

const game = useGameView();
const settings = useSettingsStore();

const props = defineProps({ field: { type: Object, required: true }, disabled: Boolean, highlighted: Boolean, tabStop: Boolean });
const isSelected = computed(() => game.activeSide === null
    ? findSelectedCharacter(game)?.name === props.field.character : props.field.selected);

const characterLife = computed(() => props.field.character ? game.characterLifeName(props.field.character) : 0);
const isSupport = computed(() => game.supportFieldId === props.field.id);
const hasNet = computed(() => game.dragonTrapped && props.field.character === 'dragon');
const isEnemyTarget = computed(() => props.highlighted && characterLife.value > 0
    && game.activeSide === (props.field.character === 'dragon' ? 'dwarves' : 'dragon'));
const fieldLabel = computed(() => {
    const { board, characters } = settings.messages;
    return [board.field(props.field.id), characters[props.field.character], hasNet.value ? board.net : ''].filter(Boolean).join(', ');
});
</script>

