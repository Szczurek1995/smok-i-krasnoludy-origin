<template>
    <span ref="anchor" class="toolbox__anchor" aria-hidden="true"></span>
    <aside class="toolbox__inner" aria-label="Tura i akcje"
        :class="{ 'toolbox__inner--compact': compact, 'toolbox__inner--dragon': turn.activeSide === 'dragon' }">
        <h2 class="toolbox__header" tabindex="-1">{{ turnTitle }}</h2>
        <dl v-if="turn.activeSide" class="toolbox__progress">
            <div><dt>Runda</dt><dd>{{ turn.round }}</dd></div>
            <div><dt>Ruch</dt><dd>{{ turn.progress }}</dd></div>
        </dl>
        <div v-if="turn.fury || turn.dragonTrapped || turn.dragonPassed" class="toolbox__messages">
            <p v-if="turn.fury" class="toolbox__desc" role="status">{{ compact ? 'Furia aktywna' : 'Furia daje krasnoludom dodatkową akcję w tej turze.' }}</p>
            <p v-if="turn.dragonTrapped" class="toolbox__desc" role="status">{{ compact ? 'Smok w sieci' : 'Smok jest w sieci. Nie może chodzić ani latać.' }}</p>
            <p v-if="turn.dragonPassed" class="toolbox__desc" role="status">{{ compact ? 'Smok spasował' : 'Smok spasował, bo skończyły mu się karty.' }}</p>
        </div>

        <div v-if="turn.activeSide" class="toolbox__actions">
            <button v-if="turn.discardSelection" type="button" class="button randomize" data-guide="confirm-discard"
                :aria-label="`Odrzuć wybrane karty (${discardProgress})`"
                :disabled="turn.discardSelection.ids.length !== turn.discardSelection.count" @click="$emit('confirm-discard')">
                {{ compact ? 'Odrzuć' : 'Odrzuć wybrane karty' }} ({{ discardProgress }})
            </button>
            <template v-else>
                <button v-if="turn.canFinishMove" type="button" class="button toolbox__secondary" data-guide="finish-move"
                    :aria-label="finishMoveLabel" @click="$emit('finish-move')">
                    {{ compact ? (turn.moveInProgress ? 'Zakończ' : 'Bez ruchu') : finishMoveLabel }}
                </button>
                <button type="button" class="button randomize" data-guide="draw" :disabled="!turn.drawCount || turn.locked"
                    :aria-label="drawLabel" @click="$emit('draw')">{{ compact && turn.drawCount ? 'Dobierz' : drawLabel }}</button>
                <button v-if="turn.canUseFury" type="button" class="button toolbox__secondary" data-guide="fury"
                    aria-label="Użyj furii (−1 życia)" @click="$emit('use-fury')">{{ compact ? 'Użyj furii' : 'Użyj furii (−1 życia)' }}</button>
                <button v-if="turn.canEscapeNet" type="button" class="button toolbox__secondary" data-guide="escape"
                    aria-label="Uwolnij smoka (cała tura)" :disabled="turn.locked" @click="$emit('escape-net')">
                    {{ compact ? 'Uwolnij' : 'Uwolnij smoka (cała tura)' }}
                </button>
            </template>
        </div>
    </aside>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps({ turn: { type: Object, required: true } });
defineEmits(['draw', 'finish-move', 'use-fury', 'escape-net', 'confirm-discard']);

const anchor = ref(null);
const docked = ref(false);
const compact = computed(() => Boolean(props.turn.activeSide && docked.value));
const drawLabel = computed(() => ['Talia jest pusta', 'Dobierz jedną kartę', 'Dobierz dwie karty'][props.turn.drawCount]);
const finishMoveLabel = computed(() => props.turn.moveInProgress ? 'Zakończ ruch' : 'Zagraj bez ruchu');
const discardProgress = computed(() => `${props.turn.discardSelection.ids.length}/${props.turn.discardSelection.count}`);
const turnTitle = computed(() => ({ dragon: 'Ruch smoka', dwarves: 'Ruch krasnoludów' })[props.turn.activeSide] ?? 'Rozstaw krasnoludy');

let frame = 0;
let resizeObserver;

const scheduleDockUpdate = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
        frame = 0;
        const marker = anchor.value;
        const reservedBottom = Number.parseFloat(getComputedStyle(marker).scrollMarginBottom);
        // The marker stays in flow when the panel changes height.
        docked.value = marker.getBoundingClientRect().top > document.documentElement.clientHeight - reservedBottom;
    });
};

onMounted(() => {
    resizeObserver = new ResizeObserver(scheduleDockUpdate);
    resizeObserver.observe(anchor.value.closest('.game'));
    window.addEventListener('scroll', scheduleDockUpdate, { passive: true });
    window.addEventListener('resize', scheduleDockUpdate);
    scheduleDockUpdate();
});

onBeforeUnmount(() => {
    resizeObserver.disconnect();
    window.removeEventListener('scroll', scheduleDockUpdate);
    window.removeEventListener('resize', scheduleDockUpdate);
    window.cancelAnimationFrame(frame);
});
</script>
