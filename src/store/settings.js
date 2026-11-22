import { computed, onScopeDispose, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import { en, pl } from '@/ui/messages.js';

const storageKey = 'dragon-dwarves-settings';
const defaults = {
    hints: true, reduceMotion: false, turnHandover: true, language: 'pl', headerCollapsed: false
};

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

const useMediaMatch = (query) => {
    const media = window.matchMedia?.(query);
    const matches = ref(Boolean(media?.matches));
    const update = (event) => { matches.value = event.matches; };
    media?.addEventListener?.('change', update);
    onScopeDispose(() => media?.removeEventListener?.('change', update));
    return matches;
};

export const useSettingsStore = defineStore('settings', () => {
    const preferences = ref(loadPreferences());
    const systemReducedMotion = useMediaMatch('(prefers-reduced-motion: reduce)');
    const mobile = useMediaMatch([
        '(max-width: 700px)',
        '(max-width: 1400px) and (max-height: 560px)',
        '(any-pointer: coarse) and (max-width: 1100px) and (max-height: 1100px)'
    ].join(', '));
    const landscape = useMediaMatch('(orientation: landscape)');
    const landscapeMode = computed(() => mobile.value && landscape.value);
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

    return { preferences, mobile, landscapeMode, reducedMotion, messages, restoreDefaults };
});
