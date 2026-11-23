<template>
    <main class="game-board" :class="{ 'game-board--locked': !enabledIds.size }" :aria-label="settings.messages.board.title" data-guide="board"
        :aria-describedby="tabStopId == null ? null : 'board-keyboard'" @keydown="navigateFields">
        <span v-if="settings.landscapeMode && game.activeSide && !game.result" class="game-board__turn-icon"
            :class="game.activeSide === 'dragon' ? 'dragon' : 'dwarf3'" role="img"
            :aria-label="settings.messages.turn[game.activeSide]"></span>
        <div class="game-board__surface" :style="damageDurations">
            <div v-for="(row, index) in rows" :key="index" class="board-row">
                <game-single-field v-for="field in row" :key="field.id" :field="field"
                    :disabled="!enabledIds.has(field.id)" :highlighted="targetIds.has(field.id)"
                    :tab-stop="field.id === tabStopId" @focus="focusedId = field.id" />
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
        <p v-if="tabStopId != null" id="board-keyboard" class="game-board__keyboard">{{ settings.messages.board.keyboard }}</p>
    </main>
</template>

<script setup>
import GameSingleField from './GameSingleField.vue';
import { computed, ref } from 'vue';
import { useBoardFeedback } from '@/composables/useBoardFeedback.js';
import { findActionSource, findCharacterField, getCardActionTargets } from '@/game/board.js';
import { findSelectedCard } from '@/game/cards.js';
import { findSelectedCharacter } from '@/game/characters.js';
import { getDwarfTactic } from '@/game/dwarfTactics.js';
import { boardRowSizes } from '@/const/variables.js';
import { useGameView } from '@/network/gameView.js';
import { useSettingsStore } from '@/store/settings.js';

const game = useGameView();
const settings = useSettingsStore();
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
const selectedFigure = computed(() => findSelectedCharacter(game));
const controlsLocked = computed(() => game.networkSide && (!game.canPlayTurn || game.inputLocked));
const boardLocked = computed(() => {
    if (controlsLocked.value || game.result || game.discardSelection) return true;
    if (game.activeSide === null) return !selectedFigure.value;
    const card = selectedCard.value;
    return !card?.chosen || card.disabled;
});

const actionSource = computed(() => findActionSource(game));
const targets = computed(() => {
    if (boardLocked.value) return [];
    if (game.activeSide === null) return game.arrayFields.filter(field => !field.disabled && !field.character);

    const card = selectedCard.value;
    const { activeSide } = game;
    const source = actionSource.value;
    const targetsFrom = (field) => getCardActionTargets(game, card, card.chosen, activeSide, field);
    if (activeSide === 'dwarves' && !source && !getDwarfTactic(card)) {
        return game.arrayFields.filter(field => !field.disabled && targetsFrom(field).length);
    }
    return targetsFrom(source).filter(field => !field.disabled);
});
const targetIds = computed(() => new Set(targets.value.map(field => field.id)));
const enabledIds = computed(() => {
    if (controlsLocked.value) return new Set();
    const ids = new Set(targetIds.value);
    if (game.activeSide === null) {
        if (selectedFigure.value) {
            const current = findCharacterField(game, selectedFigure.value.name);
            if (current) ids.add(current.id);
        } else {
            for (const field of game.arrayFields) {
                if (!field.disabled && field.character) ids.add(field.id);
            }
        }
        return ids;
    }
    const source = actionSource.value;
    if (!boardLocked.value && game.activeSide === 'dwarves' && source
        && (game.doubleMove === 1 || getDwarfTactic(selectedCard.value))) ids.add(source.id);
    return ids;
});
const focusedId = ref(null);
const tabStopId = computed(() => enabledIds.value.has(focusedId.value)
    ? focusedId.value : targets.value[0]?.id ?? enabledIds.value.values().next().value);

const directions = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
const navigateFields = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = directions[event.key];
    if (!direction && event.key !== 'Home' && event.key !== 'End') return;
    const origin = game.arrayFields.find(field => field.id === Number(event.target.dataset.id));
    if (!origin) return;

    event.preventDefault();
    const available = game.arrayFields.filter(field => enabledIds.value.has(field.id));
    let next = event.key === 'End' ? available.at(-1) : available[0];
    if (direction) {
        const [rowDirection, columnDirection] = direction;
        const rowDistance = (field) => Math.abs(field.row - origin.row);
        const columnDistance = (field) => Math.abs(field.column - origin.column);
        next = available.filter(field => rowDirection
            ? (field.row - origin.row) * rowDirection > 0
            : (field.column - origin.column) * columnDirection > 0)
            .sort((first, second) => rowDistance(first) - rowDistance(second)
                || columnDistance(first) - columnDistance(second))[0];
    }
    if (next) event.currentTarget.querySelector(`.field[data-id="${next.id}"]`)?.focus();
};
</script>

