<template>
    <div class="toolbox">
        <TurnControls :turn="turn" @draw="game.randomizeCards()" @finish-move="game.finishSelectedMove()"
            @use-fury="game.useEye()" @escape-net="game.escapeNet()" @confirm-discard="game.confirmDiscard()" />
        <GameHints />
    </div>

    <section class="cards" :aria-label="game.activeSide === null ? 'Figury do rozstawienia' : 'Karty graczy'">
        <SetupFigures v-if="game.activeSide === null" :figures="setupFigures" @select="game.setPositionCharacter" />
        <PlayerHand v-for="hand in hands" :key="hand.side" :hand="hand" :discard-selection="game.discardSelection"
            :locked="cardActionsLocked" @select="game.selectCard" />
    </section>

    <CharacterStatus :characters="game.arrayCharacters" :dragon-wounds="game.dragonWounds" />
</template>

<script setup>
import { computed } from 'vue';
import { canSelectCardAction, getPlayableActions } from '@/game/cardRules.js';
import { canEscapeNet, canUseEye } from '@/game/dwarfTactics.js';
import { getTurnMoveLimit } from '@/game/turn.js';
import { useGameStore } from '@/store/game.js';
import CharacterStatus from './CharacterStatus.vue';
import GameHints from './GameHints.vue';
import PlayerHand from './PlayerHand.vue';
import SetupFigures from './SetupFigures.vue';
import TurnControls from './TurnControls.vue';

const game = useGameStore();
const cardActionsLocked = computed(() => Boolean(game.pendingCombat) || game.doubleMove > 1);
const turn = computed(() => ({
    round: game.round,
    activeSide: game.activeSide,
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

const setupFigures = computed(() => game.arrayCharacters.filter(character => character.group === 'dwarves' && !character.disabled));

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
