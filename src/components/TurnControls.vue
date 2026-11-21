<template>
    <aside class="toolbox" aria-label="Tura i akcje" :class="{ 'toolbox--dragon': turn.activeSide === 'dragon' }">
        <div class="toolbox__inner">
            <h2 class="toolbox__header" tabindex="-1">{{ turnTitle }}</h2>
            <dl v-if="turn.activeSide" class="toolbox__progress">
                <div><dt>Runda</dt><dd>{{ turn.round }}</dd></div>
                <div><dt>Ruch</dt><dd>{{ turn.progress }}</dd></div>
            </dl>
            <p v-if="turn.fury" class="toolbox__desc" role="status">Furia daje krasnoludom dodatkową akcję w tej turze.</p>
            <p v-if="turn.dragonTrapped" class="toolbox__desc" role="status">Smok jest w sieci. Nie może chodzić ani latać.</p>
            <p v-if="turn.dragonPassed" class="toolbox__desc" role="status">Smok spasował, bo skończyły mu się karty.</p>

            <div v-if="turn.activeSide" class="toolbox__actions">
                <button v-if="turn.discardSelection" type="button" class="button randomize" data-guide="confirm-discard"
                    :disabled="turn.discardSelection.ids.length !== turn.discardSelection.count" @click="$emit('confirm-discard')">
                    Odrzuć wybrane karty ({{ turn.discardSelection.ids.length }}/{{ turn.discardSelection.count }})
                </button>
                <template v-else>
                    <button v-if="turn.canFinishMove" type="button" class="button toolbox__secondary" data-guide="finish-move"
                        @click="$emit('finish-move')">{{ turn.moveInProgress ? 'Zakończ ruch' : 'Zagraj bez ruchu' }}</button>
                    <button type="button" class="button randomize" data-guide="draw" :disabled="!turn.drawCount || turn.locked"
                        @click="$emit('draw')">{{ drawLabel }}</button>
                    <button v-if="turn.canUseFury" type="button" class="button toolbox__secondary" data-guide="fury"
                        @click="$emit('use-fury')">Użyj furii (−1 życia)</button>
                    <button v-if="turn.canEscapeNet" type="button" class="button toolbox__secondary" data-guide="escape"
                        :disabled="turn.locked" @click="$emit('escape-net')">Uwolnij smoka (cała tura)</button>
                </template>
            </div>
            <GameHints />
        </div>
    </aside>
</template>

<script setup>
import { computed } from 'vue';
import GameHints from './GameHints.vue';

const props = defineProps({ turn: { type: Object, required: true } });
defineEmits(['draw', 'finish-move', 'use-fury', 'escape-net', 'confirm-discard']);

const drawLabel = computed(() => ['Talia jest pusta', 'Dobierz jedną kartę', 'Dobierz dwie karty'][props.turn.drawCount]);
const turnTitle = computed(() => ({ dragon: 'Ruch smoka', dwarves: 'Ruch krasnoludów' })[props.turn.activeSide] ?? 'Rozstaw krasnoludy');
</script>
