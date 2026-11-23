import { build, preview } from 'vite';

export default async function serveProduction(config) {
    const urls = [...new Set(config.projects.map(project => project.use.baseURL))];
    const servers = [];
    for (const address of urls) {
        const url = new URL(address);
        const base = url.pathname;
        const network = url.port === '4179';
        const output = network ? { outDir: 'node_modules/.cache/drako-network-test', emptyOutDir: true } : {};
        await build({ base, build: output, ...(network && {
            define: { 'import.meta.env.VITE_SIGNALING_URL': JSON.stringify('https://signaling.drako.test') }
        }) });
        const { httpServer } = await preview({
            base, build: output,
            preview: { host: url.hostname, port: Number(url.port), strictPort: true }
        });
        servers.push(httpServer);
    }
    return () => Promise.all(servers.map(httpServer => new Promise((resolve, reject) => {
        httpServer.close(error => error ? reject(error) : resolve());
        httpServer.closeAllConnections();
    })));
}
