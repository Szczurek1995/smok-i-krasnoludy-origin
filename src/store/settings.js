import { computed, onScopeDispose, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import { en, pl } from '@/ui/messages.js';

const storageKey = 'dragon-dwarves-settings';
const defaults = { hints: true, reduceMotion: false, turnHandover: true, language: 'pl', headerCollapsed: false };

const loadPreferences = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        return {
            hints: typeof saved?.hints === 'boolean' ? saved.hints : defaults.hints,
            reduceMotion: typeof saved?.reduceMotion === 'boolean' ? saved.reduceMotion : defaults.reduceMotion,
            turnHandover: typeof saved?.turnHandover === 'boolean' ? saved.turnHandover : defaults.turnHandover,
            language: saved?.language === 'en' ? 'en' : defaults.language,
            headerCollapsed: typeof saved?.headerCollapsed === 'boolean' ? saved.headerCollapsed : defaults.headerCollapsed
        };
    } catch {
        return { ...defaults };
    }
};

export const useSettingsStore = defineStore('settings', () => {
    const preferences = ref(loadPreferences());
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const systemReducedMotion = ref(Boolean(motionQuery?.matches));
    const updateMotion = (event) => { systemReducedMotion.value = event.matches; };
    motionQuery?.addEventListener?.('change', updateMotion);
    onScopeDispose(() => motionQuery?.removeEventListener?.('change', updateMotion));

    const reducedMotion = computed(() => systemReducedMotion.value || preferences.value.reduceMotion);
    const messages = computed(() => preferences.value.language === 'en' ? en : pl);

    watch(preferences, (value) => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(value));
        } catch {
            // Keep the preferences in memory if storage is unavailable.
        }
    }, { deep: true });

    const restoreDefaults = () => { preferences.value = { ...defaults }; };

    return { preferences, reducedMotion, messages, restoreDefaults };
});
