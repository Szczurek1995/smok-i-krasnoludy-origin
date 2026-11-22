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

async function placeDwarvesWithoutHandover(page) {
    await page.evaluate(() => {
        const settings = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('settings');
        settings.preferences.turnHandover = false;
    });
    await guide(page, 'setup-figures');
    await page.keyboard.press('Tab');
    const placements = [
        ['Kusznik', 8, ['ArrowDown', 'ArrowDown']],
        ['Sieciarz', 12, ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown']],
        ['Zwiadowca', 17, ['End', 'ArrowLeft', 'ArrowLeft']]
    ];
    for (const [placed, [name, id, keys]] of placements.entries()) {
        await expect(page.locator('.game-board .field:enabled')).toHaveCount(placed);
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
    await guide(page, 'confirm-setup');
    await expect(page.getByRole('button', { name: 'Potwierdź rozstawienie' })).toBeFocused();
    await page.keyboard.press('Enter');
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

test('ustawienia zapisują język, podpowiedzi i ograniczenie ruchu', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const settings = page.locator('#game-settings');
    const trigger = page.getByRole('button', { name: 'Ustawienia' });
    const handover = settings.getByRole('checkbox', { name: 'Ekran przekazania tury' });
    await trigger.click();
    await expect(handover).toBeChecked();
    await expect(handover).toHaveAccessibleDescription(/na początku tury i przed obroną/i);
    const hints = settings.getByRole('checkbox', { name: 'Podpowiedzi w grze' });
    await expect(hints).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.locator('.game-guide')).toHaveCount(0);
    await page.keyboard.press('Tab');
    const motion = settings.getByRole('checkbox', { name: 'Ogranicz animacje' });
    await expect(motion).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', '');
    await expect(field(page, 1)).toHaveCSS('transition-duration', '0s');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();

    await page.getByRole('button', { name: 'Kusznik', exact: true }).click();
    await expect(field(page, 1)).toHaveClass(/\btarget\b/);
    await trigger.click();
    await handover.uncheck();
    await settings.getByRole('combobox', { name: 'Język' }).selectOption('en');
    await expect(settings).toHaveAccessibleName('Settings');
    await settings.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('button', { name: 'Settings' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Crossbowman', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(field(page, 1)).toHaveAccessibleName('Space 1');
    await expect(page).toHaveTitle('Dragon and Dwarves');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    const rules = page.getByRole('button', { name: 'Rules' });
    await rules.click();
    const reader = page.getByRole('dialog', { name: 'Drako rulebook' });
    const cover = reader.getByRole('img', { name: 'Page 1. Cover' });
    await expect(cover).toHaveAttribute('src', /\/rulebook\/drako-en\/page-01\.webp$/);
    await expect.poll(() => cover.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await expect(reader.getByText('Page 1 of 12')).toBeVisible();
    await reader.getByRole('button', { name: 'Next' }).click();
    await expect(reader.getByText('Page 2 of 12')).toBeVisible();
    await reader.getByRole('button', { name: 'Zoom in' }).click();
    await expect(reader.getByRole('button', { name: 'Fit page' })).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('End');
    await expect(reader.getByRole('img', { name: 'Page 12. Epilogue' })).toBeVisible();
    await reader.getByRole('button', { name: 'Back' }).focus();
    await page.keyboard.press('Home');
    await expect(cover).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(reader.getByText('Page 2 of 12')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(reader).toBeHidden();
    await expect(rules).toBeFocused();

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.game-guide')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', '');
    await page.getByRole('button', { name: 'Settings' }).click();
    const englishHandover = settings.getByRole('checkbox', { name: 'Turn handover screen' });
    await expect(englishHandover).not.toBeChecked();
    await expect(englishHandover).toHaveAccessibleDescription(/before defending/);
    await settings.getByRole('button', { name: 'Restore defaults' }).click();
    await expect(settings).toHaveAccessibleName('Ustawienia');
    await expect(page.locator('html')).not.toHaveAttribute('data-reduced-motion');
    await expect(hints).toBeChecked();
    await expect(handover).toBeChecked();
    await expect(motion).not.toBeChecked();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', '');
    await expect(motion).not.toBeChecked();
    await settings.getByRole('button', { name: 'Zamknij' }).click();
    await guide(page, 'setup-figures');
    await page.getByRole('button', { name: 'Instrukcja', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Instrukcja Drako' }).getByRole('img', { name: 'Strona 1. Okładka' })).toBeVisible();
});

test('nowa partia z ustawień wymaga potwierdzenia i zachowuje preferencje', async ({ page }) => {
    await placeDwarvesWithoutHandover(page);
    await page.getByRole('button', { name: 'Dobierz dwie karty' }).click();
    await page.getByRole('button', { name: 'Ustawienia' }).click();
    const settings = page.locator('#game-settings');
    await expect(settings.getByRole('button', { name: 'Rozpocznij od nowa' })).toBeVisible();
    await settings.getByRole('checkbox', { name: 'Podpowiedzi w grze' }).uncheck();
    await settings.getByRole('combobox', { name: 'Język' }).selectOption('en');

    const startOver = settings.getByRole('button', { name: 'Start over' });
    await startOver.click();
    await expect(settings).toHaveAccessibleName('Start a new game?');
    await expect(settings).toHaveAccessibleDescription('Progress in the current game will be lost.');
    await expect(settings.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(settings).toHaveAccessibleName('Settings');
    await expect(startOver).toBeFocused();
    await settings.getByRole('button', { name: 'Close' }).click();
    await expect(field(page, 8)).toHaveAccessibleName('Space 8, Crossbowman');
    await expect(page.getByRole('heading', { name: 'Dwarves’ turn' })).toBeAttached();

    await page.getByRole('button', { name: 'Settings' }).click();
    await startOver.click();
    await startOver.click();
    await expect(settings).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Place the dwarves' })).toBeFocused();
    await expect(field(page, 8)).toHaveAccessibleName('Space 8');
    await expect(page.locator('.game-guide')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('region', { name: 'Figures to place' }).getByRole('button')).toHaveCount(3);
});

test('skrót w nagłówku otwiera potwierdzenie restartu tylko na desktopie', async ({ page }, testInfo) => {
    const header = page.getByRole('banner');
    const shortcut = header.getByRole('button', { name: 'Rozpocznij od nowa', exact: true });
    await expect(shortcut).toHaveCount(0);
    await placeDwarvesWithoutHandover(page);
    if (testInfo.project.name === 'mobile') {
        await expect(shortcut).toHaveCount(0);
        await header.getByRole('button', { name: 'Ustawienia' }).click();
        await expect(page.getByRole('dialog', { name: 'Ustawienia' }).getByRole('button', { name: 'Rozpocznij od nowa' })).toBeVisible();
        return;
    }

    await expect(shortcut).toBeVisible();
    await shortcut.focus();
    await page.keyboard.press('Enter');
    const confirmation = page.getByRole('dialog', { name: 'Rozpocząć nową partię?' });
    const cancel = confirmation.getByRole('button', { name: 'Anuluj' });
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(confirmation).toBeHidden();
    await expect(shortcut).toBeFocused();
    await expect(field(page, 8)).toHaveAccessibleName('Pole 8, Kusznik');

    await shortcut.click();
    await cancel.click();
    await expect(confirmation).toBeHidden();
    await expect(shortcut).toBeFocused();
    await shortcut.click();
    await confirmation.getByRole('button', { name: 'Rozpocznij od nowa' }).click();
    await expect(confirmation).toBeHidden();
    await expect(field(page, 8)).toHaveAccessibleName('Pole 8');
});

test('przekazanie zakrywa obie ręce po potwierdzeniu rozstawienia i przy pominiętej turze', async ({ page }) => {
    await page.getByRole('button', { name: 'Ustawienia' }).click();
    await expect(page.getByRole('button', { name: 'Rozpocznij od nowa' })).toHaveCount(0);
    await expect(page.getByRole('checkbox', { name: 'Ekran przekazania tury' })).toBeChecked();
    await page.getByRole('button', { name: 'Zamknij' }).click();
    const confirmSetup = page.getByRole('button', { name: 'Potwierdź rozstawienie' });
    await expect(confirmSetup).toBeDisabled();
    for (const [name, id] of [['Kusznik', 8], ['Sieciarz', 12], ['Zwiadowca', 17]]) {
        await page.getByRole('button', { name, exact: true }).click();
        await field(page, id).click();
    }

    const dialog = page.getByRole('dialog', { name: 'Przekaż urządzenie' });
    await expect(dialog).toBeHidden();
    await expect(confirmSetup).toBeEnabled();
    await field(page, 8).click();
    await expect(field(page, 8)).toHaveAttribute('aria-pressed', 'true');
    await expect(field(page, 9)).toBeDisabled();
    await expect(field(page, 12)).toBeDisabled();
    await field(page, 1).click();
    await expect(field(page, 8)).toHaveAccessibleName('Pole 8');
    await expect(field(page, 1)).toHaveAccessibleName('Pole 1, Kusznik');
    await expect(dialog).toBeHidden();
    await confirmSetup.click();
    const start = dialog.getByRole('button', { name: 'Rozpocznij turę' });
    await expect(dialog).toHaveAccessibleDescription('Teraz gra osoba kierująca smokiem.');
    await expect(page.locator('.cards__wrapper')).toHaveCount(2);
    await expect(page.locator('.card-front, .game-guide, .game-hints')).toHaveCount(0);
    for (const side of ['dragon', 'dwarves']) {
        const backs = hand(page, side).locator(`img[src$="/${side}back.webp"]`);
        await expect(backs).toHaveCount(4);
        await expect(backs.first()).toBeVisible();
        const card = hand(page, side).locator('.card__select').first();
        await expect(card).toBeDisabled();
        await expect(card).toHaveAttribute('aria-label', 'Karta 1. Zakryta');
    }
    await expect(start).toBeFocused();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(start).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Ruch smoka' })).toBeFocused();
    await expect(hand(page, 'dragon').locator('.card-front')).toHaveCount(4);
    await expect(hand(page, 'dwarves').locator('.card__select').first()).toHaveAttribute('aria-label', 'Karta 1. Zakryta');

    const drawTwo = page.getByRole('button', { name: 'Dobierz dwie karty' });
    await drawTwo.click();
    await expect(dialog).toHaveAccessibleDescription('Teraz gra osoba kierująca krasnoludami.');
    await start.click();
    await page.evaluate(() => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        game.dragonCards = [];
        game.allDragonCards = [];
        game.numberOfMoves = 2;
    });
    await drawTwo.click();
    await expect(dialog).toHaveAccessibleDescription('Teraz gra osoba kierująca krasnoludami.');
    await expect(page.locator('.cards__wrapper')).toHaveCount(2);
    await expect(page.locator('.card-front')).toHaveCount(0);
    await start.click();
    await expect(page.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeFocused();
    await expect(page.locator('.toolbox__messages')).toContainText('Smok spasował');
});

for (const lethal of [false, true]) {
    test(lethal ? 'wynik po angielsku ma pierwszeństwo przed przekazaniem' : 'przekazanie po walce czeka na reakcję obrońcy', async ({ page }) => {
        await placeDwarvesWithoutHandover(page);
        await arrangeAdjacentDwarf(page, true);
        await page.evaluate((lethal) => {
            const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
            game.numberOfMoves = 2;
            game.arrayCharacters.find(character => character.name === 'dragon').life = lethal ? 1 : 11;
            game.dragonCards = game.allDragonCards.filter(card => ['12', '28'].includes(card.id));
        }, lethal);

        await page.getByRole('button', { name: 'Ustawienia' }).click();
        await page.getByRole('checkbox', { name: 'Ekran przekazania tury' }).check();
        await page.getByRole('checkbox', { name: 'Podpowiedzi w grze' }).uncheck();
        await page.getByRole('combobox', { name: 'Język' }).selectOption('en');
        await page.getByRole('button', { name: 'Close' }).click();
        await hand(page, 'dwarves').getByRole('button', { name: /Attack \(2 damage\)/ }).click();
        await field(page, 5).click();
        await field(page, 10).click();

        const attack = page.getByRole('dialog', { name: 'Attack', exact: true });
        const handover = page.getByRole('dialog', { name: 'Pass the device' });
        await expect(attack.locator('.game-modal__hint')).toHaveCount(0);
        await attack.getByRole('button', { name: 'YES', exact: true }).click();
        await expect(handover).toHaveAccessibleDescription('Pass the device to the dragon player so they can decide how to defend.');
        await expect(page.locator('#game-modal-card select, .card-front')).toHaveCount(0);
        const continueToDefense = handover.getByRole('button', { name: 'Continue to defense' });
        await expect(continueToDefense).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(handover).toBeVisible();
        await page.keyboard.press('Enter');

        const defense = page.getByRole('dialog', { name: 'Defense', exact: true });
        const defenseCard = defense.getByRole('combobox', { name: 'Choose a defense card' });
        await expect(defenseCard).toBeFocused();
        await expect(defenseCard.locator('option')).toHaveText(['1. Defense', '2. Defense and move(1)']);
        await expect(page.locator('.card-front')).toHaveCount(0);
        await expect(handover).toHaveCount(0);
        await defense.getByRole('button', { name: 'NO', exact: true }).click();

        if (lethal) {
            const result = page.getByRole('dialog', { name: 'GAME OVER!' });
            await expect(result).toHaveAccessibleDescription('The dwarves win. The dragon was defeated.');
            await expect(handover).toHaveCount(0);
            await result.getByRole('button', { name: 'Play again' }).click();
            await expect(page.getByRole('heading', { name: 'Place the dwarves' })).toBeVisible();
            await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        } else {
            await expect(handover).toHaveAccessibleDescription('Pass the device to the dragon player.');
            await expect(page.locator('.cards__wrapper')).toHaveCount(2);
            await expect(page.locator('.card-front')).toHaveCount(0);
        }
    });
}

test('obrońca bez kart przejmuje urządzenie i oddaje je przed wznowieniem tury', async ({ page }) => {
    await placeDwarvesWithoutHandover(page);
    await arrangeAdjacentDwarf(page, true);
    await page.evaluate(() => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        game.dragonCards = [];
    });

    await page.getByRole('button', { name: 'Ustawienia' }).click();
    await page.getByRole('checkbox', { name: 'Ekran przekazania tury' }).check();
    await page.getByRole('button', { name: 'Zamknij' }).click();
    await openAttack(page, 2);
    await page.getByRole('dialog', { name: 'Atak', exact: true }).getByRole('button', { name: 'TAK', exact: true }).click();

    const handover = page.getByRole('dialog', { name: 'Przekaż urządzenie' });
    await expect(handover).toHaveAccessibleDescription('Przekaż urządzenie osobie kierującej smokiem, aby zdecydowała o obronie.');
    await expect(page.locator('#game-modal-card select, .card-front')).toHaveCount(0);
    await handover.getByRole('button', { name: 'Przejdź do obrony' }).click();

    const defense = page.getByRole('dialog', { name: 'Obrona', exact: true });
    await expect(defense).toContainText('Brak karty obrony dla tego trafienia.');
    await expect(defense.getByRole('combobox')).toHaveCount(0);
    const takeHit = defense.getByRole('button', { name: 'Przyjmij trafienie' });
    await expect(takeHit).toBeFocused();
    await takeHit.click();

    const wounds = page.getByRole('dialog', { name: 'Obrażenia smoka' });
    await expect(wounds.getByRole('combobox')).toBeFocused();
    await expect(page.locator('.card-front')).toHaveCount(0);
    await wounds.getByRole('button', { name: 'Przydziel obrażenie' }).click();

    await expect(handover).toHaveAccessibleDescription('Teraz gra osoba kierująca krasnoludami.');
    await expect(page.locator('.card-front')).toHaveCount(0);
    await handover.getByRole('button', { name: 'Wznów turę' }).click();
    await expect(page.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeFocused();
    await expect(hand(page, 'dwarves').locator('.card-front')).toHaveCount(1);
});

test('mobilny panel tury przypina akcje i wraca pod karty po przewinięciu', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile');
    await page.setViewportSize({ width: 390, height: 600 });
    await placeDwarvesWithoutHandover(page);
    await page.evaluate(() => window.scrollTo(0, 0));

    const panel = page.getByRole('complementary', { name: 'Tura i akcje' });
    const hints = page.locator('.game-hints');
    const drawCards = panel.getByRole('button', { name: 'Dobierz dwie karty' });
    const dragonTitle = panel.getByRole('heading', { name: 'Ruch smoka' });
    const dwarvesTitle = panel.getByRole('heading', { name: 'Ruch krasnoludów' });
    const turnIcon = panel.locator('.toolbox__turn-icon');
    const expectSameRow = async (title, action) => {
        const label = await title.boundingBox();
        const button = await action.boundingBox();
        expect(label.x + label.width).toBeLessThan(button.x);
        expect(label.y + label.height / 2).toBeCloseTo(button.y + button.height / 2, 0);
    };
    await expect(drawCards).toHaveText('Dobierz');
    await expect(dragonTitle).toBeInViewport({ ratio: 1 });
    await expect(dragonTitle).toHaveText('');
    await expect(turnIcon).toHaveCSS('background-image', /dragon.*\.webp/);
    await expectSameRow(dragonTitle, drawCards);
    await expect(panel.getByText('Runda', { exact: true })).toBeInViewport();
    await expect(panel.getByText('Ruch', { exact: true })).toBeInViewport();
    await expect(hints).not.toBeInViewport();
    await drawCards.click();
    await expect(dwarvesTitle).not.toBeFocused();
    await expect(dwarvesTitle).toBeInViewport({ ratio: 1 });
    await expect(dwarvesTitle).toHaveText('');
    await expect(turnIcon).toHaveCSS('background-image', /dwarf3.*\.webp/);
    const fury = panel.getByRole('button', { name: 'Użyj furii (−1 życia)' });
    await expect(fury).toHaveText('Użyj furii');
    await expect(fury).toBeInViewport();
    await expectSameRow(dwarvesTitle, fury);
    expect((await panel.boundingBox()).height).toBeLessThan(60);

    const panelBottom = async () => {
        const { y, height } = await panel.boundingBox();
        return Math.round(y + height);
    };
    await expect.poll(panelBottom).toBe(590);
    await page.evaluate(() => window.scrollBy(0, 40));
    await expect.poll(panelBottom).toBe(590);
    await expect(dwarvesTitle).toBeInViewport({ ratio: 1 });

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(drawCards).toHaveText('Dobierz dwie karty');
    await expect(fury).toHaveText('Użyj furii (−1 życia)');
    await expect(dwarvesTitle).toHaveText('Ruch krasnoludów');
    await expect(turnIcon).toHaveCount(0);
    await expect(hints).toBeInViewport();
    const cards = await page.getByRole('region', { name: 'Karty graczy' }).boundingBox();
    const { y } = await panel.boundingBox();
    expect(y - (cards.y + cards.height)).toBeCloseTo(10);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(drawCards).toHaveText('Dobierz');
    await expect.poll(panelBottom).toBe(590);
    await expect(dwarvesTitle).toBeInViewport({ ratio: 1 });

    await page.setViewportSize({ width: 320, height: 600 });
    await expect(dwarvesTitle).toBeInViewport({ ratio: 1 });
    await expectSameRow(dwarvesTitle, fury);
});

test('rozstawianie, podpowiedzi i wybór symbolu klawiaturą', async ({ page }) => {
    await placeDwarvesWithoutHandover(page);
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
    await placeDwarvesWithoutHandover(page);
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
    await placeDwarvesWithoutHandover(page);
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

test('odrzucanie kart klawiaturą przy przekroczeniu limitu ręki', async ({ page }, testInfo) => {
    await placeDwarvesWithoutHandover(page);
    await draw(page);
    await draw(page);

    const handCards = hand(page, 'dwarves').locator('.card');
    const normalWidth = await handCards.first().evaluate(card => getComputedStyle(card).width);
    await draw(page);

    const cards = hand(page, 'dwarves').getByRole('button', { name: /do odrzucenia/ });
    await expect(cards).toHaveCount(8);
    if (testInfo.project.name === 'mobile') {
        const widths = await handCards.evaluateAll(cards => cards.map(card => getComputedStyle(card).width));
        expect(widths).toEqual(Array(8).fill(normalWidth));
        expect((await handCards.last().boundingBox()).y).toBeGreaterThan((await handCards.first().boundingBox()).y);
    }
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
    await placeDwarvesWithoutHandover(page);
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

test('lista kart obrony pokazuje dodatkowe akcje i ich wartości', async ({ page }) => {
    await placeDwarvesWithoutHandover(page);
    await arrangeAdjacentDwarf(page);
    await page.evaluate(() => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        game.dragonCards = game.allDragonCards.filter(card => card.id === '9');
        game.dwarvesCards = game.allDwarvesCards.filter(card => ['11', '23', '25', '30', '37'].includes(card.id));
        game.dwarvesCards.push({ ...game.allDwarvesCards.find(card => card.id === '4'), defense: 1 });
    });
    await hand(page, 'dragon').getByRole('button', { name: /Atak \(3 pkt\. obrażeń\)/ }).click();
    await field(page, 5).click();
    await page.getByRole('dialog', { name: 'Atak', exact: true }).getByRole('button', { name: 'TAK', exact: true }).click();

    const defense = page.getByRole('dialog', { name: 'Obrona', exact: true });
    const cards = defense.getByRole('combobox', { name: 'Wybierz kartę obrony' });
    await expect(cards.locator('option')).toHaveText([
        '1. Obrona', '2. Obrona i ruch(1)', '3. Obrona i ruch(2)', '4. Obrona i ruch dwóch krasnoludów(1)',
        '5. Obrona i sieć', '6. Obrona i atak(2)'
    ]);
    await cards.selectOption({ label: '3. Obrona i ruch(2)' });
    await expect(cards).toHaveValue('25');
    await defense.getByRole('button', { name: 'TAK', exact: true }).click();
    await expect(hand(page, 'dwarves').getByText('Zużyte 1 / 38')).toBeVisible();
});

test('fokus w walce, animacja śmiertelnego trafienia i rewanż bez przeładowania', async ({ page }, testInfo) => {
    await placeDwarvesWithoutHandover(page);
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

test('mobilny nagłówek zwija się, rozwija i zachowuje swój stan po odświeżeniu', async ({ page }, testInfo) => {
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
    expect(expandX).toBeCloseTo(collapsedBoard.x);
    expect(expandY).toBe(0);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(toggle).not.toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(toggle).toBeInViewport();

    await page.reload();
    await expect(toggle).toHaveAccessibleName('Rozwiń nagłówek');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(title).toBeHidden();

    await toggle.click();
    await expect(title).toBeVisible();
    await expect(rulebook).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect((await board.boundingBox()).y).toBeCloseTo(originalBoard.y);

    await page.reload();
    await expect(toggle).toHaveAccessibleName('Zwiń nagłówek');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(title).toBeVisible();
});
