<template>
    <div class="field" :data-id="id" :disabled="disabled" @click="actionField(id, character)">
        <div class="character dragon" v-if="character === 'dragon'">
            <div>dragon</div>
            <div><b><span>{{ characterLifeName(character) }}</span>hp</b></div>
        </div>
        <div class="character dwarf" :class="character" v-if="character != '' && character != 'dragon'">
            <div>{{ character }}</div>
            <div><b><span>{{ characterLifeName(character) }}</span>hp</b></div>
        </div>
    </div>
</template>

<script>
import { mapGetters } from "vuex"

export default {
    props: ['id', 'disabled', 'character'],
    computed: {
        ...mapGetters(['characterLifeName']),
    },
    methods: {
        actionField(id, characterName) {
            this.$store.dispatch('actionField', { id: id, characterName: characterName })
        }
    }
}
</script>

