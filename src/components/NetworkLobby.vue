<template>
    <dialog ref="dialog" class="game-modal" aria-labelledby="network-title"
        :aria-describedby="noticeHelp ? 'network-notice-help' : undefined" @cancel.prevent="network.leave()">
        <div class="game-modal__inner network-lobby" :class="{ 'network-lobby--notice': noticeHelp }">
            <div :class="{ 'network-lobby__notice': noticeHelp }" aria-live="polite" aria-atomic="true">
                <span v-if="noticeHelp" class="network-lobby__notice-icon" aria-hidden="true">!</span>
                <h2 id="network-title" class="game-modal__header">{{ noticeHelp ? copy[status] : copy.title }}</h2>
                <p v-if="noticeHelp" id="network-notice-help">{{ noticeHelp }}</p>
            </div>
            <fieldset v-if="canCreate" class="network-lobby__sides">
                <legend>{{ copy.chooseSide }}</legend>
                <div class="network-lobby__choices">
                    <label v-for="(name, side) in settings.messages.sides" :key="side" class="network-lobby__choice"
                        :class="{ 'network-lobby__choice--dragon': side === 'dragon' }">
                        <input v-model="chosenSide" type="radio" name="network-side" :value="side"
                            :autofocus="chosenSide === side" :tabindex="chosenSide === side ? 0 : -1">
                        <span class="network-lobby__portrait" :class="side === 'dragon' ? 'dragon' : 'dwarf3'" aria-hidden="true"></span>
                        <span class="network-lobby__name">{{ name }}</span>
                    </label>
                </div>
            </fieldset>
            <div v-if="link && !noticeHelp && !['ready', 'ended'].includes(status)" class="network-lobby__invite">
                <p class="network-lobby__instructions">{{ copy.invite }}</p>
                <img class="network-lobby__qr" :src="qr" :alt="copy.qr">
                <div class="network-lobby__share">
                    <span class="network-lobby__share-label">{{ copy.inviteLink }}</span>
                    <a class="network-lobby__link" :href="link" :title="link" target="_blank" rel="noopener">{{ link }}</a>
                    <button type="button" class="button cancel" @click="copyLink">{{ copied ? copy.copied : copy.copy }}</button>
                </div>
            </div>
            <p v-if="status !== 'idle' && !noticeHelp" class="network-lobby__status" role="status" :data-status="status">
                {{ copy[status === 'ready' && !isHost ? 'readyGuest' : status] }}
                <span v-if="status === 'ready' && relayed"> {{ copy.relayActive }}</span>
            </p>
            <div class="network-lobby__actions">
                <button type="button" class="button" :class="noticeHelp ? 'accept' : 'cancel'" @click="network.leave()">
                    {{ noticeHelp ? copy.backToGame : copy.close }}
                </button>
                <button v-if="canCreate" type="button" class="button accept" @click="network.host(chosenSide)">{{ copy.create }}</button>
                <button v-else-if="isHost && status === 'ready'" type="button" class="button accept" @click="network.start()">{{ copy.start }}</button>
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
const { link, lobby, status, isHost, relayed } = props.network;
const settings = useSettingsStore();
const copy = computed(() => networkMessages[settings.preferences.language]);
const dialog = ref(null);
const chosenSide = ref('dragon');
const copied = ref(false);
const canCreate = computed(() => status.value === 'idle' || status.value === 'createError');
const noticeHelp = computed(() => copy.value.invitationHelp[status.value]);
const qr = computed(() => {
    const code = qrcode(0, 'M');
    code.addData(link.value);
    code.make();
    return code.createDataURL(4, 16);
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
.network-lobby {
    display: grid;
    gap: 22px;
    width: min(100%, 506px);
    padding: clamp(16px, 5vw, 28px);
    border-radius: 16px;
    overflow-wrap: anywhere;
}

.network-lobby .game-modal__header {
    margin: 0;
    font-size: clamp(24px, 5vw, 32px);
    text-align: start;
}

.network-lobby--notice {
    width: min(100%, 460px);
}

.network-lobby__notice {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 10px 14px;
}

.network-lobby__notice-icon {
    display: grid;
    grid-row: span 2;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 1px solid var(--gold);
    border-radius: 50%;
    background: #3a2e20;
    color: var(--gold-light);
    font-size: 21px;
    font-weight: 700;
}

.network-lobby__notice .game-modal__header {
    font-size: clamp(23px, 5vw, 28px);
    text-wrap: balance;
}

.network-lobby__notice p {
    margin: 0;
    color: var(--muted);
    line-height: 1.6;
}

.network-lobby__sides {
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
}

.network-lobby__sides legend {
    margin-block-end: 10px;
    padding: 0;
    color: var(--muted);
    font-weight: 600;
}

.network-lobby__choices {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.network-lobby__choice {
    --side-color: var(--teal);
    position: relative;
    display: grid;
    justify-items: center;
    gap: 5px;
    padding: 15px 8px 12px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--panel-dark);
    cursor: pointer;
}

.network-lobby__choice--dragon {
    --side-color: var(--rust);
}

.network-lobby__choice:hover {
    border-color: var(--side-color);
}

.network-lobby__choice:has(:checked) {
    border-color: var(--side-color);
    background: radial-gradient(ellipse at 50% 12%, color-mix(in srgb, var(--side-color) 21%, var(--panel-dark)), var(--panel-dark) 85%);
}

.network-lobby__choice:has(:focus-visible) {
    outline: 2px solid var(--gold-light);
    outline-offset: 3px;
}

.network-lobby__choice input {
    appearance: none;
    position: absolute;
    inset-block-start: 11px;
    inset-inline-end: 11px;
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    margin: 0;
    border: 1px solid var(--muted);
    border-radius: 50%;
    background: var(--panel-dark);
    cursor: inherit;
}

.network-lobby__choice input:focus-visible {
    outline: none;
}

.network-lobby__choice input:checked {
    border-color: var(--side-color);
}

.network-lobby__choice input:checked::after {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--side-color);
    content: '';
}

.network-lobby__portrait {
    width: clamp(64px, 20vw, 90px);
    aspect-ratio: 1;
    background: var(--figure) center / contain no-repeat;
    filter: drop-shadow(0 7px 7px #0009);
}

.network-lobby__name {
    font: 700 clamp(16px, 4vw, 19px)/1.2 var(--display-font);
    text-align: center;
}

.network-lobby__choice:has(:checked) .network-lobby__name {
    color: var(--side-color);
}

.network-lobby__invite {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
}

.network-lobby__instructions {
    max-inline-size: 38ch;
    margin: 0;
    color: var(--muted);
    line-height: 1.6;
}

.network-lobby__qr {
    display: block;
    justify-self: center;
    max-inline-size: 100%;
    height: auto;
    border-radius: 8px;
    image-rendering: pixelated;
}

.network-lobby__share {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--panel-dark);
}

.network-lobby__share-label {
    font-weight: 600;
}

.network-lobby__share .button {
    justify-self: start;
}

.network-lobby__link {
    display: block;
    overflow: hidden;
    padding: 11px 10px;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--ink);
    color: var(--gold-light);
    text-align: start;
    text-overflow: ellipsis;
    white-space: nowrap;
}

@media (max-width: 379px) {
    .network-lobby__notice {
        grid-template-columns: minmax(0, 1fr);
    }

    .network-lobby__notice-icon {
        grid-row: auto;
    }

    .network-lobby:has(.network-lobby__invite) {
        gap: 18px;
    }

    .network-lobby__qr {
        max-inline-size: min(100%, 184px);
    }
}

@media (min-width: 480px) {
    .network-lobby__invite {
        grid-template-columns: minmax(0, 46%) minmax(0, 1fr);
        align-items: start;
        gap: 12px 20px;
    }

    .network-lobby__qr {
        grid-area: 1 / 1 / span 2;
    }
}

.network-lobby__link:focus-visible {
    outline: 2px solid var(--gold-light);
    outline-offset: 2px;
}

.network-lobby__status {
    margin: 0;
    padding: 9px 12px;
    border-inline-start: 2px solid var(--gold);
    border-radius: 4px;
    background: var(--panel-dark);
    color: var(--muted);
}

.network-lobby__status[data-status="ready"] {
    border-color: var(--teal);
    color: var(--teal);
}

.network-lobby__actions {
    display: flex;
    justify-content: end;
    gap: 10px;
    padding-block-start: 16px;
    border-block-start: 1px solid var(--line);
}

.network-lobby .button {
    min-height: 44px;
    border-radius: 8px;
}

.network-lobby__actions .accept {
    flex: 1;
}
</style>
