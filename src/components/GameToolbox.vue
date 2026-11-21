<template>
    <aside class="toolbox" aria-label="Tura i akcje" :class="{ 'toolbox--dragon': stepDragon }">
        <div class="toolbox__inner">
            <h2 class="toolbox__header">{{ round === 0 ? 'Rozstaw krasnoludy' : stepDragon ? 'Ruch smoka' : 'Ruch krasnoludów' }}</h2>
            <dl v-if="round > 0" class="toolbox__progress">
                <div><dt>Runda</dt><dd>{{ round }}</dd></div>
                <div><dt>Ruch</dt><dd>{{ moveProgress }}</dd></div>
            </dl>
            <p v-if="eyeBonusMove" class="toolbox__desc" role="status">Furia daje krasnoludom dodatkową akcję w tej turze.</p>
            <p v-if="dragonTrapped" class="toolbox__desc" role="status">Smok jest w sieci. Nie może chodzić ani latać.</p>
            <p v-if="dragonPassed" class="toolbox__desc" role="status">Smok spasował, bo skończyły mu się karty.</p>

            <div class="toolbox__actions" v-if="round > 0">
                <template v-if="discardSelection">
                    <button type="button" class="button randomize" data-guide="confirm-discard" :disabled="discardSelection.ids.length !== discardSelection.count"
                        @click="game.confirmDiscard()">
                        Odrzuć wybrane karty ({{ discardSelection.ids.length }}/{{ discardSelection.count }})
                    </button>
                </template>
                <template v-else>
                    <button v-if="game.canFinishSelectedMove" type="button" class="button toolbox__secondary" data-guide="finish-move"
                        @click="game.finishSelectedMove()">{{ game.doubleMove > 1 ? 'Zakończ ruch' : 'Zagraj bez ruchu' }}</button>
                    <button type="button" class="button randomize" data-guide="draw" :disabled="!drawCount || cardActionsLocked" @click="game.randomizeCards()">
                        {{ drawCount === 2 ? 'Dobierz dwie karty' : drawCount === 1 ? 'Dobierz jedną kartę' : 'Talia jest pusta' }}
                    </button>
                    <button v-if="eyeAvailable" class="button toolbox__secondary" data-guide="fury" @click="game.useEye()">Użyj furii (−1 życia)</button>
                    <button v-if="escapeAvailable" type="button" class="button toolbox__secondary" data-guide="escape" :disabled="cardActionsLocked"
                        @click="game.escapeNet()">Uwolnij smoka (cała tura)</button>
                </template>
            </div>
            <game-hints />
        </div>
    </aside>

    <section class="cards" :aria-label="round === 0 ? 'Figury do rozstawienia' : 'Karty graczy'">
        <div class="characters__wrapper" v-if="round === 0" data-guide="setup-figures">
            <template v-for="character in characters" :key="character.name">
                <button type="button" class="character dwarf" :class="[character.name, { selected: character.selected }]"
                    v-if="character.name !== 'dragon' && !character.disabled"
                    :aria-pressed="character.selected" @click="game.setPositionCharacter(character.name)">
                    <span class="characters__figure" aria-hidden="true"></span>
                    <span>{{ characterLabels[character.name] }}</span>
                </button>
            </template>
        </div>

        <div class="cards__wrapper cards__wrapper--dwarves" v-if="round > 0" data-guide="hand-dwarves"
            :class="{ disabled: stepDragon }" :style="discardHandStyle(stepDwarves, dwarvesCards)">
            <div class="cards__header">
                <h2>Krasnoludy</h2>
                <div class="cards__counts">
                    <span>W ręce {{ dwarvesCards.length }} / {{ HAND_LIMIT }}</span>
                    <span>Zużyte {{ game.spentCards.dwarves }} / {{ game.allDwarvesCards.length }}</span>
                </div>
            </div>
            <div v-for="(card, index) in dwarvesCards" class="card"
                :class="{ active: cardSelected(card, stepDwarves), disabled: cardDisabled(card) }" :key="card.id"
                v-bind="discardControls(card, index, 'dwarves', stepDwarves)"
                @click="card.type.length === 1 ? selectCard(card.id, 'dwarves', card.type[0]) : selectCard(card.id, 'dwarves', null)">

                <div class="card__types-wrapper" v-if="card.type.length === 2 && !discardSelection" data-guide="card-actions">
                    <button type="button" v-for="element in card.type" @click.stop="selectCard(card.id, 'dwarves', element)"
                        :key="element"
                        :disabled="cardActionsLocked || isUnavailableDwarfAction(element)"
                        :aria-pressed="card.chosen === element"
                        :class="[element === 'crossbow' ? 'attack' : element, { active: card.chosen === element }]">

                        <template v-if="element === 'attack'">
                            Atak
                        </template>
                        <template v-if="element === 'crossbow'">
                            Kusza
                        </template>
                        <template v-if="element === 'move'">
                            Ruch
                        </template>
                        <template v-if="element === 'net'">
                            Sieć
                        </template>
                    </button>
                </div>

                <div class="card__img-wrapper">
                    <img :src="cardImageUrl('dwarves', card.name)" class="card-front">
                    <img :src="cardImageUrl('dwarves', 'dwarvesback')" class="card-back">
                </div>
            </div>
        </div>

        <div class="cards__wrapper cards__wrapper--dragon" v-if="round > 0" data-guide="hand-dragon"
            :class="{ disabled: stepDwarves }" :style="discardHandStyle(stepDragon, dragonCards)">
            <div class="cards__header">
                <h2>Smok</h2>
                <div class="cards__counts">
                    <span>W ręce {{ dragonCards.length }} / {{ HAND_LIMIT }}</span>
                    <span>Zużyte {{ game.spentCards.dragon }} / {{ game.allDragonCards.length }}</span>
                </div>
            </div>
            <div v-for="(card, index) in dragonCards" class="card"
                :class="{ active: cardSelected(card, stepDragon), disabled: dragonCardDisabled(card) }" :key="card.id"
                :aria-disabled="dragonCardDisabled(card)"
                v-bind="discardControls(card, index, 'dragon', stepDragon)"
                @click="card.type.length === 1 ? selectCard(card.id, 'dragon', card.type[0]) : selectCard(card.id, 'dragon', null)">

                <div class="card__types-wrapper" v-if="card.type.length === 2 && card.selected && stepDragon && !discardSelection" data-guide="card-actions">
                    <button type="button" v-for="element in card.type" @click.stop="selectCard(card.id, 'dragon', element)"
                        :key="element"
                        :disabled="cardActionsLocked || !getAvailableDragonActions(game, card).includes(element)"
                        :aria-pressed="card.chosen === element"
                        :class="{ 'active': card.chosen === element, [element]: true }">

                        <template v-if="element === 'attack'">
                            Atak
                        </template>
                        <template v-if="element === 'move'">
                            Ruch
                        </template>
                        <template v-if="element === 'fly'">
                            Lot
                        </template>
                    </button>
                </div>

                <div class="card__img-wrapper">
                    <img :src="cardImageUrl('dragon', card.name)" class="card-front">
                    <img :src="cardImageUrl('dragon', 'dragonback')" class="card-back">
                </div>
            </div>
        </div>
    </section>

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
                        <dd>{{ ability.capacity - game.dragonWounds[id] }} / {{ ability.capacity }}</dd>
                    </div>
                </dl>
            </article>
        </div>
    </aside>

    <game-modal-confirm />
    <game-end></game-end>
</template>

<script setup>
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import dragonPortrait from '@/assets/images/dragon.webp';
import dwarf1Portrait from '@/assets/images/dwarf1.webp';
import dwarf2Portrait from '@/assets/images/dwarf2.webp';
import dwarf3Portrait from '@/assets/images/dwarf3.webp';
import { canCastNet, canEscapeNet, canShootCrossbow, canUseEye } from '@/composables/dwarfTactics.js';
import { dragonAbilities, DRAGON_ARMOR, getArmorRemaining } from '@/composables/dragonAbilities.js';
import { getAvailableDragonActions, HAND_LIMIT, isDragonCardBlocked } from '@/composables/useCards.js';
import { characterLabels } from '@/composables/useCharacter.js';
import { useGameStore } from '@/store/game.js';
import { getTurnMoveLimit } from '@/store/gameActions.js';

import GameHints from './GameHints.vue';
import GameModalConfirm from './GameModalConfirm.vue';
import GameEnd from './GameEnd.vue';

const game = useGameStore();
const portraitUrls = { dragon: dragonPortrait, dwarf1: dwarf1Portrait, dwarf2: dwarf2Portrait, dwarf3: dwarf3Portrait };
const cardImageUrl = (group, name) => `${import.meta.env.BASE_URL}images/${group}/${name}.webp`;
const {
    arrayCharacters: characters, dwarvesCards, dragonCards, round, stepDwarves, stepDragon,
    drawCount, discardSelection, eyeBonusMove, dragonTrapped, dragonPassed
} = storeToRefs(game);
const moveProgress = computed(() => `${game.numberOfMoves} / ${getTurnMoveLimit(game)}`);
const cardActionsLocked = computed(() => Boolean(game.modeGame) || game.doubleMove > 1);
const eyeAvailable = computed(() => canUseEye(game));
const netAvailable = computed(() => canCastNet(game));
const escapeAvailable = computed(() => !game.endGame && canEscapeNet(game));
const crossbowAvailable = computed(() => canShootCrossbow(game));
const isUnavailableDwarfAction = (action) => (action === 'net' && !netAvailable.value)
    || (action === 'crossbow' && !crossbowAvailable.value);

const cardSelected = (card, activeSide) => discardSelection.value
    ? activeSide && discardSelection.value.ids.includes(card.id)
    : card.selected;

const cardDisabled = (card) => !discardSelection.value && (card.disabled
    || card.type.every(type => type === 'defense' || isUnavailableDwarfAction(type)));

const dragonCardDisabled = (card) => cardDisabled(card) || (!discardSelection.value && isDragonCardBlocked(game, card));

const selectCard = (id, character, chosen) => {
    game.selectCard({ id, character, chosen });
};

const discardHandStyle = (activeSide, hand) => discardSelection.value && activeSide
    ? { '--cards-per-row': hand.length } : undefined;

const discardControls = (card, index, group, activeSide) => {
    if (!discardSelection.value || !activeSide) return {};
    return {
        role: 'button',
        tabindex: 0,
        'aria-label': `Karta ${index + 1} do odrzucenia`,
        'aria-pressed': cardSelected(card, activeSide),
        onKeydown(event) {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            if (!event.repeat) selectCard(card.id, group, null);
        }
    };
};
</script>
