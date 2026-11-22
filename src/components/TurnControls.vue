<template>
    <span ref="anchor" class="toolbox__anchor" aria-hidden="true"></span>
    <aside class="toolbox__inner" :aria-label="copy.title"
        :class="{ 'toolbox__inner--compact': compact, 'toolbox__inner--dragon': turn.activeSide === 'dragon' }">
        <h2 class="toolbox__header" tabindex="-1" :aria-label="compact ? turnTitle : undefined">
            <span v-if="compact" class="toolbox__turn-icon" :class="turn.activeSide === 'dragon' ? 'dragon' : 'dwarf3'"
                aria-hidden="true"></span>
            <template v-else>{{ turnTitle }}</template>
        </h2>
        <dl v-if="turn.activeSide" class="toolbox__progress">
            <div><dt>{{ copy.round }}</dt><dd>{{ turn.round }}</dd></div>
            <div><dt>{{ copy.move }}</dt><dd>{{ turn.progress }}</dd></div>
        </dl>
        <div v-if="turn.fury || turn.dragonTrapped || turn.dragonPassed" class="toolbox__messages">
            <p v-if="turn.fury" class="toolbox__desc" role="status">{{ compact ? copy.furyActive : copy.furyInfo }}</p>
            <p v-if="turn.dragonTrapped" class="toolbox__desc" role="status">{{ compact ? copy.trapped : copy.trappedInfo }}</p>
            <p v-if="turn.dragonPassed" class="toolbox__desc" role="status">{{ compact ? copy.passed : copy.passedInfo }}</p>
        </div>

        <div v-if="turn.activeSide" class="toolbox__actions">
            <button v-if="turn.discardSelection" type="button" class="button randomize" data-guide="confirm-discard"
                :aria-label="`${copy.discardSelected} (${discardProgress})`"
                :disabled="turn.discardSelection.ids.length !== turn.discardSelection.count" @click="$emit('confirm-discard')">
                {{ compact ? copy.discard : copy.discardSelected }} ({{ discardProgress }})
            </button>
            <template v-else>
                <button v-if="turn.canFinishMove" type="button" class="button toolbox__secondary" data-guide="finish-move"
                    :aria-label="finishMoveLabel" @click="$emit('finish-move')">
                    {{ compact ? (turn.moveInProgress ? copy.finish : copy.skip) : finishMoveLabel }}
                </button>
                <button type="button" class="button randomize" data-guide="draw" :disabled="!turn.drawCount || turn.locked"
                    :aria-label="drawLabel" @click="$emit('draw')">{{ compact && turn.drawCount ? copy.draw : drawLabel }}</button>
                <button v-if="turn.canUseFury" type="button" class="button toolbox__secondary" data-guide="fury"
                    :aria-label="copy.furyCost" @click="$emit('use-fury')">{{ compact ? copy.fury : copy.furyCost }}</button>
                <button v-if="turn.canEscapeNet" type="button" class="button toolbox__secondary" data-guide="escape"
                    :aria-label="copy.escape" :disabled="turn.locked" @click="$emit('escape-net')">
                    {{ compact ? copy.escapeShort : copy.escape }}
                </button>
            </template>
        </div>
        <div v-else class="toolbox__actions">
            <p v-if="turn.canConfirmSetup" class="toolbox__desc">{{ copy.adjustSetup }}</p>
            <button type="button" class="button accept" data-guide="confirm-setup" :disabled="!turn.canConfirmSetup"
                @click="$emit('confirm-setup')">{{ copy.confirmSetup }}</button>
        </div>
    </aside>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useSettingsStore } from '@/store/settings.js';

const props = defineProps({ turn: { type: Object, required: true } });
defineEmits(['draw', 'finish-move', 'use-fury', 'escape-net', 'confirm-discard', 'confirm-setup']);

const anchor = ref(null);
const docked = ref(false);
const settings = useSettingsStore();
const copy = computed(() => settings.messages.turn);
const compact = computed(() => Boolean(props.turn.activeSide && docked.value));
const drawLabel = computed(() => copy.value.drawByCount[props.turn.drawCount]);
const finishMoveLabel = computed(() => props.turn.moveInProgress ? copy.value.finishMove : copy.value.skipMove);
const discardProgress = computed(() => `${props.turn.discardSelection.ids.length}/${props.turn.discardSelection.count}`);
const turnTitle = computed(() => copy.value[props.turn.activeSide ?? 'setup']);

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
