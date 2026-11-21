import { expect, test } from '@playwright/test';

const field = (page, id) => page.locator(`.field[data-id="${id}"]`);
const hand = (page, side) => page.locator(`[data-guide="hand-${side}"]`);
const guide = (page, target) => expect(page.locator('.game-guide')).toHaveAttribute('data-target', target);
const draw = (page) => page.getByRole('button', { name: 'Dobierz dwie karty' }).click();
const expectBoardLocked = (page) => expect(page.locator('.game-board .field:disabled')).toHaveCount(19);

async function placeDwarves(page) {
    await guide(page, 'setup-figures');
    for (const [name, id] of [['Kusznik', 8], ['Sieciarz', 12], ['Zwiadowca', 17]]) {
        await expectBoardLocked(page);
        await page.getByRole('button', { name, exact: true }).press('Enter');
        await guide(page, 'board');
        await expect(field(page, 10)).toBeDisabled();
        await expect(field(page, id)).toBeEnabled();
        await field(page, id).press('Enter');
    }
    await expect(page.getByRole('heading', { name: 'Ruch smoka' })).toBeVisible();
}

async function arrangeAdjacentDwarf(page, dwarvesTurn = false) {
    await page.evaluate((dwarvesTurn) => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        game.arrayFields.find(field => field.id === 8).character = '';
        game.arrayFields.find(field => field.id === 5).character = 'dwarf1';
        if (dwarvesTurn) {
            game.activeSide = 'dwarves';
            game.dwarvesCards = game.allDwarvesCards.filter(card => ['3', '4'].includes(card.id));
            game.dragonCards = game.allDragonCards.filter(card => card.id === '12');
            game.arrayCharacters.find(character => character.name === 'dragon').life = 8;
        }
    }, dwarvesTurn);
}

async function openAttack(page, damage) {
    await hand(page, 'dwarves').getByRole('button', { name: `Atak (${damage} pkt` }).press('Enter');
    await field(page, 5).press('Enter');
    await field(page, 10).press('Enter');
}

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => { Math.random = () => 0; });
    await page.goto('/');
});

test('rozstawianie, podpowiedzi i wybór symbolu klawiaturą', async ({ page }) => {
    await placeDwarves(page);
    await guide(page, 'hand-dragon');
    await expectBoardLocked(page);
    await expect(hand(page, 'dragon').getByRole('button', { name: /^Karta/ })).toHaveCount(4);
    await expect(hand(page, 'dwarves').getByRole('button', { name: 'Karta 1. Zakryta' })).toBeDisabled();
    await arrangeAdjacentDwarf(page);

    const card = hand(page, 'dragon').getByRole('button', { name: /^Karta 1\. Atak/ });
    await card.press('Enter');
    await expect(card).toHaveAttribute('aria-pressed', 'true');
    await guide(page, 'card-actions');
    await expectBoardLocked(page);
    const attack = hand(page, 'dragon').getByRole('button', { name: 'Atak', exact: true });
    const move = hand(page, 'dragon').getByRole('button', { name: 'Ruch', exact: true });
    await page.keyboard.press('Tab');
    await expect(attack).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(move).toBeFocused();
    await page.keyboard.press('Space');
    await expect(move).toHaveAttribute('aria-pressed', 'true');
    await guide(page, 'board');
    await expect(field(page, 5)).toBeDisabled();
    const target = page.locator('.field.target').first();
    await expect(target).toBeEnabled();
    await target.press('Enter');
    await expect(target).toBeEnabled();
    await page.getByRole('button', { name: 'Zakończ ruch' }).press('Enter');
    await expect(page.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeVisible();
    await expectBoardLocked(page);
});

test('odrzucanie kart klawiaturą przy przekroczeniu limitu ręki', async ({ page }) => {
    await placeDwarves(page);
    await draw(page);
    await draw(page);
    await draw(page);

    const cards = hand(page, 'dwarves').getByRole('button', { name: /do odrzucenia/ });
    await expect(cards).toHaveCount(8);
    await guide(page, 'hand-dwarves');
    await expectBoardLocked(page);
    await cards.first().press('Enter');
    await expect(cards.first()).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Tab');
    await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press('Space');
    await expect(cards.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await guide(page, 'confirm-discard');
    await page.getByRole('button', { name: 'Odrzuć wybrane karty (2/2)' }).press('Enter');
    await expect(hand(page, 'dwarves').getByText('W ręce 6 / 6')).toBeVisible();
    await expect(hand(page, 'dwarves').getByText('Zużyte 2 / 38')).toBeVisible();
});

test('fokus w walce, animacja śmiertelnego trafienia i rewanż bez przeładowania', async ({ page }, testInfo) => {
    await placeDwarves(page);
    await arrangeAdjacentDwarf(page, true);
    await openAttack(page, 2);

    const attack = page.getByRole('dialog', { name: 'Atak', exact: true });
    const accept = (dialog) => dialog.getByRole('button', { name: 'TAK', exact: true });
    const decline = (dialog) => dialog.getByRole('button', { name: 'NIE', exact: true });
    await expect(decline(attack)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(attack).toBeHidden();
    await expect(field(page, 10)).toBeFocused();
    await page.keyboard.press('Enter');
    await accept(attack).press('Enter');

    const defense = page.getByRole('dialog', { name: 'Obrona' });
    await expect(defense.getByRole('combobox')).toBeFocused();
    await expect(defense.getByRole('combobox')).toHaveValue('12');
    await page.keyboard.press('Escape');
    await expect(defense).toBeVisible();
    await decline(defense).press('Enter');

    const wounds = page.getByRole('dialog', { name: 'Obrażenia smoka' });
    await expect(wounds.getByRole('combobox')).toBeFocused();
    await wounds.getByRole('combobox').selectOption('fly');
    await wounds.getByRole('button', { name: 'Przydziel obrażenie' }).press('Enter');
    await expect(wounds).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeFocused();
    await expect(page.locator('.character--dragon .character__health')).toHaveText('6 / 11');
    await expect(page.locator('.board-impact')).toHaveCount(0);

    await page.evaluate(() => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        game.arrayCharacters.find(character => character.name === 'dragon').life = 1;
        const timing = window.combatTiming = {};
        const observer = new MutationObserver(() => {
            if (!timing.hitAt && document.querySelector('.board-impact')) {
                timing.hitAt = performance.now();
                timing.status = document.querySelector('.board-feedback').textContent;
            }
            if (document.querySelector('#game-end[open]')) {
                timing.endAt = performance.now();
                observer.disconnect();
            }
        });
        observer.observe(document.getElementById('game'), { subtree: true, childList: true, attributes: true });
    });
    await openAttack(page, 1);
    await accept(attack).press('Enter');
    await decline(defense).press('Enter');

    const result = page.getByRole('dialog', { name: 'KONIEC GRY!' });
    await expect(result.getByText('Krasnoludy wygrywają. Smok został pokonany.')).toBeVisible();
    const timing = await page.evaluate(() => window.combatTiming);
    expect(timing.status).toBe('Smok traci punkty życia (1).');
    expect(timing.endAt - timing.hitAt).toBeGreaterThan(testInfo.project.use.reducedMotion === 'reduce' ? 130 : 500);
    const replay = result.getByRole('button', { name: 'Zagraj ponownie' });
    await expect(replay).toBeFocused();
    await replay.press('Enter');
    await expect(result).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Rozstaw krasnoludy' })).toBeFocused();
    await guide(page, 'setup-figures');
    await expect(page.locator('.character--dragon .character__health')).toHaveText('11 / 11');
    expect(await page.evaluate(() => window.combatTiming?.endAt)).toBe(timing.endAt);
});

test('instrukcja otwiera się i wyświetla kolejną stronę', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'Instrukcja', exact: true });
    await trigger.click();
    const reader = page.getByRole('dialog', { name: 'Instrukcja Drako' });
    await expect(reader.getByText('Strona 1 z 12')).toBeVisible();
    await expect(reader.locator('img.rulebook__page').first()).toHaveJSProperty('complete', true);
    await reader.getByRole('button', { name: 'Dalej' }).click();
    await expect(reader.getByText('Strona 2 z 12')).toBeVisible();
    await reader.getByRole('button', { name: 'Zamknij instrukcję' }).click();
    await expect(reader).toBeHidden();
    await expect(trigger).toBeFocused();
});
