# @jwiedeman/gtm-kit-next

[![CI](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml/badge.svg)](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml)
[![Coverage](https://codecov.io/gh/jwiedeman/GTM-Kit/graph/badge.svg?flag=next)](https://codecov.io/gh/jwiedeman/GTM-Kit)
[![npm version](https://img.shields.io/npm/v/@jwiedeman/gtm-kit-next.svg)](https://www.npmjs.com/package/@jwiedeman/gtm-kit-next)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/@jwiedeman/gtm-kit-next)](https://bundlephobia.com/package/@jwiedeman/gtm-kit-next)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-13.4+-000000.svg?logo=next.js)](https://nextjs.org/)

**Next.js App Router components for Google Tag Manager. Server components ready.**

The Next.js adapter for GTM Kit - provides server components and route tracking hooks.

---

## Installation

```bash
npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-next
```

```bash
yarn add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-next
```

```bash
pnpm add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-next
```

---

## Quick Start

### Step 1: Add to Layout

```tsx
// app/layout.tsx
import { GtmHeadScript, GtmNoScript } from '@jwiedeman/gtm-kit-next';

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <GtmHeadScript containers="GTM-XXXXXX" />
      </head>
      <body>
        <GtmNoScript containers="GTM-XXXXXX" />
        {children}
      </body>
    </html>
  );
}
```

### Step 2: Create Client Provider

```tsx
// app/providers/gtm.tsx
'use client';
import { createGtmClient } from '@jwiedeman/gtm-kit';
import { useTrackPageViews } from '@jwiedeman/gtm-kit-next';

const client = createGtmClient({ containers: 'GTM-XXXXXX' });
client.init();

export function GtmProvider({ children }) {
  useTrackPageViews({ client }); // Auto-tracks route changes
  return children;
}
```

### Step 3: Push Events

```tsx
'use client';
import { pushEvent } from '@jwiedeman/gtm-kit';

// In any client component
function BuyButton({ client }) {
  return <button onClick={() => pushEvent(client, 'purchase', { value: 49.99 })}>Buy Now</button>;
}
```

---

## Features

| Feature                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| **Server Components**  | `GtmHeadScript` and `GtmNoScript` are server components |
| **App Router**         | Built for Next.js 13.4+ App Router                      |
| **Auto Page Tracking** | `useTrackPageViews` hook for route changes              |
| **CSP Support**        | Nonce support for Content Security Policy               |
| **TypeScript**         | Full type definitions included                          |
| **Lightweight**        | Only what you need for Next.js                          |

---

## Server Components

### `<GtmHeadScript />`

Renders the GTM script tag. Place in your `<head>`.

```tsx
import { GtmHeadScript } from '@jwiedeman/gtm-kit-next';

<GtmHeadScript
  containers="GTM-XXXXXX"
  scriptAttributes={{ nonce: 'your-csp-nonce' }} // Optional
/>;
```

### `<GtmNoScript />`

Renders the noscript fallback iframe. Place at the start of `<body>`.

```tsx
import { GtmNoScript } from '@jwiedeman/gtm-kit-next';

<GtmNoScript containers="GTM-XXXXXX" />;
```

---

## Client Hooks

### `useTrackPageViews()`

Automatically tracks page views on route changes.

```tsx
'use client';
import { useTrackPageViews } from '@jwiedeman/gtm-kit-next';

export function GtmProvider({ children, client }) {
  useTrackPageViews({ client });
  return children;
}
```

---

## Full Setup Example

### 1. Root Layout

```tsx
// app/layout.tsx
import { GtmHeadScript, GtmNoScript } from '@jwiedeman/gtm-kit-next';
import { GtmProvider } from './providers/gtm';

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <GtmHeadScript containers="GTM-XXXXXX" />
      </head>
      <body>
        <GtmNoScript containers="GTM-XXXXXX" />
        <GtmProvider>{children}</GtmProvider>
      </body>
    </html>
  );
}
```

### 2. GTM Provider

```tsx
// app/providers/gtm.tsx
'use client';
import { createGtmClient } from '@jwiedeman/gtm-kit';
import { useTrackPageViews } from '@jwiedeman/gtm-kit-next';
import { createContext, useContext } from 'react';

const client = createGtmClient({ containers: 'GTM-XXXXXX' });
client.init();

const GtmContext = createContext(client);

export function GtmProvider({ children }) {
  useTrackPageViews({ client });
  return <GtmContext.Provider value={client}>{children}</GtmContext.Provider>;
}

export function useGtmClient() {
  return useContext(GtmContext);
}
```

### 3. Use in Components

```tsx
// app/components/BuyButton.tsx
'use client';
import { pushEvent } from '@jwiedeman/gtm-kit';
import { useGtmClient } from '../providers/gtm';

export function BuyButton() {
  const client = useGtmClient();

  return <button onClick={() => pushEvent(client, 'purchase', { value: 49.99 })}>Buy Now</button>;
}
```

---

## Consent Mode v2

**If you render GTM with `<GtmHeadScript>`**, set the defaults on that component. The GTM
script starts loading while the HTML is parsed; anything you set from client code runs after
hydration, which can be too late.

```tsx
// app/layout.tsx
import { GtmHeadScript } from '@jwiedeman/gtm-kit-next';
import { consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';

<head>
  <GtmHeadScript
    containers="GTM-XXXXXX"
    consentDefaults={consentPresets.eeaDefault}
    consentDefaultsOptions={{ region: [...EEA_REGION_CODES], waitForUpdate: 500 }}
  />
</head>;
```

**If the client loads GTM itself** (no `<GtmHeadScript>`), set defaults before `init()`:

```tsx
// app/providers/gtm.tsx
'use client';
import { createGtmClient, consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';
import { useTrackPageViews } from '@jwiedeman/gtm-kit-next';

const client = createGtmClient({ containers: 'GTM-XXXXXX' });

// Set consent defaults BEFORE init
client.setConsentDefaults(consentPresets.eeaDefault, { region: [...EEA_REGION_CODES] });
client.init();

export function GtmProvider({ children }) {
  useTrackPageViews({ client });
  return children;
}

// Export for consent updates
export { client };
```

```tsx
// app/components/CookieBanner.tsx
'use client';
import { client } from '../providers/gtm';
import { consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';

export function CookieBanner() {
  // Accept all tracking
  const acceptAll = () => client.updateConsent(consentPresets.allGranted);

  // Reject all tracking
  const rejectAll = () => client.updateConsent(consentPresets.eeaDefault);

  // Analytics only (mixed consent)
  const analyticsOnly = () => client.updateConsent(consentPresets.analyticsOnly);

  // Partial update - only change specific categories
  const customChoice = () =>
    client.updateConsent({
      analytics_storage: 'granted',
      ad_storage: 'denied'
    });

  return (
    <div>
      <button onClick={acceptAll}>Accept All</button>
      <button onClick={rejectAll}>Reject All</button>
      <button onClick={analyticsOnly}>Analytics Only</button>
    </div>
  );
}
```

**Granular Updates** - Update individual categories without affecting others:

```tsx
// User later changes ad preferences from settings page
client.updateConsent({ ad_storage: 'granted', ad_user_data: 'granted' });
// analytics_storage and ad_personalization remain unchanged
```

---

## CSP (Content Security Policy)

For strict CSP configurations, pass a nonce:

```tsx
// app/layout.tsx
import { headers } from 'next/headers';
import { GtmHeadScript, GtmNoScript } from '@jwiedeman/gtm-kit-next';

// headers() is async from Next.js 15. On Next.js 13 and 14, drop the two `async`/`await`.
export default async function RootLayout({ children }) {
  const nonce = (await headers()).get('x-nonce') || '';

  return (
    <html>
      <head>
        <GtmHeadScript containers="GTM-XXXXXX" scriptAttributes={{ nonce }} />
      </head>
      <body>
        <GtmNoScript containers="GTM-XXXXXX" />
        {children}
      </body>
    </html>
  );
}
```

---

## Multiple Containers

```tsx
<GtmHeadScript
  containers={[{ id: 'GTM-MAIN' }, { id: 'GTM-ADS', queryParams: { gtm_auth: 'abc', gtm_preview: 'env-1' } }]}
/>
```

---

## Pages Router (Legacy)

For Next.js Pages Router, use `@jwiedeman/gtm-kit-react` instead:

```tsx
// pages/_app.tsx
import { GtmProvider } from '@jwiedeman/gtm-kit-react';

export default function App({ Component, pageProps }) {
  return (
    <GtmProvider config={{ containers: 'GTM-XXXXXX' }}>
      <Component {...pageProps} />
    </GtmProvider>
  );
}
```

---

## Requirements

- Next.js 13.4+ (App Router)
- React 18+
- `@jwiedeman/gtm-kit` (installed automatically as a dependency)

---

## Documentation

- [Quick start](https://github.com/jwiedeman/GTM-Kit/blob/main/QUICKSTART.md)
- [Consent Mode v2](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/consent.md)
- [SSR and CSP](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/ssr.md)
- [Migrating from @next/third-parties](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/migrations/from-next-third-parties.md)
- [GA4 ecommerce events](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/ga4-ecommerce.md)
- [Debugging](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/debugging.md)
- [Troubleshooting and FAQ](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/troubleshooting.md)
- [Framework gotchas](https://github.com/jwiedeman/GTM-Kit/blob/main/GOTCHAS.md)
- [Error reference](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/ERROR_REFERENCE.md)
- [API reference](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/API_REFERENCE.md)
- [All packages and guides](https://github.com/jwiedeman/GTM-Kit#start-here)

---

## Related Packages

- **Core**: [@jwiedeman/gtm-kit](https://www.npmjs.com/package/@jwiedeman/gtm-kit) (required)
- **React**: [@jwiedeman/gtm-kit-react](https://www.npmjs.com/package/@jwiedeman/gtm-kit-react)

---

## Support

**Have a question, found a bug, or need help?**

[Open an issue on GitHub](https://github.com/jwiedeman/GTM-Kit/issues) — we're actively maintaining this project and respond quickly.

---

## License

MIT
