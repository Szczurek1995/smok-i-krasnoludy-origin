<template>
    <dialog ref="dialog" class="game-modal handover-dialog" aria-labelledby="handover-title"
        aria-describedby="handover-player" @cancel.prevent>
        <div class="game-modal__inner">
            <h2 id="handover-title" class="game-modal__header">{{ copy.title }}</h2>
            <p id="handover-player" class="game-modal__text game-modal__text--small">{{ copy[side] }}</p>
            <div class="game-modal__btn-wrapper">
                <button type="button" class="button accept" autofocus @click="startTurn">
                    {{ resuming ? copy.resume : copy.start }}
                </button>
            </div>
        </div>
    </dialog>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { useSettingsStore } from '@/store/settings.js';

defineProps({ side: { type: String, required: true }, resuming: Boolean });
const emit = defineEmits(['start']);
const settings = useSettingsStore();
const copy = computed(() => settings.messages.handover);
const dialog = ref(null);

onMounted(() => dialog.value.showModal());

const startTurn = async () => {
    dialog.value.close();
    emit('start');
    await nextTick();
    document.querySelector('.toolbox__header')?.focus();
};
</script>

<style scoped>
.handover-dialog::backdrop {
    background-color: #080b0880;
    backdrop-filter: none;
}
</style>
