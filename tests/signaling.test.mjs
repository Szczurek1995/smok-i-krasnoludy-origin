import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Room } from '../signaling/index.js';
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

test('relay forwards frames only between authenticated seats and creates a new epoch on rejoin', async () => {
    const hostKey = '1'.repeat(32);
    const guestKey = '2'.repeat(32);
    const invite = '3'.repeat(32);
    let state = { host: hostKey, guest: null, invite, side: 'dragon', expires: Date.now() + 10000, inviteExpires: Date.now() + 10000 };
    const sockets = [];
    const storage = {
        get: () => state,
        put: (_, value) => { state = value; },
        transaction: callback => callback(storage)
    };
    const room = new Room({ storage, getWebSockets: () => sockets });
    const newSocket = () => {
        const socket = {
            readyState: 1, sent: [], seat: null,
            send(data) { this.sent.push(data); },
            close(code) { this.readyState = 3; this.code = code; },
            deserializeAttachment() { return this.seat; },
            serializeAttachment(seat) { this.seat = seat; }
        };
        sockets.push(socket);
        return socket;
    };
    const send = (socket, value) => room.webSocketMessage(socket, JSON.stringify(value));
    const host = newSocket();
    const guest = newSocket();
    await send(host, { key: hostKey });
    await send(guest, { key: guestKey, invite });
    const hostReady = JSON.parse(host.sent.at(-1));
    assert.equal(hostReady.type, 'ready');
    assert.deepEqual(JSON.parse(guest.sent.at(-1)), { ...hostReady, side: 'dwarves' });
    const outsider = newSocket();
    await send(outsider, { key: '4'.repeat(32), invite });
    assert.equal(outsider.code, 4409);
    const frame = 'v1.1.Y2lwaGVy';
    await room.webSocketMessage(guest, frame);
    assert.equal(host.sent.at(-1), frame);
    assert.notEqual(guest.sent.at(-1), frame);

    const resumed = newSocket();
    await send(resumed, { key: guestKey });
    assert.equal(guest.code, 4410);
    const resumedEpoch = JSON.parse(resumed.sent.at(-1)).epoch;
    assert.notEqual(resumedEpoch, hostReady.epoch);
    assert.equal(JSON.parse(host.sent.at(-1)).epoch, resumedEpoch);
    await room.webSocketMessage(resumed, '{"type":"command"}');
    assert.equal(resumed.code, 4403);
    assert.equal(JSON.parse(host.sent.at(-1)).epoch, resumedEpoch);
});
