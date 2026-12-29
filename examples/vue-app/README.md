# Vue 3 + GTM Kit Example

This example demonstrates how to integrate GTM Kit with a Vue 3 application using Vue Router.

## Quick Start

```bash
# From the monorepo root
pnpm install

# Start the development server
pnpm --filter @gtm-kit/example-vue-app dev
```

Open http://localhost:5173 to view the app.

## Features Demonstrated

- GTM script injection with custom data layer name
- Vue Router page view tracking
- Consent Mode v2 defaults (all denied for EEA visitors)
- Cookie banner with consent management
- Event tracking from Vue components

## Project Structure

```
vue-app/
├── src/
│   ├── main.ts          # GTM Plugin setup
│   ├── App.vue          # Page view tracking
│   ├── components/
│   │   ├── CookieBanner.vue  # Consent management
│   │   └── Navigation.vue    # Navigation component
│   └── views/
│       ├── Home.vue
│       ├── Products.vue
│       └── About.vue
├── index.html
├── vite.config.ts
└── package.json
```

## Setup Walkthrough

### 1. Install Packages

```bash
npm install @jwiedeman/gtm-kit @jwiedeman/gtm-kit-vue
```

### 2. Configure GTM Plugin (src/main.ts)

```typescript
import { createApp } from 'vue';
import { GtmPlugin } from '@jwiedeman/gtm-kit-vue';
import { consentPresets, EEA_REGION_CODES } from '@jwiedeman/gtm-kit';
import App from './App.vue';

const app = createApp(App);

// Configure GTM with consent defaults
app.use(GtmPlugin, {
  containers: 'GTM-XXXXXX', // Replace with your GTM ID
  dataLayerName: 'vueAppDataLayer',
  onBeforeInit: (client) => {
    // Deny everything by default for EEA visitors
    client.setConsentDefaults(consentPresets.eeaDefault, { region: [...EEA_REGION_CODES] });
  }
});

app.mount('#app');
```

### 3. Add Page View Tracking (App.vue)

```vue
<script setup lang="ts">
import { watch } from 'vue';
import { useRoute } from 'vue-router';
import { useGtmPush } from '@jwiedeman/gtm-kit-vue';

const route = useRoute();
const push = useGtmPush();

// Track page views on route changes
watch(
  () => route.fullPath,
  (path) => {
    push({
      event: 'page_view',
      page_path: path,
      page_title: document.title
    });
  },
  { immediate: true }
);
</script>
```

### 4. Track Events from Components

```vue
<script setup lang="ts">
import { useGtmPush } from '@jwiedeman/gtm-kit-vue';

const push = useGtmPush();

const handleClick = () => {
  push({
    event: 'button_click',
    button_name: 'cta_hero'
  });
};
</script>

<template>
  <button @click="handleClick">Click Me</button>
</template>
```

### 5. Manage Consent (CookieBanner.vue)

```vue
<script setup lang="ts">
import { useGtmConsent } from '@jwiedeman/gtm-kit-vue';

const { updateConsent } = useGtmConsent();

const acceptAll = () => {
  updateConsent({
    analytics_storage: 'granted',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted'
  });
};

const rejectAll = () => {
  updateConsent({
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
};
</script>
```

## Testing

```bash
# Build the app
pnpm --filter @gtm-kit/example-vue-app build

# Run E2E tests
pnpm e2e:test
```

## Debugging

1. Open Chrome DevTools
2. In the Console, type `vueAppDataLayer` to inspect events
3. Use GTM Preview mode for real-time debugging
4. Check Network tab for GTM script loading

## Common Issues

### GTM script not loading

- Verify your container ID is correct
- Check that `onBeforeInit` doesn't throw errors
- Ensure the Vue plugin is installed before mounting

### Page views not tracking

- Make sure `useRoute()` is called in a component inside `<router-view>`
- Check that the watcher is set up with `immediate: true`

### Consent not updating

- Verify the consent update is called after user interaction
- This example does not persist the visitor's choice; store it yourself (cookie or localStorage) and re-apply it on load

## Learn More

- [GTM Kit Documentation](https://github.com/jwiedeman/GTM-Kit)
- [Vue 3 Documentation](https://vuejs.org/)
- [Vue Router Documentation](https://router.vuejs.org/)
- [Google Tag Manager](https://tagmanager.google.com/)
