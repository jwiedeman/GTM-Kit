# @jwiedeman/gtm-kit-astro

[![CI](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml/badge.svg)](https://github.com/jwiedeman/GTM-Kit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@jwiedeman/gtm-kit-astro.svg)](https://www.npmjs.com/package/@jwiedeman/gtm-kit-astro)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/@jwiedeman/gtm-kit-astro)](https://bundlephobia.com/package/@jwiedeman/gtm-kit-astro)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Astro](https://img.shields.io/badge/Astro-3.0+-BC52EE.svg?logo=astro)](https://astro.build/)

**Astro components and helpers for Google Tag Manager. Supports View Transitions API.**

The Astro integration for GTM Kit - includes ready-to-use components and client-side helpers for page tracking.

---

## Installation

```bash
npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-astro
```

```bash
yarn add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-astro
```

```bash
pnpm add @jwiedeman/gtm-kit @jwiedeman/gtm-kit-astro
```

---

## Quick Start

### Option 1: Render GTM in your layout (Recommended)

Generate the GTM snippet and the noscript fallback at build time and place them in your base
layout. Setting `consentDefaults` here puts the Consent Mode defaults in the page ahead of the
GTM snippet, which is the only place they are guaranteed to apply before any tag fires.

```astro
---
// src/layouts/Layout.astro
import { generateGtmScript, generateNoscriptTags } from '@jwiedeman/gtm-kit-astro/components';
import { consentPresets } from '@jwiedeman/gtm-kit-astro';

const containers = 'GTM-XXXXXX';
const gtmScript = generateGtmScript({
  containers,
  // Optional. Omit if you do not use Consent Mode.
  consentDefaults: consentPresets.eeaDefault,
  consentDefaultsOptions: { waitForUpdate: 500 }
});
const noscriptTags = generateNoscriptTags({ containers });
---

<html>
  <head>
    <script is:inline set:html={gtmScript} />
  </head>
  <body>
    {
      noscriptTags.map((tag) => (
        <noscript>
          <iframe src={tag.src} {...tag.attributes} />
        </noscript>
      ))
    }
    <slot />
  </body>
</html>
```

> Earlier versions of this README showed `<GtmHead />`, `<GtmScript />` and `<GtmNoScript />`
> components. They were never included in the published package; use the helpers above.

### Option 2: Client-Side API

For programmatic control:

```astro
---
// src/layouts/Layout.astro
---
<html>
  <head>
    <!-- Your head content -->
  </head>
  <body>
    <slot />
    <script>
      import { initGtm, push, setupPageTracking } from '@jwiedeman/gtm-kit-astro';

      initGtm({ containers: 'GTM-XXXXXX' });
      setupPageTracking();

      // Push custom events
      push({ event: 'page_loaded', page_type: 'home' });
    </script>
  </body>
</html>
```

---

## Features

| Feature              | Description                                               |
| -------------------- | --------------------------------------------------------- |
| **View Transitions** | Automatic page tracking with Astro's View Transitions API |
| **Zero Config**      | Works out of the box with sensible defaults               |
| **Astro 3, 4, 5**    | Compatible with all modern Astro versions                 |
| **TypeScript**       | Full type definitions included                            |
| **Consent Mode v2**  | Consent Mode v2 support                                   |
| **SSR Safe**         | Works with static and SSR modes                           |

---

## Build-Time Helpers

Import these from `@jwiedeman/gtm-kit-astro/components` in a layout's frontmatter.

### `generateGtmScript(config)`

Returns the inline GTM snippet as a string, one per container.

| Option                   | Description                                                  |
| ------------------------ | ------------------------------------------------------------ |
| `containers`             | Container ID, or an array of IDs / `{ id, queryParams }`.    |
| `dataLayerName`          | Custom dataLayer name. Default `dataLayer`.                  |
| `host`                   | Custom GTM host, for server-side tagging.                    |
| `defaultQueryParams`     | Query parameters added to every container (e.g. `gtm_auth`). |
| `consentDefaults`        | Consent Mode defaults, emitted ahead of the snippet.         |
| `consentDefaultsOptions` | `region` and `waitForUpdate` for `consentDefaults`.          |

### `generateNoscriptTags(config)`

Returns `{ id, src, attributes }` for each container's noscript iframe. Takes the same
`containers`, `host`, `defaultQueryParams` and `dataLayerName`, plus `iframeAttributes`.

---

## Client-Side API

### `initGtm(options)`

Initialize GTM on the client side.

```typescript
import { initGtm } from '@jwiedeman/gtm-kit-astro';

initGtm({
  containers: 'GTM-XXXXXX',
  dataLayerName: 'dataLayer'
});
```

### `push(data)`

Push data to the dataLayer.

```typescript
import { push } from '@jwiedeman/gtm-kit-astro';

push({ event: 'button_click', button_id: 'cta-main' });
```

### `setupPageTracking(options)`

Set up automatic page view tracking. Works with Astro's View Transitions.

```typescript
import { setupPageTracking } from '@jwiedeman/gtm-kit-astro';

setupPageTracking({
  eventName: 'page_view' // Optional, defaults to 'page_view'
});
```

### `setupViewTransitions(options)`

Alias for `setupPageTracking`. Sets up tracking for View Transitions API.

```typescript
import { setupViewTransitions } from '@jwiedeman/gtm-kit-astro';

setupViewTransitions({ eventName: 'virtual_page_view' });
```

### `trackPageView(options)`

Manually track a page view.

```typescript
import { trackPageView } from '@jwiedeman/gtm-kit-astro';

trackPageView({
  eventName: 'page_view',
  includeQueryParams: false,
  additionalData: { page_title: 'Custom Title' }
});
```

---

## Consent Mode v2

### Setting Default Consent

Set the defaults where the GTM snippet is generated, so they are in the page before GTM loads:

```astro
---
import { generateGtmScript } from '@jwiedeman/gtm-kit-astro/components';

const gtmScript = generateGtmScript({
  containers: 'GTM-XXXXXX',
  consentDefaults: {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  },
  consentDefaultsOptions: { waitForUpdate: 500 }
});
---

<script is:inline set:html={gtmScript} />
```

### Updating Consent After User Choice

```typescript
import { updateConsent } from '@jwiedeman/gtm-kit-astro';

// User accepts analytics
updateConsent({
  analytics_storage: 'granted'
});

// User accepts all
updateConsent({
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
  analytics_storage: 'granted'
});
```

---

## View Transitions Integration

Render GTM in the layout as in the Quick Start, then start page tracking from a client script.
`setupPageTracking()` sends the first page view and one for every View Transitions navigation.

```astro
---
import { generateGtmScript } from '@jwiedeman/gtm-kit-astro/components';
import { ViewTransitions } from 'astro:transitions';

const gtmScript = generateGtmScript({ containers: 'GTM-XXXXXX' });
---

<html>
  <head>
    <ViewTransitions />
    <script is:inline set:html={gtmScript} />
  </head>
  <body>
    <slot />
    <script>
      import { initGtm, setupPageTracking } from '@jwiedeman/gtm-kit-astro';

      // Attaches to the GTM already loaded by the snippet above; it is not loaded twice.
      initGtm({ containers: 'GTM-XXXXXX' });
      setupPageTracking();
    </script>
  </body>
</html>
```

Page views are tracked on:

- Initial page load
- Client-side navigation via View Transitions
- Browser back/forward navigation

---

## Multiple Containers

```astro
---
const gtmScript = generateGtmScript({ containers: ['GTM-XXXXXX', 'GTM-YYYYYY'] });
const noscriptTags = generateNoscriptTags({ containers: ['GTM-XXXXXX', 'GTM-YYYYYY'] });
---
```

---

## CSP (Content Security Policy)

The snippet is an inline script, so give its element your nonce:

```astro
<script is:inline nonce={nonce} set:html={gtmScript} />
```

---

## Island Architecture Compatibility

GTM Kit is fully compatible with Astro's [island architecture](https://docs.astro.build/en/concepts/islands/) (partial hydration). Here's how it works:

### How GTM Integrates with Islands

```
┌─────────────────────────────────────────────────────────┐
│                    Static HTML Shell                     │
│  ┌─────────────────────────────────────────────────┐    │
│  │ <head>                                          │    │
│  │   GTM snippet ← rendered into the layout       │    │
│  └─────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────┐    │
│  │ <body>                                          │    │
│  │   ┌───────────────┐   ┌───────────────────┐    │    │
│  │   │ Static Content│   │ 🏝️ Interactive   │    │    │
│  │   │               │   │    Island         │    │    │
│  │   │               │   │                   │    │    │
│  │   │               │   │  push({ event })  │→ dataLayer
│  │   └───────────────┘   └───────────────────┘    │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### Key Concepts

1. **GTM loads globally**: The snippet from `generateGtmScript()` is part of the static HTML shell. This means GTM is available to all islands without re-initialization.

2. **Islands can push events**: Any hydrated island (React, Vue, Svelte, etc.) can import and use the `push()` function to send events.

3. **No hydration mismatch**: Since GTM initialization happens in a `<script>` tag (not a component), there's no hydration mismatch concern.

4. **View Transitions work**: Page tracking integrates seamlessly with Astro's View Transitions for SPA-like navigation.

### Using GTM in Framework Islands

#### React Island

```tsx
// src/components/AddToCart.tsx
import { push } from '@jwiedeman/gtm-kit-astro';

export default function AddToCart({ product }) {
  const handleClick = () => {
    push({
      event: 'add_to_cart',
      ecommerce: {
        items: [
          {
            item_id: product.id,
            item_name: product.name,
            price: product.price
          }
        ]
      }
    });
  };

  return <button onClick={handleClick}>Add to Cart</button>;
}
```

```astro
---
// src/pages/product.astro
import { generateGtmScript } from '@jwiedeman/gtm-kit-astro/components';
import AddToCart from '../components/AddToCart';

const gtmScript = generateGtmScript({ containers: 'GTM-XXXXXX' });
---
<html>
  <head>
    <script is:inline set:html={gtmScript} />
  </head>
  <body>
    <h1>Product Page</h1>
    <!-- Static content -->
    <p>Product description...</p>

    <!-- Interactive island -->
    <AddToCart client:load product={{ id: 'SKU-001', name: 'Widget', price: 29.99 }} />
  </body>
</html>
```

#### Vue Island

```vue
<!-- src/components/NewsletterForm.vue -->
<script setup>
import { push } from '@jwiedeman/gtm-kit-astro';

const handleSubmit = () => {
  push({ event: 'newsletter_signup', method: 'footer_form' });
};
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <input type="email" placeholder="Email" />
    <button type="submit">Subscribe</button>
  </form>
</template>
```

#### Svelte Island

```svelte
<!-- src/components/VideoPlayer.svelte -->
<script>
  import { push } from '@jwiedeman/gtm-kit-astro';

  export let videoId;

  function onPlay() {
    push({ event: 'video_start', video_id: videoId });
  }
</script>

<video on:play={onPlay}>
  <source src="/videos/{videoId}.mp4" />
</video>
```

### Hydration Directive Impact

Different Astro hydration directives affect when your island can push events:

| Directive        | When GTM Events Work                             |
| ---------------- | ------------------------------------------------ |
| `client:load`    | Immediately after page load                      |
| `client:idle`    | After page is interactive (requestIdleCallback)  |
| `client:visible` | When island scrolls into viewport                |
| `client:media`   | When media query matches                         |
| `client:only`    | Immediately (no server render, client-side only) |

### Best Practices

1. **Initialize once in layout**: Render the GTM snippet in your base layout, not in individual pages.

2. **Don't re-initialize in islands**: The `push()` function works without re-initializing GTM.

3. **Use `client:load` for critical tracking**: For e-commerce or important events, use `client:load` to ensure tracking starts immediately.

4. **Defer non-critical islands**: Use `client:idle` or `client:visible` for analytics-only components to improve page performance.

5. **Handle edge cases**: If an island might render before GTM loads, events are safely queued.

### Static Site Generation (SSG)

GTM Kit works perfectly with Astro's static output:

```javascript
// astro.config.mjs
export default defineConfig({
  output: 'static' // Default - fully static
});
```

All GTM initialization happens client-side, so pre-rendered pages work correctly.

### Server-Side Rendering (SSR)

For SSR/hybrid mode, GTM Kit also works seamlessly:

```javascript
// astro.config.mjs
export default defineConfig({
  output: 'server', // or 'hybrid'
  adapter: node() // or any adapter
});
```

`generateGtmScript()` produces a static inline script that works identically in both modes.

---

## Requirements

- Astro 3.0+, 4.0+, or 5.0+
- `@jwiedeman/gtm-kit` (installed automatically as a dependency)

---

## Documentation

- [Quick start](https://github.com/jwiedeman/GTM-Kit/blob/main/QUICKSTART.md)
- [Consent Mode v2](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/consent.md)
- [SSR and CSP](https://github.com/jwiedeman/GTM-Kit/blob/main/docs/how-to/ssr.md)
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

---

## Support

**Have a question, found a bug, or need help?**

[Open an issue on GitHub](https://github.com/jwiedeman/GTM-Kit/issues) — we're actively maintaining this project and respond quickly.

---

## License

MIT
