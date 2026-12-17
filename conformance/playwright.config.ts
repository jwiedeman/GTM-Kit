import { defineConfig } from '@playwright/test';
import path from 'path';

/**
 * Conformance suite: runs GTM Kit against the REAL gtm.js from Google.
 *
 * Unit and e2e tests check what GTM Kit writes to the dataLayer. This suite checks what
 * Google Tag Manager actually does with it, by reading GTM's own internal state. It exists
 * because a release once shipped consent commands in a form gtm.js silently ignores, and no
 * shape-based test could notice.
 *
 * It needs the network and a real container ID (GTM_CONFORMANCE_CONTAINER), so it is not
 * part of the pull-request gate. It runs nightly and on demand.
 */
export default defineConfig({
  testDir: path.resolve(__dirname, 'tests'),
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list']],
  use: {
    headless: true,
    launchOptions: process.env.PW_EXECUTABLE_PATH ? { executablePath: process.env.PW_EXECUTABLE_PATH } : {}
  }
});
