import worker, { Room } from '../signaling/index.js';

export function testSignaling(origin) {
    const rooms = new Map();
    return (request) => worker.fetch(request, {
        GAME_ORIGINS: origin,
        ROOMS: {
            idFromName: name => name,
            get(name) {
                if (!rooms.has(name)) {
                    const records = new Map();
                    const storage = {
                        get: key => records.get(key), put: (key, value) => records.set(key, value),
                        delete: key => records.delete(key), deleteAll: () => records.clear(),
                        setAlarm: () => {}, deleteAlarm: () => {}
                    };
                    let pending = Promise.resolve();
                    storage.transaction = callback => {
                        const result = pending.then(() => callback(storage));
                        pending = result.catch(() => {});
                        return result;
                    };
                    rooms.set(name, new Room({ storage }));
                }
                return { fetch: (url, init) => rooms.get(name).fetch(new Request(url, init)) };
            }
        }
    });
}
