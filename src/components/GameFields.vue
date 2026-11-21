<template>
    <main class="game-board" :class="{ 'game-board--locked': boardLocked }" aria-label="Plansza" data-guide="board">
        <div class="game-board__surface" :style="damageDurations">
            <div v-for="(row, index) in rows" :key="index" class="board-row">
                <game-single-field v-for="field in row" :key="field.id" :id="field.id" :field="field"
                    :disabled="boardLocked || field.disabled" :highlighted="showTargets && !field.disabled && !field.selected" />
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
import { computed } from 'vue';
import { useBoardFeedback } from '@/composables/useBoardFeedback.js';
import { findSelectedCard } from '@/game/cards.js';
import { findSelectedCharacter } from '@/game/characters.js';
import { getDwarfTactic } from '@/game/dwarfTactics.js';
import { boardRowSizes } from '@/const/variables.js';
import { useGameStore } from '@/store/game.js';

const game = useGameStore();
const rows = computed(() => boardRowSizes.map((_, row) => game.arrayFields.filter(field => field.row === row)));
const positions = computed(() => game.arrayFields.map(field => ({
    field,
    style: { '--board-row': field.row, '--board-column': field.column / 2 }
})));
const { activeDamage, damageDurations, damagedCharacters, impacts, damageStatus, hideDamage } =
    useBoardFeedback(() => game.lastDamage, positions);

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
const selectedCard = computed(() => findSelectedCard(game));
const boardLocked = computed(() => {
    if (game.discardSelection) return true;
    if (game.activeSide === null) return !findSelectedCharacter(game);
    const card = selectedCard.value;
    return !card?.chosen || card.disabled;
});

const showTargets = computed(() => {
    if (boardLocked.value) return false;
    if (game.activeSide === null) return true;
    const card = selectedCard.value;
    return game.arrayFields.some(field => field.selected)
        || (game.activeSide === 'dwarves' && (card.chosen === 'crossbow' || getDwarfTactic(card)));
});
</script>

