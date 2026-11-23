<template>
    <aside class="toolbox__inner" :aria-label="copy.title"
        :class="{ 'toolbox__inner--compact': compact, 'toolbox__inner--mobile-turn': mobileTurn,
            'toolbox__inner--dragon': turn.activeSide === 'dragon' }">
        <h2 class="toolbox__header" tabindex="-1">{{ turnTitle }}</h2>
        <dl v-if="turn.activeSide" class="toolbox__progress">
            <div><dt>{{ copy.round }}</dt><dd>{{ turn.round }}</dd></div>
            <div><dt>{{ copy.move }}</dt><dd>{{ turn.progress }}</dd></div>
        </dl>
        <div v-if="connectionStatus || turn.fury || turn.dragonTrapped || turn.dragonPassed" class="toolbox__messages">
            <p v-if="connectionStatus" class="toolbox__desc" role="status">{{ connectionStatus }}</p>
            <p v-if="turn.fury" class="toolbox__desc" role="status">{{ shortLabels ? copy.furyActive : copy.furyInfo }}</p>
            <p v-if="turn.dragonTrapped" class="toolbox__desc" role="status">{{ shortLabels ? copy.trapped : copy.trappedInfo }}</p>
            <p v-if="turn.dragonPassed" class="toolbox__desc" role="status">{{ shortLabels ? copy.passed : copy.passedInfo }}</p>
        </div>

        <div v-if="turn.canAct && turn.activeSide" class="toolbox__actions">
            <button v-if="turn.discardSelection" type="button" class="button randomize" data-guide="confirm-discard"
                :aria-label="`${copy.discardSelected} (${discardProgress})`"
                :disabled="turn.discardSelection.ids.length !== turn.discardSelection.count" @click="$emit('confirm-discard')">
                {{ shortLabels ? copy.discard : copy.discardSelected }} ({{ discardProgress }})
            </button>
            <template v-else>
                <button v-if="turn.canFinishMove" type="button" class="button toolbox__secondary" data-guide="finish-move"
                    :aria-label="finishMoveLabel" @click="$emit('finish-move')">
                    {{ shortLabels ? (turn.moveInProgress ? copy.finish : copy.skip) : finishMoveLabel }}
                </button>
                <button type="button" class="button randomize" data-guide="draw" :disabled="!turn.drawCount || turn.locked"
                    :aria-label="drawLabel" @click="$emit('draw')">{{ drawButtonLabel }}</button>
                <button v-if="turn.canUseFury" type="button" class="button toolbox__secondary" data-guide="fury"
                    :aria-label="copy.furyCost" @click="$emit('use-fury')">{{ settings.mobile ? copy.fury : copy.furyCost }}</button>
                <button v-if="turn.canEscapeNet" type="button" class="button toolbox__secondary" data-guide="escape"
                    :aria-label="copy.escape" :disabled="turn.locked" @click="$emit('escape-net')">
                    {{ shortLabels ? copy.escapeShort : copy.escape }}
                </button>
            </template>
        </div>
        <div v-else-if="turn.canAct" class="toolbox__actions">
            <p v-if="turn.canConfirmSetup" class="toolbox__desc">{{ copy.adjustSetup }}</p>
            <button type="button" class="button accept" data-guide="confirm-setup" :disabled="!turn.canConfirmSetup"
                @click="$emit('confirm-setup')">{{ copy.confirmSetup }}</button>
        </div>
        <div v-else-if="actionStatus" class="toolbox__actions">
            <p class="toolbox__waiting" role="status">{{ actionStatus }}</p>
        </div>
    </aside>
</template>

<script setup>
import { computed } from 'vue';
import { useSettingsStore } from '@/store/settings.js';

const props = defineProps({ turn: { type: Object, required: true }, actionStatus: String, connectionStatus: String });
defineEmits(['draw', 'finish-move', 'use-fury', 'escape-net', 'confirm-discard', 'confirm-setup']);

const settings = useSettingsStore();
const copy = computed(() => settings.messages.turn);
const shortLabels = computed(() => settings.mobile);
const mobileTurn = computed(() => Boolean(props.turn.activeSide && settings.mobile));
const compact = computed(() => mobileTurn.value && !settings.landscapeMode);
const drawLabel = computed(() => copy.value.drawByCount[props.turn.drawCount]);
const drawButtonLabel = computed(() => settings.mobile && props.turn.drawCount
    ? copy.value.drawShortByCount[props.turn.drawCount] : drawLabel.value);
const finishMoveLabel = computed(() => props.turn.moveInProgress ? copy.value.finishMove : copy.value.skipMove);
const discardProgress = computed(() => `${props.turn.discardSelection.ids.length}/${props.turn.discardSelection.count}`);
const turnTitle = computed(() => copy.value[props.turn.activeSide ?? 'setup']);
</script>
