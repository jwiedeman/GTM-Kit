import { readFileSync } from 'fs';
import path from 'path';
import type { Page } from '@playwright/test';

export const CONTAINER = process.env.GTM_CONFORMANCE_CONTAINER ?? '';

const KIT_BUNDLE = path.resolve(__dirname, '../packages/core/dist/index.js');
const ORIGIN = 'https://conformance.gtm-kit.test';

export interface ConsentEntry {
  implicit?: boolean;
  /** GTM stores "granted" as true and "denied" as false. */
  default?: boolean;
  update?: boolean;
}

export interface GtmConsentState {
  usedDefault: boolean;
  usedUpdate: boolean;
  wasSetLate: boolean;
  entries: Record<string, ConsentEntry>;
}

export interface OpenOptions {
  /** Inline script placed in <head> before anything else, e.g. a consent snippet. */
  headScript?: string;
}

/**
 * Opens a blank page that has the built GTM Kit core available as `window.GtmKit`.
 *
 * Only two things are allowed onto the network: this page and gtm.js itself. Every other
 * request (tags firing, gtag.js, pixels) is aborted, so running the suite cannot send a
 * single hit to anyone's analytics.
 */
export const openPage = async (page: Page, options: OpenOptions = {}): Promise<string[]> => {
  const blocked: string[] = [];

  await page.route('**/*', (route) => {
    const url = route.request().url();

    if (url === `${ORIGIN}/`) {
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html><head>${
          options.headScript ? `<script>${options.headScript}</script>` : ''
        }<script type="module">import * as GtmKit from '/kit.js'; window.GtmKit = GtmKit; window.__kitReady = true;</script></head><body>conformance</body></html>`
      });
    }

    if (url === `${ORIGIN}/kit.js`) {
      return route.fulfill({ contentType: 'text/javascript', body: readFileSync(KIT_BUNDLE, 'utf8') });
    }

    if (url.startsWith('https://www.googletagmanager.com/gtm.js')) {
      return route.continue();
    }

    blocked.push(url);
    return route.abort();
  });

  await page.goto(`${ORIGIN}/`);
  await page.waitForFunction(() => (window as unknown as { __kitReady?: boolean }).__kitReady === true);
  return blocked;
};

/** Waits until gtm.js has loaded and registered the container. */
export const waitForGtm = async (page: Page, container = CONTAINER): Promise<void> => {
  await page.waitForFunction(
    (id) => {
      const gtm = (window as unknown as { google_tag_manager?: Record<string, unknown> }).google_tag_manager;
      return Boolean(gtm && gtm[id]);
    },
    container,
    { timeout: 30_000 }
  );
  // Let GTM finish draining the dataLayer queue it found on load.
  await page.waitForTimeout(1_000);
};

/** GTM's own record of Consent Mode: what it received and when. */
export const readConsent = (page: Page): Promise<GtmConsentState> =>
  page.evaluate(() => {
    const ics =
      (window as unknown as { google_tag_data?: { ics?: Record<string, unknown> } }).google_tag_data?.ics ?? {};
    return JSON.parse(
      JSON.stringify({
        usedDefault: Boolean(ics.usedDefault),
        usedUpdate: Boolean(ics.usedUpdate),
        wasSetLate: Boolean(ics.wasSetLate),
        entries: ics.entries ?? {}
      })
    );
  });

/**
 * Reads a key from GTM's internal data model. A value only appears here once gtm.js has
 * processed the push that set it, which makes it a direct test of "did GTM see this?".
 */
export const readGtmModel = (page: Page, key: string, container = CONTAINER): Promise<unknown> =>
  page.evaluate(
    ({ id, k }) => {
      const gtm = (
        window as unknown as { google_tag_manager?: Record<string, { dataLayer?: { get(key: string): unknown } }> }
      ).google_tag_manager;
      return gtm?.[id]?.dataLayer?.get(k);
    },
    { id: container, k: key }
  );
