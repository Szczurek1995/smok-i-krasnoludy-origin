<template>
    <game-fields />
    <game-toolbox />
</template>

<script setup>
import { onMounted } from 'vue';
import { useStore } from 'vuex';
import GameToolbox from './components/GameToolbox.vue'
import GameFields from './components/GameFields.vue'

const store = useStore();

onMounted(() => {
    randomizeCards();
})

const randomizeCards = () => {
    store.dispatch('randomizeCards');
};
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
        }
    }

    .dwarf1 {
        background-size: 88%;
        background-position: -10px 12px;
    }

    .dwarf2 {
        background-size: 80%;
        background-position: 8px 15px;
    }

    .dwarf3 {
        background-size: 95%;
        background-position: -3px 15px;
    }

    .dragon,
    .dwarf {
        width: 100%;
        height: 115%;
        pointer-events: none;
        flex-flow: wrap column;
        transition: .3s linear;
        // animation: 1s ease-in 0s 1 showField;
        transform: rotate(90deg);
    }
}

.toolbox {
    position: fixed;
    top: 0;
    right: 0;
    width: 350px;
    animation: 1.05s ease-in showToolbox;

    &__inner {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-flow: wrap;
        gap: 10px;
        padding-top: 15px;
    }

    &__header {
        display: flex;
        justify-content: center;
        text-align: center;
        line-height: 1;
        width: 100%;
        margin: 0;
        text-transform: uppercase;
        background-color: #dbdbdb;
        padding: 10px 20px 10px;
        border-radius: 10px 0 0 10px;
        box-shadow: -5px 0px 10px rgba(0, 0, 0, 0.25);
    }

    &__desc {
        width: 100%;
        line-height: 1.5;
        font-size: 15px;
        margin: 0;
        font-weight: 600;
        background-color: #dbdbdb;
        border-radius: 10px 0 0 10px;
        padding: 10px 20px 10px;
        box-shadow: -5px 0px 10px rgba(0, 0, 0, 0.25);
    }
}

.cards {
    display: flex;
    justify-content: space-between;
    position: fixed;
    left: 50%;
    transform: translate(-50%, 0);
    bottom: 0;
    padding: 0 0 0 65px;
    gap: 30px;
    max-width: 1815px;
    width: calc(100% - 60px);

    &__header {
        text-align: center;
        text-transform: uppercase;
        background-color: #dbdbdb;
        padding: 8px 0;
        font-size: 18px;
        font-weight: bold;
        line-height: 1;
        transform: rotate(270deg);
        border-radius: 0 8px 8px 0;
        position: absolute;
        width: 216px;
        left: -130px;
        bottom: 92px;
    }

    &__wrapper {
        position: relative;
        display: flex;
        align-items: flex-end;
        flex-flow: wrap;
        gap: 0 5px;
        transition: opacity .3s linear;
        opacity: 1;
        width: calc(50% - 30px);
        animation: 1s ease-in showCards;

        &.disabled {
            opacity: 0.5;
            transition: opacity .3s linear;

            .card {
                pointer-events: none;

                .card__img-wrapper {
                    transform: rotateY(180deg);
                }
            }
        }
    }

    .card {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-flow: wrap;
        position: relative;
        cursor: pointer;
        border-radius: 10px 10px 0 0;
        min-width: 140px;
        max-width: 140px;
        text-align: center;
        font-size: 12px;
        line-height: 1.25;
        bottom: 0;
        transition: .3s linear;
        box-shadow: none;

        img {
            max-width: 100%;
            height: auto;
            width: 100%;
            border-radius: 10px 10px 0 0;
        }

        &:hover {
            transition: .3s linear;

            img {
                transition: .3s linear;
                box-shadow: 5px 5px 10px rgb(0 0 0 / 75%);
            }
        }

        &.active {
            bottom: 12px;
            border-radius: 10px;

            img {
                transition: .3s linear;
                box-shadow: 5px 5px 10px rgb(0 0 0 / 75%);
                border-radius: 10px;
            }

            .card__types-wrapper {
                display: flex;
            }
        }

        &__types {
            &-wrapper {
                display: none;
                position: absolute;
                top: -45px;
                gap: 15px;

                &>div {
                    background-color: #dbdbdb;
                    font-size: 20px;
                    padding: 5px 10px;
                    border-radius: 10px;

                    &.active {
                        color: #ffff;
                        background-color: rgba(0, 0, 0, 0.65);
                        box-shadow: 5px 5px 10px rgba(0, 0, 0, 0.75);
                    }
                }
            }
        }

        &__img-wrapper {
            transform-style: preserve-3d;
            height: 216px;
            transform: rotateY(360deg);
            transition: transform .6s ease-in-out;

            .card-front,
            .card-back {
                backface-visibility: hidden;
            }

            .card-back {
                position: relative;
                transform: rotateY(180deg);
                bottom: calc(100% + 3px);
            }
        }
    }

    .characters {
        &__wrapper {
            display: flex;
            justify-content: center;
            width: 100%;
            height: 70px;
            gap: 45px;
            position: relative;

            &:before {
                content: '';
                background: linear-gradient(0deg, #7e7e7e 35%, rgba(255, 255, 255, 0) 100%);
                clip-path: polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%);
                transform: scaleX(0.5);
                position: absolute;
                left: 0;
                bottom: 0;
                width: 100%;
                height: 140%;
                animation: 1s ease-in showCharactersBg;
            }

            .dwarf {
                position: relative;
                cursor: pointer;
                width: 190px;
                height: 190px;
                margin-bottom: 10px;
                bottom: 130px;
                transition: bottom .3s linear;
                background-size: contain;

                &.selected {
                    bottom: 140px;
                    transition: bottom .3s linear;
                }
            }

            .dwarf1 {
                animation: 1.75s ease-in showCharacters1;
            }

            .dwarf2 {
                animation: 1.75s ease-in showCharacters2;
            }

            .dwarf3 {
                animation: 1.75s ease-in showCharacters3;
            }
        }
    }
}

.characters-life {
    position: fixed;
    top: 0;
    left: 0;
    width: 305px;
    animation: 1s ease-in showCharactersLife;
    padding-top: 10px;
    display: flex;
    flex-flow: wrap;
    gap: 10px;

    .character {
        display: flex;
        align-items: center;
        gap: 15px;
        background-color: #dbdbdb;
        border-radius: 0 12px 12px 0;
        padding: 8px;
        width: 100%;
        box-shadow: 5px 0px 10px rgba(0, 0, 0, 0.25);

        &.died {
            opacity: 0.25;
            box-shadow: none;
        }

        img {
            width: 65px;
        }

        .life {
            display: flex;
            flex-flow: wrap;
            gap: 5px;

            &__wrapper {
                position: relative;
            }

            &>span {
                display: block;
                min-width: 30px;
                height: 30px;
                border-radius: 30px;
                background-size: cover;
            }

            &--start {
                &>span {
                    opacity: 0.5;
                    background-image: url('./assets/lifeback.png');
                }
            }

            &--current {
                position: absolute;
                top: 0;
                left: 0;
                z-index: 1;

                &>span {
                    opacity: 1;
                    box-shadow: 3px 4px 3px rgba(0, 0, 0, 0.2);
                    background-image: url('./assets/lifefront.png');
                }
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
    background-repeat: no-repeat;
    background-position: center;
}

.dwarf {
    &.dwarf1 {
        background-image: url('./assets/dwarf1.png');
    }

    &.dwarf2 {
        background-image: url('./assets/dwarf2.png');
    }

    &.dwarf3 {
        background-image: url('./assets/dwarf3.png');
    }
}

.dragon {
    background-color: #474747;
    background-image: url('./assets/dragon.png');
    color: white;
    background-size: 135%;
    background-position: -35px 15px;
}

@keyframes showCards {
    0% {
        bottom: -185px;
    }

    100% {
        bottom: 0;
    }
}

@keyframes showCharactersBg {
    0% {
        opacity: 0;
        transform: scaleX(0);
    }

    100% {
        opacity: 1;
        transform: scaleX(0.5);
    }
}

@keyframes showCharacters1 {
    0% {
        bottom: 145px;
        opacity: 0;
        transform: scale(0);
        right: -160px;
    }

    60% {
        bottom: 145px;
        opacity: 0;
        transform: scale(0.5);
        right: -160px;
    }

    100% {
        bottom: 130px;
        opacity: 1;
        transform: scale(1);
        right: 0;
    }
}

@keyframes showCharacters2 {
    0% {
        bottom: 145px;
        opacity: 0;
        transform: scale(0);
    }

    60% {
        bottom: 145px;
        opacity: 0;
        transform: scale(0.5);
    }

    100% {
        bottom: 130px;
        opacity: 1;
        transform: scale(1);
    }
}

@keyframes showCharacters3 {
    0% {
        bottom: 145px;
        opacity: 0;
        transform: scale(0);
        left: -160px;
    }

    60% {
        bottom: 145px;
        opacity: 0;
        transform: scale(0.5);
        left: -160px;
    }

    100% {
        bottom: 130px;
        opacity: 1;
        transform: scale(1);
        left: 0;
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

@keyframes showCharactersLife {
    0% {
        left: -350px;
    }

    100% {
        left: 0;
    }
}
</style>
