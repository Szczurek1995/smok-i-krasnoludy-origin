<template>
    <Teleport to="body">
        <div class="game-guide" :class="{ 'game-guide--ready': ready, 'game-guide--dragon': dragon }" :data-target="target">
            <p ref="label" class="game-guide__label" role="status">{{ instruction }}</p>
            <canvas ref="arrow" class="game-guide__arrow" aria-hidden="true"></canvas>
        </div>
    </Teleport>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
    target: { type: String, required: true },
    instruction: { type: String, required: true },
    dragon: Boolean
});

const label = ref(null);
const arrow = ref(null);
const ready = ref(false);
const edge = 12;
const gap = 54;
const targetChildren = {
    board: '.board-row .field.target',
    'hand-dragon': '.card:not(.disabled)',
    'hand-dwarves': '.card:not(.disabled)',
    'setup-figures': '.dwarf'
};
let frame = 0;
let resizeObserver;
let cardObserver;

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

const getTargetBounds = (element, selector) => {
    const children = selector ? Array.from(element.querySelectorAll(selector)) : [];
    const boxes = children.map(child => child.getBoundingClientRect()).filter(box => box.width > 0);
    if (!boxes.length) return element.getBoundingClientRect();

    const left = Math.min(...boxes.map(box => box.left));
    const right = Math.max(...boxes.map(box => box.right));
    const top = Math.min(...boxes.map(box => box.top));
    const bottom = Math.max(...boxes.map(box => box.bottom));
    return { left, right, top, bottom, width: right - left, height: bottom - top, boxes };
};

const findClearHandTop = (target, bubble, left, limitY, cards) => {
    const right = left + bubble.width;
    const obstacles = cards.filter(card => card.right + edge > left && card.left - edge < right);
    const candidates = [
        target.top - gap - bubble.height,
        target.top - edge - bubble.height,
        target.bottom + gap,
        target.bottom + edge,
        ...obstacles.flatMap(card => [card.top - edge - bubble.height, card.bottom + edge])
    ];
    return candidates.map(top => clamp(top, edge, limitY))
        .find(top => obstacles.every(card => top + bubble.height <= card.top - edge || top >= card.bottom + edge));
};

const getPlacement = (target, bubble, viewport, cards) => {
    const limitX = viewport.width - bubble.width - edge;
    const limitY = viewport.height - bubble.height - edge;
    const rightSpace = viewport.width - target.right;
    const sideSpace = bubble.width + 26 + edge;
    const onScreen = target.bottom > edge && target.top < viewport.height - edge;

    if (!cards && onScreen && target.height > 120 && (target.left > sideSpace || rightSpace > sideSpace)) {
        const fromRight = rightSpace > sideSpace;
        const sideGap = Math.min(gap, (fromRight ? rightSpace : target.left) - bubble.width - edge);
        const tip = {
            x: fromRight ? target.right - 5 : target.left + 5,
            y: clamp(target.top + Math.min(target.height * .68, 280), edge, viewport.height - edge)
        };
        const left = fromRight ? target.right + sideGap : target.left - sideGap - bubble.width;
        const top = clamp(tip.y - bubble.height - 14, edge, limitY);
        return { left, top, tip, start: { x: fromRight ? left : left + bubble.width, y: top + bubble.height * .8 }, horizontal: true };
    }

    let above = target.top > bubble.height + 22 + edge
        || (target.bottom > viewport.height - bubble.height - gap && target.top > viewport.height * .45);
    const tipOffset = target.width * .45;
    const preferredX = target.left + (cards ? tipOffset : Math.min(170, tipOffset));
    const centerX = (box) => (box.left + box.right) / 2;
    const nearestCard = cards && target.boxes?.reduce((nearest, box) =>
        Math.abs(centerX(box) - preferredX) < Math.abs(centerX(nearest) - preferredX) ? box : nearest);
    const tipX = clamp(nearestCard ? centerX(nearestCard) : preferredX, edge, viewport.width - edge);
    const left = clamp(tipX + 36 - bubble.width / 2, edge, limitX);
    const edgeY = clamp(above ? target.top + 8 : target.bottom - 8, edge, viewport.height - edge);
    const top = cards ? findClearHandTop(target, bubble, left, limitY, cards)
        : clamp(above ? edgeY - gap - bubble.height : edgeY + gap, edge, limitY);
    if (top === undefined) return null;
    if (cards) above = top + bubble.height / 2 < target.top + target.height / 2;
    const tipTarget = nearestCard || target;
    const tip = { x: tipX, y: clamp(above ? tipTarget.top + 8 : tipTarget.bottom - 8, edge, viewport.height - edge) };
    return { left, top, tip, start: { x: left + bubble.width / 2, y: above ? top + bubble.height : top }, horizontal: false };
};

const drawArrow = ({ start, tip, horizontal }, color) => {
    const dx = tip.x - start.x;
    const dy = tip.y - start.y;
    const bend = Math.min(55, Math.max(13, Math.hypot(dx, dy) * .42));
    const direction = Math.sign(horizontal ? dx : dy) || 1;
    const first = horizontal ? { x: start.x + dx * .55, y: start.y }
        : { x: start.x, y: start.y + dy * .45 };
    const second = horizontal ? { x: tip.x - direction * bend, y: tip.y }
        : { x: tip.x - (dx >= 0 ? 15 : -15), y: tip.y - direction * bend };
    const points = [start, first, second, tip];
    const left = Math.floor(Math.min(...points.map(point => point.x))) - 16;
    const top = Math.floor(Math.min(...points.map(point => point.y))) - 16;
    const width = Math.ceil(Math.max(...points.map(point => point.x))) - left + 16;
    const height = Math.ceil(Math.max(...points.map(point => point.y))) - top + 16;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    const canvas = arrow.value;
    canvas.width = Math.ceil(width * pixelRatio);
    canvas.height = Math.ceil(height * pixelRatio);
    Object.assign(canvas.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });

    const context = canvas.getContext('2d');
    if (!context) return;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, -left * pixelRatio, -top * pixelRatio);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(first.x, first.y, second.x, second.y, tip.x, tip.y);
    const angle = Math.atan2(tip.y - second.y, tip.x - second.x);
    context.moveTo(tip.x - 12 * Math.cos(angle - .56), tip.y - 12 * Math.sin(angle - .56));
    context.lineTo(tip.x, tip.y);
    context.lineTo(tip.x - 12 * Math.cos(angle + .56), tip.y - 12 * Math.sin(angle + .56));
    context.strokeStyle = 'rgba(13, 12, 7, .87)';
    context.lineWidth = 6;
    context.stroke();
    context.strokeStyle = color;
    context.lineWidth = 2.75;
    context.stroke();
};

const layout = () => {
    const targets = document.querySelectorAll(`[data-guide="${props.target}"]`);
    const activeTarget = Array.from(targets).find(element => element.getBoundingClientRect().width > 0);
    if (!activeTarget) {
        ready.value = false;
        return;
    }

    const viewport = { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight };
    const target = getTargetBounds(activeTarget, targetChildren[props.target]);
    const cards = props.target.startsWith('hand-')
        ? Array.from(document.querySelectorAll('.cards__wrapper .card'), card => card.getBoundingClientRect())
        : undefined;
    const placement = getPlacement(target, label.value.getBoundingClientRect(), viewport, cards);
    ready.value = Boolean(placement);
    if (!placement) return;
    label.value.style.left = `${placement.left}px`;
    label.value.style.top = `${placement.top}px`;
    drawArrow(placement, getComputedStyle(label.value).getPropertyValue('--guide-accent').trim());
};

const scheduleLayout = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
        frame = 0;
        layout();
    });
};

watch(() => [props.target, props.instruction, props.dragon], scheduleLayout, { flush: 'post' });
onMounted(() => {
    resizeObserver = new ResizeObserver(scheduleLayout);
    resizeObserver.observe(label.value);
    resizeObserver.observe(document.getElementById('game'));
    const cards = document.querySelector('#game .cards');
    if (cards) {
        resizeObserver.observe(cards);
        cardObserver = new MutationObserver(scheduleLayout);
        cardObserver.observe(cards, { childList: true, subtree: true });
    }
    window.addEventListener('resize', scheduleLayout, { passive: true });
    window.addEventListener('scroll', scheduleLayout, { passive: true, capture: true });
    scheduleLayout();
});

onBeforeUnmount(() => {
    resizeObserver.disconnect();
    cardObserver?.disconnect();
    window.removeEventListener('resize', scheduleLayout);
    window.removeEventListener('scroll', scheduleLayout, true);
    if (frame) window.cancelAnimationFrame(frame);
});
</script>

<style scoped>
.game-guide {
    --guide-accent: var(--gold-light);
    position: fixed;
    z-index: 10;
    inset: 0;
    visibility: hidden;
    pointer-events: none;
}
.game-guide--ready {
    visibility: visible;
}
.game-guide--dragon {
    --guide-accent: #ffc39b;
}
.game-guide__label {
    position: absolute;
    z-index: 1;
    width: max-content;
    max-width: min(246px, 100vw - 30px);
    margin: 0;
    padding: 8px 12px;
    border: 1px solid #98774c;
    border-radius: 8px;
    background: #292419;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.6666666667);
    color: var(--guide-accent);
    font-size: 13px;
    font-weight: 650;
    line-height: 1.4;
}
.game-guide__arrow {
    position: absolute;
    animation: game-guide-arrow 1.55s ease-in-out infinite;
}

@keyframes game-guide-arrow {
    0%, 100% {
        opacity: 0.65;
        transform: translateY(-2px);
    }
    50% {
        opacity: 1;
        transform: translateY(1px);
    }
}
@media (prefers-reduced-motion: reduce) {
    .game-guide__arrow {
        animation: none;
    }
}
</style>
