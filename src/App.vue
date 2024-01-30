<template>
  <GameFields />
  <GameToolbox />
</template>

<script>
import GameToolbox from './components/GameToolbox.vue'
import GameFields from './components/GameFields.vue'

export default {
  components: {
    GameToolbox,
    GameFields
  }
}
</script>

<style lang="scss">
body {
  font-family: 'Poppins', cursive;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
  font-weight: 400;
  font-size: 14px;
  // background-image: url('./assets/bg.jpg') ;
}

.button {
  cursor: pointer;
  border: none;
  background-color: transparent;
  padding: 0;
  margin: 0;

  &.accept,
  &.cancel,
  &.reload {
    color: white;
    padding: 15px 32px;
    text-align: center;
    text-decoration: none;
    display: inline-block;
    font-size: 16px;
    margin: 0 10px;
    border-radius: 5px;
    font-weight: bold;
    text-transform: uppercase;
    line-height: 1;
  }

  &.accept {
    background-color: green;
  }

  &.cancel {
    background-color: #e5202e;
  }

  &.close {
    position: absolute;
    right: 10px;
    top: 5px;
    font-weight: bold;
    font-size: 26px;
  }

  &.reload {
    color: #000000;
    background-color: white;
    font-size: 20px;
    box-shadow: 5px 0 0 #bbba00;
    transition: .3s linear box-shadow;

    &:hover {
      transition: .3s linear box-shadow;
      box-shadow: -4px -4px 0 #bbba00;
    }
  }
}

.row {
  display: flex;
  align-items: center;
  flex-flow: wrap;
  justify-content: center;
}

.game {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 100vh;
  background-color: #3b3b3b;
}

.game-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-flow: wrap;
  max-width: 750px;
  margin: 25px auto;
}

.field {
  --polygon: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  --size: 150px;

  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;

  clip-path: var(--polygon);
  aspect-ratio: 1/0.9;
  background: #afafaf;
  transform: rotate(-90deg);
  width: var(--size);
  overflow: hidden;
  margin: -10px -6px;

  &:before {
    // content: '';
    clip-path: var(--polygon);
    width: calc(var(--size) - 2px);
    height: calc(var(--size) - 2px);
    background-color: white;
    position: absolute;
    top: 1.5px;
    left: 2px;
    width: 146px;
    height: 131.5px;
    z-index: -1;
  }

  &[data-id="1"] {
    margin-left: 120px;
  }

  &[data-id="3"] {
    margin-right: 120px;
  }

  &[data-id="4"] {
    margin-left: 60px;
  }

  &[data-id="7"] {
    margin-right: 60px;
  }

  &[data-id="13"] {
    margin-left: 60px;
  }

  &[data-id="16"] {
    margin-right: 60px;
  }

  &.disabled {
    background-color: rgba(0, 0, 0, 0.65);
    pointer-events: none;

    &:before {
      background-color: rgba(0, 0, 0, 0.65);
    }

    &:after {
      // content: '';
      clip-path: var(--polygon);
      width: calc(var(--size) - 2px);
      height: calc(var(--size) - 2px);
      background-color: rgba(221, 221, 221, 0.65);
      position: absolute;
      top: 1.5px;
      left: 2px;
      width: 146px;
      height: 131.5px;
    }
  }

  .dragon,
  .dwarf {
    width: 100%;
    height: 100%;
    z-index: -1;
    pointer-events: none;
    transform: rotate(90deg);
    flex-flow: wrap column;
    cursor: pointer;

    // &:has(input:checked) {
    //   border: 38px solid #afafaf;
    // }
  }
}

.toolbox {
  width: 350px;
  min-height: 100vh;
  background-color: black;
  box-shadow: 0px -5px 10px rgb(0 0 0 / 75%);

  &-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-flow: wrap;
    gap: 15px;
    padding: 20px;
  }

  &-header {
    display: flex;
    justify-content: center;
    width: 100%;
    text-align: center;
    margin: 0;
    text-transform: uppercase;
    background-color: white;
    padding: 10px;
    border-radius: 10px;
    color: #e5202e;
  }

  &-desc {
    width: 100%;
    color: white;
    line-height: 1.5;
    font-size: 15px;
    margin: 0;
  }

  .dwarf {
    cursor: pointer;
    width: 75px;
    height: 75px;
    margin-bottom: 45px;
    flex-flow: wrap column;
  }

  &-carts {
    &__wrapper {
      display: flex;
      justify-content: center;
      flex-flow: wrap;
      gap: 15px;

      &:has(.disabled) {
        .toolbox-carts__header {
          color: #393939;
        }
      }
    }

    &__header {
      text-align: center;
      text-transform: uppercase;
      color: white;
      width: 100%;
    }
  }

  &-cart {
    cursor: pointer;
    background-color: white;
    width: calc(50% - 38px);
    padding: 15px;
    border-radius: 10px;

    &.active {
      background-color: green;
      color: white;
    }

    &.disabled {
      pointer-events: none;
      background-color: #393939;
    }
  }

  .dragon,
  .dwarf {
    &.selected {
      border: 4px solid white;
    }
  }
}

.dragon,
.dwarf {
  display: flex;
  align-items: center;
  justify-content: center;

  // label {
  //   cursor: pointer;
  //   display: flex;
  //   align-items: center;
  //   justify-content: center;
  //   flex-flow: wrap column;
  //   width: 100%;
  //   height: 100%;
  // }
}

.dragon {
  background-color: black;
  color: white;
}

.dwarf {
  &.dwarf1 {
    background-color: #e5202e;
  }

  &.dwarf2 {
    background-color: green;
  }

  &.dwarf3 {
    background-color: yellow;
  }
}
</style>
