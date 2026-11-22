import { hash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { URL } from 'node:url';

export function offlineGame() {
    let config;
    return {
        name: 'offline-game',
        apply: 'build',
        configResolved(resolvedConfig) {
            config = resolvedConfig;
        },
        async closeBundle(error) {
            if (error || !config.build.write) return;

            // At this point Vite has written the public files and both script builds.
            const outDir = resolve(config.root, config.build.outDir);
            const workerPath = resolve(outDir, 'service-worker.js');
            const worker = await readFile(new URL('../src/offline-worker.js', import.meta.url), 'utf8');
            const entries = await readdir(outDir, { recursive: true, withFileTypes: true });
            const files = entries
                .filter(entry => entry.isFile() && !entry.name.endsWith('.map'))
                .map(entry => resolve(entry.parentPath, entry.name))
                .filter(file => file !== workerPath)
                .sort();
            const assets = await Promise.all(files.map(async file => [
                relative(outDir, file).split(sep).map(encodeURIComponent).join('/'),
                hash('sha256', await readFile(file))
            ]));
            const version = hash('sha256', JSON.stringify([worker, assets]));
            const urls = assets.map(([url]) => url);
            await writeFile(workerPath, `const offlineVersion = ${JSON.stringify(version)};\n`
                + `const offlineFiles = ${JSON.stringify(urls)};\n\n${worker}`);
        }
    };
}
