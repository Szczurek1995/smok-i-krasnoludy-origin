<template>
    <header class="game-masthead" :class="{ 'game-masthead--collapsed': collapsed }">
        <div id="game-masthead-content" class="game-masthead__content">
            <span class="game-masthead__mark" aria-hidden="true"></span>
            <h1>{{ title[0] }} <span>{{ title[1] }}</span> {{ title[2] }}</h1>
            <game-rulebook />
            <game-settings />
            <slot />
            <button v-if="fullscreen || (settings.landscapeMode && fullscreenSupported)" type="button"
                class="button game-masthead__fullscreen" :aria-label="fullscreenLabel" :title="fullscreenLabel"
                @click="toggleFullscreen">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path :d="fullscreen ? 'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6' : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'" />
                </svg>
            </button>
            <p v-if="fullscreenError" class="game-masthead__fullscreen-status" role="status">{{ header.fullscreenError }}</p>
        </div>
        <button type="button" class="button game-masthead__toggle" aria-controls="game-masthead-content"
            :aria-expanded="!collapsed" :aria-label="toggleLabel"
            @click="settings.preferences.headerCollapsed = !collapsed">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path :d="togglePath" />
            </svg>
        </button>
    </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useSettingsStore } from '@/store/settings.js';
import GameRulebook from './GameRulebook.vue';
import GameSettings from './GameSettings.vue';

const settings = useSettingsStore();
const collapsed = computed(() => settings.preferences.headerCollapsed);
const title = computed(() => settings.messages.title);
const header = computed(() => settings.messages.header);
const fullscreenSupported = document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === 'function';
const fullscreen = ref(Boolean(document.fullscreenElement));
const fullscreenError = ref(false);
const fullscreenLabel = computed(() => fullscreen.value ? header.value.exitFullscreen : header.value.fullscreen);
const toggleLabel = computed(() => settings.landscapeMode
    ? (collapsed.value ? header.value.showBar : header.value.hideBar)
    : (collapsed.value ? header.value.expand : header.value.collapse));
const togglePath = computed(() => settings.landscapeMode
    ? (collapsed.value ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6')
    : (collapsed.value ? 'm6 9 6 6 6-6' : 'm6 15 6-6 6 6'));

const syncFullscreen = () => {
    fullscreen.value = Boolean(document.fullscreenElement);
    fullscreenError.value = false;
};

const toggleFullscreen = async () => {
    fullscreenError.value = false;
    try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    } catch {
        fullscreenError.value = true;
    }
};

onMounted(() => document.addEventListener('fullscreenchange', syncFullscreen));
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFullscreen));
</script>
