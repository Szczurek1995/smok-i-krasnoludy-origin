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
                - Najpierw wybierz kartę, a później bohatera którego chcesz przemieścić lub zaatakować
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

        <div v-for="({ actions, type }) in [{ actions: dwarvesActions, type: 'dwarves' }, { actions: dragonActions, type: 'dragon' }]"
            :key="type" class="cards__wrapper" v-if="round > 0"
            :class="{ 'disabled': (type === 'dwarves' ? stepDragon : stepDwarves) || round === 0 }">
            <div class="cards__header">
                Karty dla {{ type === 'dwarves' ? 'krasnoludów' : 'smoka' }}
            </div>

            <div v-for="action in actions" :key="action.name" class="cart" :data-cart-name="action.name"
                :class="{ 'active': action.selected }" @click="selectAction(action.name, type)" v-html="action.descritpion">
            </div>
        </div>
    </div>

    <game-modal></game-modal>
    <game-notification></game-notification>
    <game-end></game-end>
</template>

<script setup>
import GameModal from './GameModalConfirm.vue';
import GameEnd from './GameEnd.vue';
import GameNotification from './GameModalNotification.vue';
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

// Computed properties
const characters = computed(() => store.getters.characters);
const dwarvesActions = computed(() => store.getters.dwarvesActions);
const dragonActions = computed(() => store.getters.dragonActions);
const round = computed(() => store.getters.round);
const roundInfo = computed(() => store.getters.roundInfo);
const stepDwarves = computed(() => store.getters.stepDwarves);
const stepDragon = computed(() => store.getters.stepDragon);
const numberOfMoves = computed(() => store.getters.numberOfMoves);

// Methods
const setPositionCharacter = (characterName) => {
    store.dispatch('setPositionCharacter', characterName);
};

const selectAction = (nameAction, type) => {
    store.dispatch('selectAction', { nameAction, type });
};
</script>