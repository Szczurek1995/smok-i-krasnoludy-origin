<template>
    <div class="game-wrapper">
        <div class="row">
            <game-single-field v-for="(field, index) in fields" :key="field.id" :id="field.id"
                :class="field.disabled && 'disabled'" :character="field.character"></game-single-field>
        </div>
    </div>
</template>

<script>
import GameSingleField from './GameSingleField.vue'

export default {
    components: {
        GameSingleField
    },
    computed: {
        fields() {
            return this.$store.getters.fields;
        }
    }
}
</script>

