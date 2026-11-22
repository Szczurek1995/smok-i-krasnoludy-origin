export const supportsOffline = import.meta.env.PROD && window.isSecureContext
    && 'serviceWorker' in navigator && 'caches' in window && 'MessageChannel' in window;

function waitForActivation(registration) {
    if (registration.active) return registration.active;
    const worker = registration.installing || registration.waiting;
    if (!worker) throw new Error('Offline worker did not start.');

    return new Promise((resolve, reject) => {
        const onStateChange = () => {
            if (!['activated', 'redundant'].includes(worker.state)) return;
            worker.removeEventListener('statechange', onStateChange);
            if (worker.state === 'activated') resolve(worker);
            else reject(new Error('Offline worker failed to start.'));
        };
        worker.addEventListener('statechange', onStateChange);
        onStateChange();
    });
}

export async function offlineFiles(command) {
    const workers = navigator.serviceWorker;
    const url = new URL(`${import.meta.env.BASE_URL}service-worker.js`, document.baseURI);
    const scope = new URL('./', url).href;
    let registration = await workers.getRegistration(scope);
    if (registration?.scope !== scope) {
        if (command !== 'download') return 'missing';
        registration = await workers.register(url);
    }
    const worker = await waitForActivation(registration);

    const { port1, port2 } = new MessageChannel();
    try {
        return await new Promise((resolve, reject) => {
            const timeout = command === 'download' ? 120000 : 10000;
            const timer = window.setTimeout(() => reject(new Error('Offline worker did not respond.')), timeout);
            port1.onmessage = ({ data }) => {
                window.clearTimeout(timer);
                if (data.error) reject(new Error(data.error));
                else resolve(data.status);
            };
            try {
                worker.postMessage({ offline: command }, [port2]);
            } catch (error) {
                window.clearTimeout(timer);
                reject(error);
            }
        });
    } finally {
        port1.close();
    }
}
