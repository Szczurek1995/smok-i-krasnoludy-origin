<template>
    <div ref="sidebar" class="game-sidebar">
        <div class="toolbox">
            <TurnControls :turn="turn" @draw="game.randomizeCards()" @finish-move="game.finishSelectedMove()"
                @use-fury="game.useEye()" @escape-net="game.escapeNet()" @confirm-discard="game.confirmDiscard()"
                @confirm-setup="game.confirmSetup()" />
            <GameHints v-if="settings.preferences.hints && !handsCovered" />
        </div>

        <section v-if="!game.canConfirmSetup" class="cards"
            :aria-label="game.activeSide === null ? settings.messages.cards.setup : settings.messages.cards.title">
            <SetupFigures v-if="game.activeSide === null" :figures="setupFigures" @select="game.setPositionCharacter" />
            <PlayerHand v-for="hand in hands" :key="hand.side" :hand="hand" :discard-selection="game.discardSelection"
                :locked="cardActionsLocked" :covered="handsCovered" @select="game.selectCard" />
        </section>

        <CharacterStatus v-if="!settings.mobile || game.activeSide !== null"
            :characters="game.arrayCharacters" :dragon-wounds="game.dragonWounds" />
    </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { canSelectCardAction, getPlayableActions } from '@/game/cardRules.js';
import { getUnplacedDwarves } from '@/game/characters.js';
import { canEscapeNet, canUseEye } from '@/game/dwarfTactics.js';
import { getTurnMoveLimit } from '@/game/turn.js';
import { useGameStore } from '@/store/game.js';
import { useSettingsStore } from '@/store/settings.js';
import CharacterStatus from './CharacterStatus.vue';
import GameHints from './GameHints.vue';
import PlayerHand from './PlayerHand.vue';
import SetupFigures from './SetupFigures.vue';
import TurnControls from './TurnControls.vue';

defineProps({ handsCovered: Boolean });
const game = useGameStore();
const settings = useSettingsStore();
const sidebar = ref(null);
let turnPanelObserver;

onMounted(() => {
    if (!window.ResizeObserver) return;
    const panel = sidebar.value.querySelector('.toolbox__inner');
    // Leave room for the sticky turn controls when scrolling to cards.
    turnPanelObserver = new ResizeObserver(() => {
        sidebar.value.style.setProperty('--turn-panel-height', `${panel.offsetHeight}px`);
    });
    turnPanelObserver.observe(panel, { box: 'border-box' });
});
onBeforeUnmount(() => turnPanelObserver?.disconnect());

const cardActionsLocked = computed(() => Boolean(game.pendingCombat) || game.doubleMove > 1);
const turn = computed(() => ({
    round: game.round,
    activeSide: game.activeSide,
    canConfirmSetup: game.canConfirmSetup,
    progress: `${game.numberOfMoves} / ${getTurnMoveLimit(game)}`,
    fury: game.eyeBonusMove,
    dragonTrapped: game.dragonTrapped,
    dragonPassed: game.dragonPassed,
    discardSelection: game.discardSelection,
    canFinishMove: game.canFinishSelectedMove,
    moveInProgress: game.doubleMove > 1,
    drawCount: game.drawCount,
    locked: cardActionsLocked.value,
    canUseFury: canUseEye(game),
    canEscapeNet: !game.result && canEscapeNet(game)
}));

const setupFigures = computed(() => getUnplacedDwarves(game));

const hands = computed(() => {
    if (game.activeSide === null) return [];

    return [
        { side: 'dwarves', deck: game.allDwarvesCards, cards: game.dwarvesCards },
        { side: 'dragon', deck: game.allDragonCards, cards: game.dragonCards }
    ].map(({ side, deck, cards }) => ({
        side,
        active: game.activeSide === side,
        deckSize: deck.length,
        spent: game.spentCards[side],
        entries: cards.map((card) => {
            const selectableActions = card.type.filter(action => canSelectCardAction(game, card, side, action));
            return {
                card,
                selectable: selectableActions.length > 0,
                enabledActions: side === 'dragon' ? getPlayableActions(game, card, side) : selectableActions
            };
        })
    }));
});
</script>
