# @jwiedeman/gtm-kit-nuxt

[![CI](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml/badge.svg)](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml)
[![Coverage](https://codecov.io/gh/jwiedeman/GTM-Kit/graph/badge.svg?flag=nuxt)](https://codecov.io/gh/jwiedeman/GTM-Kit)
[![npm version](https://img.shields.io/npm/v/@jwiedeman/gtm-kit-nuxt.svg)](https://www.npmjs.com/package/@jwiedeman/gtm-kit-nuxt)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/@jwiedeman/gtm-kit-nuxt)](https://bundlephobia.com/package/@jwiedeman/gtm-kit-nuxt)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Nuxt 3](https://img.shields.io/badge/Nuxt-3.0+-00DC82.svg?logo=nuxt.js)](https://nuxt.com/)

**Google Tag Manager for Nuxt 3 and 4. Client plugin, composables, page-view tracking.**

The Nuxt adapter for GTM Kit - a client plugin plus composables, with page-view tracking and SSR support.

---

## Installation

```bash
npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-nuxt
```

```bash
yarn add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-nuxt
```

```bash
pnpm add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-nuxt
```

---

## Quick Start

### Step 1: Create Plugin

```ts
// plugins/gtm.client.ts
import { GtmPlugin } from '@jwiedeman/gtm-kit-nuxt';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(GtmPlugin, { containers: 'GTM-XXXXXX' });
});
```

### Step 2: Push Events

```vue
<script setup>
import { useGtm } from '@jwiedeman/gtm-kit-vue';

const { push } = useGtm();

push({ event: 'page_view' });
</script>
```

**That's it!** GTM is running. Add page-view tracking with `useTrackPageViews` (below).

---

## Features

| Feature                | Description                         |
| ---------------------- | ----------------------------------- |
| **Nuxt Plugin**        | A client plugin for Nuxt 3 and 4    |
| **Auto Page Tracking** | Tracks route changes automatically  |
| **SSR Support**        | Server-side rendering compatible    |
| **Composables**        | Uses Vue composables under the hood |
| **TypeScript**         | Full type definitions included      |
| **Consent Mode v2**    | Consent Mode v2 support             |

---

## Plugin Configuration

```ts
// plugins/gtm.client.ts
import { GtmPlugin } from '@jwiedeman/gtm-kit-nuxt';
import { consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(GtmPlugin, {
    containers: 'GTM-XXXXXX',
    dataLayerName: 'dataLayer',
    onBeforeInit: (client) => {
      // Set consent defaults for EU
      client.setConsentDefaults(consentPresets.eeaDefault, { region: [...EEA_REGION_CODES] });
    }
  });
});
```

---

## Available Composables

All composables from `@jwiedeman/gtm-kit-vue` are available:

### `useGtm()`

```vue
<script setup>
import { useGtm } from '@jwiedeman/gtm-kit-vue';

const { push, updateConsent } = useGtm();
</script>
```

### `useGtmPush()`

```vue
<script setup>
import { useGtmPush } from '@jwiedeman/gtm-kit-vue';

const push = useGtmPush();

push({ event: 'purchase', value: 99.99 });
</script>
```

### `useGtmConsent()`

```vue
<script setup>
import { useGtmConsent } from '@jwiedeman/gtm-kit-vue';

const { updateConsent } = useGtmConsent();
</script>
```

---

## Page Tracking

Page views are not tracked until you ask for them. Call `useTrackPageViews` once, in `app.vue`
or a layout:

```vue
<script setup>
import { useTrackPageViews } from '@jwiedeman/gtm-kit-nuxt';

// Sends page_view on first load and on each client-side navigation, with the new page's
// path and title. Hash-only changes are ignored.
useTrackPageViews({ route: useRoute() });
</script>
```

If you need fully custom page tracking instead:

```vue
<script setup>
import { useGtm } from '@jwiedeman/gtm-kit-vue';
import { useRoute } from 'vue-router';
import { watch } from 'vue';

const route = useRoute();
const { push } = useGtm();

// Custom page tracking with additional data
watch(
  () => route.fullPath,
  (path) => {
    push({
      event: 'page_view',
      page_path: path,
      page_title: document.title,
      user_type: 'logged_in' // custom data
    });
  }
);
</script>
```

---

## Consent Mode v2

```ts
// plugins/gtm.client.ts
import { GtmPlugin } from '@jwiedeman/gtm-kit-nuxt';
import { consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(GtmPlugin, {
    containers: 'GTM-XXXXXX',
    onBeforeInit: (client) => {
      // Deny all by default for EU users
      client.setConsentDefaults(consentPresets.eeaDefault, { region: [...EEA_REGION_CODES] });
    }
  });
});
```

```vue
<!-- components/CookieBanner.vue -->
<script setup>
import { useGtmConsent } from '@jwiedeman/gtm-kit-vue';
import { consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';

const { updateConsent } = useGtmConsent();

// Accept all tracking
const acceptAll = () => updateConsent(consentPresets.allGranted);

// Reject all tracking
const rejectAll = () => updateConsent(consentPresets.eeaDefault);

// Analytics only (mixed consent)
const analyticsOnly = () => updateConsent(consentPresets.analyticsOnly);

// Partial update - only change specific categories
const customChoice = () =>
  updateConsent({
    analytics_storage: 'granted',
    ad_storage: 'denied'
  });
</script>

<template>
  <div class="cookie-banner">
    <button @click="acceptAll">Accept All</button>
    <button @click="rejectAll">Reject All</button>
    <button @click="analyticsOnly">Analytics Only</button>
  </div>
</template>
```

**Granular Updates** - Update individual categories without affecting others:

```vue
<script setup>
const { updateConsent } = useGtmConsent();

// User later opts into ads from settings page
const enableAds = () =>
  updateConsent({
    ad_storage: 'granted',
    ad_user_data: 'granted'
  });
// analytics_storage and ad_personalization remain unchanged
</script>
```

---

## SSR Considerations

The plugin file is named `gtm.client.ts` (note the `.client` suffix) to ensure it only runs on the client side. GTM requires a browser environment.

For noscript fallback (SEO), you can add this to your `app.vue`:

```vue
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>

  <!-- GTM noscript fallback -->
  <noscript>
    <iframe
      src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXX"
      height="0"
      width="0"
      style="display:none;visibility:hidden"
    ></iframe>
  </noscript>
</template>
```

---

## Multiple Containers

```ts
// plugins/gtm.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(GtmPlugin, {
    containers: [{ id: 'GTM-MAIN' }, { id: 'GTM-ADS', queryParams: { gtm_auth: 'abc', gtm_preview: 'env-1' } }]
  });
});
```

---

## Runtime Config

You can use Nuxt runtime config for the GTM ID:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      gtmId: process.env.GTM_ID || 'GTM-XXXXXX'
    }
  }
});
```

```ts
// plugins/gtm.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();

  nuxtApp.vueApp.use(GtmPlugin, {
    containers: config.public.gtmId
  });
});
```

---

## Requirements

- Nuxt 3.0+
- Vue 3.3+
- `@jwiedeman/gtm-kit` (installed automatically as a dependency)

---

## Documentation

- [Quick start](https://github.com/jwiedeman/GTM-Kit/blob/main/QUICKSTART.md)
- [Consent Mode v2](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/consent.md)
- [SSR and CSP](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/ssr.md)
- [Migrating from vue-gtm](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/migrations/from-vue-gtm.md)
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
- **Vue 3**: [@jwiedeman/gtm-kit-vue](https://www.npmjs.com/package/@jwiedeman/gtm-kit-vue)

---

## Support

**Have a question, found a bug, or need help?**

[Open an issue on GitHub](https://github.com/jwiedeman/GTM-Kit/issues) — we're actively maintaining this project and respond quickly.

---

## License

MIT
