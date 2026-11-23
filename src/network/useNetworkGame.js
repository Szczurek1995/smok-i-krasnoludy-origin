import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { closeRoom, createRoom, getInvitation, invitationUrl, maintainConnection, networkAvailable, newKey } from './connection.js';
import { createNetworkMatch, otherSide } from './match.js';
import { newRelayKey } from './relay.js';

const guestKeyName = room => `drako-guest:${room}`;
const relayKeyName = room => `drako-relay:${room}`;
const transportName = room => `drako-transport:${room}`;

function getGuestKey(room, invite) {
    try {
        const key = sessionStorage.getItem(guestKeyName(room));
        if (key || !invite) return key;
        const generated = newKey();
        sessionStorage.setItem(guestKeyName(room), generated);
        return generated;
    } catch {
        return invite ? newKey() : null;
    }
}

export function useNetworkGame() {
    const lobby = ref(false);
    const status = ref('idle');
    const side = ref(null);
    const isHost = ref(false);
    const link = ref('');
    const connected = ref(false);
    const relayed = ref(false);
    const awaitingReply = ref(false);
    const snapshot = shallowRef(null);
    const active = computed(() => snapshot.value !== null);
    let controller;
    let room;
    let hostKey;
    let channel;
    let match;

    const applySnapshot = (next) => {
        const before = snapshot.value;
        if (before?.match === next.match) {
            for (const event of ['lastMovement', 'lastDamage']) {
                if (before.state[event]?.id === next.state[event]?.id) next.state[event] = before.state[event];
            }
        }
        snapshot.value = next;
        awaitingReply.value = false;
        lobby.value = false;
    };

    const send = (type, value) => {
        if (channel?.readyState !== 'open') return false;
        try {
            channel.send(JSON.stringify({ type, value }));
            return true;
        } catch {
            return false;
        }
    };

    const sendGuestState = () => send('snapshot', match.snapshot(otherSide(side.value)));

    const onMessage = ({ data }) => {
        if (typeof data !== 'string' || data.length > 64 * 1024) return;
        let message;
        try { message = JSON.parse(data); } catch { return; }
        if (message?.type === 'ended') {
            connected.value = false;
            status.value = 'ended';
            dispose(false);
            return;
        }
        if (!isHost.value && message?.type === 'ping' && !connected.value) send('hello');
        if (isHost.value && message?.type === 'hello') {
            connected.value = true;
            status.value = 'ready';
            send('ready');
            if (match) sendGuestState();
        } else if (!isHost.value && message?.type === 'ready') {
            connected.value = true;
            status.value = 'ready';
        } else if (!isHost.value && message?.type === 'snapshot' && message.value?.state) {
            applySnapshot(message.value);
        } else if (isHost.value && connected.value && match && message?.type === 'command') {
            if (match.play(otherSide(side.value), message.value)) applySnapshot(match.snapshot(side.value));
            sendGuestState();
        }
    };

    function connect(key, invite, relayKey, preferRelay = false) {
        const run = controller;
        void maintainConnection({
            room, key, invite, relayKey, preferRelay, guest: !isHost.value, signal: run.signal,
            onSide: value => { if (!run.signal.aborted) side.value = value; },
            onStatus: value => { if (!run.signal.aborted) status.value = value; },
            onLink: linkChannel => {
                if (run.signal.aborted) return;
                channel?.removeEventListener('message', onMessage);
                channel = linkChannel;
                relayed.value = Boolean(channel?.relayed);
                if (channel) {
                    channel.addEventListener('message', onMessage);
                    if (!isHost.value) {
                        try {
                            if (sessionStorage.getItem(guestKeyName(room)) === key
                                && (!relayKey || sessionStorage.getItem(relayKeyName(room)) === relayKey)) {
                                if (channel.relayed) sessionStorage.setItem(transportName(room), 'relay');
                                const url = new URL(location.href);
                                url.hash = new URLSearchParams({ room }).toString();
                                history.replaceState(null, '', url);
                            }
                        } catch { /* The invitation can still be used in this tab. */ }
                        send('hello');
                    }
                } else {
                    if (connected.value) status.value = active.value ? 'reconnecting' : 'waiting';
                    connected.value = false;
                    awaitingReply.value = false;
                }
            }
        });
    }

    async function host(chosenSide) {
        if (controller) return;
        const run = new AbortController();
        controller = run;
        status.value = 'creating';
        isHost.value = true;
        side.value = chosenSide;
        try {
            const entry = await createRoom(chosenSide, run.signal);
            if (run.signal.aborted) return;
            room = entry.room;
            hostKey = entry.host;
            const relayKey = entry.relay ? newRelayKey() : null;
            link.value = invitationUrl(room, entry.invite, relayKey);
            status.value = 'waiting';
            connect(hostKey, null, relayKey);
        } catch {
            if (run.signal.aborted) return;
            controller = null;
            status.value = 'createError';
        }
    }

    function join(invitation) {
        lobby.value = true;
        if (!invitation.room || !networkAvailable) {
            status.value = invitation.room ? 'unavailable' : 'invalid';
            return;
        }
        const key = getGuestKey(invitation.room, invitation.invite);
        if (!key) {
            status.value = 'invalid';
            return;
        }
        room = invitation.room;
        let relayKey = invitation.relayKey;
        let preferRelay = false;
        try {
            if (relayKey) sessionStorage.setItem(relayKeyName(room), relayKey);
            else relayKey = sessionStorage.getItem(relayKeyName(room));
            preferRelay = sessionStorage.getItem(transportName(room)) === 'relay';
        } catch { /* The invitation can still be used in this tab. */ }
        controller = new AbortController();
        status.value = 'joining';
        connect(key, invitation.invite, relayKey, preferRelay);
    }

    function start() {
        if (!connected.value || !isHost.value || match) return;
        match = createNetworkMatch(side.value);
        applySnapshot(match.snapshot(side.value));
        sendGuestState();
    }

    function play(action, value) {
        if (!snapshot.value || !connected.value || awaitingReply.value) return;
        const command = { action, value, revision: snapshot.value.revision };
        if (isHost.value) {
            if (!match.play(side.value, command)) return;
            applySnapshot(match.snapshot(side.value));
            sendGuestState();
        } else {
            awaitingReply.value = send('command', command);
        }
    }

    function dispose(notifyPeer) {
        if (notifyPeer) {
            if (channel?.relayed) channel.end();
            else send('ended');
        }
        channel?.removeEventListener('message', onMessage);
        if (hostKey && room) void closeRoom(room, hostKey).catch(() => {});
        controller?.abort();
        controller = null;
        channel = null;
    }

    function leave() {
        dispose(true);
        if (getInvitation()) {
            if (room) {
                try {
                    sessionStorage.removeItem(guestKeyName(room));
                    sessionStorage.removeItem(relayKeyName(room));
                    sessionStorage.removeItem(transportName(room));
                } catch { /* Storage may be unavailable. */ }
            }
            history.replaceState(null, '', location.pathname + location.search);
        }
        room = hostKey = match = null;
        snapshot.value = null;
        status.value = 'idle';
        isHost.value = false;
        side.value = null;
        link.value = '';
        connected.value = false;
        relayed.value = false;
        awaitingReply.value = false;
        lobby.value = false;
    }

    const onPageHide = () => dispose(isHost.value);
    const loadInvitation = () => {
        const invitation = getInvitation();
        if (invitation && !controller && !active.value) join(invitation);
    };
    const onPageShow = (event) => {
        if (!event.persisted || !room) return;
        connected.value = false;
        if (isHost.value) status.value = 'ended';
        else join(getInvitation() ?? {});
    };
    onMounted(() => {
        loadInvitation();
        window.addEventListener('hashchange', loadInvitation);
        window.addEventListener('pagehide', onPageHide);
        window.addEventListener('pageshow', onPageShow);
    });
    onBeforeUnmount(() => {
        dispose(true);
        window.removeEventListener('hashchange', loadInvitation);
        window.removeEventListener('pagehide', onPageHide);
        window.removeEventListener('pageshow', onPageShow);
    });

    return { active, lobby, status, side, isHost, link, connected, relayed, awaitingReply, snapshot, host, start, play, leave };
}
