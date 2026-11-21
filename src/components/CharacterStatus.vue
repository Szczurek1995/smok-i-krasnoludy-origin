<template>
    <aside class="characters-life" aria-label="Życie postaci">
        <h2>Postacie</h2>
        <div class="characters-life__list">
            <article v-for="character in characters" :key="character.name" class="character"
                :class="{ died: character.life <= 0, 'character--dragon': character.group === 'dragon' }">
                <div class="character__portrait"><img :src="portraitUrls[character.name]" alt=""></div>
                <div class="character__info">
                    <h3>{{ characterLabels[character.name] }}</h3>
                    <div class="life" aria-hidden="true">
                        <span v-for="point in character.startlife" :key="point" :class="{ filled: point <= character.life }"></span>
                    </div>
                    <span class="character__health" :aria-label="'Życie: ' + character.life + ' z ' + character.startlife">
                        {{ character.life }} / {{ character.startlife }}
                    </span>
                </div>
                <dl v-if="character.group === 'dragon'" class="character__abilities" aria-label="Pancerz i zdolności smoka">
                    <div><dt>Pancerz</dt><dd>{{ getArmorRemaining(character) }} / {{ DRAGON_ARMOR }}</dd></div>
                    <div v-for="(ability, id) in dragonAbilities" :key="id">
                        <dt>{{ ability.label }}</dt>
                        <dd>{{ ability.capacity - dragonWounds[id] }} / {{ ability.capacity }}</dd>
                    </div>
                </dl>
            </article>
        </div>
    </aside>
</template>

<script setup>
import dragonPortrait from '@/assets/images/dragon.webp';
import dwarf1Portrait from '@/assets/images/dwarf1.webp';
import dwarf2Portrait from '@/assets/images/dwarf2.webp';
import dwarf3Portrait from '@/assets/images/dwarf3.webp';
import { characterLabels } from '@/game/characters.js';
import { dragonAbilities, DRAGON_ARMOR, getArmorRemaining } from '@/game/dragonAbilities.js';

defineProps({
    characters: { type: Array, required: true },
    dragonWounds: { type: Object, required: true }
});

const portraitUrls = { dragon: dragonPortrait, dwarf1: dwarf1Portrait, dwarf2: dwarf2Portrait, dwarf3: dwarf3Portrait };
</script>
