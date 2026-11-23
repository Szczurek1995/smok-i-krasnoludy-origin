import { expect, test } from '@playwright/test';
import { testSignaling } from '../networkSignaling.js';

const field = (page, id) => page.locator(`.field[data-id="${id}"]`);
const hand = (page, side) => page.locator(`[data-guide="hand-${side}"] .card-front`);
const combat = page => page.locator('#game-modal-card');
const card = (page, name) => page.locator('.card').filter({ has: page.locator(`.card-front[src$="/${name}.webp"]`) })
    .first().locator('.card__select');
const draw = page => page.getByRole('button', { name: /Dobierz (dwie karty|jedną kartę)/ });
const discardCards = page => page.getByRole('button', { name: /Odrzuć wybrane karty/ });

async function openRoom(browser, baseURL, guestViewport, initialDraws = []) {
    const contexts = await Promise.all([
        browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } }),
        browser.newContext({ baseURL, viewport: guestViewport, reducedMotion: 'reduce' })
    ]);
    const signaling = testSignaling(new URL(baseURL).origin);
    const calls = { blocked: false, count: 0 };
    await Promise.all(contexts.map(context => context.route('https://signaling.drako.test/**', async route => {
        calls.count += 1;
        if (calls.blocked) return route.abort();
        const request = route.request();
        const response = await signaling(new Request(request.url(), {
            method: request.method(), headers: request.headers(), body: request.postData() ?? undefined
        }));
        return route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: await response.text() });
    })));
    const [host, guest] = await Promise.all(contexts.map(context => context.newPage()));
    if (initialDraws.length) {
        await host.addInitScript(indexes => {
            const draws = indexes.map((index, draw) => (index + 0.25) / (38 - draw % 4));
            Math.random = () => draws.shift() ?? 0;
        }, [...Array(8).fill(0), ...initialDraws]);
    } else {
        await host.addInitScript(() => { Math.random = () => 0; });
    }
    try {
        await host.goto('./');
        await host.getByRole('button', { name: 'Graj przez sieć' }).click();
        await host.getByRole('button', { name: 'Utwórz pokój' }).click();
        await expect(host.getByRole('img', { name: 'Kod QR dołączenia do rozgrywki' })).toBeVisible();
        const url = await host.locator('.network-lobby__link').getAttribute('href');
        if (guestViewport.width > 700) await guest.goto('./');
        await guest.goto(url);
        await host.getByRole('button', { name: 'Rozpocznij partię' }).click({ timeout: 28000 });
        await expect(hand(guest, 'dwarves')).toHaveCount(4);
        const cleanup = () => Promise.all(contexts.map(context => context.close()));
        return { host, guest, calls, cleanup };
    } catch (error) {
        await Promise.all(contexts.map(context => context.close()));
        throw error;
    }
}

async function setupBoard(guest, positions) {
    for (const [index, name] of ['Kusznik', 'Sieciarz', 'Zwiadowca'].entries()) {
        await guest.locator('[data-guide="setup-figures"]').getByRole('button', { name }).click();
        await field(guest, positions[index]).click();
    }
    await guest.getByRole('button', { name: 'Potwierdź rozstawienie' }).click();
}

test('the network button matches the other header controls across layouts', async ({ page }) => {
    await page.goto('./');
    const buttons = page.locator('.game-masthead :is(.rulebook-trigger, .settings-trigger, .network-trigger)');
    const network = page.getByRole('button', { name: 'Graj przez sieć' });
    for (const [width, height, buttonHeight] of [[1416, 900, 40], [701, 900, 40], [700, 900, 32],
        [320, 680, 32], [568, 320, 44], [844, 390, 44]]) {
        await page.setViewportSize({ width, height });
        await expect.poll(() => buttons.evaluateAll(elements => elements.map(el => el.getBoundingClientRect().height)),
            { message: `Header button heights at ${width} × ${height}` }).toEqual(Array(3).fill(buttonHeight));
        await expect(network).toBeInViewport({ ratio: 1 });
    }
});

test('private hands, two defenses and rejoining a decision over a real data channel', async ({ browser, baseURL }) => {
    test.setTimeout(90000);
    const { host, guest, calls, cleanup } = await openRoom(browser, baseURL, { width: 390, height: 844 }, [11, 1, 2, 5, 19, 12, 1, 1]);
    try {
        for (const player of [host, guest]) {
            const controls = player.locator('.game-masthead__content > button:visible');
            await expect(controls.nth(1)).toHaveAccessibleName('Ustawienia');
            await expect(controls.nth(2)).toHaveAccessibleName('Opuść pokój');
            await expect(controls.nth(2)).toHaveCSS('background-color', 'rgb(53, 37, 31)');
        }
        await expect(host.locator('.network-leave-trigger__label')).toBeVisible();
        await expect(guest.locator('.network-leave-trigger__label')).toBeHidden();
        await expect(guest.locator('.network-leave-trigger__icon')).toBeVisible();
        await guest.setViewportSize({ width: 844, height: 390 });
        await expect(guest.locator('.network-leave-trigger__label')).toBeHidden();
        await expect(guest.locator('.network-leave-trigger__icon')).toBeVisible();
        await expect(guest.locator('.network-leave-trigger')).toHaveCSS('height', '44px');
        await guest.setViewportSize({ width: 390, height: 844 });
        await expect(hand(host, 'dragon')).toHaveCount(4);
        await expect(hand(host, 'dwarves')).toHaveCount(0);
        await expect(hand(guest, 'dwarves')).toHaveCount(4);
        await expect(hand(guest, 'dragon')).toHaveCount(0);

        await setupBoard(guest, [8, 4, 17]);
        const turnPanel = guest.getByRole('complementary', { name: 'Tura i akcje' });
        const waiting = turnPanel.getByRole('status').filter({ hasText: 'Ruch przeciwnika' });
        const hostActions = host.getByRole('complementary', { name: 'Tura i akcje' }).locator('.toolbox__actions');
        const hostWaiting = hostActions.getByRole('status').filter({ hasText: 'Ruch przeciwnika' });
        for (const [width, height] of [[390, 844], [844, 390]]) {
            await guest.setViewportSize({ width, height });
            await expect(turnPanel).toHaveCSS('position', 'sticky');
            await expect(waiting).toBeInViewport({ ratio: 1 });
            await expect(turnPanel.locator('.toolbox__actions button')).toHaveCount(0);
            await expect(guest.locator('.network-turn')).toHaveCount(0);
            const counters = await turnPanel.locator('.toolbox__progress').boundingBox();
            const status = await waiting.boundingBox();
            expect(status.x).toBeGreaterThan(counters.x + counters.width);
            expect(status.y + status.height / 2).toBeCloseTo(counters.y + counters.height / 2, 0);
        }
        await guest.setViewportSize({ width: 390, height: 844 });
        await draw(host).click();
        await expect(draw(guest)).toBeVisible();
        await expect(waiting).toHaveCount(0);
        await expect(hostWaiting).toBeVisible();
        await expect(hostActions.getByRole('button')).toHaveCount(0);
        await expect(host.locator('.network-turn')).toHaveCount(0);
        await card(guest, 'move2dwarves').click();
        for (const id of [8, 9, 4, 8]) await field(guest, id).click();
        await draw(guest).click();
        await expect(hostWaiting).toHaveCount(0);
        await card(host, 'fire2').click();
        await field(host, 8).click();
        await expect(combat(guest)).not.toBeVisible();
        await combat(host).getByRole('button', { name: 'TAK', exact: true }).click();
        await expect(host.getByText('Oczekiwanie na obronę')).toBeVisible();
        await expect(combat(guest).getByText('Trafienie 1 z 2')).toBeVisible();
        await expect(combat(guest).getByText('2 pkt. obrażeń', { exact: true })).toBeVisible();
        await combat(guest).getByRole('button', { name: 'TAK', exact: true }).click();
        await expect(combat(guest).getByText('Trafienie 2 z 2')).toBeVisible();
        await guest.reload();
        await expect(combat(guest).getByText('Trafienie 2 z 2')).toBeVisible({ timeout: 30000 });
        await expect(combat(guest).getByText('2 pkt. obrażeń', { exact: true })).toBeVisible();
        await expect(combat(guest).getByRole('combobox')).toHaveCount(0);

        calls.blocked = true;
        const signalingCalls = calls.count;
        await combat(guest).getByRole('button', { name: 'Przyjmij trafienie' }).click();
        await expect(host.getByText('Sieciarz traci punkty życia (2).')).toBeVisible();
        await draw(host).click();
        const discard = host.getByRole('button', { name: /Odrzuć wybrane karty/ });
        await expect(discard).toBeDisabled();
        await host.getByRole('button', { name: /Karta 1 do odrzucenia/ }).click();
        await discard.click();
        await expect(hand(host, 'dragon')).toHaveCount(6);
        await expect(draw(guest)).toBeVisible();
        expect(calls.count).toBe(signalingCalls);
        await guest.getByRole('banner').getByRole('button', { name: 'Opuść pokój' }).click();
        await expect(guest.getByRole('banner').getByRole('button', { name: 'Graj przez sieć' })).toBeVisible();
    } finally {
        await cleanup();
    }
});

test('two desktop players can finish by exhausting their cards and replay in the room', async ({ browser, baseURL }) => {
    test.setTimeout(120000);
    const { host, guest, cleanup } = await openRoom(browser, baseURL, { width: 1280, height: 800 });
    try {
        await setupBoard(guest, [8, 12, 17]);
        const gameOver = host.getByRole('heading', { name: 'KONIEC GRY!' });
        const drawing = player => player.locator('[data-guide="draw"]');
        for (let step = 0; step < 90; step += 1) {
            let turn;
            await expect.poll(async () => {
                if (await gameOver.isVisible()) return true;
                for (const player of [host, guest]) {
                    if (await drawing(player).isVisible() || await discardCards(player).isVisible()) {
                        turn = player;
                        return true;
                    }
                }
                return false;
            }).toBe(true);
            if (!turn) break;
            const discard = discardCards(turn);
            if (await discard.isVisible()) {
                const count = Number((await discard.textContent()).match(/\/(\d+)/)[1]);
                for (let index = 0; index < count; index += 1) {
                    await turn.getByRole('button', { name: new RegExp(`Karta ${index + 1} do odrzucenia`) }).click();
                }
                await discard.click();
            } else if (await drawing(turn).isEnabled()) {
                await drawing(turn).click();
            } else {
                const move = turn.locator('.card:has(.card__select:enabled)').filter({
                    has: turn.locator('.card-front[src*="/move"]')
                }).first();
                if (!await move.count()) {
                    await card(turn, 'netdefense').click();
                    await combat(turn).getByRole('button', { name: 'Użyj sieci' }).click();
                    continue;
                }
                await move.locator('.card__select').click();
                const action = move.getByRole('button', { name: 'Ruch', exact: true });
                const finish = turn.getByRole('button', { name: 'Zagraj bez ruchu' });
                await expect(finish.or(action).first()).toBeVisible();
                if (!await finish.isVisible()) await action.click();
                await finish.click();
            }
        }
        await expect(gameOver).toBeVisible();
        await expect(guest.getByRole('heading', { name: 'KONIEC GRY!' })).toBeVisible();
        await expect(guest.getByRole('button', { name: 'Zagraj ponownie' })).toHaveCount(0);
        await host.getByRole('button', { name: 'Zagraj ponownie' }).click();
        await expect(guest.getByRole('heading', { name: 'Rozstaw krasnoludy' })).toBeVisible();
        await expect(hand(guest, 'dwarves')).toHaveCount(4);
    } finally {
        await cleanup();
    }
});
