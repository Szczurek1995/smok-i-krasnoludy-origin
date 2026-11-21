import { build, preview } from 'vite';

export default async function serveProduction(config) {
    const url = new URL(config.projects[0].use.baseURL);
    await build();
    const { httpServer } = await preview({
        preview: { host: url.hostname, port: Number(url.port), strictPort: true }
    });

    return () => new Promise((resolve, reject) => {
        httpServer.close(error => error ? reject(error) : resolve());
        httpServer.closeAllConnections();
    });
}
