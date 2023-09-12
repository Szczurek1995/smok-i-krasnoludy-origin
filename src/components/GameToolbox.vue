<template>
    <div class="toolbox">
        <div class="toolbox-inner">
            
            <h2 class="toolbox-header" v-if="stepDragon">
                Ruch SMOKA
            </h2>
            <h2 class="toolbox-header" v-if="stepDwarfs">
                Ruch KRASNOLUDÓW
            </h2>

            <h3 class="toolbox-header">
                <template v-if="round > 0">
                    Runda: {{ round }}
                    <hr>Ruch numer: {{ numberOfMoves }}
                </template>
                <template v-else>
                    Rozstaw KRASNOLUDY
                </template>
            </h3>
            <p class="toolbox-desc" v-html="round <= 2 ? roundInfo[round].info : roundInfo[2].info"></p>

            <template v-for="(character, index) in characters" :key="character.name" v-if="round == 0">
                <div class="character dwarf" :class="character.name, { 'selected': character.selected }"
                    v-if="character.name != 'dragon' && !character.disabled" @click="setCharacter(character.name)">
                    <div>{{ character.name }}</div>
                    <div><b><span>{{ character.life }}</span>hp</b></div>
                </div>
            </template>

            <div class="toolbox-carts__wrapper">
                <div class="toolbox-carts__header">
                    Karty dla krasnoludów
                </div>

                <div class="toolbox-cart" v-for="(action, index) in dwarfsActions" :data-cart-name="action.name"
                    :key="action.name" :class="stepDragon && 'disabled', round === 0 && 'disabled', action.selected && 'active'"
                    @click="selectActionDwarf(action.name)">
                    {{ action.descritpion }}
                </div>
            </div>

            <div class="toolbox-carts__wrapper">
                <div class="toolbox-carts__header">
                    Karty dla smoka
                </div>

                <div class="toolbox-cart" v-for="(action, index) in dragonActions" :data-cart-name="action.name"
                    :key="action.name" :class="stepDwarfs && 'disabled', round === 0 && 'disabled', action.selected && 'active'"
                    @click="selectActionDragon(action.name)">
                    {{ action.descritpion }}
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters } from "vuex";

export default {
    computed: {
        ...mapGetters([
            'characters',
            'dwarfsActions',
            'dragonActions',
            'roundInfo',
            'round',
            'stepDwarfs',
            'stepDragon',
            'numberOfMoves'
        ])
    },
    methods: {
        setCharacter(characterName) {
            this.$store.dispatch('setCharacter', characterName)
        },
        selectActionDwarf(nameAction) {
            this.$store.dispatch('selectActionDwarf', nameAction)
        },
        selectActionDragon(nameAction) {
            this.$store.dispatch('selectActionDragon', nameAction)
        }
    }
}
</script>