<template>
    <aside class="characters-life" :aria-label="copy.health">
        <h2>{{ copy.title }}</h2>
        <div class="characters-life__list">
            <article v-for="character in characters" :key="character.name" class="character"
                :class="{ died: character.life <= 0, 'character--dragon': character.group === 'dragon' }">
                <div class="character__portrait"><img :src="portraitUrls[character.name]" alt=""></div>
                <div class="character__info">
                    <h3>{{ settings.messages.characters[character.name] }}</h3>
                    <div class="life" aria-hidden="true">
                        <span v-for="point in character.startlife" :key="point" :class="{ filled: point <= character.life }"></span>
                    </div>
                    <span class="character__health" :aria-label="copy.healthValue(character.life, character.startlife)">
                        {{ character.life }} / {{ character.startlife }}
                    </span>
                </div>
                <dl v-if="character.group === 'dragon'" class="character__abilities" :aria-label="copy.abilities">
                    <div><dt>{{ copy.armor }}</dt><dd>{{ getArmorRemaining(character) }} / {{ DRAGON_ARMOR }}</dd></div>
                    <div v-for="(ability, id) in dragonAbilities" :key="id">
                        <dt>{{ settings.messages.abilities[id] }}</dt>
                        <dd>{{ ability.capacity - dragonWounds[id] }} / {{ ability.capacity }}</dd>
                    </div>
                </dl>
            </article>
        </div>
    </aside>
</template>

<script setup>
import { computed } from 'vue';
import dragonPortrait from '@/assets/images/dragon.webp';
import dwarf1Portrait from '@/assets/images/dwarf1.webp';
import dwarf2Portrait from '@/assets/images/dwarf2.webp';
import dwarf3Portrait from '@/assets/images/dwarf3.webp';
import { dragonAbilities, DRAGON_ARMOR, getArmorRemaining } from '@/game/dragonAbilities.js';
import { useSettingsStore } from '@/store/settings.js';

defineProps({
    characters: { type: Array, required: true },
    dragonWounds: { type: Object, required: true }
});

const portraitUrls = { dragon: dragonPortrait, dwarf1: dwarf1Portrait, dwarf2: dwarf2Portrait, dwarf3: dwarf3Portrait };
const settings = useSettingsStore();
const copy = computed(() => settings.messages.roster);
</script>
