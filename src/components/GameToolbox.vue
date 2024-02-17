<template>
    <div class="toolbox">
        <div class="toolbox__inner">
            <h2 class="toolbox__header" v-if="stepDragon">Ruch SMOKA</h2>
            <h2 class="toolbox__header" v-if="stepDwarves">Ruch KRASNOLUDÓW</h2>

            <h3 class="toolbox__header">
                <template v-if="round > 0">
                    Runda: {{ round }}
                    <hr>Ruch numer: {{ numberOfMoves }}
                </template>
                <template v-else>
                    Rozstaw KRASNOLUDY
                </template>
            </h3>
            <p class="toolbox__desc" v-html="round <= 2 ? roundInfo[round].info : roundInfo[2].info"></p>
            <p class="toolbox__desc" v-if="round > 0">
                1. Wybierz kartę<br>
                2. Wybierz bohatera którym chcesz wykonać akcję, a następnie: <br>
                - Jeśli chcesz się przemieścić wybierz dostępne miejsce na planszy<br>
                - Jeśli chcesz zatakować wybierz oponenta w zasięgu ataku
            </p>
        </div>
    </div>

    <div class="cards">
        <div class="characters__wrapper" v-if="round === 0">
            <template v-for="character in characters" :key="character.name">
                <div class="character dwarf" :class="character.name, { 'selected': character.selected }"
                    v-if="character.name !== 'dragon' && !character.disabled" @click="setPositionCharacter(character.name)">
                </div>
            </template>
        </div>

        <div class="cards__wrapper cards__wrapper--dwarves" v-if="round > 0"
            :class="{ 'disabled': stepDragon || round === 0 }">
            <div class="cards__header">
                Karty dla<br>krasnoludów
            </div>
            <div v-for="card in dwarvesCards" class="card" :class="{ 'active': card.selected }" :key="card.name"
                @click="card.type.length === 1 ? selectCard(card.id, 'dwarves', card.type[0]) : selectCard(card.id, 'dwarves', null)">

                <div class="card_types-wrapper" v-if="card.type.length === 2">
                    <div v-for="element in card.type" @click.stop="selectCard(card.id, 'dwarves', element)"
                        :key="'dwarves' + card.id" :class="{ 'active': card.chosen === element }">

                        <template v-if="element === 'attack'">
                            Atak
                        </template>
                        <template v-if="element === 'move'">
                            Ruch
                        </template>
                        <template v-if="element === 'net'">
                            Sieć
                        </template>
                    </div>
                </div>

                <img :src="'./images/dwarves/' + card.name + '.jpg'" v-if="stepDwarves">
                <img :src="'./images/dwarves/dwarvesback.jpg'" v-else>
            </div>
        </div>

        <div class="cards__wrapper cards__wrapper--dragon" v-if="round > 0"
            :class="{ 'disabled': stepDwarves || round === 0 }">
            <div class="cards__header">
                Karty dla<br>smoka
            </div>
            <div v-for="card in dragonCards" class="card" :class="{ 'active': card.selected }" :key="card.name"
                @click="card.type.length === 1 ? selectCard(card.id, 'dragon', card.type[0]) : selectCard(card.id, 'dragon', null)">

                <div class="card_types-wrapper" v-if="card.type.length === 2">
                    <div v-for="element in card.type" @click.stop="selectCard(card.id, 'dragon', element)"
                        :key="'dragon' + card.id" :class="{ 'active': card.chosen === element }">

                        <template v-if="element === 'attack'">
                            Atak
                        </template>
                        <template v-if="element === 'move'">
                            Ruch
                        </template>
                        <template v-if="element === 'fly'">
                            Lot
                        </template>
                    </div>
                </div>

                <img :src="'./images/dragon/' + card.name + '.jpg'" v-if="stepDragon">
                <img :src="'./images/dragon/dragonback.jpg'" v-else>
            </div>
        </div>
    </div>

    <div class="characters-life" v-if="round > 0">
        <template v-for="character in characters" :key="character.name">
            <div class="character" :class="{ 'died': character.life <= 0 }">
                <img :src="'./images/' + character.name + '.png'">

                <div class="life__wrapper">
                    <div class="life life--current">
                        <template v-for="life in character.life">
                            <span></span>
                        </template>
                    </div>
                    <div class="life life--start">
                        <template v-for="life in character.startlife">
                            <span></span>
                        </template>
                    </div>
                </div>
            </div>
        </template>
    </div>

    <game-modal-confirm></game-modal-confirm>
    <game-notification></game-notification>
    <game-end></game-end>
</template>

<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';

import GameModalConfirm from './GameModalConfirm.vue';
import GameNotification from './GameModalNotification.vue';
import GameEnd from './GameEnd.vue';

const store = useStore();

// Computed properties
const characters = computed(() => store.getters.characters);
const dwarvesCards = computed(() => store.getters.dwarvesCards);
const dragonCards = computed(() => store.getters.dragonCards);
const round = computed(() => store.getters.round);
const roundInfo = computed(() => store.getters.roundInfo);
const stepDwarves = computed(() => store.getters.stepDwarves);
const stepDragon = computed(() => store.getters.stepDragon);
const numberOfMoves = computed(() => store.getters.numberOfMoves);

// Methods
const setPositionCharacter = (characterName) => {
    store.dispatch('setPositionCharacter', characterName);
};

const selectCard = (id, character, chosen) => {
    store.dispatch('selectCard', { id, character, chosen });
};
</script>