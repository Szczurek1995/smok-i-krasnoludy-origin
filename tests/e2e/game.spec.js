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

test('gracz wybiera, czy pobrać i usunąć pliki do gry offline', async ({ page, context }) => {
    const settings = page.getByRole('button', { name: 'Ustawienia' });
    const offline = page.getByRole('region', { name: 'Gra offline' });
    await settings.click();
    await expect(offline.getByRole('button', { name: 'Pobierz pliki gry' })).toBeEnabled();
    expect(await page.evaluate(async () => (await caches.keys()).length)).toBe(0);
    await offline.getByRole('button', { name: 'Pobierz pliki gry' }).click();
    await expect(offline.getByRole('status')).toContainText('Gra jest dostępna bez internetu');
    await page.getByRole('button', { name: 'Zamknij', exact: true }).click();
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const isCached = path => page.evaluate(async relativePath => {
        const scope = (await navigator.serviceWorker.ready).scope;
        return Boolean(await caches.match(new URL(relativePath, scope)));
    }, path);
    const coverPath = 'rulebook/drako-pl/page-01.webp';
    expect(await isCached(coverPath)).toBe(false);

    await page.getByRole('button', { name: 'Instrukcja', exact: true }).click();
    const cover = page.getByRole('img', { name: 'Strona 1. Okładka' });
    await expect.poll(() => cover.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    expect(await isCached(coverPath)).toBe(true);
    expect(await isCached('rulebook/drako-pl/page-12.webp')).toBe(false);

    await page.close();
    await context.setOffline(true);
    const offlinePage = await context.newPage();
    const response = await offlinePage.goto('./');
    expect(response.fromServiceWorker()).toBe(true);

    await placeDwarvesWithoutHandover(offlinePage);
    const drawTwo = offlinePage.getByRole('button', { name: 'Dobierz dwie karty' });
    await drawTwo.click();
    const cards = hand(offlinePage, 'dwarves').locator('.card-front');
    await expect(cards).toHaveCount(4);
    await drawTwo.click();
    await expect(cards).toHaveCount(6);
    await expect.poll(() => cards.evaluateAll(images => images.every(image => image.naturalWidth > 0))).toBe(true);

    await offlinePage.getByRole('button', { name: 'Instrukcja', exact: true }).click();
    const offlineCover = offlinePage.getByRole('img', { name: 'Strona 1. Okładka' });
    await expect.poll(() => offlineCover.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);

    await offlinePage.getByRole('button', { name: 'Zamknij instrukcję' }).click();
    await offlinePage.evaluate(async () => { await caches.open('other-app'); });
    await offlinePage.getByRole('button', { name: 'Ustawienia' }).click();
    const offlineSettings = offlinePage.getByRole('region', { name: 'Gra offline' });
    await offlineSettings.getByRole('button', { name: 'Usuń pliki offline' }).click();
    await expect(offlineSettings.getByRole('status')).toContainText('Pliki offline usunięto');
    expect(await offlinePage.evaluate(() => caches.keys())).toEqual(['other-app']);
    const newPage = await context.newPage();
    await expect(newPage.goto('./?cache-removed')).rejects.toThrow();
    await newPage.close();
    await offlineSettings.getByRole('button', { name: 'Pobierz pliki gry' }).click();
    await expect(offlineSettings.getByRole('status')).toContainText('Nie udało się pobrać plików');
    expect(await offlinePage.evaluate(() => caches.keys())).toEqual(['other-app']);

    await offlinePage.getByRole('button', { name: 'Zamknij', exact: true }).click();
    await expect(cards).toHaveCount(6);
    await context.setOffline(false);
    await offlinePage.reload();
    await offlinePage.getByRole('button', { name: 'Ustawienia' }).click();
    await expect(offlinePage.getByRole('checkbox', { name: 'Ekran przekazania tury' })).not.toBeChecked();
    expect(await offlinePage.evaluate(() => caches.keys())).toEqual(['other-app']);
    await offlineSettings.getByRole('button', { name: 'Pobierz pliki gry' }).click();
    await expect(offlineSettings.getByRole('status')).toContainText('Gra jest dostępna bez internetu');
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

test('przekazanie zakrywa obie ręce po potwierdzeniu rozstawienia i przy pominiętej turze', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: 'Ustawienia' }).click();
    await expect(page.getByRole('button', { name: 'Rozpocznij od nowa' })).toHaveCount(0);
    await expect(page.getByRole('checkbox', { name: 'Ekran przekazania tury' })).toBeChecked();
    await page.getByRole('button', { name: 'Zamknij' }).click();
    const confirmSetup = page.getByRole('button', { name: 'Potwierdź rozstawienie' });
    const characterStatus = page.locator('.characters-life');
    const startingStatusCount = testInfo.project.name === 'mobile' ? 0 : 1;
    await expect(characterStatus).toHaveCount(startingStatusCount);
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
    await expect(characterStatus).toHaveCount(startingStatusCount);
    await confirmSetup.click();
    await expect(characterStatus).toHaveCount(1);
    const start = dialog.getByRole('button', { name: 'Rozpocznij turę' });
    await expect(dialog).toHaveAccessibleDescription('Teraz gra osoba kierująca smokiem.');
    await expect(page.locator('.cards__wrapper')).toHaveCount(2);
    await expect(page.locator('.card, .cards__counts, .game-guide, .game-hints')).toHaveCount(0);
    await expect(start).toBeFocused();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(start).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Ruch smoka' })).toBeFocused();
    await expect(hand(page, 'dragon').locator('.card-front')).toHaveCount(4);
    await expect(hand(page, 'dragon').locator('.cards__counts span')).toHaveText(['W ręce 4 / 6', 'Zużyte 0 / 38']);
    await expect(hand(page, 'dwarves').locator('.card, .cards__counts')).toHaveCount(0);
    const expectCollapsedHand = async (side, activeSide) => {
        const section = hand(page, side);
        const heading = section.getByRole('heading');
        await expect(heading).toBeVisible();
        const collapsed = await section.boundingBox();
        expect(collapsed.height - (await heading.boundingBox()).height).toBeLessThan(24);
        const active = await hand(page, activeSide).boundingBox();
        if (testInfo.project.name === 'desktop') {
            expect(collapsed.y).toBeGreaterThan(active.y);
            expect(collapsed.y + collapsed.height).toBeCloseTo(active.y + active.height, 0);
        } else {
            expect(collapsed.y).toBeGreaterThan(active.y + active.height);
        }
    };
    await expectCollapsedHand('dwarves', 'dragon');

    const drawTwo = page.getByRole('button', { name: 'Dobierz dwie karty' });
    await drawTwo.click();
    await expect(dialog).toHaveAccessibleDescription('Teraz gra osoba kierująca krasnoludami.');
    await expect(page.locator('.card, .cards__counts')).toHaveCount(0);
    await start.click();
    await expect(hand(page, 'dwarves').locator('.cards__counts span')).toHaveText(['W ręce 4 / 6', 'Zużyte 0 / 38']);
    await expect(hand(page, 'dragon').locator('.card, .cards__counts')).toHaveCount(0);
    await expectCollapsedHand('dragon', 'dwarves');
    await page.evaluate(() => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        game.dragonCards = [];
        game.allDragonCards = [];
        game.numberOfMoves = 2;
    });
    await drawTwo.click();
    await expect(dialog).toHaveAccessibleDescription('Teraz gra osoba kierująca krasnoludami.');
    await expect(page.locator('.cards__wrapper')).toHaveCount(2);
    await expect(page.locator('.card, .cards__counts')).toHaveCount(0);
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
        await expect(page.locator('#game-modal-card select, .card, .cards__counts')).toHaveCount(0);
        const continueToDefense = handover.getByRole('button', { name: 'Continue to defense' });
        await expect(continueToDefense).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(handover).toBeVisible();
        await page.keyboard.press('Enter');

        const defense = page.getByRole('dialog', { name: 'Defense', exact: true });
        const defenseCard = defense.getByRole('combobox', { name: 'Choose a defense card' });
        await expect(defenseCard).toBeFocused();
        await expect(defenseCard.locator('option')).toHaveText(['1. Defense', '2. Defense and move(1)']);
        await expect(page.locator('.card, .cards__counts')).toHaveCount(0);
        await expect(handover).toHaveCount(0);
        await defense.getByRole('button', { name: 'NO', exact: true }).click();

        if (lethal) {
            const result = page.getByRole('dialog', { name: 'GAME OVER!' });
            await expect(result).toHaveAccessibleDescription('The dwarves win. The dragon was defeated.');
            const statistics = result.getByRole('table', { name: 'Match statistics' });
            await expect(statistics.getByRole('row', { name: 'Damage dealt 0 1' })).toBeVisible();
            await expect(handover).toHaveCount(0);
            await result.getByRole('button', { name: 'Play again' }).click();
            await expect(page.getByRole('heading', { name: 'Place the dwarves' })).toBeVisible();
            await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        } else {
            await expect(handover).toHaveAccessibleDescription('Pass the device to the dragon player.');
            await expect(page.locator('.cards__wrapper')).toHaveCount(2);
            await expect(page.locator('.card, .cards__counts')).toHaveCount(0);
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
    await expect(defense).toHaveAccessibleDescription('Moc ataku 2 pkt. obrażeń');
    await expect(defense.getByText('Życie: 8 z 11')).toBeVisible();
    const tracks = defense.locator('.game-modal__dragon-tracks');
    await expect(tracks.locator('dt')).toHaveText(['Pancerz', 'Latanie', 'Chodzenie', 'Zianie ogniem']);
    await expect(tracks.locator('dd')).toHaveText(['1 / 4', '2 / 2', '3 / 3', '2 / 2']);
    await expect(defense.getByRole('combobox')).toHaveCount(0);
    const takeHit = defense.getByRole('button', { name: 'Przyjmij trafienie' });
    await expect(takeHit).toBeFocused();
    await takeHit.click();

    const wounds = page.getByRole('dialog', { name: 'Obrażenia smoka' });
    await expect(wounds.getByRole('combobox')).toBeFocused();
    await expect(wounds.locator('option')).toHaveText(['Latanie (2 / 2)', 'Chodzenie (3 / 3)', 'Zianie ogniem (2 / 2)']);
    await expect(page.locator('.card-front')).toHaveCount(0);
    await wounds.getByRole('button', { name: 'Przydziel obrażenie' }).click();

    await expect(handover).toHaveAccessibleDescription('Teraz gra osoba kierująca krasnoludami.');
    await expect(page.locator('.card-front')).toHaveCount(0);
    await handover.getByRole('button', { name: 'Wznów turę' }).click();
    await expect(page.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeFocused();
    await expect(hand(page, 'dwarves').locator('.card-front')).toHaveCount(1);
});

test('mobilny pasek tury pozostaje przypięty do dołu podczas przewijania', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile');
    await page.setViewportSize({ width: 390, height: 600 });
    await placeDwarvesWithoutHandover(page);
    await page.evaluate(() => window.scrollTo(0, 0));

    const panel = page.getByRole('complementary', { name: 'Tura i akcje' });
    const hints = page.locator('.game-hints');
    const drawCards = panel.getByRole('button', { name: 'Dobierz dwie karty' });
    const dragonTitle = panel.getByRole('heading', { name: 'Ruch smoka' });
    const dwarvesTitle = panel.getByRole('heading', { name: 'Ruch krasnoludów' });
    const progress = panel.locator('.toolbox__progress');
    const turnIcon = page.locator('.game-board__turn-icon');
    const expectProgressNextToAction = async (action) => {
        const counters = await progress.boundingBox();
        const button = await action.boundingBox();
        expect(counters.x + counters.width).toBeLessThan(button.x);
        expect(counters.y + counters.height / 2).toBeCloseTo(button.y + button.height / 2, 0);
    };
    await expect(drawCards).toHaveText('+2 karty');
    await expect(dragonTitle).toHaveCSS('clip-path', 'inset(50%)');
    await expect(turnIcon).toBeInViewport({ ratio: 1 });
    await expect(turnIcon).toHaveCSS('background-image', /dragon.*\.webp/);
    await expectProgressNextToAction(drawCards);
    await expect(panel.getByText('Runda', { exact: true })).toBeInViewport();
    await expect(panel.getByText('Ruch', { exact: true })).toBeInViewport();
    await expect(hints).not.toBeInViewport();
    await drawCards.click();
    await expect(dwarvesTitle).not.toBeFocused();
    await expect(dwarvesTitle).toHaveCSS('clip-path', 'inset(50%)');
    await expect(turnIcon).toHaveAccessibleName('Ruch krasnoludów');
    await expect(turnIcon).toHaveCSS('background-image', /dwarf3.*\.webp/);
    const fury = panel.getByRole('button', { name: 'Użyj furii (−1 życia)' });
    await expect(fury).toHaveText('Furia');
    await expect(fury).toBeInViewport();
    await expectProgressNextToAction(fury);
    expect((await panel.boundingBox()).height).toBeLessThan(60);

    const panelBottom = async () => {
        const { y, height } = await panel.boundingBox();
        return Math.round(y + height);
    };
    await expect.poll(panelBottom).toBe(590);
    await page.evaluate(() => window.scrollBy(0, 40));
    await expect.poll(panelBottom).toBe(590);
    await expect(progress).toBeInViewport({ ratio: 1 });

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(panelBottom).toBe(590);
    await expect(panel).toHaveCount(1);
    await expect(panel).toBeInViewport({ ratio: 1 });
    await expect(drawCards).toHaveText('+2 karty');
    await expect(fury).toHaveText('Furia');
    await expect(turnIcon).not.toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(drawCards).toHaveText('+2 karty');
    await expect.poll(panelBottom).toBe(590);
    await expect(turnIcon).toBeInViewport({ ratio: 1 });

    await page.setViewportSize({ width: 320, height: 600 });
    await expect(turnIcon).toBeInViewport({ ratio: 1 });
    await expectProgressNextToAction(fury);
    await page.evaluate(() => {
        const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
        const heldIds = new Set(game.dwarvesCards.map(card => card.id));
        const available = game.allDwarvesCards.filter(card => !card.disabled && !heldIds.has(card.id));
        game.allDwarvesCards = available.slice(0, 1);
    });
    await expect(panel.getByRole('button', { name: 'Dobierz jedną kartę' })).toHaveText('+1 karta');

    await page.setViewportSize({ width: 768, height: 516 });
    await expect(fury).toHaveText('Furia');
});

test('rozstawianie, podpowiedzi i wybór symbolu klawiaturą', async ({ page }) => {
    await placeDwarvesWithoutHandover(page);
    await guide(page, 'hand-dragon');
    await expectBoardLocked(page);
    await expect(hand(page, 'dragon').getByRole('button', { name: /^Karta/ })).toHaveCount(4);
    await expect(hand(page, 'dwarves').locator('.cards__entries')).toHaveCount(0);
    for (const side of ['dragon', 'dwarves']) {
        await expect(hand(page, side).locator('.cards__counts span')).toHaveText(['W ręce 4 / 6', 'Zużyte 0 / 38']);
    }
    const cardImages = page.locator('.card__img-wrapper img');
    await expect(cardImages).toHaveCount(8);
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
        game.arrayCharacters.find(character => character.name === 'dwarf1').life = 3;
    });
    await hand(page, 'dragon').getByRole('button', { name: /Atak \(3 pkt\. obrażeń\)/ }).click();
    await field(page, 5).click();
    await page.getByRole('dialog', { name: 'Atak', exact: true }).getByRole('button', { name: 'TAK', exact: true }).click();

    const defense = page.getByRole('dialog', { name: 'Obrona', exact: true });
    await expect(defense.getByText('Życie: 3 z 5')).toBeVisible();
    await expect(defense.getByText('3 pkt. obrażeń', { exact: true })).toBeVisible();
    await expect(defense.locator('.game-modal__dragon-tracks')).toHaveCount(0);
    const cards = defense.getByRole('combobox', { name: 'Wybierz kartę obrony' });
    await expect(cards.locator('option')).toHaveText([
        '1. Obrona', '2. Obrona i ruch(1)', '3. Obrona i ruch(2)', '4. Obrona i ruch dwóch krasnoludów(1)',
        '5. Obrona i sieć', '6. Obrona i atak(2)'
    ]);
    await page.setViewportSize({ width: 320, height: 513 });
    const singleLineHeight = (await cards.boundingBox()).height;
    await cards.click();
    const longOption = cards.getByRole('option', { name: '4. Obrona i ruch dwóch krasnoludów(1)' });
    const shortOption = cards.getByRole('option', { name: '1. Obrona', exact: true });
    expect((await longOption.boundingBox()).height).toBeGreaterThan((await shortOption.boundingBox()).height);
    await longOption.click();
    await expect(cards).toHaveValue('30');
    expect((await cards.boundingBox()).height).toBeGreaterThan(singleLineHeight);
    const panel = defense.locator('.game-modal__inner');
    expect(await panel.evaluate(element => element.scrollWidth)).toBe(await panel.evaluate(element => element.clientWidth));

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
    await expect(defense.getByText('Życie: 1 z 11')).toBeVisible();
    await expect(defense.locator('.game-modal__dragon-tracks dd')).toHaveText(['0 / 4', '2 / 2', '2 / 3', '2 / 2']);
    await activate(page, decline(defense), 'Shift+Tab');

    const result = page.getByRole('dialog', { name: 'KONIEC GRY!' });
    await expect(result.getByText('Krasnoludy wygrywają. Smok został pokonany.')).toBeVisible();
    const statistics = result.getByRole('table', { name: 'Statystyki partii' });
    await expect(statistics.getByRole('columnheader')).toHaveText(['Statystyki partii', 'Smok', 'Krasnoludy']);
    await expect(statistics.getByRole('row', { name: 'Wykonane ataki 0 2' })).toBeVisible();
    await expect(statistics.getByRole('row', { name: 'Zadane obrażenia 0 3' })).toBeVisible();
    await expect(statistics.getByRole('row', { name: 'Zagrane karty 0 2' })).toBeVisible();
    await expect(result.locator('.game-end__survival dd')).toHaveText(['0 z 11', '3 z 3']);
    const timing = await page.evaluate(() => window.combatTiming);
    expect(timing.status).toBe('Smok traci punkty życia (1).');
    expect(timing.endAt - timing.hitAt).toBeGreaterThan(testInfo.project.use.reducedMotion === 'reduce' ? 130 : 500);
    const replay = result.getByRole('button', { name: 'Zagraj ponownie' });
    await expect(replay).toBeFocused();
    const details = result.locator('summary', { hasText: 'Więcej statystyk' });
    await expect(result.getByText('Zionięcia ogniem')).toBeHidden();
    await page.keyboard.press('Tab');
    await expect(details).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(result.getByText('Zionięcia ogniem')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(replay).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(result).toBeHidden();
    await expect(page.getByRole('button', { name: 'Kusznik', exact: true })).toBeFocused();
    await guide(page, 'setup-figures');
    const dragonHealth = page.locator('.character--dragon .character__health');
    if (testInfo.project.name === 'mobile') {
        await expect(dragonHealth).toHaveCount(0);
        await page.evaluate(() => document.activeElement.blur());
        await placeDwarvesWithoutHandover(page);
    }
    await expect(dragonHealth).toHaveText('11 / 11');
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
    await page.setViewportSize({ width: 390, height: 440 });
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

test('orientacja podglądu bez dotyku ma pierwszeństwo przed starym ustawieniem', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile');
    await page.setViewportSize({ width: 376, height: 1261 });
    await page.evaluate(() => localStorage.setItem('dragon-dwarves-settings', JSON.stringify({ landscape: true })));
    await page.reload();
    expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(false);
    const root = page.locator('html');
    await expect(root).not.toHaveAttribute('data-game-landscape');
    const settings = page.getByRole('dialog', { name: 'Ustawienia' });
    await page.getByRole('button', { name: 'Ustawienia' }).click();
    await expect(settings.getByRole('checkbox', { name: 'Tryb poziomy na telefonie' })).toHaveCount(0);
    await settings.getByRole('button', { name: 'Zamknij' }).click();

    await page.setViewportSize({ width: 1261, height: 376 });
    await page.evaluate(() => localStorage.setItem('dragon-dwarves-settings', JSON.stringify({ landscape: false })));
    await page.reload();
    await expect(root).toHaveAttribute('data-game-landscape', '');
    await expect(page.getByRole('button', { name: 'Ukryj pasek boczny' })).toBeVisible();

    await page.setViewportSize({ width: 1366, height: 650 });
    await expect(root).not.toHaveAttribute('data-game-landscape');
});

test.describe('mobilny tryb poziomy', () => {
    test('kolumna planszy dopasowuje się do pól, a panel wykorzystuje resztę szerokości', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile');
        await page.setViewportSize({ width: 795, height: 461 });
        await page.getByRole('button', { name: 'Ukryj pasek boczny' }).tap();

        const board = page.getByRole('main', { name: 'Plansza' });
        const widestRow = board.locator('.board-row').nth(2);
        const sidebar = page.locator('.game-sidebar');
        const checkBoardFrame = async () => {
            const { width } = await board.boundingBox();
            const row = await widestRow.boundingBox();
            expect(width - row.width).toBeCloseTo(12, 0);
            return width;
        };

        const boardWidth = await checkBoardFrame();
        const sidebarWidth = (await sidebar.boundingBox()).width;
        expect(sidebarWidth).toBeGreaterThan(240);

        await page.setViewportSize({ width: 950, height: 461 });
        expect(await checkBoardFrame()).toBeCloseTo(boardWidth, 0);
        expect((await sidebar.boundingBox()).width).toBeGreaterThan(sidebarWidth + 140);

        await page.setViewportSize({ width: 539, height: 461 });
        expect(await checkBoardFrame()).toBeLessThan(boardWidth);
        const game = page.locator('#game');
        expect(await game.evaluate(element => element.scrollWidth)).toBe(await game.evaluate(element => element.clientWidth));
    });

    test('ręka mieści najwyżej trzy karty w rzędzie, a ilustracje zachowują proporcje', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile');
        await placeDwarvesWithoutHandover(page);
        await page.setViewportSize({ width: 795, height: 461 });
        await page.getByRole('button', { name: 'Ukryj pasek boczny' }).tap();

        const cards = hand(page, 'dragon').locator('.card-front');
        await expect(cards).toHaveCount(4);
        await expect.poll(() => cards.first().evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
        const expectThreeColumns = async () => {
            const [first, second, third, fourth] = await cards.evaluateAll(images =>
                images.map(image => image.getBoundingClientRect().top));
            expect(second).toBeCloseTo(first, 0);
            expect(third).toBeCloseTo(first, 0);
            expect(fourth).toBeGreaterThan(first);
        };
        await expectThreeColumns();

        await page.setViewportSize({ width: 1366, height: 300 });
        await expectThreeColumns();
        const image = await cards.first().evaluate(element => {
            const { width, height } = element.getBoundingClientRect();
            return { height, proportionalHeight: width * element.naturalHeight / element.naturalWidth };
        });
        expect(image.height).toBeGreaterThan(300);
        expect(image.height).toBeCloseTo(image.proportionalHeight, 0);
    });

    test('plansza pokazuje aktywną stronę, a panel tury trzyma rundę i ruch obok dobierania kart', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile');
        await placeDwarvesWithoutHandover(page);
        const board = page.getByRole('main', { name: 'Plansza' });
        const dragonIcon = board.getByRole('img', { name: 'Ruch smoka' });
        const expectIconInCorner = async () => {
            await expect(dragonIcon).toHaveCSS('background-image', /dragon.*\.webp/);
            await expect(dragonIcon).toBeInViewport({ ratio: 1 });
            const boardBounds = await board.boundingBox();
            const iconBounds = await dragonIcon.boundingBox();
            const lastTopField = await field(page, 3).boundingBox();
            const rightInset = boardBounds.x + boardBounds.width - iconBounds.x - iconBounds.width;
            const topInset = iconBounds.y - boardBounds.y;
            expect(rightInset).toBeGreaterThan(0);
            expect(rightInset).toBeLessThan(16);
            expect(topInset).toBeGreaterThan(0);
            expect(topInset).toBeLessThan(16);
            expect(iconBounds.x).toBeGreaterThan(lastTopField.x + lastTopField.width);
            return rightInset;
        };
        await expectIconInCorner();
        await page.setViewportSize({ width: 832, height: 461 });
        const rightInset = await expectIconInCorner();

        const game = page.locator('#game');
        const panel = page.getByRole('complementary', { name: 'Tura i akcje' });
        const progress = panel.locator('.toolbox__progress');
        const draw = panel.getByRole('button', { name: 'Dobierz dwie karty' });
        const expectProgressNextToDraw = async () => {
            await expect(progress).toBeInViewport({ ratio: 1 });
            await expect(draw).toBeInViewport({ ratio: 1 });
            const counters = await progress.boundingBox();
            const button = await draw.boundingBox();
            expect(counters.x + counters.width).toBeLessThan(button.x);
            expect(counters.y + counters.height / 2).toBeCloseTo(button.y + button.height / 2, 0);
        };
        await expect(panel.getByRole('heading', { name: 'Ruch smoka' })).toHaveCSS('clip-path', 'inset(50%)');
        await expect(progress.locator('dt')).toHaveText(['Runda', 'Ruch']);
        await expect(progress.locator('dd')).toHaveText(['1', '1 / 1']);
        await expectProgressNextToDraw();

        const panelBottom = () => panel.evaluate(element => Math.round(element.getBoundingClientRect().bottom));
        await expect.poll(panelBottom).toBe(457);
        await game.evaluate(element => element.scrollTo(0, element.scrollHeight));
        await expect.poll(() => game.evaluate(element => element.scrollTop)).toBeGreaterThan(30);
        await expect.poll(panelBottom).toBe(457);
        await draw.tap();

        await expect(board.getByRole('img', { name: 'Ruch krasnoludów' })).toHaveCSS('background-image', /dwarf3.*\.webp/);
        await expect(dragonIcon).toHaveCount(0);
        await expect(panel.getByRole('heading', { name: 'Ruch krasnoludów' })).toHaveCSS('clip-path', 'inset(50%)');
        const fury = panel.getByRole('button', { name: 'Użyj furii (−1 życia)' });
        await expect(fury).toBeVisible();
        await expectProgressNextToDraw();
        await draw.evaluate(button => { button.style.fontSize = '18px'; });
        expect((await draw.boundingBox()).height).toBeGreaterThan((await progress.boundingBox()).height);
        await expectProgressNextToDraw();
        await draw.evaluate(button => { button.style.removeProperty('font-size'); });
        await expect.poll(panelBottom).toBe(457);

        await page.setViewportSize({ width: 864, height: 461 });
        await hand(page, 'dwarves').getByRole('button', { name: 'Karta 2. Ruch dwóch krasnoludów' }).tap();
        const skipMove = panel.getByRole('button', { name: 'Zagraj bez ruchu' });
        await expect(skipMove).toHaveText('Bez ruchu');
        const expectActionsInOneRow = async () => {
            const buttons = [draw, skipMove, fury];
            for (const button of buttons) await expect(button).toBeInViewport({ ratio: 1 });
            const [first, second, third] = await Promise.all(buttons.map(button => button.boundingBox()));
            expect(first.x + first.width).toBeLessThan(second.x);
            expect(second.x + second.width).toBeLessThan(third.x);
            expect(first.y).toBeCloseTo(second.y, 0);
            expect(first.y).toBeCloseTo(third.y, 0);
        };
        await expectActionsInOneRow();
        await expectProgressNextToDraw();
        await expect.poll(panelBottom).toBe(457);

        await page.setViewportSize({ width: 568, height: 320 });
        await expectActionsInOneRow();
        const counters = await progress.boundingBox();
        expect(counters.y + counters.height).toBeLessThan((await draw.boundingBox()).y);

        await page.setViewportSize({ width: 750, height: 461 });
        await page.getByRole('button', { name: 'Ukryj pasek boczny' }).tap();
        const showBar = page.getByRole('button', { name: 'Pokaż pasek boczny' });
        const dwarvesIcon = board.getByRole('img', { name: 'Ruch krasnoludów' });
        await expect(dwarvesIcon).toBeInViewport({ ratio: 1 });
        const collapsedBoard = await board.boundingBox();
        const collapsedIcon = await dwarvesIcon.boundingBox();
        const toggle = await showBar.boundingBox();
        expect(collapsedIcon.x).toBeGreaterThan(toggle.x + toggle.width);
        expect(collapsedBoard.x + collapsedBoard.width - collapsedIcon.x - collapsedIcon.width).toBeCloseTo(rightInset, 0);
    });

    test.use({ hasTouch: true });

    test('przełącza pełny ekran oraz udostępnia kolor paska i tryb aplikacji', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile');
        const themeColor = page.locator('meta[name="theme-color"]');
        await expect(themeColor).toHaveAttribute('content', '#101311');
        const manifestUrl = await page.locator('link[rel="manifest"]').evaluate(link => link.href);
        const response = await page.request.get(manifestUrl);
        expect(response.ok()).toBe(true);
        const manifest = await response.json();
        expect(manifest.display).toBe('standalone');
        expect(manifest.theme_color).toBe(await themeColor.getAttribute('content'));
        expect(new URL(manifest.start_url, manifestUrl).href).toBe(page.url());
        const icon = await page.request.get(new URL(manifest.icons[0].src, manifestUrl).href);
        expect(icon.ok()).toBe(true);

        const enter = page.getByRole('button', { name: 'Pełny ekran', exact: true });
        const exit = page.getByRole('button', { name: 'Wyjdź z pełnego ekranu' });
        const isFullscreen = () => page.evaluate(() => document.fullscreenElement === document.documentElement);
        await expect(enter).toBeHidden();
        await page.setViewportSize({ width: 844, height: 390 });
        await enter.tap();
        await expect.poll(isFullscreen).toBe(true);
        await page.getByRole('button', { name: 'Ustawienia' }).tap();
        const settings = page.getByRole('dialog', { name: 'Ustawienia' });
        await expect(settings).toBeVisible();
        await settings.getByRole('button', { name: 'Zamknij' }).tap();
        await expect(exit).toBeVisible();
        await exit.tap();
        await expect.poll(isFullscreen).toBe(false);
        await expect(enter).toBeVisible();
    });

    test('po odrzuceniu przewija do ręki gracza wykonującego następny ruch', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile');
        await page.setViewportSize({ width: 381, height: 513 });
        await placeDwarvesWithoutHandover(page);
        await page.getByRole('button', { name: 'Ustawienia' }).tap();
        await page.getByRole('checkbox', { name: 'Ekran przekazania tury' }).check();
        await page.getByRole('button', { name: 'Zamknij' }).tap();

        const drawCards = page.getByRole('button', { name: 'Dobierz dwie karty' });
        const startTurn = page.getByRole('button', { name: 'Rozpocznij turę' });
        await drawCards.tap();
        await startTurn.tap();
        await page.evaluate(() => {
            const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
            const extra = game.allDwarvesCards.find(card => !game.dwarvesCards.some(held => held.id === card.id));
            game.dwarvesCards.push(extra);
        });

        const dwarves = hand(page, 'dwarves');
        const dragon = hand(page, 'dragon');
        const discards = dwarves.getByRole('button', { name: /do odrzucenia/ });
        const handTop = (section) => section.evaluate(element => Math.round(element.getBoundingClientRect().top));

        await drawCards.tap();
        await expect(discards).toHaveCount(7);
        await discards.last().tap();
        await page.getByRole('button', { name: 'Odrzuć wybrane karty (1/1)' }).tap();
        await expect(dwarves.getByText('W ręce 6 / 6')).toBeVisible();
        await expect.poll(async () => Math.abs(await handTop(dwarves))).toBe(0);
        expect(await handTop(dragon)).toBeGreaterThan(await handTop(dwarves));

        await page.setViewportSize({ width: 568, height: 320 });
        await expect(page.locator('html')).toHaveAttribute('data-game-landscape', '');
        await drawCards.tap();
        await expect(discards).toHaveCount(8);
        await discards.first().tap();
        await discards.nth(1).tap();
        await page.getByRole('button', { name: 'Odrzuć wybrane karty (2/2)' }).tap();
        await expect(page.getByRole('dialog', { name: 'Przekaż urządzenie' }))
            .toHaveAccessibleDescription('Teraz gra osoba kierująca smokiem.');
        await page.locator('#game').evaluate(element => { element.scrollTop = 0; });
        await startTurn.tap();

        await expect(dragon.getByText('W ręce 6 / 6')).toBeVisible();
        const panel = page.getByRole('complementary', { name: 'Tura i akcje' });
        const cardHeading = dragon.locator('.cards__header');
        await expect.poll(() => handTop(dragon)).toBeLessThanOrEqual(10);
        expect(await handTop(dragon)).toBeGreaterThanOrEqual(0);
        await expect(cardHeading).toBeInViewport({ ratio: 1 });
        const { y, height } = await cardHeading.boundingBox();
        expect(y + height).toBeLessThan((await panel.boundingBox()).y);
        expect(await handTop(dwarves)).toBeGreaterThan(await handTop(dragon));
    });

    test('wraca do góry po wybraniu karty i wykonaniu akcji na telefonie', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile');
        await page.setViewportSize({ width: 390, height: 600 });
        await placeDwarvesWithoutHandover(page);

        const pageScroll = () => page.evaluate(() => document.scrollingElement.scrollTop);
        await page.evaluate(() => window.scrollTo(0, 200));
        await expect.poll(pageScroll).toBe(200);
        await hand(page, 'dragon').getByRole('button', { name: 'Karta 2. Ruch o jedno pole' }).tap();
        await expect(readyField(page)).toBeEnabled();
        await expect.poll(pageScroll).toBe(0);

        await page.evaluate(() => window.scrollTo(0, 36));
        await expect.poll(pageScroll).toBe(36);
        await readyField(page).tap();
        await expect(page.getByRole('heading', { name: 'Ruch krasnoludów' })).toBeVisible();
        await expect.poll(pageScroll).toBe(0);

        await page.setViewportSize({ width: 568, height: 320 });
        await expect(page.locator('html')).toHaveAttribute('data-game-landscape', '');
        const game = page.locator('#game');
        const gameScroll = () => game.evaluate(element => element.scrollTop);
        await game.evaluate(element => { element.scrollTop = 32; });
        await expect.poll(gameScroll).toBe(32);
        await page.getByRole('button', { name: 'Dobierz dwie karty' }).tap();
        await expect(hand(page, 'dwarves').getByText('W ręce 6 / 6')).toBeVisible();
        await expect.poll(gameScroll).toBe(0);
    });

    test('obrót telefonu przełącza układ bez resetowania partii i ustawienia paska', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile');
        const root = page.locator('html');
        const header = page.getByRole('banner');
        const board = page.getByRole('main', { name: 'Plansza' });
        const setup = page.locator('[data-guide="setup-figures"]');
        const crossbowman = board.locator('.board-piece[data-character="dwarf1"]');

        await expect(root).not.toHaveAttribute('data-game-landscape');
        await setup.getByRole('button', { name: 'Kusznik' }).tap();
        await field(page, 8).tap();
        await expect(crossbowman).toBeVisible();

        await page.setViewportSize({ width: 844, height: 390 });
        await expect(root).toHaveAttribute('data-game-landscape', '');
        await expect(crossbowman).toBeVisible();
        await expect(header.locator('.game-masthead__mark')).toBeVisible();
        await expect(header.getByRole('heading')).toHaveCSS('clip-path', 'inset(50%)');
        const expandedBoard = await board.boundingBox();
        expect((await header.boundingBox()).x).toBe(0);
        const setupBounds = await setup.boundingBox();
        expect(setupBounds.x).toBeGreaterThan(expandedBoard.x + expandedBoard.width);
        expect(setupBounds.width).toBeGreaterThan(225);
        expect((await field(page, 10).boundingBox()).width).toBeGreaterThan(79);
        expect(expandedBoard.y + expandedBoard.height).toBeLessThan(390);

        await header.getByRole('button', { name: 'Ukryj pasek boczny' }).tap();
        await expect(header.getByRole('button', { name: 'Pokaż pasek boczny' })).toBeFocused();
        await expect(header.getByRole('button', { name: 'Ustawienia' })).toBeHidden();
        expect((await board.boundingBox()).x).toBeLessThan(expandedBoard.x);

        await page.setViewportSize({ width: 568, height: 320 });
        expect((await field(page, 10).boundingBox()).width).toBeGreaterThan(62);
        for (const name of ['Sieciarz', 'Zwiadowca']) {
            await setup.getByRole('button', { name }).tap();
            await readyField(page).tap();
        }
        await expect(page.getByRole('complementary', { name: 'Życie postaci' })).toBeHidden();
        await page.locator('[data-guide="confirm-setup"]').tap();
        await page.getByRole('button', { name: 'Rozpocznij turę' }).tap();
        await expect(page.getByRole('button', { name: 'Dobierz dwie karty' })).toHaveText('+2 karty');
        await expect(page.getByRole('complementary', { name: 'Życie postaci' })).toBeVisible();
        await arrangeAdjacentDwarf(page);
        const dragonHand = hand(page, 'dragon');
        const dragonCard = dragonHand.locator('.card').first();
        await expect(dragonCard).toBeInViewport({ ratio: 1 });
        await expect(board).toBeInViewport({ ratio: 1 });
        await expect(hand(page, 'dwarves').locator('.card, .cards__counts')).toHaveCount(0);
        await expect(dragonHand.locator('.cards__counts span')).toHaveText(['W ręce 4 / 6', 'Zużyte 0 / 38']);
        await expect(page.locator('.game-hints__instruction')).toBeInViewport({ ratio: 1 });

        await page.evaluate(() => {
            const game = document.getElementById('game').__vue_app__.config.globalProperties.$pinia._s.get('game');
            const [first, ...rest] = game.dragonCards;
            const available = game.allDragonCards.filter(card => !game.dragonCards.some(held => held.id === card.id));
            game.dragonCards = [...rest, ...available.slice(0, 2), first];
        });
        const cards = dragonHand.locator('.cards__entries');
        const lastCard = cards.locator('.card').last();
        const cardButtons = cards.locator('.card__select:visible');
        await expect(cardButtons).toHaveCount(6);
        expect((await lastCard.boundingBox()).y).toBeGreaterThan((await dragonCard.boundingBox()).y);
        await lastCard.locator('.card__select').tap();

        const actions = lastCard.locator('.card__types-wrapper');
        const move = actions.getByRole('button', { name: 'Ruch', exact: true });
        const deselect = actions.getByRole('button', { name: 'Odznacz kartę' });
        await expect(cardButtons).toHaveCount(0);
        expect(await actions.boundingBox()).toEqual(await cards.boundingBox());
        await expect(move).toBeInViewport({ ratio: 1 });
        await expect(deselect).toBeInViewport({ ratio: 1 });
        await move.tap();
        await expect(readyField(page)).toBeEnabled();
        await deselect.tap();
        await expect(cardButtons).toHaveCount(6);
        await expect(lastCard.locator('.card__select')).toBeFocused();
        await expectBoardLocked(page);
        await expect(board).toBeInViewport({ ratio: 1 });

        await page.keyboard.press('Enter');
        await expect(actions.getByRole('button', { name: 'Atak', exact: true })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(move).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(deselect).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(lastCard.locator('.card__select')).toBeFocused();

        await page.setViewportSize({ width: 390, height: 844 });
        await expect(root).not.toHaveAttribute('data-game-landscape');
        await expect(page.getByRole('heading', { name: 'Ruch smoka' })).toBeVisible();
        await expect(crossbowman).toBeVisible();
        await header.getByRole('button', { name: 'Rozwiń nagłówek' }).tap();
        await expect(header.getByRole('heading')).toHaveCSS('clip-path', 'none');

        await header.getByRole('button', { name: 'Instrukcja' }).tap();
        const rulebook = page.getByRole('dialog', { name: 'Instrukcja Drako' });
        await expect(rulebook).toBeVisible();
        await page.setViewportSize({ width: 844, height: 390 });
        await expect(root).toHaveAttribute('data-game-landscape', '');
        await expect(rulebook).toBeVisible();
        await rulebook.getByRole('button', { name: 'Zamknij instrukcję' }).tap();

        await header.getByRole('button', { name: 'Ukryj pasek boczny' }).tap();
        await page.reload();
        await expect(header.getByRole('button', { name: 'Pokaż pasek boczny' })).toBeVisible();
    });
});
