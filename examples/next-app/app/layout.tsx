import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { GtmHeadScript, GtmNoScript } from '@jwiedeman/gtm-kit-next';

import { Navigation } from '../components/navigation';
import { ConsentBanner } from '../components/consent-banner';
import { CONSENT_COOKIE_NAME, parseConsentCookie } from '../lib/consent-cookie';
import { DEFAULT_CONSENT, GTM_CONTAINERS } from '../lib/gtm';
import { createNonce } from '../lib/nonce';
import { AppProviders } from './providers';

import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'React GTM Kit Next.js example',
  description:
    'Demonstrates App Router integration with GTM scripts, route tracking, and Consent Mode toggles using React GTM Kit.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading the cookie makes this layout render per request, so the nonce is fresh each time
  // and the consent defaults reflect what this visitor chose last time (denied on a first visit).
  const stored = cookies().get(CONSENT_COOKIE_NAME)?.value;
  const consentDefaults = parseConsentCookie(stored && decodeURIComponent(stored)) ?? DEFAULT_CONSENT;
  const nonce = createNonce();

  return (
    <html lang="en">
      <head>
        <GtmHeadScript
          containers={GTM_CONTAINERS}
          dataLayerName="nextAppDataLayer"
          scriptAttributes={{ nonce }}
          consentDefaults={consentDefaults}
        />
      </head>
      <body>
        <GtmNoScript containers={GTM_CONTAINERS} dataLayerName="nextAppDataLayer" />
        <AppProviders nonce={nonce}>
          <header className="site-header">
            <h1>React GTM Kit × Next.js</h1>
            <p>Route transitions push page_view events and consent toggles drive Consent Mode updates.</p>
            <Navigation />
          </header>
          <main className="site-main">{children}</main>
          <ConsentBanner />
        </AppProviders>
      </body>
    </html>
  );
}
