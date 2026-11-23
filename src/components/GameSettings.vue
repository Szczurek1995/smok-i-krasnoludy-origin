<template>
    <button ref="trigger" type="button" class="button settings-trigger" aria-haspopup="dialog"
        aria-controls="game-settings" :aria-label="copy.title" @click="openSettings">
        <span class="settings-trigger__label">{{ copy.title }}</span>
        <svg class="settings-trigger__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" aria-hidden="true" focusable="false">
            <path d="M4 6h9m4 0h3M4 12h3m4 0h9M4 18h9m4 0h3M13 4v4m-6 2v4m6 2v4" />
        </svg>
    </button>

    <button v-if="game.activeSide && !game.networkSide" ref="restartShortcut" type="button" class="button settings-restart settings-restart-trigger"
        aria-haspopup="dialog" aria-controls="game-settings" @click="openRestartConfirmation(true)">
        {{ copy.restart }}
    </button>

    <dialog id="game-settings" ref="dialog" class="game-modal" aria-labelledby="game-settings-title"
        :aria-describedby="confirmingRestart ? 'game-restart-warning' : 'game-settings-save-note'" @cancel="onCancel" @close="onClose">
        <div class="game-modal__inner">
            <h2 id="game-settings-title" class="game-modal__header">{{ confirmingRestart ? copy.restartTitle : copy.title }}</h2>
            <template v-if="confirmingRestart">
                <p id="game-restart-warning" class="game-modal__text game-modal__text--small">{{ copy.restartWarning }}</p>
                <div class="game-modal__btn-wrapper settings-actions">
                    <button ref="cancelRestart" type="button" class="button cancel" @click="cancelRestartConfirmation">
                        {{ copy.cancel }}
                    </button>
                    <button type="button" class="button settings-restart" @click="restartGame">{{ copy.restart }}</button>
                </div>
            </template>
            <template v-else>
                <p id="game-settings-save-note" class="settings-save-note">{{ copy.saveNote }}</p>
                <div class="settings-options">
                    <label class="settings-option">
                        <span>{{ copy.hints }}</span>
                        <input v-model="settings.preferences.hints" type="checkbox" autofocus>
                    </label>
                    <label class="settings-option">
                        <span id="game-settings-motion">{{ copy.motion }}</span>
                        <input v-model="settings.preferences.reduceMotion" type="checkbox"
                            aria-labelledby="game-settings-motion" aria-describedby="game-settings-motion-note">
                        <small id="game-settings-motion-note">{{ copy.motionNote }}</small>
                    </label>
                    <label v-if="!game.networkSide" class="settings-option">
                        <span id="game-settings-handover">{{ copy.handover }}</span>
                        <input v-model="settings.preferences.turnHandover" type="checkbox"
                            aria-labelledby="game-settings-handover" aria-describedby="game-settings-handover-note">
                        <small id="game-settings-handover-note">{{ copy.handoverNote }}</small>
                    </label>
                    <label class="settings-option">
                        <span>{{ copy.language }}</span>
                        <select v-model="settings.preferences.language">
                            <option value="pl" lang="pl">Polski</option>
                            <option value="en" lang="en">English</option>
                        </select>
                    </label>
                    <section v-if="supportsOffline" class="settings-offline" aria-labelledby="game-offline-title">
                        <h3 id="game-offline-title">{{ copy.offline.title }}</h3>
                        <p role="status">{{ offlineMessage }}</p>
                        <div class="settings-offline__actions">
                            <button v-if="offlineStatus === 'update'" type="button" class="button"
                                :aria-disabled="Boolean(offlineOperation)" @click="manageOffline('download')">
                                {{ copy.offline.updateFiles }}
                            </button>
                            <button type="button" class="button" :aria-disabled="Boolean(offlineOperation)"
                                @click="manageOffline(offlineStatus === 'missing' ? 'download' : 'remove')">
                                {{ offlineStatus === 'missing' ? copy.offline.download : copy.offline.remove }}
                            </button>
                        </div>
                    </section>
                </div>
                <div v-if="game.activeSide && !game.networkSide" class="game-modal__btn-wrapper settings-restart-row">
                    <button ref="restart" type="button" class="button settings-restart" @click="openRestartConfirmation()">
                        {{ copy.restart }}
                    </button>
                </div>
                <div class="game-modal__btn-wrapper settings-actions">
                    <button type="button" class="button cancel" @click="settings.restoreDefaults()">{{ copy.reset }}</button>
                    <button type="button" class="button accept" @click="closeSettings()">{{ copy.close }}</button>
                </div>
            </template>
        </div>
    </dialog>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';
import { offlineFiles, supportsOffline } from '@/offline.js';
import { useGameView } from '@/network/gameView.js';
import { useSettingsStore } from '@/store/settings.js';

const game = useGameView();
const settings = useSettingsStore();
const copy = computed(() => settings.messages.settings);
const dialog = ref(null);
const trigger = ref(null);
const confirmingRestart = ref(false);
const restart = ref(null);
const restartShortcut = ref(null);
const cancelRestart = ref(null);
const offlineStatus = ref('missing');
const offlineOperation = ref(null);
const offlineFeedback = ref(null);
const offlineMessage = computed(() => copy.value.offline[offlineOperation.value ?? offlineFeedback.value ?? offlineStatus.value]);
let restartOpenedFromHeader = false;

const manageOffline = async (command) => {
    if (offlineOperation.value) return;
    offlineOperation.value = command + 'Pending';
    offlineFeedback.value = null;
    try {
        offlineStatus.value = await offlineFiles(command);
        if (command === 'remove') offlineFeedback.value = 'removed';
    } catch {
        offlineFeedback.value = command + 'Error';
    } finally {
        offlineOperation.value = null;
    }
};

const openSettings = () => {
    dialog.value.showModal();
    if (supportsOffline) void manageOffline('status');
};

const openRestartConfirmation = async (fromHeader = false) => {
    restartOpenedFromHeader = fromHeader;
    confirmingRestart.value = true;
    await nextTick();
    if (fromHeader) dialog.value.showModal();
    cancelRestart.value?.focus();
};

const cancelRestartConfirmation = async () => {
    if (restartOpenedFromHeader) {
        closeSettings();
        return;
    }
    confirmingRestart.value = false;
    await nextTick();
    restart.value?.focus();
};

const onCancel = (event) => {
    event.preventDefault();
    if (confirmingRestart.value) cancelRestartConfirmation();
    else closeSettings();
};

const restartGame = () => {
    game.startNewGame();
    closeSettings(true);
};

const closeSettings = (restarted = false) => {
    const focusTarget = restartOpenedFromHeader && restartShortcut.value?.getClientRects().length ? restartShortcut : trigger;
    confirmingRestart.value = false;
    restartOpenedFromHeader = false;
    dialog.value.close(restarted ? 'restart' : '');
    if (!restarted) focusTarget.value?.focus();
};

const onClose = () => {
    if (dialog.value.returnValue !== 'restart') return;
    dialog.value.returnValue = '';
    document.querySelector('.toolbox__header')?.focus();
};
</script>

<style scoped>
.settings-trigger.button {
    flex: 0 0 auto;
    padding-inline: clamp(9px, 1.6vw, 18px);
}

.settings-trigger__icon {
    display: none;
    width: 19px;
    height: 19px;
}

.settings-save-note {
    margin: 0 0 8px;
    color: var(--muted);
    font-size: 13px;
    text-align: center;
}

.settings-options {
    margin: 0 0 18px;
}

.settings-option {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 4px 12px;
    min-height: 46px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
}

.settings-option small {
    grid-column: 1 / -1;
    max-width: 90%;
}

.settings-option input {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--gold);
}

.settings-option select {
    min-height: 36px;
    padding: 4px 8px;
    border: 1px solid #6d5e42;
    border-radius: 5px;
    background: var(--panel-dark);
    color: var(--text);
    font: inherit;
}

.settings-offline {
    padding: 10px 0 8px;
    border-bottom: 1px solid var(--line);
}

.settings-offline h3 {
    margin: 0;
    font-size: 1em;
    font-weight: 600;
}

.settings-offline p {
    margin: 4px 0 8px;
    color: var(--muted);
    font-size: 13px;
}

.settings-offline__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.settings-offline__actions button[aria-disabled="true"] {
    opacity: 0.65;
    cursor: default;
}

.settings-actions {
    flex-wrap: wrap;
}

.settings-restart-row {
    margin-bottom: 18px;
}

.settings-restart.button {
    border-color: #a16451;
    background: #35251f;
    color: var(--rust);
}

.settings-restart-trigger.button {
    flex: 0 0 auto;
}

@media (max-width: 700px) {
    .settings-restart-trigger.button {
        display: none;
    }

    .settings-trigger.button {
        width: 36px;
        min-height: 32px;
        padding: 0;
    }

    .settings-trigger__label {
        display: none;
    }

    .settings-trigger__icon {
        display: block;
    }
}
</style>
