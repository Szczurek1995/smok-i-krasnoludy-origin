import { defineConfig } from '@playwright/test';

const basePath = process.env.PAGES_BASE_PATH?.replace(/\/$/, '') ?? '';
const baseURL = `http://127.0.0.1:4178${basePath}/`;

export default defineConfig({
    testDir: './tests/e2e',
    globalSetup: './tests/e2e/serve-production.js',
    use: { baseURL, trace: 'retain-on-failure' },
    projects: [
        { name: 'desktop', testIgnore: 'network.spec.js', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
        { name: 'mobile', testIgnore: 'network.spec.js', use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' } },
        {
            name: 'network', testMatch: 'network.spec.js',
            use: {
                browserName: 'chromium', baseURL: `http://127.0.0.1:4179${basePath}/`, actionTimeout: 8000,
                // The two local contexts use ICE directly without depending on multicast DNS in CI.
                launchOptions: { args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] }
            }
        }
    ]
});
