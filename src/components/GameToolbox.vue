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

        <div class="cards__wrapper" v-if="round > 0" :class="{ 'disabled': stepDragon || round === 0 }">
            <div class="cards__header">
                Karty dla krasnoludów
            </div>
            <div v-for="action in dwarvesActions" class="cart" :class="{ 'active': action.selected }" :key="action.name"
                @click="action.type.length === 1 ? selectAction(action.id, 'dwarves', action.type[0]) : ''">
                <img :src="'./images/dwarves/' + action.name + '.jpg'" v-if="stepDwarves">
                <img :src="'./images/dwarves/dwarvesback.jpg'" v-else>

                <div class="card_types-wrapper" v-if="action.type.length === 2">
                    <div v-for="element in action.type" @click="selectAction(action.id, 'dwarves', element)"
                        :key="action.name + element">
                        
                        <template v-if="element === 'attack'">
                            {{ action.attack }}
                        </template>
                        <template v-if="element === 'move'">
                            {{ action.move }}
                        </template>
                        <template v-if="element === 'defense'">
                            {{ action.defense }}
                        </template>                        

                        {{ element }}
                    </div>
                </div>

                <!-- <div v-for="type in action.type" @click="selectAction(action.name, type)" :key="action.name + type">
                
                   
                    {{ type }}<br>
                    {{ action.name }}<br>

                    <span v-if="action.move > 0">move: {{ action.move }}<br></span>
                    <span v-if="action.doublemove > 0">doublemove: {{ action.doublemove }}<br></span>
                    <span v-if="action.attack > 0">attack: {{ action.attack }}<br></span>
                    <span v-if="action.doubleattack > 0">doubleattack: {{ action.doubleattack }}<br></span>
                    <span v-if="action.defense > 0">defense: {{ action.defense }}<br></span>
                    <span v-if="action.net > 0">net: {{ action.net }}<br></span>
                    <span v-if="action.crossbow > 0">crossbow: {{ action.crossbow }}<br></span>
                    <span v-if="action.count > 0">count: {{ action.count }}</span>
                </div> -->
            </div>
        </div>

        <div class="cards__wrapper" v-if="round > 0" :class="{ 'disabled': stepDwarves || round === 0 }">
            <div class="cards__header">
                Karty dla smoka
            </div>
            <div v-for="action in dragonActions" class="cart" :class="{ 'active': action.selected }" :key="action.name"
                @click="action.type.length === 1 ? selectAction(action.id, 'dragon', action.type[0]) : ''">

                <img :src="'./images/dragon/' + action.name + '.jpg'" v-if="stepDragon">
                <img :src="'./images/dragon/dragonback.jpg'" v-else>

                <div class="card_types-wrapper" v-if="action.type.length === 2">
                    <div v-for="element in action.type" @click="selectAction(action.id, 'dragon', element)"
                        :key="action.name + element">
                        
                        <template v-if="element === 'attack'">
                            {{ action.attack }}
                        </template>
                        <template v-if="element === 'move'">
                            {{ action.move }}
                        </template>
                        <template v-if="element === 'defense'">
                            {{ action.defense }}
                        </template>                        

                        {{ element }}
                    </div>
                </div>
            </div>
        </div>

        <!-- <div v-for="({ actions, type }) in [{ actions: dwarvesActions, type: 'dwarves' }, { actions: dragonActions, type: 'dragon' }]"
            :key="type" class="cards__wrapper" v-if="round > 0"
            :class="{ 'disabled': (type === 'dwarves' ? stepDragon : stepDwarves) || round === 0 }">
            <div class="cards__header">
                Karty dla {{ type === 'dwarves' ? 'krasnoludów' : 'smoka' }}
            </div>

            <div v-for="action in actions" :key="action.name" class="cart" :data-cart-name="action.name"
                :class="{ 'active': action.selected }" @click="selectAction(action.name, type)" v-html="action.descritpion">
            </div>
        </div> -->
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
import { computed, onMounted } from 'vue';
import { useStore } from 'vuex';

import GameModalConfirm from './GameModalConfirm.vue';
import GameNotification from './GameModalNotification.vue';
import GameEnd from './GameEnd.vue';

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

onMounted(() => {
    randomizeCards();
})

// Methods
const setPositionCharacter = (characterName) => {
    store.dispatch('setPositionCharacter', characterName);
};

const selectAction = (actionId, character, chosenAction) => {
    store.dispatch('selectAction', { actionId, character, chosenAction });
};

const randomizeCards = () => {
    store.dispatch('randomizeCards');
};
</script>