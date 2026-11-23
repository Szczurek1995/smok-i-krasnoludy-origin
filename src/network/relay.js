const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const framePattern = /^v1\.([1-9][0-9]{0,9})\.([A-Za-z0-9+/]+={0,2})$/;
const epochPattern = /^[a-f0-9]{32}$/;
const terminalStatus = { 4403: 'invalid', 4404: 'expired', 4409: 'occupied', 4410: 'occupied' };

export const newRelayKey = () => Array.from(crypto.getRandomValues(new Uint8Array(32)),
    byte => byte.toString(16).padStart(2, '0')).join('');

const dataFor = (epoch, guest, sequence) => encoder.encode(`${epoch}:${guest ? 'guest' : 'host'}:${sequence}`);

async function encode(key, epoch, guest, sequence, message) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: dataFor(epoch, guest, sequence) },
        key, encoder.encode(message));
    const bytes = new Uint8Array(iv.length + encrypted.byteLength);
    bytes.set(iv);
    bytes.set(new Uint8Array(encrypted), iv.length);
    return `v1.${sequence}.${btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))}`;
}

async function decode(key, epoch, guest, sequence, payload) {
    const bytes = Uint8Array.from(atob(payload), char => char.charCodeAt(0));
    const decrypted = await crypto.subtle.decrypt({
        name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: dataFor(epoch, guest, sequence)
    }, key, bytes.subarray(12));
    return decoder.decode(decrypted);
}

function relaySession(url, encryptionKey, { key, invite, guest, signal, onSide, onLink, onStatus }) {
    return new Promise(resolve => {
        if (signal.aborted) return resolve(true);
        const socket = new WebSocket(url);
        const channel = new EventTarget();
        let epoch;
        let sending = Promise.resolve();
        let receiving = Promise.resolve();
        let sent = 0;
        let received = 0;
        let lastMessage;
        const deadline = setTimeout(() => socket.close(), 10000);

        const unlink = () => {
            if (!epoch) return;
            epoch = null;
            onLink(null);
        };

        Object.defineProperty(channel, 'readyState', { get: () => epoch && socket.readyState === WebSocket.OPEN ? 'open' : 'closed' });
        channel.relayed = true;
        channel.end = () => socket.close(4420, 'left');
        channel.send = (message) => {
            if (channel.readyState !== 'open') throw new Error('Relay is not connected');
            const activeEpoch = epoch;
            const sequence = ++sent;
            sending = sending.then(async () => {
                const frame = await encode(encryptionKey, activeEpoch, guest, sequence, message);
                if (epoch === activeEpoch && channel.readyState === 'open') socket.send(frame);
            }).catch(() => socket.close());
        };

        const heartbeat = setInterval(() => {
            if (channel.readyState !== 'open') return;
            if (Date.now() - lastMessage > 30000) socket.close();
            else channel.send('{"type":"ping"}');
        }, 9000);
        const abort = () => socket.close();
        signal.addEventListener('abort', abort, { once: true });
        socket.addEventListener('open', () => socket.send(JSON.stringify({ key, invite })));
        socket.addEventListener('message', ({ data }) => {
            if (signal.aborted || typeof data !== 'string' || data.length > 96 * 1024) return;
            if (data.startsWith('v1.')) {
                if (!epoch) return;
                const frame = framePattern.exec(data);
                if (!frame) return;
                const activeEpoch = epoch;
                const sequence = Number(frame[1]);
                receiving = receiving.then(async () => {
                    if (epoch !== activeEpoch || sequence <= received) return;
                    const message = await decode(encryptionKey, activeEpoch, !guest, sequence, frame[2]);
                    if (epoch !== activeEpoch) return;
                    received = sequence;
                    lastMessage = Date.now();
                    channel.dispatchEvent(new MessageEvent('message', { data: message }));
                }).catch(() => { /* Ignore frames that do not authenticate. */ });
                return;
            }

            let control;
            try { control = JSON.parse(data); } catch { return; }
            if (control?.type === 'waiting') {
                clearTimeout(deadline);
                unlink();
            } else if (control?.type === 'ready' && epochPattern.test(control.epoch)
                && ['dragon', 'dwarves'].includes(control.side) && epoch !== control.epoch) {
                clearTimeout(deadline);
                unlink();
                epoch = control.epoch;
                sent = received = 0;
                lastMessage = Date.now();
                onSide(control.side);
                onLink(channel);
            } else if (control?.type === 'ended' && epoch) {
                channel.dispatchEvent(new MessageEvent('message', { data: '{"type":"ended"}' }));
            }
        });
        socket.addEventListener('close', ({ code }) => {
            clearTimeout(deadline);
            clearInterval(heartbeat);
            signal.removeEventListener('abort', abort);
            unlink();
            if (signal.aborted) return resolve(true);
            const status = terminalStatus[code];
            onStatus(status ?? 'relayConnecting');
            resolve(Boolean(status));
        });
    });
}

export async function maintainRelay(url, options) {
    const bytes = Uint8Array.from(options.relayKey.match(/../g), byte => Number.parseInt(byte, 16));
    const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
    while (!options.signal.aborted) {
        if (await relaySession(url, key, options)) return;
        await new Promise(resolve => setTimeout(resolve, 1800));
    }
}
