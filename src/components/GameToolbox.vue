<template>
    <TurnControls :turn="turn" @draw="game.randomizeCards()" @finish-move="game.finishSelectedMove()"
        @use-fury="game.useEye()" @escape-net="game.escapeNet()" @confirm-discard="game.confirmDiscard()" />

    <section class="cards" :aria-label="game.round === 0 ? 'Figury do rozstawienia' : 'Karty graczy'">
        <SetupFigures v-if="game.round === 0" :figures="setupFigures" @select="game.setPositionCharacter" />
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
import PlayerHand from './PlayerHand.vue';
import SetupFigures from './SetupFigures.vue';
import TurnControls from './TurnControls.vue';

const game = useGameStore();
const cardActionsLocked = computed(() => Boolean(game.pendingCombat) || game.doubleMove > 1);
const turn = computed(() => ({
    round: game.round,
    dragon: game.stepDragon,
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
    canEscapeNet: !game.endGame && canEscapeNet(game)
}));

const setupFigures = computed(() => game.arrayCharacters.filter(character => character.group === 'dwarves' && !character.disabled));

const hands = computed(() => {
    if (!game.round) return [];

    return [
        { side: 'dwarves', active: game.stepDwarves, deck: game.allDwarvesCards, cards: game.dwarvesCards },
        { side: 'dragon', active: game.stepDragon, deck: game.allDragonCards, cards: game.dragonCards }
    ].map(({ side, active, deck, cards }) => ({
        side,
        active,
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
