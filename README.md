# GTM Kit

**The simplest way to add Google Tag Manager to any JavaScript app.**

Works with React, Vue, Next.js, Nuxt, Svelte, SolidJS, Remix, Astro, or vanilla JavaScript. Pick what you need, ignore the rest.

<!-- Badges: Build & Quality -->

[![CI](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml/badge.svg)](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml)
[![E2E](https://github.com/jwiedeman/GTM-Kit/actions/workflows/e2e.yml/badge.svg)](https://github.com/jwiedeman/GTM-Kit/actions/workflows/e2e.yml)
[![Verified against real gtm.js](https://github.com/jwiedeman/GTM-Kit/actions/workflows/conformance.yml/badge.svg)](conformance/README.md)
[![codecov](https://codecov.io/gh/jwiedeman/GTM-Kit/graph/badge.svg)](https://codecov.io/gh/jwiedeman/GTM-Kit)
![Tests](https://img.shields.io/badge/tests-1094_passed-brightgreen?logo=jest&logoColor=white)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

<!-- Badges: Package Status -->

![core](https://img.shields.io/badge/core-8.6KB-brightgreen?logo=javascript&logoColor=white)
![react](https://img.shields.io/badge/react-11.9KB-61DAFB?logo=react&logoColor=white)
![vue](https://img.shields.io/badge/vue-8.9KB-4FC08D?logo=vuedotjs&logoColor=white)
![next](https://img.shields.io/badge/next-7.3KB-000000?logo=nextdotjs&logoColor=white)
![nuxt](https://img.shields.io/badge/nuxt-8.8KB-00DC82?logo=nuxtdotjs&logoColor=white)

<!-- Badges: More Frameworks -->

![svelte](https://img.shields.io/badge/svelte-10.3KB-FF3E00?logo=svelte&logoColor=white)
![solid](https://img.shields.io/badge/solid-12.8KB-2C4F7C?logo=solid&logoColor=white)
![remix](https://img.shields.io/badge/remix-11.9KB-000000?logo=remix&logoColor=white)
![astro](https://img.shields.io/badge/astro-8.6KB-FF5D01?logo=astro&logoColor=white)

<!-- Badges: npm -->

[![npm version](https://img.shields.io/npm/v/@jwiedeman/gtm-kit.svg)](https://www.npmjs.com/package/@jwiedeman/gtm-kit)
[![npm downloads](https://img.shields.io/npm/dm/@jwiedeman/gtm-kit.svg)](https://www.npmjs.com/package/@jwiedeman/gtm-kit)

<!-- Badges: Meta -->

![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

> **Using Consent Mode on a version before 1.6.1?** Upgrade. Consent signals did not reach
> Google Tag Manager in 1.2.2 and earlier, nor with the `waitForUpdate` or `region` options
> in 1.6.0 and earlier. [Read the advisory](https://jwiedeman.github.io/GTM-Kit/releases/consent-mode-advisory).

## Start Here

Not sure which package you need? Run `npx @jwiedeman/gtm-kit-cli init` in your project: it
detects the framework and prints the install command and setup code.

Coming from `react-gtm-module`? See the [migration guide](docs/how-to/migrations/from-react-gtm-module.md) (before/after code and API mapping).

### Packages

| You use                       | Install                                                                                            | Guide                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Vanilla JS / any framework    | [`@jwiedeman/gtm-kit`](https://www.npmjs.com/package/@jwiedeman/gtm-kit)                           | [README](packages/core/README.md)         |
| React 18+                     | [`@jwiedeman/gtm-kit-react`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-react)               | [README](packages/react-modern/README.md) |
| React 16/17, class components | [`@jwiedeman/gtm-kit-react-legacy`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-react-legacy) | [README](packages/react-legacy/README.md) |
| Next.js                       | [`@jwiedeman/gtm-kit-next`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-next)                 | [README](packages/next/README.md)         |
| Remix                         | [`@jwiedeman/gtm-kit-remix`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-remix)               | [README](packages/remix/README.md)        |
| Vue 3                         | [`@jwiedeman/gtm-kit-vue`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-vue)                   | [README](packages/vue/README.md)          |
| Nuxt 3 / 4                    | [`@jwiedeman/gtm-kit-nuxt`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-nuxt)                 | [README](packages/nuxt/README.md)         |
| Svelte / SvelteKit            | [`@jwiedeman/gtm-kit-svelte`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-svelte)             | [README](packages/svelte/README.md)       |
| SolidJS                       | [`@jwiedeman/gtm-kit-solid`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-solid)               | [README](packages/solid/README.md)        |
| Astro                         | [`@jwiedeman/gtm-kit-astro`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-astro)               | [README](packages/astro/README.md)        |
| Setup CLI                     | [`@jwiedeman/gtm-kit-cli`](https://www.npmjs.com/package/@jwiedeman/gtm-kit-cli)                   | [README](packages/cli/README.md)          |

Every adapter installs the core package for you.

### Documentation

| I want to…                              | Read                                                                                                            |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Get GTM running in five minutes         | [Quick start](QUICKSTART.md)                                                                                    |
| Set up Consent Mode v2 correctly        | [Consent guide](docs/how-to/consent.md), [CMP integration](docs/how-to/cmp-integration.md)                      |
| Server-render GTM, add a CSP nonce      | [SSR and CSP](docs/how-to/ssr.md), [noscript + nonces](docs/how-to/ssr-noscript-csp.md)                         |
| Track GA4 ecommerce events              | [GA4 ecommerce](docs/how-to/ga4-ecommerce.md), [event schema](docs/EVENT_SCHEMA.md)                             |
| Run several containers or a custom host | [Multi-container and custom hosts](docs/how-to/multi-container-custom-hosts.md)                                 |
| Move from another library               | [Migration guides](docs/how-to/migrations/README.md)                                                            |
| Figure out why something is not firing  | [Debugging](docs/how-to/debugging.md), [troubleshooting](docs/how-to/troubleshooting.md), [gotchas](GOTCHAS.md) |
| Look up an error message                | [Error reference](docs/ERROR_REFERENCE.md)                                                                      |
| Browse all of this as a website         | [jwiedeman.github.io/GTM-Kit](https://jwiedeman.github.io/GTM-Kit/)                                             |
| See every function and option           | [API reference](docs/API_REFERENCE.md)                                                                          |

On this page: [Features](#features-at-a-glance) · [Installation](#installation) · [Quick start](#quick-start-5-minutes) · [Consent Mode](#consent-mode-v2) · [Ecommerce](#ecommerce-events-ga4) · [Inspector](#datalayer-inspector) · [Troubleshooting](#troubleshooting) · [Support matrix](#framework-support-matrix)

---

## Features at a Glance

Everything you need for production GTM implementations, out of the box:

### Core Capabilities

| Feature                 | Description                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| **Auto-Queue**          | Counts events pushed before GTM loads and tells you if GTM never arrives.                   |
| **Consent Mode v2**     | Typed Consent Mode v2 signalling with presets for all-granted, all-denied, or mixed states. |
| **StrictMode-Safe**     | No double-fires in React development mode. Handled automatically.                           |
| **SSR/SSG Ready**       | Works with Next.js, Nuxt, Remix, SvelteKit - no hydration mismatches.                       |
| **Multiple Containers** | Load multiple GTM containers with independent configs.                                      |
| **CSP Nonce Support**   | Content Security Policy compatible with nonce injection.                                    |
| **Zero Dependencies**   | Core is about 8.6KB gzipped (`createGtmClient` import, measured). No bloat.                 |

### Consent Mode v2

| Feature              | Description                                                            |
| -------------------- | ---------------------------------------------------------------------- |
| **Granular Updates** | Update individual consent categories without affecting others.         |
| **Partial Updates**  | Only send what changed - `{ analytics_storage: 'granted' }` works.     |
| **Built-in Presets** | `eeaDefault` (all denied), `allGranted`, `analyticsOnly` ready to use. |
| **Region Scoping**   | Apply different defaults per region (EEA countries, US-CA, etc.).      |
| **waitForUpdate**    | Hold tags until explicit consent arrives.                              |
| **CMP Integration**  | Bridge any consent platform with typed helpers.                        |

### Auto-Queue (Early-Event Visibility)

Events pushed before GTM loads are not lost: they sit in the dataLayer and gtm.js processes
all of them, in order, when it loads. Auto-queue does not re-deliver anything. It tells you
how many early events there were and whether GTM ever showed up.

| Feature               | Description                                                    |
| --------------------- | -------------------------------------------------------------- |
| **Early-Event Count** | `bufferedCount` and `onReplay(count)` for pushes before GTM.   |
| **Blocked-GTM Alert** | `onTimeout(count)` when GTM has not started after the timeout. |
| **GTM Detection**     | Detects the `gtm.js` start event.                              |
| **Inline Script**     | Minimal `<head>` script for earliest possible capture.         |
| **Configurable**      | Poll interval, timeout, max buffer size, callbacks.            |
| **Self-Cleaning**     | Removes its interceptor once GTM has started.                  |

### Developer Experience

| Feature                 | Description                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| **TypeScript Native**   | Full type definitions, autocomplete, compile-time safety.                                             |
| **Framework Adapters**  | React hooks, Vue composables, Next.js components, Nuxt module.                                        |
| **CLI Scaffolding**     | `npx @jwiedeman/gtm-kit-cli init` auto-detects framework.                                             |
| **Ecommerce Helpers**   | Typed GA4 ecommerce events (purchase, add_to_cart, etc.).                                             |
| **Custom DataLayer**    | Use any dataLayer name, not just `window.dataLayer`.                                                  |
| **Debug Logging**       | Optional verbose logging for development.                                                             |
| **DataLayer Inspector** | `window.__gtmKit` console helpers — dump, watch, filter events live. Zero-cost tree-shakeable opt-in. |

### Framework-Specific Features

| Framework   | Unique Features                                         |
| ----------- | ------------------------------------------------------- |
| **React**   | Hooks API, StrictMode handling, Context-based state     |
| **Vue**     | Composables, plugin system                              |
| **Next.js** | Server Components, App Router, `useTrackPageViews` hook |
| **Nuxt**    | Client plugin, composables, `useTrackPageViews`         |
| **Svelte**  | Stores, SvelteKit SSR support                           |
| **SolidJS** | Primitives, signals integration                         |
| **Remix**   | Server-rendered scripts, route tracking hook            |
| **Astro**   | View Transitions support, component-based integration   |

---

## Why GTM Kit?

| Problem                               | GTM Kit Solution                   |
| ------------------------------------- | ---------------------------------- |
| "GTM fires twice in React StrictMode" | We handle it. Zero double-fires.   |
| "How do I do Consent Mode v2?"        | One-liner with built-in presets.   |
| "I need multiple GTM containers"      | Pass an array. Done.               |
| "It breaks SSR"                       | Nope. SSR-safe by default.         |
| "The bundle is huge"                  | Core is ~8.6KB gzipped. Zero deps. |

---

## Installation

### The Lazy Way (Recommended)

Just run this command. It auto-detects your framework and sets everything up:

```bash
npx @jwiedeman/gtm-kit-cli init
```

Done. Seriously, that's it.

---

### Manual Installation

If you prefer to install manually, copy-paste the command for your framework:

| Framework         | Command                                                          |
| ----------------- | ---------------------------------------------------------------- |
| **React**         | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-react`        |
| **Vue 3**         | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-vue`          |
| **Next.js**       | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-next`         |
| **Nuxt 3**        | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-nuxt`         |
| **Svelte**        | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-svelte`       |
| **SolidJS**       | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-solid`        |
| **Remix**         | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-remix`        |
| **Astro**         | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-astro`        |
| **Vanilla**       | `npm install @jwiedeman/gtm-kit`                                 |
| **React (class)** | `npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-react-legacy` |

<details>
<summary><strong>Using yarn, pnpm, or bun?</strong></summary>

```bash
# Yarn
yarn add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-react

# pnpm
pnpm add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-react

# Bun
bun add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-react
```

</details>

<details>
<summary><strong>Installing from GitHub (for pre-release or bleeding edge)</strong></summary>

If you want to test unreleased features or use a specific branch/commit:

```bash
# Latest from main branch
npm install github:jwiedeman/GTM-Kit

# Specific version tag
npm install github:jwiedeman/GTM-Kit#v0.1.0

# Specific commit
npm install github:jwiedeman/GTM-Kit#abc1234
```

**Note:** Framework packages (react, vue, etc.) are bundled in the monorepo. For GitHub installs, import from the packages directory or use the npm-published packages for the best experience.

</details>

---

## Quick Start (5 minutes)

### React

```tsx
// Step 1: Wrap your app (usually in index.tsx or App.tsx)
import { GtmProvider } from '@jwiedeman/gtm-kit-react';

function App() {
  return (
    <GtmProvider config={{ containers: 'GTM-XXXXXX' }}>
      <YourApp />
    </GtmProvider>
  );
}
```

```tsx
// Step 2: Push events from any component
import { useGtmPush } from '@jwiedeman/gtm-kit-react';

function BuyButton() {
  const push = useGtmPush();

  const handleClick = () => {
    push({ event: 'purchase', value: 49.99 });
  };

  return <button onClick={handleClick}>Buy Now</button>;
}
```

**That's it.** GTM is now running.

---

### Vue 3

```ts
// Step 1: Add plugin (main.ts)
import { createApp } from 'vue';
import { GtmPlugin } from '@jwiedeman/gtm-kit-vue';
import App from './App.vue';

createApp(App).use(GtmPlugin, { containers: 'GTM-XXXXXX' }).mount('#app');
```

```vue
<!-- Step 2: Push events from any component -->
<script setup>
import { useGtm } from '@jwiedeman/gtm-kit-vue';

const { push } = useGtm();

function handleClick() {
  push({ event: 'purchase', value: 49.99 });
}
</script>

<template>
  <button @click="handleClick">Buy Now</button>
</template>
```

---

### Next.js (App Router)

```tsx
// Step 1: Add to layout (app/layout.tsx)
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

```tsx
// Step 2: Create a client provider (app/providers/gtm.tsx)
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

```tsx
// Step 3: Push events
import { pushEvent } from '@jwiedeman/gtm-kit';

// Use the same client instance
pushEvent(client, 'purchase', { value: 49.99 });
```

---

### Nuxt 3

```ts
// Step 1: Create plugin (plugins/gtm.client.ts)
import { GtmPlugin } from '@jwiedeman/gtm-kit-nuxt';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(GtmPlugin, { containers: 'GTM-XXXXXX' });
});
```

```vue
<!-- Step 2: Push events from any component -->
<script setup>
import { useGtm } from '@jwiedeman/gtm-kit-vue';

const { push } = useGtm();
push({ event: 'page_view' });
</script>
```

---

### Vanilla JavaScript

```ts
import { createGtmClient, pushEvent } from '@jwiedeman/gtm-kit';

// Step 1: Create and initialize
const gtm = createGtmClient({ containers: 'GTM-XXXXXX' });
gtm.init();

// Step 2: Push events
pushEvent(gtm, 'page_view', { page_path: '/' });
pushEvent(gtm, 'purchase', { value: 49.99, currency: 'USD' });
```

Works with Vite, Webpack, esbuild, plain `<script>` tags—anything.

---

## Consent Mode v2

Consent Mode v2 is how Google tags receive the visitor's consent state. GTM Kit sends those signals in the right order. It does not make a site GDPR-compliant; that depends on your banner, legal basis and data handling.

> **`region` takes country codes, not `EEA`.** Google's consent `region` accepts ISO 3166-1 country codes (`DE`) and ISO 3166-2 subdivision codes (`US-CA`). Use the exported `EEA_REGION_CODES` (EU27 + IS, LI, NO), or `UK_CH_REGION_CODES` (`GB`, `CH`) for the UK and Switzerland. Earlier docs showed `region: ['EEA']`, which matches no visitor; GTM Kit now logs a warning if you pass it.

```tsx
// React example
import { GtmProvider, useGtmConsent } from '@jwiedeman/gtm-kit-react';
import { consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';

// Set defaults BEFORE GTM loads (required by Google)
<GtmProvider
  config={{ containers: 'GTM-XXXXXX' }}
  onBeforeInit={(client) => {
    // Deny everything by default for EU users
    client.setConsentDefaults(consentPresets.eeaDefault, { region: [...EEA_REGION_CODES] });
  }}
>
  <App />
</GtmProvider>;

// In your cookie banner
function CookieBanner() {
  const { updateConsent } = useGtmConsent();

  const acceptAll = () => {
    updateConsent({
      ad_storage: 'granted',
      analytics_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
  };

  const rejectAll = () => {
    updateConsent({
      ad_storage: 'denied',
      analytics_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
  };

  return (
    <div>
      <button onClick={acceptAll}>Accept All</button>
      <button onClick={rejectAll}>Reject All</button>
    </div>
  );
}
```

**Built-in presets:**

- `consentPresets.eeaDefault` — All denied (the usual default for visitors who must opt in)
- `consentPresets.allGranted` — All granted
- `consentPresets.analyticsOnly` — Analytics only, no ads

---

## Ecommerce Events (GA4)

```ts
import { pushEcommerce } from '@jwiedeman/gtm-kit';

// Purchase
pushEcommerce(client, 'purchase', {
  transaction_id: 'T-12345',
  value: 120.0,
  currency: 'USD',
  items: [{ item_id: 'SKU-001', item_name: 'Blue T-Shirt', price: 40, quantity: 3 }]
});

// Add to cart
pushEcommerce(client, 'add_to_cart', {
  value: 40.0,
  currency: 'USD',
  items: [{ item_id: 'SKU-001', item_name: 'Blue T-Shirt', price: 40, quantity: 1 }]
});
```

---

## DataLayer Inspector

Debug GTM integrations from the browser console. Import the inspector only in development — it's a separate entry point, so production bundles stay lean.

```ts
// Vite / Next / any bundler with DEV flag
if (import.meta.env.DEV) {
  const { installInspector } = await import('@jwiedeman/gtm-kit/inspector');
  installInspector(client);
}
```

Then, in DevTools:

```js
__gtmKit.dump(); // console.table every dataLayer entry
__gtmKit.status(); // init/ready state, script load times, queue size
__gtmKit.filter(/^view_/); // only events matching a pattern
const stop = __gtmKit.watch(); // stream every future push as it happens
stop(); // detach
__gtmKit.uninstall(); // remove everything
```

Rename the global with `installInspector(client, { globalKey: 'myDebugger' })` if `__gtmKit` clashes with your app. Works with any custom `dataLayerName`.

---

## Common Use Cases

### Multiple GTM Containers

```ts
const client = createGtmClient({
  containers: [{ id: 'GTM-MAIN' }, { id: 'GTM-ADS', queryParams: { gtm_auth: 'abc', gtm_preview: 'env-1' } }]
});
```

### Custom Data Layer Name

```ts
const client = createGtmClient({
  containers: 'GTM-XXXXXX',
  dataLayerName: 'myDataLayer' // Instead of default 'dataLayer'
});
```

### CSP (Content Security Policy) Nonce

```tsx
// Next.js
<GtmHeadScript containers="GTM-XXXXXX" scriptAttributes={{ nonce: serverNonce }} />
```

### Track Page Views (React Router)

```tsx
import { useLocation } from 'react-router-dom';
import { useGtmPush } from '@jwiedeman/gtm-kit-react';
import { useEffect, useRef } from 'react';

function PageTracker() {
  const location = useLocation();
  const push = useGtmPush();
  const lastPath = useRef('');

  useEffect(() => {
    const path = location.pathname + location.search;
    if (path !== lastPath.current) {
      lastPath.current = path;
      push({ event: 'page_view', page_path: path });
    }
  }, [location, push]);

  return null;
}
```

### Track Page Views (Vue Router)

```ts
import { useGtm } from '@jwiedeman/gtm-kit-vue';
import { watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const { push } = useGtm();

watch(
  () => route.fullPath,
  (path) => {
    push({ event: 'page_view', page_path: path });
  }
);
```

---

## API Reference

### Core Client

```ts
import { createGtmClient, pushEvent, pushEcommerce } from '@jwiedeman/gtm-kit';

const client = createGtmClient({
  containers: 'GTM-XXXXXX', // Required: ID or array of IDs
  dataLayerName: 'dataLayer', // Optional: custom name
  host: 'https://www.googletagmanager.com', // Optional: custom host
  scriptAttributes: { nonce: '...' } // Optional: for CSP
});

client.init(); // Start GTM
client.push({ event: 'custom' }); // Push to dataLayer
client.setConsentDefaults(state); // Set consent (before init)
client.updateConsent(state); // Update consent (after user action)
client.teardown(); // Cleanup (for tests)
await client.whenReady(); // Wait for scripts to load
```

### React Hooks

```ts
import {
  useGtm, // Full context { client, push, ... }
  useGtmPush, // Just the push() function
  useGtmConsent, // { setConsentDefaults, updateConsent }
  useGtmClient, // Raw client instance
  useGtmReady // whenReady() function
} from '@jwiedeman/gtm-kit-react';
```

### Vue Composables

```ts
import {
  useGtm, // Full API { client, push, updateConsent, ... }
  useGtmPush, // Just push()
  useGtmConsent // Consent methods
} from '@jwiedeman/gtm-kit-vue';
```

### Next.js Helpers

```ts
import {
  GtmHeadScript, // Server component for <head>
  GtmNoScript, // Server component for noscript fallback
  useTrackPageViews // Auto page tracking hook
} from '@jwiedeman/gtm-kit-next';
```

---

## Package Sizes

| Package                           | Size    | Works with                        |
| --------------------------------- | ------- | --------------------------------- |
| `@jwiedeman/gtm-kit`              | 8.6 KB  | Core; required by every adapter   |
| `@jwiedeman/gtm-kit/inspector`    | 1.1 KB  | Optional dev tool, separate entry |
| `@jwiedeman/gtm-kit-react`        | 11.9 KB | React 18+                         |
| `@jwiedeman/gtm-kit-react-legacy` | 11.8 KB | React 16+ class components        |
| `@jwiedeman/gtm-kit-vue`          | 8.9 KB  | Vue 3.3+                          |
| `@jwiedeman/gtm-kit-next`         | 7.3 KB  | Next.js 13.4+                     |
| `@jwiedeman/gtm-kit-nuxt`         | 8.8 KB  | Nuxt 3 and 4                      |
| `@jwiedeman/gtm-kit-svelte`       | 10.3 KB | Svelte 4 and 5                    |
| `@jwiedeman/gtm-kit-solid`        | 12.8 KB | SolidJS 1                         |
| `@jwiedeman/gtm-kit-remix`        | 11.9 KB | Remix 2                           |
| `@jwiedeman/gtm-kit-astro`        | 8.6 KB  | Astro 3, 4 and 5                  |

Sizes are minified + gzipped for a **full import, including the core package**, as measured by `pnpm size` (size-limit). They are ceilings: bundlers drop what you do not import. CI fails if a package exceeds its budget in `size-limit.config.cjs`.

---

## Troubleshooting

### Quick Diagnostic

**Is GTM loading at all?** Open your browser console and type `dataLayer`. You should see an array.

- **Empty or undefined?** Check your container ID and ensure the provider is wrapping your app
- **Has events?** GTM is working! Check your container configuration in GTM

---

### Troubleshooting Decision Tree

```
Something's not working...
│
├─ "Module not found" error
│   └─ Run: rm -rf node_modules package-lock.json && npm install
│
├─ GTM fires twice (React)
│   └─ This is normal in StrictMode. GTM Kit handles it.
│      Still seeing issues? Ensure only ONE provider at the root.
│
├─ Events not showing in GTM debugger
│   ├─ 1. Type `dataLayer` in console - are events there?
│   │   ├─ Yes → Problem is in GTM, not the library
│   │   └─ No → Check container ID format (GTM-XXXXXX)
│   ├─ 2. Is your container published?
│   │   └─ Preview mode events won't show in analytics
│   └─ 3. Check for ad blockers
│
├─ Consent Mode not working
│   └─ Consent MUST be set BEFORE init:
│      onBeforeInit={(client) => client.setConsentDefaults(...)}
│
├─ TypeScript errors
│   └─ Run: npm i -D @types/react @types/react-dom
│
├─ SSR hydration mismatch
│   └─ Use the framework-specific adapter (Next, Nuxt, Remix)
│
└─ Still stuck?
    └─ Open an issue: github.com/jwiedeman/GTM-Kit/issues
```

---

### Common Issues & Fixes

<details>
<summary><strong>GTM fires twice</strong></summary>

This usually means StrictMode is enabled (React dev mode). **GTM Kit handles this automatically.** If you're still seeing issues:

```tsx
// Verify you're using the provider correctly
<GtmProvider config={{ containers: 'GTM-XXXXXX' }}>{/* Your app - only ONE provider at the root */}</GtmProvider>
```

</details>

<details>
<summary><strong>Events not showing in GTM debugger</strong></summary>

1. Check your container ID (GTM-XXXXXX format)
2. Open browser console, type `dataLayer` - you should see your events
3. Make sure GTM container is published (not just in preview)
4. Disable ad blockers (they often block GTM)
</details>

<details>
<summary><strong>Consent Mode isn't working</strong></summary>

Consent defaults **MUST** be set before `init()`:

```tsx
// ✅ Correct - use onBeforeInit
<GtmProvider
  config={{ containers: 'GTM-XXXXXX' }}
  onBeforeInit={(client) => {
    client.setConsentDefaults(consentPresets.eeaDefault);
  }}
>

// ❌ Wrong - too late, GTM already initialized
useEffect(() => {
  client.setConsentDefaults(...); // This won't work
}, []);
```

</details>

<details>
<summary><strong>Type errors with TypeScript</strong></summary>

Make sure you have the correct types:

```bash
npm install --save-dev @types/react @types/react-dom
```

</details>

<details>
<summary><strong>Module not found</strong></summary>

```bash
# Clear your node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

</details>

<details>
<summary><strong>SSR/Hydration issues</strong></summary>

Use the correct adapter for your framework:

- **Next.js**: Use `@jwiedeman/gtm-kit-next` with `GtmHeadScript` and `GtmNoScript`
- **Nuxt**: Use `@jwiedeman/gtm-kit-nuxt` with `.client.ts` plugin
- **Remix**: Use `@jwiedeman/gtm-kit-remix` with `GtmScripts`
- **SvelteKit**: Wrap GTM in `browser` check

</details>

---

## Debugging & Diagnostics

GTM Kit includes built-in debugging tools to help troubleshoot tracking issues.

### Enable Debug Mode

```ts
const client = createGtmClient({
  containers: 'GTM-XXXXXX',
  debug: true // Enables verbose logging
});
```

When enabled, debug mode logs:

- Client initialization and configuration
- All dataLayer pushes with payload details
- Consent command processing
- Script load timing and status
- Event queue state changes

### Get Diagnostics

Programmatically inspect GTM Kit's internal state:

```ts
const diagnostics = client.getDiagnostics();

console.log(diagnostics);
// {
//   initialized: true,
//   ready: true,
//   dataLayerName: 'dataLayer',
//   dataLayerSize: 12,
//   queueSize: 0,
//   consentCommandsDelivered: 2,
//   containers: ['GTM-XXXXXX'],
//   scriptStates: [{ containerId: 'GTM-XXXXXX', status: 'loaded', loadTimeMs: 234 }],
//   uptimeMs: 45000,
//   debugMode: true
// }
```

### DataLayer Mutation Tracing

When `debug: true`, GTM Kit automatically wraps the dataLayer with a Proxy that logs all mutations:

```
[gtm-kit] dataLayer.push: { event: "page_view", page_path: "/" }
[gtm-kit] dataLayer[5] = { event: "purchase", value: 99.99 }
```

This helps identify:

- Events pushed by your code vs. GTM's internal events
- Unexpected mutations from third-party scripts
- Order of events during complex flows

### Event Queue Visualization

In debug mode, the event queue state is logged when events are queued before GTM loads:

```
[Queue Visualization] Event queued
  Queue length: 3
  Entries:
    1. page_view
    2. consent:default
    3. add_to_cart [ecommerce]
```

### React: Check Initialization Status

```tsx
import { useGtmInitialized, useGtmError } from '@jwiedeman/gtm-kit-react';

function DebugPanel() {
  const initialized = useGtmInitialized();
  const { hasError, errorMessage, failedScripts } = useGtmError();

  return (
    <div>
      <p>GTM Initialized: {initialized ? 'Yes' : 'No'}</p>
      {hasError && <p>Error: {errorMessage}</p>}
    </div>
  );
}
```

---

## Framework Support Matrix

| Framework     | Package                           | Status    | Min Version | Tests                                                                   | Coverage                                                        | Size                                                     |
| ------------- | --------------------------------- | --------- | ----------- | ----------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| Vanilla JS    | `@jwiedeman/gtm-kit`              | ✅ Stable | ES2018+     | ![626 tests](https://img.shields.io/badge/tests-626_passed-brightgreen) | ![96%](https://img.shields.io/badge/coverage-96%25-brightgreen) | ![8.6KB](https://img.shields.io/badge/gzip-8.6KB-blue)   |
| React (hooks) | `@jwiedeman/gtm-kit-react`        | ✅ Stable | 18+         | ![55 tests](https://img.shields.io/badge/tests-55_passed-brightgreen)   | ![93%](https://img.shields.io/badge/coverage-93%25-brightgreen) | ![11.9KB](https://img.shields.io/badge/gzip-11.9KB-blue) |
| React (class) | `@jwiedeman/gtm-kit-react-legacy` | ✅ Stable | 16.0+       | ![6 tests](https://img.shields.io/badge/tests-6_passed-brightgreen)     | ![98%](https://img.shields.io/badge/coverage-98%25-brightgreen) | ![11.8KB](https://img.shields.io/badge/gzip-11.8KB-blue) |
| Next.js       | `@jwiedeman/gtm-kit-next`         | ✅ Stable | 13.4+       | ![25 tests](https://img.shields.io/badge/tests-25_passed-brightgreen)   | ![88%](https://img.shields.io/badge/coverage-88%25-green)       | ![7.3KB](https://img.shields.io/badge/gzip-7.3KB-blue)   |
| Vue 3         | `@jwiedeman/gtm-kit-vue`          | ✅ Stable | 3.3+        | ![57 tests](https://img.shields.io/badge/tests-57_passed-brightgreen)   | ![94%](https://img.shields.io/badge/coverage-94%25-brightgreen) | ![8.9KB](https://img.shields.io/badge/gzip-8.9KB-blue)   |
| Nuxt 3 / 4    | `@jwiedeman/gtm-kit-nuxt`         | ✅ Stable | 3.0+        | ![14 tests](https://img.shields.io/badge/tests-14_passed-brightgreen)   | ![83%](https://img.shields.io/badge/coverage-83%25-green)       | ![8.8KB](https://img.shields.io/badge/gzip-8.8KB-blue)   |
| Svelte        | `@jwiedeman/gtm-kit-svelte`       | ✅ Stable | 4.0+        | ![19 tests](https://img.shields.io/badge/tests-19_passed-brightgreen)   | ![81%](https://img.shields.io/badge/coverage-81%25-green)       | ![10.3KB](https://img.shields.io/badge/gzip-10.3KB-blue) |
| SolidJS       | `@jwiedeman/gtm-kit-solid`        | ✅ Stable | 1.0+        | ![22 tests](https://img.shields.io/badge/tests-22_passed-brightgreen)   | ![85%](https://img.shields.io/badge/coverage-85%25-green)       | ![12.8KB](https://img.shields.io/badge/gzip-12.8KB-blue) |
| Remix         | `@jwiedeman/gtm-kit-remix`        | ✅ Stable | 2.0+        | ![41 tests](https://img.shields.io/badge/tests-41_passed-brightgreen)   | ![91%](https://img.shields.io/badge/coverage-91%25-brightgreen) | ![11.9KB](https://img.shields.io/badge/gzip-11.9KB-blue) |
| Astro         | `@jwiedeman/gtm-kit-astro`        | ✅ Stable | 3.0+        | ![71 tests](https://img.shields.io/badge/tests-71_passed-brightgreen)   | ![86%](https://img.shields.io/badge/coverage-86%25-green)       | ![8.6KB](https://img.shields.io/badge/gzip-8.6KB-blue)   |
| CLI           | `@jwiedeman/gtm-kit-cli`          | ✅ Stable | Node 18+    | ![158 tests](https://img.shields.io/badge/tests-158_passed-brightgreen) | ![95%](https://img.shields.io/badge/coverage-95%25-brightgreen) | ![0KB](https://img.shields.io/badge/runtime-0KB-blue)    |

**Total: 1,072 unit tests across 11 packages**, plus 98 end-to-end tests across the example apps

---

## Examples

Working example apps for each framework:

```bash
git clone https://github.com/jwiedeman/GTM-Kit.git
cd GTM-Kit

# Install dependencies
pnpm install

# Run any example
pnpm --filter vanilla-csr dev
pnpm --filter react-strict-mode dev
pnpm --filter vue-app dev
pnpm --filter next-app dev
pnpm --filter nuxt-app dev
```

---

## Contributing

```bash
# Setup
pnpm install

# Run all tests
pnpm test

# Run E2E tests
pnpm e2e:test

# Build all packages
pnpm build

# Lint
pnpm lint
```

See [CONTRIBUTING.md](./docs/governance/contributing.md) for more details.

---

## License

MIT — use it however you want.
