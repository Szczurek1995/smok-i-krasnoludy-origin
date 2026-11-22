import { computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue';
import { findSelectedField } from '@/game/board.js';
import { findSelectedCard } from '@/game/cards.js';
import { findSelectedCharacter } from '@/game/characters.js';
import { getGameHint } from '@/ui/gameHints.js';

const controls = 'button:enabled, select:enabled, a[href], [tabindex]';
const tabStops = (scope) => [...scope.querySelectorAll(controls)].filter(control =>
    control.tabIndex >= 0 && !control.matches(':disabled') && control.getClientRects().length
        && getComputedStyle(control).visibility === 'visible');

export const useGameKeyboard = (game) => {
    let root;
    let usingKeyboard = false;
    const selectedCard = computed(() => findSelectedCard(game));
    const discardReady = computed(() => {
        const selection = game.discardSelection;
        return selection !== null && selection.ids.length === selection.count;
    });

    const openDialog = () => document.activeElement?.closest('dialog[open]')
        ?? root.querySelector('dialog[open]') ?? document.getElementById('game-rulebook')?.closest('dialog[open]');

    const nextStep = () => {
        if (selectedCard.value && !selectedCard.value.chosen) {
            const actions = root.querySelector('.cards__wrapper:not(.disabled) .card.active [data-guide="card-actions"]');
            if (actions) {
                const [firstAction] = tabStops(actions);
                if (firstAction) return firstAction;
            }
        }

        const target = getGameHint(game)?.target;
        if (!target) return null;
        const group = root.querySelector(`[data-guide="${target}"]`);
        if (!group) return null;
        if (group.matches('button:enabled')) return group;
        if (target === 'board') {
            return group.querySelector('.field.target:enabled') ?? group.querySelector('.field:enabled[tabindex="0"]');
        }
        return tabStops(group)[0];
    };

    const onPointerDown = () => { usingKeyboard = false; };
    const onKeydown = (event) => {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        usingKeyboard = true;
        const isTab = event.key === 'Tab';
        const isHorizontalArrow = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
        if (!isTab && !isHorizontalArrow) return;

        const dialog = openDialog();
        if (!isTab && !dialog?.hasAttribute('data-arrow-navigation')) return;

        const scope = dialog ?? root;
        const active = document.activeElement;
        const stops = tabStops(scope);
        const backwards = isTab ? event.shiftKey : event.key === 'ArrowLeft';
        if (backwards) stops.reverse();

        // A heading or a board field with tabindex=-1 can still have focus.
        const direction = backwards ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
        const next = scope.contains(active)
            ? stops.find(control => active.compareDocumentPosition(control) & direction)
            : !dialog && !backwards && nextStep();
        event.preventDefault();
        (next || stops[0])?.focus();
    };

    watch([
        () => game.activeSide, () => game.round, () => game.numberOfMoves, () => game.eyeUsed,
        selectedCard, () => selectedCard.value?.chosen, () => findSelectedCharacter(game)?.name,
        () => findSelectedField(game)?.id, () => game.supportFieldId, () => game.lastMovement,
        () => game.discardSelection, discardReady
    ], async () => {
        if (!usingKeyboard) return;
        await nextTick();
        if (!usingKeyboard || game.pendingCombat || game.result || openDialog()) return;

        // Keep the focused card when the player changes their discard selection.
        if (game.discardSelection && !discardReady.value && document.activeElement?.matches('.card__select:enabled')) return;
        nextStep()?.focus();
    }, { flush: 'post' });

    onMounted(() => {
        root = document.getElementById('game');
        document.addEventListener('keydown', onKeydown);
        document.addEventListener('pointerdown', onPointerDown);
    });
    onBeforeUnmount(() => {
        document.removeEventListener('keydown', onKeydown);
        document.removeEventListener('pointerdown', onPointerDown);
    });
};
