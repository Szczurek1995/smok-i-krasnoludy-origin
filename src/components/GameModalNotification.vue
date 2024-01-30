<template>
  <div id="game-modal-notification" class="game-modal">
    <div class="game-modal__inner">
      <button class="game-modal__close">
        X
      </button>
      <div class="game-modal__text">
        Najpierw wybierz kartę z akcją.
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

// Computed properties
// const modeGame = computed(() => store.getters.modeGame);
</script>