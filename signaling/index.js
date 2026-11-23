const roomLifetime = 12 * 60 * 60 * 1000;
const inviteLifetime = 10 * 60 * 1000;
const keyPattern = /^[a-f0-9]{32}$/;
const maxMessageSize = 48 * 1024;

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
        const reply = async () => {
            if (request.method !== 'POST') return fail('method', 405);
            const [, prefix, room, extra] = new URL(request.url).pathname.split('/');
            if (prefix !== 'rooms' || extra !== undefined) return fail('missing', 404);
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
        this.storage = ctx.storage;
    }

    async fetch(request) {
        const { room, create, body } = await request.json();
        if (!body || typeof body !== 'object') return fail('invalid', 400);
        return this.storage.transaction(async storage => {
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
                return json({ room, host: state.host, invite: state.invite });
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
    }

    async alarm() {
        await this.storage.deleteAll();
    }
}
