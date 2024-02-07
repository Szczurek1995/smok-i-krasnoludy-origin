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
    align-items: flex-start;
    width: 100%;
    min-height: 100vh;
    background-color: #3b3b3b;

    &-wrapper {
        display: flex;
        max-width: 750px;
        margin: 60px auto 0;
    }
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
    background-color: #afafaf;
    transform: rotate(-90deg);
    width: var(--size);
    overflow: hidden;
    margin: -10px -6px;
    transition: .3s ease-in;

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
        transition: .3s linear;
        pointer-events: none;

        .character {
            opacity: 0.1;
            animation: none;
        }
    }

    &.active {
        .character {
            box-shadow: inset 0 0 20px white, 1px 1px 20px black;
            width: 82%;
            height: 92%;
            clip-path: none;
            aspect-ratio: auto;
            border-radius: 70px;
            transition: .3s ease-in;
            background-size: 100%;

            .character__life {
                background-color: transparent;
                transition: .3s ease-out;
            }
        }
    }

    .dwarf1 {
        background-size: 90%;
        background-position: top center;
    }

    .dwarf3 {
        background-size: 90%;
    }

    .dragon,
    .dwarf {
        width: 100%;
        height: 115%;
        z-index: -1;
        pointer-events: none;
        flex-flow: wrap column;
        transition: .3s linear;
        animation: 1s ease-in 0s 1 showField;
        transform: rotate(90deg);
    }
}

.toolbox {
    position: fixed;
    top: 0;
    right: 0;
    width: 350px;
    background-color: black;
    box-shadow: 0px -5px 10px rgb(0 0 0 / 75%);
    border-radius: 0 0 0 10px;
    animation: 1s ease-in showToolbox;

    &__inner {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-flow: wrap;
        gap: 15px;
        padding: 20px;
    }

    &__header {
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

    &__desc {
        width: 100%;
        color: white;
        line-height: 1.5;
        font-size: 15px;
        margin: 0;
    }
}

.cards {
    position: fixed;
    left: 0;
    bottom: 0;
    display: flex;
    justify-content: center;
    width: 100%;

    &__wrapper {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: flex-end;
        flex-flow: wrap;
        gap: 15px 8px;
        transition: .3s linear;
        bottom: 0;

        &:not(.disabled) {
            animation: 1s ease-in showCards;
        }

        &.disabled {
            bottom: -85px;
            // animation: 1s ease-in showCardsDisabled;
            transition: .3s linear;

            .cart {
                pointer-events: none;
            }
        }
    }

    &__header {
        text-align: center;
        text-transform: uppercase;
        color: white;
        width: 100%;
    }

    .cart {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-flow: wrap;
        position: relative;
        cursor: pointer;
        background-color: white;
        // padding: 15px;
        border-radius: 10px 10px 0 0;
        min-width: 140px;
        max-width: 140px;
        text-align: center;
        font-size: 12px;
        line-height: 1.25;
        // height: 120px;
        bottom: 0;
        transition: .3s linear;
        box-shadow: none;
        overflow: hidden;

        img {
            max-width: 100%;
            height: auto;
            width: 100%;
        }

        &:hover {
            transition: .3s linear;
            box-shadow: 5px 5px 10px rgb(0 0 0 / 75%);
        }

        &.active {
            bottom: 12px;
            border-radius: 10px;
            background-color: black;
            color: white;
            box-shadow: 5px 5px 10px rgb(0 0 0 / 75%);
            transition: .3s linear;
        }
    }
}

.characters {
    &__wrapper {
        display: flex;
        justify-content: center;
        width: 100%;
        gap: 10px;
        position: relative;
        animation: 1s ease-in showCards;

        .dwarf {
            position: relative;
            cursor: pointer;
            width: 190px;
            height: 190px;
            margin-bottom: 20px;
            bottom: 0;
            transition: .3s linear;
            background-size: contain;

            &.selected {
                bottom: 12px;
                transition: .3s linear;
            }
        }
    }
}

.dragon,
.dwarf {
    display: flex;
    align-items: center;
    justify-content: center;
    justify-content: flex-end;
    background-size: 62%;
    background-repeat: no-repeat;
    background-position: center;

    .character__life {
        color: white;
        display: block;
        width: 100%;
        text-align: center;
        background-color: black;
        padding: 5px 5px 15px 0;
        transition: .3s ease-out;
        font-size: 12px;
    }
}

.dwarf {
    &.dwarf1 {
        background-image: url('./assets/dwarf1.jpg');
    }

    &.dwarf2 {
        background-image: url('./assets/dwarf2-small.png');
    }

    &.dwarf3 {
        background-image: url('./assets/dwarf3.jpg');
        background-position: bottom;
    }
}

.dragon {
    background-color: black;
    background-image: url('./assets/dragon.jpg');
    color: white;
}

@keyframes showCards {
    0% {
        bottom: -185px;
    }

    100% {
        bottom: 0;
    }
}

@keyframes showCardsDisabled {
    0% {
        bottom: -185px;
    }

    100% {
        bottom: -85px;
    }
}

@keyframes showField {
    0% {
        opacity: 0.5;
    }

    100% {
        opacity: 1;
    }
}

@keyframes showToolbox {
    0% {
        right: -350px;
    }

    100% {
        right: 0;
    }
}
</style>
