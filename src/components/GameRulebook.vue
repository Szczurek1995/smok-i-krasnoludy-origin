<template>
    <button type="button" class="button rulebook-trigger" aria-haspopup="dialog" aria-controls="game-rulebook" @click="openReader">
        Instrukcja
    </button>

    <Teleport to="body">
        <dialog id="game-rulebook" ref="reader" class="rulebook" aria-labelledby="rulebook-title"
            @click.self="closeReader" @close="onClose" @keydown="onKeydown">
            <div class="rulebook__panel">
                <header class="rulebook__header">
                    <h2 id="rulebook-title">Instrukcja Drako</h2>
                    <button type="button" class="button rulebook__zoom" :aria-pressed="zoomed" @click="toggleZoom">
                        {{ zoomed ? 'Dopasuj' : 'Powiększ' }}
                    </button>
                    <button type="button" class="button rulebook__close" aria-label="Zamknij instrukcję" autofocus @click="closeReader">×</button>
                </header>

                <div ref="viewport" class="rulebook__viewport" :class="{ 'rulebook__viewport--zoomed': zoomed }"
                    @wheel="onWheel" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd" @touchcancel="swipeStart = null">
                    <div v-if="opened" class="rulebook__stage">
                        <div class="rulebook__paper">
                            <img class="rulebook__page" :src="pageUrl(basePage)" :alt="pageTitle(basePage)" draggable="false" @error="showPageError">
                            <div v-if="turn" class="rulebook__leaf" :class="{ 'rulebook__leaf--backward': turn.backward }"
                                aria-hidden="true" @animationend.self="finishTurn" @animationcancel.self="finishTurn">
                                <img class="rulebook__page rulebook__face" :src="pageUrl(turn.backward ? turn.page : page)" alt="" draggable="false">
                                <div class="rulebook__reverse"></div>
                            </div>
                        </div>
                    </div>
                    <p v-if="pageError" class="rulebook__message" role="status">Nie udało się wczytać strony. Spróbuj ponownie.</p>
                </div>

                <nav class="rulebook__navigation" aria-label="Strony instrukcji">
                    <button type="button" class="button rulebook__previous" :disabled="page === 1" @click="turnTo(page - 1)">
                        <span aria-hidden="true">←</span> Wstecz
                    </button>
                    <span class="rulebook__count" aria-live="polite" aria-atomic="true">Strona {{ page }} z {{ pageCount }}</span>
                    <button type="button" class="button rulebook__next" :disabled="page === pageCount" @click="turnTo(page + 1)">
                        Dalej <span aria-hidden="true">→</span>
                    </button>
                </nav>
            </div>
        </dialog>
    </Teleport>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';

const pageTitles = [
    'Okładka', 'Cel gry i zawartość pudełka', 'Przygotowanie do gry', 'Przebieg rozgrywki',
    'Ruch, atak i obrażenia', 'Symbole na kartach krasnoludów', 'Przykłady akcji krasnoludów',
    'Symbole na kartach smoka', 'Zdolności smoka', 'Zdolności krasnoludów', 'Koniec gry', 'Epilog'
];
const pageCount = pageTitles.length;
const pageUrl = (number) => `${import.meta.env.BASE_URL}rulebook/drako-pl/page-${String(number).padStart(2, '0')}.webp`;
const pageTitle = (number) => `Strona ${number}. ${pageTitles[number - 1]}`;

const reader = ref(null);
const viewport = ref(null);
const opened = ref(false);
const page = ref(1);
const turn = ref(null);
const zoomed = ref(false);
const pageError = ref(false);
const basePage = computed(() => turn.value && !turn.value.backward ? turn.value.page : page.value);

const pageLoads = new Map();
let navigation = null;
let swipeStart = null;
let wheelGesture = null;

const loadPage = (number) => {
    if (!pageLoads.has(number)) {
        const image = new Image();
        image.src = pageUrl(number);
        pageLoads.set(number, image.decode().catch(error => {
            pageLoads.delete(number);
            throw error;
        }));
    }
    return pageLoads.get(number);
};

const preloadNeighbors = () => {
    for (const number of [page.value - 1, page.value + 1]) {
        if (number >= 1 && number <= pageCount) void loadPage(number).catch(() => {});
    }
};

const openReader = () => {
    if (reader.value.open) return;
    pageError.value = false;
    reader.value.showModal();
    opened.value = true;
    preloadNeighbors();
};

const closeReader = () => reader.value.close();

const onClose = () => {
    opened.value = false;
    turn.value = null;
    navigation = null;
    swipeStart = null;
    wheelGesture = null;
};

const showPageError = () => { pageError.value = true; };

const finishTurn = () => {
    if (!turn.value) return;
    page.value = turn.value.page;
    turn.value = null;
    if (zoomed.value) viewport.value.scrollTop = 0;
    preloadNeighbors();
};

const turnTo = async (number) => {
    if (!reader.value.open || turn.value || navigation || number < 1 || number > pageCount || number === page.value) return;
    const request = {};
    navigation = request;
    pageError.value = false;
    try {
        await loadPage(number);
        if (navigation !== request || !reader.value.open) return;

        turn.value = { page: number, backward: number < page.value };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finishTurn();
    } catch {
        if (navigation === request && reader.value.open) showPageError();
    } finally {
        if (navigation === request) navigation = null;
    }
};

const toggleZoom = async () => {
    finishTurn();
    zoomed.value = !zoomed.value;
    await nextTick();
    viewport.value.scrollTo({ top: 0, left: 0 });
};

const onKeydown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const destinations = { ArrowLeft: page.value - 1, PageUp: page.value - 1, ArrowRight: page.value + 1,
        PageDown: page.value + 1, Home: 1, End: pageCount };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    if (!event.repeat) void turnTo(destinations[event.key]);
};

const onWheel = (event) => {
    if (zoomed.value || event.ctrlKey || event.metaKey) return;
    const delta = event.deltaY || event.deltaX;
    if (!delta) return;
    event.preventDefault();

    const direction = Math.sign(delta);
    if (!wheelGesture || direction !== wheelGesture.direction || event.timeStamp - wheelGesture.time > 180) {
        wheelGesture = { direction, distance: 0, turned: false };
    }
    wheelGesture.time = event.timeStamp;
    wheelGesture.distance += event.deltaMode === 0 ? Math.abs(delta) : 40;
    if (wheelGesture.turned || wheelGesture.distance < 32) return;
    wheelGesture.turned = true;
    void turnTo(page.value + direction);
};

const onTouchStart = (event) => {
    swipeStart = zoomed.value || event.touches.length !== 1 ? null : event.touches[0];
};

const onTouchEnd = (event) => {
    const start = swipeStart;
    swipeStart = null;
    const end = event.changedTouches[0];
    if (!start || !end || end.identifier !== start.identifier) return;

    const horizontal = end.clientX - start.clientX;
    if (Math.abs(horizontal) > 48 && Math.abs(horizontal) > 1.3 * Math.abs(end.clientY - start.clientY)) {
        void turnTo(page.value - Math.sign(horizontal));
    }
};
</script>

<style lang="scss">
.rulebook-trigger.button {
    flex: 0 0 auto;
    margin-inline-start: auto;
    padding-inline: clamp(9px, 1.6vw, 18px);
}

body:has(.rulebook[open]) {
    overflow: hidden;
}

.rulebook {
    width: min(680px, calc(100% - 22px));
    height: min(920px, calc(100dvh - 22px));
    max-width: none;
    max-height: none;
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 1px solid #8c754d;
    border-radius: 14px;
    background: var(--panel-dark);
    color: var(--text);
    box-shadow: 0 24px 64px #000b;

    &::backdrop {
        background: #080b08d9;
        backdrop-filter: blur(3px);
    }

    &__panel {
        display: grid;
        grid-template-rows: auto minmax(0, 1fr) auto;
        height: 100%;
    }

    &__header,
    &__navigation {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 9px clamp(8px, 2.5vw, 18px);
        background: linear-gradient(115deg, #303126, #191e17 78%);
    }

    &__header {
        border-bottom: 1px solid var(--line);

        h2 {
            flex: 1;
            margin: 0;
            color: var(--gold-light);
            font: 700 clamp(17px, 4.5vw, 26px)/1.1 var(--display-font);
        }
    }

    &__close.button {
        width: 36px;
        padding-inline: 0;
        font-size: 22px;
        line-height: 1;
    }

    &__viewport {
        position: relative;
        overflow: hidden;
        overscroll-behavior: contain;
        container-type: size;
        background:
            radial-gradient(ellipse at 50% 20%, #45453770, transparent 75%),
            repeating-linear-gradient(125deg, #d2ad6406 0 1px, transparent 1px 9px), #1a201a;

        touch-action: pan-y pinch-zoom;
        &--zoomed { overflow: auto; touch-action: auto; }
    }

    &__stage {
        display: grid;
        place-items: center;
        min-height: 100%;
        padding: 12px;
    }

    &__paper {
        position: relative;
        width: min(calc(100cqw - 32px), calc((100cqh - 30px) * .70475));
        aspect-ratio: 419.528 / 595.276;
        background: #dfcf9e;
        border-radius: 2px 5px 5px 2px;
        perspective: 1250px;
        box-shadow: 3px 2px #c3b484, 6px 4px #7e7354, 0 9px 25px #0009;
        user-select: none;
    }

    &__viewport--zoomed &__stage {
        width: max(100%, 640px);
        place-items: start center;
    }

    &__viewport--zoomed &__paper {
        width: min(100%, 680px);
    }

    &__page,
    &__reverse,
    &__leaf {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
    }

    &__page {
        display: block;
        object-fit: contain;
    }

    &__leaf {
        transform-origin: left center;
        transform-style: preserve-3d;
        animation: rulebook-turn 440ms cubic-bezier(.35, .05, .25, 1) both;
        pointer-events: none;

        &--backward { animation-direction: reverse; }
    }

    &__face,
    &__reverse {
        backface-visibility: hidden;
    }

    &__reverse {
        transform: rotateY(180deg);
        background: linear-gradient(90deg, #e5d7ad 50%, #b2a17b 100%);
        box-shadow: inset 0 0 18px #7b654b60;
    }

    &__message {
        position: absolute;
        inset: auto 12px 0;
        padding: 8px 12px;
        border: 1px solid var(--gold);
        border-radius: 7px;
        background: var(--panel);
        text-align: center;
    }

    &__navigation {
        justify-content: space-between;
        border-top: 1px solid var(--line);

        .button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            min-width: 78px;
        }
    }

    &__count {
        color: var(--gold-light);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }
}

@keyframes rulebook-turn {
    from { transform: rotateY(0); }
    to { transform: rotateY(-155deg); }
}

@media (max-width: 540px) {
    .game-masthead:has(.rulebook-trigger) {
        flex-wrap: wrap;
        column-gap: 8px;
        row-gap: 7px;

        h1 { flex: 1 1 140px; }
    }

    .rulebook {
        height: min(calc(100dvh - 22px), calc((100dvw - 54px) / .70475 + 150px));
    }
}

@media (prefers-reduced-motion: reduce) {
    .rulebook__leaf { animation: none; }
}
</style>
