<template>
    <dialog id="game-modal-card" ref="dialog" class="game-modal" aria-labelledby="game-modal-title"
        :aria-describedby="descriptionId"
        data-arrow-navigation @cancel.prevent="answerConfirmation(false)">
        <div class="game-modal__inner">
            <button v-show="isConfirmation" type="button" class="button close" :disabled="game.inputLocked"
                :aria-label="stage === 'net' ? copy.cancelNet : copy.cancelAttack" @click="answerConfirmation(false)">
                &#x2715;
            </button>
            <h2 id="game-modal-title" class="game-modal__header">{{ title }}</h2>
            <div class="game-modal__text game-modal__text--small" v-if="stage === 'attack'">
                {{ copy.attack }}
                <p v-if="confirmation?.targetNames?.length > 1">{{ copy.targets(targetNames) }}</p>
                <p v-else-if="confirmation?.hitCount > 1">{{ copy.doubleHit }}</p>
            </div>
            <p v-else-if="stage === 'net'" id="game-net-confirmation" class="game-modal__text game-modal__text--small">
                {{ copy.net }}
            </p>
            <p v-else-if="stage === 'defense-handover'" id="game-defense-handover" class="game-modal__text game-modal__text--small">
                {{ settings.messages.handover.defense[confirmation.defendingSide] }}
            </p>
            <div class="game-modal__text game-modal__text--small" v-if="stage === 'defense'">
                {{ hasDefenseCards ? copy.defense : copy.noDefense }}
                <div v-if="defenseTarget" class="game-modal__defense-target">
                    <strong>{{ settings.messages.characters[defenseTarget.name] }}</strong>
                    <span>{{ settings.messages.roster.healthValue(defenseTarget.life, defenseTarget.startlife) }}</span>
                </div>
                <p v-if="confirmation.attackPower != null" id="game-defense-attack-power" class="game-modal__attack-power">
                    {{ copy.attackPower }} <strong>{{ copy.attackDamage(confirmation.attackPower) }}</strong>
                </p>
                <dl v-if="defenseTarget?.group === 'dragon'" class="game-modal__dragon-tracks"
                    :aria-label="settings.messages.roster.abilities">
                    <div>
                        <dt>{{ settings.messages.roster.armor }}</dt>
                        <dd>{{ getArmorRemaining(defenseTarget) }} / {{ DRAGON_ARMOR }}</dd>
                    </div>
                    <div v-for="(ability, id) in dragonAbilities" :key="id">
                        <dt>{{ settings.messages.abilities[id] }}</dt>
                        <dd>{{ ability.capacity - game.dragonWounds[id] }} / {{ ability.capacity }}</dd>
                    </div>
                </dl>
                <p v-if="confirmation?.hitCount > 1">{{ copy.hit(confirmation.hitNumber, confirmation.hitCount) }}</p>
                <label v-if="hasDefenseCards">
                    <span id="game-defense-card-label">{{ copy.defenseCard }}</span>
                    <span class="game-modal__defense-select">
                        <span class="game-modal__defense-selection" aria-hidden="true">{{ selectedDefenseLabel }}</span>
                        <select ref="defenseControl" v-model="selectedDefenseId" aria-labelledby="game-defense-card-label">
                            <option v-for="option in defenseOptions" :key="option.id" :value="option.id">{{ option.label }}</option>
                        </select>
                    </span>
                </label>
            </div>
            <div v-if="stage === 'wounds'" class="game-modal__text game-modal__text--small">
                {{ copy.wounds }}
                <label v-if="confirmation?.woundOptions">
                    <span>{{ copy.chooseAbility(confirmation.woundsRemaining) }}</span>
                    <select ref="woundControl" v-model="selectedWoundId">
                        <option v-for="option in confirmation.woundOptions" :key="option.id" :value="option.id">
                            {{ settings.messages.abilities[option.id] }} ({{ option.spaces }} / {{ dragonAbilities[option.id].capacity }})
                        </option>
                    </select>
                </label>
            </div>
            <p v-if="modeHint" class="game-modal__hint">{{ modeHint }}</p>
            <div class="game-modal__btn-wrapper">
                <button v-if="stage === 'wounds'" class="button accept" :disabled="!selectedWoundId || game.inputLocked"
                    @click="game.assignDragonWound(selectedWoundId)">{{ copy.assign }}</button>
                <button v-else-if="stage === 'defense-handover'" ref="handoverControl" type="button" class="button accept"
                    @click="$emit('defender-ready')">{{ settings.messages.handover.defend }}</button>
                <template v-else-if="stage === 'defense'">
                    <button v-if="hasDefenseCards" class="button accept" :disabled="selectedDefenseId === null || game.inputLocked"
                        @click="game.chooseDefense(selectedDefenseId)">{{ copy.yes }}</button>
                    <button ref="declineDefenseControl" class="button" :class="hasDefenseCards ? 'cancel' : 'accept'"
                        :disabled="game.inputLocked" @click="game.chooseDefense(null)">{{ hasDefenseCards && !game.networkSide ? copy.no : copy.takeHit }}</button>
                </template>
                <template v-else-if="isConfirmation">
                    <button class="button accept" :disabled="game.inputLocked" @click="answerConfirmation(true)">{{ stage === 'net' ? copy.useNet : copy.yes }}</button>
                    <button ref="declineControl" class="button cancel" :disabled="game.inputLocked" @click="answerConfirmation(false)">{{ stage === 'net' ? copy.cancel : copy.no }}</button>
                </template>
            </div>
        </div>
    </dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { findCharacter } from '@/game/characters.js';
import { dragonAbilities, DRAGON_ARMOR, getArmorRemaining } from '@/game/dragonAbilities.js';
import { getDwarfTactic } from '@/game/dwarfTactics.js';
import { useGameView } from '@/network/gameView.js';
import { useSettingsStore } from '@/store/settings.js';

const props = defineProps({ awaitingDefender: Boolean, paused: Boolean });
defineEmits(['defender-ready']);
const game = useGameView();
const settings = useSettingsStore();
const copy = computed(() => settings.messages.combat);
const confirmation = computed(() => props.paused ? null : game.combatPrompt);
const stage = computed(() => {
    const current = confirmation.value?.stage;
    return current === 'defense' && props.awaitingDefender ? 'defense-handover' : current;
});
const isConfirmation = computed(() => stage.value === 'attack' || stage.value === 'net');
const hasDefenseCards = computed(() => Boolean(confirmation.value?.defenseCards?.length));
const defenseTarget = computed(() => findCharacter(game, confirmation.value?.targetName));
const selectedDefenseId = ref(null);
const selectedWoundId = ref(null);
const dialog = ref(null);
const declineControl = ref(null);
const handoverControl = ref(null);
const defenseControl = ref(null);
const declineDefenseControl = ref(null);
const woundControl = ref(null);
let previousFocus = null;

const defenseCardLabel = (card) => {
    const { actions, cards } = settings.messages;
    const values = { move: card.move ?? card.doublemove, attack: card.attack ?? card.doubleattack, crossbow: card.attack };
    const otherActions = card.type.filter(action => action !== 'defense').map((action) => {
        const rangedAttack = action === 'attack' && card.attackRange === 'long';
        const name = cards[getDwarfTactic(card, action)] ?? (rangedAttack ? cards.fire : actions[action]);
        const label = name.toLowerCase();
        const value = values[action];
        return value == null ? label : `${label}(${value})`;
    });
    return [copy.value.title.defense, ...otherActions].join(copy.value.defenseActionSeparator);
};

const defenseOptions = computed(() => (confirmation.value?.defenseCards ?? []).map((card, index) => ({
    id: card.id,
    label: `${index + 1}. ${defenseCardLabel(card)}`
})));
const selectedDefenseLabel = computed(() => defenseOptions.value.find(option => option.id === selectedDefenseId.value)?.label);

const answerConfirmation = (accepted) => {
    if (stage.value === 'net') game.confirmNet(accepted);
    else if (stage.value === 'attack') game.confirmAttack(accepted, settings.preferences.turnHandover);
};

watch(stage, (current, previous) => {
    if (current && !previous) previousFocus = document.activeElement;
}, { flush: 'sync' });

watch(confirmation, (pending) => {
    selectedDefenseId.value = pending?.defenseCards?.[0]?.id ?? null;
    selectedWoundId.value = pending?.woundOptions?.[0]?.id ?? null;
}, { immediate: true });

watch([confirmation, stage], ([pending, current]) => {
    if (!pending) {
        dialog.value.close();
        if (previousFocus instanceof HTMLElement && previousFocus !== document.body
            && previousFocus.isConnected && !previousFocus.matches(':disabled') && previousFocus.getClientRects().length) {
            previousFocus.focus();
        } else {
            document.querySelector('.toolbox__header')?.focus();
        }
        previousFocus = null;
        return;
    }

    if (!dialog.value.open) dialog.value.showModal();
    const control = {
        attack: declineControl,
        net: declineControl,
        'defense-handover': handoverControl,
        defense: hasDefenseCards.value ? defenseControl : declineDefenseControl,
        wounds: woundControl
    }[current];
    control?.value?.focus();
}, { flush: 'post' });

const title = computed(() => stage.value === 'defense-handover' ? settings.messages.handover.title : copy.value.title[stage.value]);
const descriptionId = computed(() => ({
    net: 'game-net-confirmation',
    'defense-handover': 'game-defense-handover',
    defense: confirmation.value?.attackPower == null ? undefined : 'game-defense-attack-power'
})[stage.value]);
const targetNames = computed(() => confirmation.value?.targetNames?.map(name => settings.messages.characters[name]).join(', '));
const modeHint = computed(() => settings.preferences.hints ? copy.value.hints[stage.value] : undefined);
</script>

<style>
.game-modal {
    display: none;
    align-items: center;
    justify-content: center;
    background: transparent;
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    border: 0;
    padding: 14px;
}
.game-modal[open] {
    display: flex;
}
.game-modal::backdrop {
    background-color: #080b08cf;
    backdrop-filter: blur(3px);
}
.game-modal__inner {
    position: relative;
    width: min(100%, 440px);
    max-height: 100%;
    overflow-y: auto;
    padding: 36px 22px 22px;
    border: 1px solid #8c754d;
    border-radius: 12px;
    background: linear-gradient(155deg, #292c22, var(--panel-dark) 75%);
    color: var(--text);
    box-shadow: 0 18px 54px rgba(0, 0, 0, 0.6666666667);
}
.game-modal__header {
    margin: 0 0 12px;
    color: var(--gold-light);
    font: 700 27px/1.2 var(--display-font);
    text-align: center;
}
.game-modal__btn-wrapper {
    display: flex;
    justify-content: center;
    gap: 8px;
}
.game-modal__hint {
    margin: 0 0 16px;
    padding: 10px 12px;
    border: 1px solid #8e744b;
    border-radius: 6px;
    background-color: #383024;
    color: var(--text);
    line-height: 1.45;
}
.game-modal__text {
    text-align: center;
    font-size: 16px;
}
.game-modal__text--small {
    margin-bottom: 15px;
}
.game-modal__defense-target {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px 12px;
    margin-block-start: 6px;
    font-size: 14px;
}
.game-modal__defense-target span {
    color: var(--gold-light);
}
.game-modal__attack-power {
    display: inline-flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px 8px;
    margin: 8px 0 0;
    padding: 4px 10px;
    border: 1px solid color-mix(in srgb, var(--rust) 45%, var(--line));
    border-radius: 6px;
    background: var(--panel-dark);
    font-size: 14px;
}
.game-modal__attack-power strong {
    color: var(--rust);
}
.game-modal__dragon-tracks {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 114px), 1fr));
    gap: 4px 12px;
    margin: 8px 0 0;
    padding: 6px 8px;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--panel-dark);
    font-size: 12px;
    text-align: start;
}
.game-modal__dragon-tracks > div {
    display: flex;
    justify-content: space-between;
    gap: 4px;
}
.game-modal__dragon-tracks dd {
    margin: 0;
    color: var(--gold-light);
    white-space: nowrap;
}
.game-modal__text--small label {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    margin-top: 12px;
}
.game-modal__text--small select {
    width: 100%;
    min-width: 0;
}
.game-modal__text--small :is(select, .game-modal__defense-selection) {
    min-height: 36px;
    padding: 4px 8px;
    border: 1px solid #6d5e42;
    border-radius: 5px;
    background: var(--panel-dark);
    color: var(--text);
    font: inherit;
}
.game-modal__defense-select {
    position: relative;
    text-align: start;
}
.game-modal__defense-select:focus-within {
    outline: 2px solid var(--gold-light);
    outline-offset: 3px;
    border-radius: 5px;
}
.game-modal__defense-select select {
    position: absolute;
    inset: 0;
    height: 100%;
    opacity: 0;
    cursor: pointer;
}
.game-modal__defense-selection {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    overflow-wrap: anywhere;
}
.game-modal__defense-selection::after {
    content: '';
    width: 7px;
    height: 7px;
    border: solid currentColor;
    border-width: 0 2px 2px 0;
    transform: translateY(-2px) rotate(45deg);
}

@supports (appearance: base-select) and selector(select::picker(select)) {
    .game-modal__defense-selection {
        display: none;
    }
    .game-modal__defense-select select {
        position: static;
        height: auto;
        opacity: 1;
        appearance: base-select;
        white-space: normal;
        overflow-wrap: anywhere;
    }
    .game-modal__defense-select select:focus-visible {
        outline: none;
    }
    .game-modal__defense-select select::picker(select) {
        appearance: base-select;
        inline-size: anchor-size(width);
        max-inline-size: calc(100vw - 28px);
        border: 1px solid #6d5e42;
        border-radius: 5px;
        background: var(--panel-dark);
        color: var(--text);
    }
    .game-modal__defense-select option {
        padding: 8px;
        white-space: normal;
        overflow-wrap: anywhere;
    }
}
</style>
