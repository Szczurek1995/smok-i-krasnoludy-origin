const roomLifetime = 12 * 60 * 60 * 1000;
const inviteLifetime = 10 * 60 * 1000;
const keyPattern = /^[a-f0-9]{32}$/;
const maxMessageSize = 48 * 1024;
const maxRelayFrame = 96 * 1024;

const newKey = () => crypto.randomUUID().replaceAll('-', '');
const validKey = key => typeof key === 'string' && keyPattern.test(key);
const json = (value, status = 200) => Response.json(value, { status });
const fail = (error, status) => json({ error }, status);

async function readBody(request) {
    if (!request.body) throw new Error('Missing body');
    const decoder = new TextDecoder();
    let length = 0;
    let body = '';
    for await (const chunk of request.body) {
        length += chunk.byteLength;
        if (length > maxMessageSize) throw new Error('Body too large');
        body += decoder.decode(chunk, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
}

export default {
    async fetch(request, env) {
        const origin = request.headers.get('Origin');
        const allowedOrigins = (env.GAME_ORIGINS ?? '').split(',').map(value => value.trim());
        if (!origin || !allowedOrigins.includes(origin)) return fail('origin', 403);
        const headers = {
            'Access-Control-Allow-Origin': origin,
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Cache-Control': 'no-store',
            Vary: 'Origin'
        };
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
        const [, prefix, room, route, extra] = new URL(request.url).pathname.split('/');
        if (request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
            if (request.method !== 'GET' || prefix !== 'rooms' || !validKey(room) || route !== 'relay' || extra !== undefined) {
                return fail('missing', 404);
            }
            return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request);
        }
        const reply = async () => {
            if (request.method !== 'POST') return fail('method', 405);
            if (prefix !== 'rooms' || route !== undefined) return fail('missing', 404);
            if (room !== undefined && !keyPattern.test(room)) return fail('missing', 404);
            let body;
            try {
                body = await readBody(request);
            } catch {
                return fail('invalid', 400);
            }
            const id = room ?? newKey();
            const stub = env.ROOMS.get(env.ROOMS.idFromName(id));
            return stub.fetch('https://room.internal/', {
                method: 'POST', body: JSON.stringify({ room: id, create: room === undefined, body })
            });
        };
        const result = await reply();
        return new Response(result.body, { status: result.status, headers: { ...headers, 'Content-Type': 'application/json' } });
    }
};

export class Room {
    constructor(ctx) {
        this.ctx = ctx;
        this.storage = ctx.storage;
    }

    async fetch(request) {
        if (request.headers.get('Upgrade')?.toLowerCase() === 'websocket') return this.openRelay();
        const { room, create, body } = await request.json();
        if (!body || typeof body !== 'object') return fail('invalid', 400);
        const response = await this.storage.transaction(async storage => {
            const now = Date.now();
            if (create) {
                if (await storage.get('room')) return fail('occupied', 409);
                const { side } = body;
                if (side !== 'dragon' && side !== 'dwarves') return fail('invalid', 400);
                const state = {
                    host: newKey(), invite: newKey(), guest: null, side,
                    expires: now + roomLifetime, inviteExpires: now + inviteLifetime,
                    attempt: null, offer: null, answer: null
                };
                await storage.put('room', state);
                await storage.setAlarm(state.expires);
                return json({ room, host: state.host, invite: state.invite, relay: Boolean(this.ctx.acceptWebSocket) });
            }

            const state = await storage.get('room');
            if (!state || now >= state.expires) return fail('expired', 404);
            const { action, key, attempt, sdp } = body;
            if (!validKey(key)) return fail('invalid', 400);
            const isHost = key === state.host;
            const isGuest = key === state.guest;
            if (action === 'read' && (isHost || isGuest)) {
                if (!state.guest && now >= state.inviteExpires) return fail('expired', 404);
                return json({ attempt: state.attempt, ...(isHost ? { offer: state.offer } : { answer: state.answer }) });
            }
            if (action === 'close' && isHost) {
                await storage.delete('room');
                await storage.deleteAlarm();
                return json({});
            }
            if (!validKey(attempt) || typeof sdp !== 'string' || !sdp.length) return fail('invalid', 400);
            if (action === 'offer' && !isHost) {
                if (!isGuest && body.invite !== state.invite) return fail('invalid', 403);
                if (!isGuest && state.guest) return fail('occupied', 409);
                if (!isGuest && now >= state.inviteExpires) return fail('expired', 404);
                if (attempt !== state.attempt) {
                    await storage.put('room', { ...state, guest: key, attempt, offer: sdp, answer: null });
                }
                return json({ side: state.side === 'dragon' ? 'dwarves' : 'dragon' });
            }
            if (action === 'answer' && isHost) {
                if (attempt !== state.attempt) return fail('stale', 409);
                await storage.put('room', { ...state, answer: sdp });
                return json({});
            }
            return fail('invalid', 403);
        });
        if (!create && body.action === 'close' && response.ok) this.endRelay();
        return response;
    }

    async alarm() {
        await this.storage.deleteAll();
        this.endRelay();
    }

    async openRelay() {
        const state = await this.storage.get('room');
        if (!state || Date.now() >= state.expires) return fail('expired', 404);
        if (this.relaySockets().length >= 6) return fail('busy', 429);
        const { 0: client, 1: server } = new WebSocketPair();
        this.ctx.acceptWebSocket(server);
        return new Response(null, { status: 101, webSocket: client });
    }

    relaySockets() {
        return this.ctx.getWebSockets?.().filter(socket => socket.readyState === 1) ?? [];
    }

    endRelay() {
        for (const socket of this.relaySockets()) socket.close(4404, 'expired');
    }

    async claimRelaySeat({ key, invite } = {}) {
        return this.storage.transaction(async storage => {
            const state = await storage.get('room');
            const now = Date.now();
            if (!state || now >= state.expires) return { error: 4404 };
            if (!validKey(key)) return { error: 4403 };
            if (key === state.host) return { role: 'host', side: state.side };
            if (key !== state.guest) {
                if (invite !== state.invite) return { error: 4403 };
                if (state.guest) return { error: 4409 };
                if (now >= state.inviteExpires) return { error: 4404 };
                await storage.put('room', { ...state, guest: key });
            }
            return { role: 'guest', side: state.side === 'dragon' ? 'dwarves' : 'dragon' };
        });
    }

    async webSocketMessage(socket, message) {
        const seat = socket.deserializeAttachment();
        if (!seat) {
            if (typeof message !== 'string' || message.length > 256) return socket.close(4403, 'invalid');
            let auth;
            try { auth = JSON.parse(message); } catch { return socket.close(4403, 'invalid'); }
            const identity = await this.claimRelaySeat(auth ?? {});
            if (identity.error) return socket.close(identity.error, 'seat unavailable');
            if (socket.readyState !== 1) return;
            socket.serializeAttachment(identity);
            let other;
            for (const peer of this.relaySockets()) {
                if (peer === socket) continue;
                const peerSeat = peer.deserializeAttachment();
                if (peerSeat?.role === identity.role) peer.close(4410, 'replaced');
                else if (peerSeat) other = peer;
            }
            if (!other) return socket.send('{"type":"waiting"}');
            const epoch = newKey();
            socket.send(JSON.stringify({ type: 'ready', epoch, side: identity.side }));
            other.send(JSON.stringify({ type: 'ready', epoch, side: other.deserializeAttachment().side }));
            return;
        }

        if (typeof message !== 'string' || message.length > maxRelayFrame || !message.startsWith('v1.')) {
            return socket.close(4403, 'invalid frame');
        }
        for (const peer of this.relaySockets()) {
            const peerSeat = peer.deserializeAttachment();
            if (peerSeat && peerSeat.role !== seat.role) peer.send(message);
        }
    }

    webSocketClose(socket, code) {
        const seat = socket.deserializeAttachment();
        const peers = this.relaySockets().filter(peer => peer !== socket && peer.deserializeAttachment());
        if (seat && !peers.some(peer => peer.deserializeAttachment().role === seat.role)) {
            const message = code === 4420 ? '{"type":"ended"}' : '{"type":"waiting"}';
            for (const peer of peers) peer.send(message);
        }
        socket.close(1000);
    }

    webSocketError(socket) {
        this.webSocketClose(socket);
    }
}
