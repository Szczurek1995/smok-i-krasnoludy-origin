<template>
    <main class="game-board" aria-label="Plansza" data-guide="board">
        <div class="game-board__surface" :style="damageDurations">
            <div v-for="(row, index) in rows" :key="index" class="board-row">
                <game-single-field v-for="field in row" :key="field.id" :id="field.id" :field="field"
                    :highlighted="showTargets && !field.disabled && !field.selected" />
            </div>
            <div class="board-pieces" aria-hidden="true">
                <template v-for="character in game.arrayCharacters" :key="character.name">
                    <transition name="board-piece" appear>
                        <div v-if="pieces[character.name]" class="board-piece"
                            :class="{ 'board-piece--muted': pieces[character.name].muted, 'board-piece--flying': pieces[character.name].flightId }"
                            :data-character="character.name" :style="pieces[character.name].style">
                            <span :key="pieces[character.name].flightId" class="board-piece__body">
                                <span :key="damagedCharacters.has(character.name) ? activeDamage.id : 0"
                                    class="board-piece__sprite" :class="[character.name, { 'board-piece__sprite--hit': damagedCharacters.has(character.name) }]"></span>
                            </span>
                        </div>
                    </transition>
                </template>
            </div>
            <div v-for="impact in impacts" :key="`${impact.damageId}-${impact.fieldId}`" class="board-impact"
                :style="impact.style" @animationend.self="hideDamage(impact.damageId)">
                <span class="board-impact__flash" aria-hidden="true"></span>
                <span class="board-impact__amount" aria-hidden="true">−{{ impact.amount }}</span>
            </div>
            <span class="board-feedback" role="status" aria-atomic="true">{{ damageStatus }}</span>
        </div>
    </main>
</template>

<script setup>
import GameSingleField from './GameSingleField.vue';
import { computed, shallowRef, watch } from 'vue';
import { DAMAGE_FEEDBACK_MS, REDUCED_DAMAGE_FEEDBACK_MS } from '@/composables/boardMotion.js';
import { getDwarfTactic } from '@/composables/dwarfTactics.js';
import { characterLabels } from '@/composables/useCharacter.js';
import { boardRowSizes } from '@/const/variables.js';
import { useGameStore } from '@/store/game.js';

const game = useGameStore();
const rows = computed(() => boardRowSizes.map((_, row) => game.arrayFields.filter(field => field.row === row)));
const positions = computed(() => game.arrayFields.map(field => ({
    field,
    style: { '--board-row': field.row, '--board-column': field.column / 2 }
})));
const damageDurations = {
    '--damage-duration': DAMAGE_FEEDBACK_MS + 'ms',
    '--reduced-damage-duration': REDUCED_DAMAGE_FEEDBACK_MS + 'ms'
};
const activeDamage = shallowRef(null);
watch(() => game.lastDamage, (damage) => { activeDamage.value = damage; });

const pieces = computed(() => Object.fromEntries(positions.value.filter(({ field }) =>
    field.character && game.characterLifeName(field.character) > 0).map(({ field, style }) => {
    const motion = game.lastMovement;
    const order = motion?.characters.indexOf(field.character) ?? -1;
    return [field.character, {
        muted: field.disabled,
        flightId: order >= 0 && motion.kind === 'fly' ? motion.id : 0,
        style: { ...style, '--piece-delay': (order > 0 ? order * 65 : 0) + 'ms' }
    }];
})));
const damagedCharacters = computed(() => new Set(activeDamage.value?.hits.map(hit => hit.character)));
const impacts = computed(() => (activeDamage.value?.hits ?? []).map(hit => ({
    ...hit,
    damageId: activeDamage.value.id,
    style: positions.value.find(({ field }) => field.id === hit.fieldId)?.style
})));
const damageStatus = computed(() => (activeDamage.value?.hits ?? [])
    .map(hit => `${characterLabels[hit.character]} traci punkty życia (${hit.amount}).`).join(' '));
const hideDamage = (id) => {
    if (activeDamage.value?.id === id) activeDamage.value = null;
};

const showTargets = computed(() => {
    if (game.round === 0) return game.arrayCharacters.some(character => character.selected);
    return game.arrayFields.some(field => field.selected)
        || (game.stepDwarves && game.dwarvesCards.some(card => card.selected && card.chosen
            && (card.chosen === 'crossbow' || getDwarfTactic(card))));
});
</script>

