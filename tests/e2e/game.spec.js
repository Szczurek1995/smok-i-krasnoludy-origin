import { expect, test } from '@playwright/test';

const field = (page, id) => page.locator(`.field[data-id="${id}"]`);
const hand = (page, side) => page.locator(`[data-guide="hand-${side}"]`);
const guide = (page, target) => expect(page.locator('.game-guide')).toHaveAttribute('data-target', target);
const expectBoardLocked = (page) => expect(page.locator('.game-board .field:disabled')).toHaveCount(19);
const readyField = (page) => page.locator('.field.target').first();

async function activate(page, button, tab = 'Tab') {
    for (let step = 0; step < 30; step += 1) {
        if (await button.evaluate(element => element === document.activeElement)) {
            await page.keyboard.press('Enter');
            return;
        }
        await page.keyboard.press(tab);
    }
    throw new Error(`Nie można dotrzeć klawiszem ${tab} do ${button}`);
}

const draw = (page) => activate(page, page.getByRole('button', { name: 'Dobierz dwie karty' }), 'Shift+Tab');

async function placeDwarves(page) {
    await guide(page, 'setup-figures');
    await page.keyboard.press('Tab');
    const placements = [
        ['Kusznik', 8, ['ArrowDown', 'ArrowDown']],
        ['Sieciarz', 12, ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown']],
        ['Zwiadowca', 17, ['End', 'ArrowLeft', 'ArrowLeft']]
    ];
    for (const [name, id, keys] of placements) {
        await expectBoardLocked(page);
        await expect(page.getByRole('button', { name, exact: true })).toBeFocused();
        await page.keyboard.press('Enter');
        await guide(page, 'board');
        await expect(field(page, 10)).toBeDisabled();
        await expect(field(page, 1)).toBeFocused();
        for (const key of keys) await page.keyboard.press(key);
        await expect(field(page, id)).toBeFocused();
        await expect(page.locator('.field[tabindex="0"]')).toHaveCount(1);
        await page.keyboard.press('Enter');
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
    await activate(page, hand(page, 'dwarves').getByRole('button', { name: `Atak (${damage} pkt` }));
    await expect(field(page, 5)).toBeFocused();
    await expect(field(page, 1)).toBeDisabled();
    await page.keyboard.press('Enter');
    await expect(field(page, 10)).toBeFocused();
    await page.keyboard.press('Enter');
}

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => { Math.random = () => 0; });
    await page.goto('./');
});

test('mobilny panel tury przypina akcje i wraca pod karty po przewinięciu', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile');
    await page.setViewportSize({ width: 390, height: 600 });
    await placeDwarves(page);
    await page.evaluate(() => window.scrollTo(0, 0));

    const panel = page.getByRole('complementary', { name: 'Tura i akcje' });
    const hints = page.locator('.game-hints');
    const drawCards = panel.getByRole('button', { name: 'Dobierz dwie karty' });
    await expect(drawCards).toHaveText('Dobierz');
    await expect(panel.getByText('Runda', { exact: true })).toBeInViewport();
    await expect(panel.getByText('Ruch', { exact: true })).toBeInViewport();
    await expect(hints).not.toBeInViewport();
    await drawCards.click();
    await expect(panel.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeAttached();
    const fury = panel.getByRole('button', { name: 'Użyj furii (−1 życia)' });
    await expect(fury).toHaveText('Użyj furii');
    await expect(fury).toBeInViewport();
    expect((await panel.boundingBox()).height).toBeLessThan(60);

    const panelBottom = async () => {
        const { y, height } = await panel.boundingBox();
        return Math.round(y + height);
    };
    await expect.poll(panelBottom).toBe(590);
    await page.evaluate(() => window.scrollBy(0, 40));
    await expect.poll(panelBottom).toBe(590);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(drawCards).toHaveText('Dobierz dwie karty');
    await expect(fury).toHaveText('Użyj furii (−1 życia)');
    await expect(hints).toBeInViewport();
    const cards = await page.getByRole('region', { name: 'Karty graczy' }).boundingBox();
    const { y } = await panel.boundingBox();
    expect(y - (cards.y + cards.height)).toBeCloseTo(10);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(drawCards).toHaveText('Dobierz');
    await expect.poll(panelBottom).toBe(590);
});

test('rozstawianie, podpowiedzi i wybór symbolu klawiaturą', async ({ page }) => {
    await placeDwarves(page);
    await guide(page, 'hand-dragon');
    await expectBoardLocked(page);
    await expect(hand(page, 'dragon').getByRole('button', { name: /^Karta/ })).toHaveCount(4);
    await expect(hand(page, 'dwarves').getByRole('button', { name: 'Karta 1. Zakryta' })).toBeDisabled();
    const cardImages = page.locator('.card__img-wrapper img');
    await expect(cardImages).toHaveCount(16);
    await expect.poll(() => cardImages.evaluateAll(images => images.every(image => image.naturalWidth > 0))).toBe(true);
    await arrangeAdjacentDwarf(page);

    const card = hand(page, 'dragon').getByRole('button', { name: /^Karta 1\. Atak/ });
    await expect(card).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(card).toHaveAttribute('aria-pressed', 'true');
    await guide(page, 'card-actions');
    await expectBoardLocked(page);
    const attack = hand(page, 'dragon').getByRole('button', { name: 'Atak', exact: true });
    const move = hand(page, 'dragon').getByRole('button', { name: 'Ruch', exact: true });
    await expect(attack).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(move).toBeFocused();
    await page.keyboard.press('Space');
    await expect(move).toHaveAttribute('aria-pressed', 'true');
    await guide(page, 'board');
    await expect(field(page, 5)).toBeDisabled();
    await expect(readyField(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(readyField(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Zakończ ruch' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeVisible();
    await expect(hand(page, 'dwarves').getByRole('button', { name: /^Karta 1\./ })).toBeFocused();
    await expectBoardLocked(page);
});

test('mobilne akcje mieszczą się na karcie i pozwalają ją odznaczyć', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile');
    await placeDwarves(page);
    await arrangeAdjacentDwarf(page);

    const card = hand(page, 'dragon').locator('.card').first();
    const select = card.getByRole('button', { name: /^Karta 1\. Atak/ });
    const attack = card.getByRole('button', { name: 'Atak', exact: true });
    const move = card.getByRole('button', { name: 'Ruch', exact: true });
    const deselect = card.getByRole('button', { name: 'Odznacz kartę' });
    const position = () => card.evaluate(element => {
        const { x, top } = element.getBoundingClientRect();
        return { x, y: top + window.scrollY };
    });

    for (const width of [320, 615]) {
        await page.setViewportSize({ width, height: 844 });
        await expect(attack).toBeHidden();
        const initialPosition = await position();
        await select.click();
        await expect(attack).toBeEnabled();
        await expect(select).toHaveAttribute('aria-pressed', 'true');
        expect(await position()).toEqual(initialPosition);
        await expect(card).toHaveCSS('transform', 'none');

        const bounds = await card.boundingBox();
        let previousBottom = bounds.y;
        for (const button of [attack, move, deselect]) {
            const { x, y, width, height } = await button.boundingBox();
            expect(height).toBeGreaterThanOrEqual(44);
            expect(x).toBeGreaterThanOrEqual(bounds.x);
            expect(x + width).toBeLessThanOrEqual(bounds.x + bounds.width);
            expect(y).toBeGreaterThanOrEqual(previousBottom);
            expect(y + height).toBeLessThanOrEqual(bounds.y + bounds.height);
            previousBottom = y + height;
        }

        await move.click();
        await expect(move).toHaveAttribute('aria-pressed', 'true');
        await expect(readyField(page)).toBeEnabled();
        await deselect.click();
        await expect(select).toBeFocused();
        await expect(select).toHaveAttribute('aria-pressed', 'false');
        await expect(deselect).toBeHidden();
        await expectBoardLocked(page);
    }
    await expect(hand(page, 'dragon').getByText('Zużyte 0 / 38')).toBeVisible();
});

test('strzałki zapętlają fokus między dostępnymi kartami aktywnej ręki', async ({ page }) => {
    await placeDwarves(page);
    await page.evaluate(() => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        game.dragonCards.splice(1, 1, game.allDragonCards.find(card => card.id === '12'));
    });

    const cards = hand(page, 'dragon').getByRole('button', { name: /^Karta/ });
    await expect(cards.nth(1)).toBeDisabled();
    await expect(cards.first()).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(cards.last()).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(cards.first()).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(cards.nth(2)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(cards.first()).toBeFocused();
    await expect(cards.first()).toHaveAttribute('aria-pressed', 'false');
    await expectBoardLocked(page);
    await page.keyboard.press('Enter');
    await expect(readyField(page)).toBeFocused();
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
    await expect(cards.first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(cards.first()).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press('Space');
    await expect(cards.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await guide(page, 'confirm-discard');
    await expect(page.getByRole('button', { name: 'Odrzuć wybrane karty (2/2)' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(hand(page, 'dwarves').getByText('W ręce 6 / 6')).toBeVisible();
    await expect(hand(page, 'dwarves').getByText('Zużyte 2 / 38')).toBeVisible();
    await expect(hand(page, 'dragon').getByRole('button', { name: /^Karta 1\./ })).toBeFocused();
});

test('furia, sieć i ruch dwóch krasnoludów z klawiatury', async ({ page }) => {
    await placeDwarves(page);
    await draw(page);
    await activate(page, page.getByRole('button', { name: /^Użyj furii/ }), 'Shift+Tab');

    const turn = page.getByRole('complementary', { name: 'Tura i akcje' });
    await expect(turn.getByRole('status').filter({ hasText: /^Furia (aktywna|daje krasnoludom dodatkową akcję w tej turze\.)$/ }))
        .toBeVisible();
    const netCard = hand(page, 'dwarves').getByRole('button', { name: /^Karta 1\. Sieć/ });
    await expect(netCard).toBeFocused();
    await page.keyboard.press('Enter');
    const netDialog = page.getByRole('dialog', { name: 'Użyć sieci?' });
    const useNet = netDialog.getByRole('button', { name: 'Użyj sieci', exact: true });
    await expect(netDialog.getByRole('button', { name: 'Anuluj', exact: true })).toBeFocused();
    await expect(field(page, 10)).toHaveAttribute('aria-label', 'Pole 10, Smok');
    await page.keyboard.press('Escape');
    await expect(netDialog).toBeHidden();
    await expect(netCard).toBeFocused();
    await expect(field(page, 10)).toHaveAccessibleName('Pole 10, Smok');

    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowLeft');
    await expect(useNet).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(netDialog).toBeHidden();
    await expect(field(page, 10)).toHaveAccessibleName('Pole 10, Smok, sieć');

    await expect(hand(page, 'dwarves').getByRole('button', { name: /^Karta 1\. Ruch dwóch krasnoludów/ })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(field(page, 8)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(field(page, 4)).toBeFocused();
    await page.keyboard.press('Space');
    await expect(field(page, 4)).toBeDisabled();
    await expect(field(page, 12)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(field(page, 7)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(field(page, 7)).toHaveAccessibleName('Pole 7, Sieciarz');
    await expectBoardLocked(page);

    await draw(page);
    const escapeNet = page.getByRole('button', { name: 'Uwolnij smoka (cała tura)' });
    await expect(escapeNet).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(field(page, 10)).toHaveAccessibleName('Pole 10, Smok');
    await expect(hand(page, 'dwarves').getByRole('button', { name: /^Karta 1\./ })).toBeFocused();
});

test('fokus w walce, animacja śmiertelnego trafienia i rewanż bez przeładowania', async ({ page }, testInfo) => {
    await placeDwarves(page);
    await arrangeAdjacentDwarf(page, true);
    await openAttack(page, 2);

    const attack = page.getByRole('dialog', { name: 'Atak', exact: true });
    const accept = (dialog) => dialog.getByRole('button', { name: 'TAK', exact: true });
    const decline = (dialog) => dialog.getByRole('button', { name: 'NIE', exact: true });
    const closeAttack = attack.getByRole('button', { name: 'Anuluj atak' });
    await expect(decline(attack)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(closeAttack).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(decline(attack)).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(closeAttack).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(decline(attack)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(accept(attack)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(attack).toBeHidden();
    await expect(field(page, 10)).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowLeft');
    await expect(accept(attack)).toBeFocused();
    await page.keyboard.press('Enter');

    const defense = page.getByRole('dialog', { name: 'Obrona' });
    await expect(defense.getByRole('combobox')).toBeFocused();
    await expect(defense.getByRole('combobox')).toHaveValue('12');
    await page.keyboard.press('Escape');
    await expect(defense).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(accept(defense)).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(decline(defense)).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(defense.getByRole('combobox')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(decline(defense)).toBeFocused();
    await page.keyboard.press('Enter');

    const wounds = page.getByRole('dialog', { name: 'Obrażenia smoka' });
    await expect(wounds.getByRole('combobox')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(wounds.getByRole('combobox')).toHaveValue('move');
    await page.keyboard.press('ArrowRight');
    await expect(wounds.getByRole('button', { name: 'Przydziel obrażenie' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(wounds).toBeHidden();
    await expect(hand(page, 'dwarves').getByRole('button', { name: /^Karta 1\. Atak \(1/ })).toBeFocused();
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
    await activate(page, accept(attack), 'Shift+Tab');
    await activate(page, decline(defense), 'Shift+Tab');

    const result = page.getByRole('dialog', { name: 'KONIEC GRY!' });
    await expect(result.getByText('Krasnoludy wygrywają. Smok został pokonany.')).toBeVisible();
    const timing = await page.evaluate(() => window.combatTiming);
    expect(timing.status).toBe('Smok traci punkty życia (1).');
    expect(timing.endAt - timing.hitAt).toBeGreaterThan(testInfo.project.use.reducedMotion === 'reduce' ? 130 : 500);
    const replay = result.getByRole('button', { name: 'Zagraj ponownie' });
    await expect(replay).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(replay).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(replay).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(result).toBeHidden();
    await expect(page.getByRole('button', { name: 'Kusznik', exact: true })).toBeFocused();
    await guide(page, 'setup-figures');
    await expect(page.locator('.character--dragon .character__health')).toHaveText('11 / 11');
    expect(await page.evaluate(() => window.combatTiming?.endAt)).toBe(timing.endAt);
});

test('Tab zapętla się w grze i w instrukcji', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'Instrukcja', exact: true });
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'Zwiadowca', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'Zwiadowca', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    const reader = page.getByRole('dialog', { name: 'Instrukcja Drako' });
    const close = reader.getByRole('button', { name: 'Zamknij instrukcję' });
    await expect(reader.getByText('Strona 1 z 12')).toBeVisible();
    const cover = reader.getByRole('img', { name: 'Strona 1. Okładka' });
    await expect.poll(() => cover.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(reader.getByRole('button', { name: 'Dalej' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(reader.getByRole('button', { name: 'Powiększ' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(reader.getByRole('button', { name: 'Dalej' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(reader.getByText('Strona 2 z 12')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(reader).toBeHidden();
    await expect(trigger).toBeFocused();
});

test('mobilny nagłówek zwija się i rozwija przyciskiem po lewej', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile');
    await page.setViewportSize({ width: 390, height: 700 });
    const header = page.getByRole('banner');
    const toggle = header.getByRole('button', { name: /nagłówek/ });
    const title = header.getByRole('heading', { name: 'Smok i krasnoludy' });
    const rulebook = header.getByRole('button', { name: 'Instrukcja' });
    const board = page.getByRole('main', { name: 'Plansza' });

    await expect(toggle).toHaveAccessibleName('Zwiń nagłówek');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const originalBoard = await board.boundingBox();
    const { x: collapseX } = await toggle.boundingBox();
    expect(collapseX).toBeGreaterThan((await rulebook.boundingBox()).x);

    await toggle.press('Enter');
    await expect(toggle).toHaveAccessibleName('Rozwiń nagłówek');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await expect(title).toBeHidden();
    await expect(rulebook).toBeHidden();
    const collapsedBoard = await board.boundingBox();
    expect(collapsedBoard.y).toBeLessThan(originalBoard.y);
    const { x: expandX, y: expandY } = await toggle.boundingBox();
    expect(expandX).toBeCloseTo(collapsedBoard.x + 6);
    expect(expandY).toBe(0);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(toggle).not.toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(toggle).toBeInViewport();

    await toggle.click();
    await expect(title).toBeVisible();
    await expect(rulebook).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect((await board.boundingBox()).y).toBeCloseTo(originalBoard.y);
});
