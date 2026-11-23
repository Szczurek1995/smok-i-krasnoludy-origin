<template>
    <dialog ref="dialog" class="game-modal" aria-labelledby="network-title" @cancel.prevent="network.leave()">
        <div class="game-modal__inner network-lobby">
            <h2 id="network-title" class="game-modal__header">{{ copy.title }}</h2>
            <template v-if="status === 'idle' || status === 'createError'">
                <label class="network-lobby__side">
                    {{ copy.chooseSide }}
                    <select v-model="chosenSide" autofocus>
                        <option v-for="(name, side) in settings.messages.sides" :key="side" :value="side">{{ name }}</option>
                    </select>
                </label>
                <button type="button" class="button accept" @click="network.host(chosenSide)">{{ copy.create }}</button>
            </template>
            <template v-if="link && !['ready', 'ended', 'expired'].includes(status)">
                <p>{{ copy.invite }}</p>
                <img class="network-lobby__qr" :src="qr" :alt="copy.qr" width="232" height="232">
                <a class="network-lobby__link" :href="link" target="_blank" rel="noopener">{{ link }}</a>
                <button type="button" class="button" @click="copyLink">{{ copied ? copy.copied : copy.copy }}</button>
            </template>
            <p v-if="status !== 'idle'" role="status">{{ copy[status === 'ready' && !isHost ? 'readyGuest' : status] }}</p>
            <div class="game-modal__btn-wrapper">
                <button v-if="isHost && status === 'ready'" type="button" class="button accept" @click="network.start()">{{ copy.start }}</button>
                <button type="button" class="button cancel" @click="network.leave()">{{ copy.close }}</button>
            </div>
        </div>
    </dialog>
</template>

<script setup>
import qrcode from 'qrcode-generator';
import { computed, ref, watch } from 'vue';
import { useSettingsStore } from '@/store/settings.js';
import { networkMessages } from '@/network/messages.js';

const props = defineProps({ network: { type: Object, required: true } });
const { link, lobby, status, isHost } = props.network;
const settings = useSettingsStore();
const copy = computed(() => networkMessages[settings.preferences.language]);
const dialog = ref(null);
const chosenSide = ref('dragon');
const copied = ref(false);
const qr = computed(() => {
    const code = qrcode(0, 'M');
    code.addData(link.value);
    code.make();
    return code.createDataURL(5);
});

async function copyLink() {
    try {
        await navigator.clipboard.writeText(link.value);
        copied.value = true;
    } catch {
        dialog.value.querySelector('.network-lobby__link')?.focus();
    }
}

watch(lobby, open => {
    copied.value = false;
    if (open) dialog.value.showModal();
    else dialog.value.close();
}, { flush: 'post' });
</script>

<style scoped>
.network-lobby { justify-items: center; text-align: center; overflow-wrap: anywhere; }
.network-lobby p { margin: 0; }
.network-lobby__side { display: flex; align-items: center; gap: 10px; }
.network-lobby__qr { display: block; max-width: min(100%, 232px); height: auto; image-rendering: pixelated; }
.network-lobby__link { color: var(--gold-light); max-width: 100%; }
</style>
