import { maintainRelay } from './relay.js';

const signalUrl = import.meta.env.VITE_SIGNALING_URL?.replace(/\/$/, '');
const pollInterval = 1800;
const keyPattern = /^[a-f0-9]{32}$/;
const relayKeyPattern = /^[a-f0-9]{64}$/;
const linkLabel = 'drako-v1';

export const networkAvailable = Boolean(signalUrl && window.isSecureContext && window.RTCPeerConnection);
export const newKey = () => crypto.randomUUID().replaceAll('-', '');

export function getInvitation(hash = location.hash) {
    const params = new URLSearchParams(hash.slice(1));
    if (!params.has('room')) return null;
    const room = params.get('room');
    const invite = params.get('invite');
    const relayKey = params.get('relay');
    return keyPattern.test(room) && (invite === null || keyPattern.test(invite))
        && (relayKey === null || relayKeyPattern.test(relayKey)) ? { room, invite, relayKey } : {};
}

export function invitationUrl(room, invite, relayKey) {
    const url = new URL(import.meta.env.BASE_URL, location.origin);
    const params = new URLSearchParams({ room, invite });
    if (relayKey) params.set('relay', relayKey);
    url.hash = params.toString();
    return url.href;
}

async function request(path, body, signal, keepalive = false) {
    const timeout = AbortSignal.timeout(10000);
    const response = await fetch(`${signalUrl}/rooms${path}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout, keepalive
    });
    const result = await response.json();
    if (response.ok) return result;
    const error = new Error(result.error);
    error.status = response.status;
    throw error;
}

export const createRoom = (side, signal) => request('', { side }, signal);
export const closeRoom = (room, key) => request(`/${room}`, { action: 'close', key }, undefined, true);

function waitFor(signal, subscribe, cleanup = () => {}) {
    return new Promise((resolve, reject) => {
        const finish = (callback, value) => {
            signal.removeEventListener('abort', abort);
            cleanup();
            callback(value);
        };
        const abort = () => finish(reject, signal.reason);
        if (signal.aborted) return abort();
        signal.addEventListener('abort', abort, { once: true });
        subscribe(value => finish(resolve, value));
    });
}

function delay(ms, signal) {
    let timer;
    return waitFor(signal, done => { timer = setTimeout(done, ms); }, () => clearTimeout(timer));
}

async function localDescription(peer, description, signal) {
    await peer.setLocalDescription(description);
    if (peer.iceGatheringState !== 'complete') {
        let check;
        await waitFor(signal, done => {
            check = () => { if (peer.iceGatheringState === 'complete') done(); };
            peer.addEventListener('icegatheringstatechange', check);
            check();
        }, () => peer.removeEventListener('icegatheringstatechange', check));
    }
    return peer.localDescription.sdp;
}

function watchChannel(peer, outgoing) {
    let channel = outgoing ? peer.createDataChannel(linkLabel) : null;
    const listeners = [];
    const bind = (incoming) => {
        if (incoming.label !== linkLabel || (channel && channel !== incoming)) {
            incoming.close();
            return;
        }
        channel = incoming;
        for (const listener of listeners) listener(channel);
        listeners.length = 0;
    };
    peer.addEventListener('datachannel', event => bind(event.channel));
    return (signal) => {
        let opened;
        return waitFor(signal, done => {
            const ready = link => {
                opened = () => done(link);
                if (link.readyState === 'open') opened();
                else link.addEventListener('open', opened, { once: true });
            };
            if (channel) ready(channel);
            else listeners.push(ready);
        }, () => {
            listeners.length = 0;
            channel?.removeEventListener('open', opened);
        });
    };
}

function waitForDisconnect(peer, channel, signal) {
    let timer;
    let closed;
    let message;
    let connectionChanged;
    let lastMessage = Date.now();
    return waitFor(signal, done => {
        closed = done;
        message = () => { lastMessage = Date.now(); };
        connectionChanged = () => { if (['failed', 'closed'].includes(peer.connectionState)) done(); };
        channel.addEventListener('message', message);
        channel.addEventListener('close', closed);
        channel.addEventListener('error', closed);
        peer.addEventListener('connectionstatechange', connectionChanged);
        timer = setInterval(() => {
            if (channel.readyState !== 'open' || Date.now() - lastMessage > 22000) done();
            else {
                try { channel.send('{"type":"ping"}'); } catch { done(); }
            }
        }, 4500);
    }, () => {
        clearInterval(timer);
        channel.removeEventListener('message', message);
        channel.removeEventListener('close', closed);
        channel.removeEventListener('error', closed);
        peer.removeEventListener('connectionstatechange', connectionChanged);
    });
}

async function maintainDirectConnection({ room, key, invite, guest, signal, onSide, onLink, onStatus }) {
    const exchange = (body, operation = signal) => request(`/${room}`, { key, ...body }, operation);
    let lastOffer;
    while (!signal.aborted) {
        let peer;
        try {
            let offer;
            if (!guest) {
                do {
                    offer = await exchange({ action: 'read' });
                    if (offer.offer && offer.attempt !== lastOffer) break;
                    await delay(pollInterval, signal);
                } while (!signal.aborted);
                signal.throwIfAborted();
                lastOffer = offer.attempt;
            }

            peer = new RTCPeerConnection({ iceServers: [] });
            const failure = new AbortController();
            peer.addEventListener('connectionstatechange', () => {
                if (peer.connectionState === 'failed') failure.abort(new Error('Direct connection failed'));
            });
            const handshake = AbortSignal.any([signal, failure.signal, AbortSignal.timeout(25000)]);
            const channelOpened = watchChannel(peer, guest);
            if (guest) {
                const attempt = newKey();
                const sdp = await localDescription(peer, await peer.createOffer(), handshake);
                const seat = await exchange({ action: 'offer', invite, attempt, sdp }, handshake);
                onSide(seat.side);
                while (!handshake.aborted) {
                    const reply = await exchange({ action: 'read' }, handshake);
                    if (reply.attempt !== attempt) throw new Error('occupied');
                    if (reply.answer) {
                        await peer.setRemoteDescription({ type: 'answer', sdp: reply.answer });
                        break;
                    }
                    await delay(pollInterval, handshake);
                }
            } else {
                await peer.setRemoteDescription({ type: 'offer', sdp: offer.offer });
                const sdp = await localDescription(peer, await peer.createAnswer(), handshake);
                await exchange({ action: 'answer', attempt: offer.attempt, sdp }, handshake);
            }
            const channel = await channelOpened(handshake);
            onLink(channel);
            await waitForDisconnect(peer, channel, signal);
        } catch (error) {
            if (signal.aborted) return;
            if (error.message === 'occupied' || [400, 403, 404].includes(error.status)) {
                onStatus(['occupied', 'expired', 'invalid'].includes(error.message) ? error.message : 'unavailable');
                return;
            }
            if (error.message !== 'stale') onStatus('networkIssue');
            await delay(pollInterval, signal).catch(() => {});
        } finally {
            peer?.close();
            onLink(null);
        }
    }
}

export function maintainConnection(options) {
    if (!options.relayKey) return maintainDirectConnection(options);
    const direct = new AbortController();
    let usingRelay = false;
    const startRelay = () => {
        const url = new URL(`${signalUrl}/rooms/${options.room}/relay`, location.href);
        url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
        void maintainRelay(url, {
            ...options,
            onLink(channel) {
                if (options.signal.aborted) return;
                if (channel && !usingRelay) {
                    usingRelay = true;
                    options.onLink(null);
                    direct.abort();
                }
                if (usingRelay) options.onLink(channel);
            },
            onStatus(status) { if (usingRelay) options.onStatus(status); }
        }).catch(() => {
            if (usingRelay && !options.signal.aborted) options.onStatus('networkIssue');
        });
    };
    if (options.guest && options.preferRelay) {
        usingRelay = true;
        options.onStatus('relayConnecting');
        startRelay();
        return;
    }
    if (!options.guest) startRelay();
    return maintainDirectConnection({
        ...options,
        signal: AbortSignal.any([options.signal, direct.signal]),
        onLink(channel) { if (!usingRelay) options.onLink(channel); },
        onStatus(status) {
            if (usingRelay) return;
            if (options.guest && status === 'networkIssue') {
                usingRelay = true;
                options.onStatus('relayConnecting');
                direct.abort();
                startRelay();
            } else options.onStatus(status);
        }
    });
}
