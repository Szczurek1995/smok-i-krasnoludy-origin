import assert from 'node:assert/strict';
import { test } from 'node:test';
import { testSignaling } from './networkSignaling.js';

test('signaling reserves one guest seat and releases the room when the host closes it', async () => {
    const origin = 'https://game.test';
    const worker = testSignaling(origin);
    const post = (path, body, from = origin) => worker(new Request(`https://signal.test/rooms${path}`, {
        method: 'POST', headers: { Origin: from }, body: JSON.stringify(body)
    }));
    assert.equal((await post('', { side: 'dragon' }, 'https://other.test')).status, 403);
    const created = await post('', { side: 'dragon' });
    assert.equal(created.status, 200);
    const { room, host, invite } = await created.json();
    const guest = '1'.repeat(32);
    const offer = { action: 'offer', key: guest, attempt: '2'.repeat(32), sdp: 'offer' };
    const send = body => post(`/${room}`, body);
    assert.equal((await send(offer)).status, 403);
    assert.deepEqual(await (await send({ ...offer, invite })).json(), { side: 'dwarves' });
    assert.equal((await send({ ...offer, key: '3'.repeat(32), invite })).status, 409);
    assert.deepEqual(await (await send({ action: 'read', key: host })).json(), { attempt: offer.attempt, offer: 'offer' });
    assert.equal((await send({ ...offer, action: 'answer', sdp: 'answer' })).status, 403);
    assert.equal((await send({ ...offer, action: 'answer', key: host, sdp: 'answer' })).status, 200);
    assert.deepEqual(await (await send({ action: 'read', key: guest })).json(), { attempt: offer.attempt, answer: 'answer' });
    const resumed = { ...offer, attempt: '4'.repeat(32) };
    assert.equal((await send(resumed)).status, 200);
    assert.equal((await send({ ...offer, action: 'answer', key: host })).status, 409);
    assert.deepEqual(await (await send({ action: 'read', key: guest })).json(), { attempt: resumed.attempt, answer: null });
    assert.equal((await send({ action: 'close', key: guest })).status, 400);
    assert.equal((await send({ action: 'close', key: host })).status, 200);
    assert.equal((await send({ action: 'read', key: guest })).status, 404);
});
