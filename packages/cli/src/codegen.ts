/**
 * Code generation utilities for GTM Kit CLI
 *
 * Generates framework-specific setup code that users can copy/paste
 */

import type { Framework } from './detect';

export interface SetupCodeOptions {
  /** Target framework */
  framework: Framework;
  /** GTM container ID(s) */
  containers: string | string[];
  /** Custom data layer name */
  dataLayerName?: string;
  /** Include consent mode setup */
  includeConsent?: boolean;
  /** Use TypeScript */
  typescript?: boolean;
}

interface GeneratedCode {
  /** Filename to create */
  filename: string;
  /** File contents */
  content: string;
  /** Description of what this file does */
  description: string;
}

/**
 * Generates setup code for the specified framework
 */
export const generateSetupCode = (options: SetupCodeOptions): GeneratedCode[] => {
  const { framework, containers, dataLayerName, includeConsent = false, typescript = true } = options;

  const ext = typescript ? 'ts' : 'js';
  const containerValue = Array.isArray(containers)
    ? `[${containers.map((c) => `'${c}'`).join(', ')}]`
    : `'${containers}'`;

  switch (framework) {
    case 'next':
      return generateNextSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'nuxt':
      return generateNuxtSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'react':
      return generateReactSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'vue':
      return generateVueSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'remix':
      return generateRemixSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'astro':
      return generateAstroSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'svelte':
      return generateSvelteSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'solid':
      return generateSolidSetupCode({ containerValue, dataLayerName, includeConsent, ext });
    case 'vanilla':
    default:
      return generateVanillaSetupCode({ containerValue, dataLayerName, includeConsent, ext });
  }
};

interface CodeGenContext {
  containerValue: string;
  dataLayerName?: string;
  includeConsent: boolean;
  ext: string;
}

/**
 * Generate Remix setup code.
 * API used: GtmScripts, GtmProvider ({ config }), useTrackPageViews, useGtmPush.
 */
const generateRemixSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const dataLayerOption = dataLayerName ? `, dataLayerName: '${dataLayerName}'` : '';
  const dataLayerProp = dataLayerName ? `\n          dataLayerName="${dataLayerName}"` : '';
  const consentProp = includeConsent ? '\n          consentDefaults={eeaDefault}' : '';

  const rootCode = `// app/root.${ext}x
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from '@remix-run/react';
import { GtmProvider, GtmScripts, useTrackPageViews } from '@jwiedeman/gtm-kit-remix';
${includeConsent ? "import { eeaDefault } from '@jwiedeman/gtm-kit';\n" : ''}
// Defined once, outside the component, so the provider always receives the same object.
const gtmConfig = { containers: ${containerValue}${dataLayerOption} };

function PageViewTracker() {
  useTrackPageViews();
  return null;
}

export default function App() {
  return (
    <html lang="en">
      <head>
        <Meta />
        <Links />
        {/* Loads GTM while the HTML is parsed.${includeConsent ? ' Consent defaults go here, ahead of GTM.' : ''} */}
        <GtmScripts
          containers={gtmConfig.containers}${dataLayerProp}${consentProp}
        />
      </head>
      <body>
        <GtmProvider config={gtmConfig}>
          <PageViewTracker />
          <Outlet />
        </GtmProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
`;

  const exampleUsage = `// Example: track a button click from any route component
import { useGtmPush } from '@jwiedeman/gtm-kit-remix';

export function SignupButton() {
  const push = useGtmPush();

  return <button onClick={() => push({ event: 'button_click', button_name: 'signup_cta' })}>Sign Up</button>;
}
`;

  return [
    {
      filename: `app/root.${ext}x`,
      content: rootCode,
      description: 'Root route with GTM scripts, provider and page tracking'
    },
    { filename: `app/components/SignupButton.${ext}x`, content: exampleUsage, description: 'Example event tracking' }
  ];
};

/**
 * Generate Astro setup code.
 * API used: generateGtmScript, generateNoscriptTags (from the /components entry).
 */
const generateAstroSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent } = ctx;
  const layerName = dataLayerName ?? 'dataLayer';
  const options = [
    'containers',
    ...(dataLayerName ? [`dataLayerName: '${dataLayerName}'`] : []),
    ...(includeConsent ? ['// Set before GTM loads, in the page itself\n  consentDefaults: eeaDefault'] : [])
  ].join(',\n  ');
  const noscriptOptions = ['containers', ...(dataLayerName ? [`dataLayerName: '${dataLayerName}'`] : [])].join(', ');

  const layoutCode = `---
// src/layouts/Layout.astro
import { generateGtmScript, generateNoscriptTags } from '@jwiedeman/gtm-kit-astro/components';
${includeConsent ? "import { eeaDefault } from '@jwiedeman/gtm-kit-astro';\n" : ''}
const containers = ${containerValue};
const gtmScript = generateGtmScript({
  ${options}
});
const noscriptTags = generateNoscriptTags({ ${noscriptOptions} });
---

<html lang="en">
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
`;

  const exampleUsage = `<!-- Example: track a button click from any page or component -->
<button id="signup-btn">Sign Up</button>

<script is:inline>
  document.getElementById('signup-btn').addEventListener('click', function () {
    window.${layerName} = window.${layerName} || [];
    window.${layerName}.push({ event: 'button_click', button_name: 'signup_cta' });
  });
</script>
`;

  return [
    {
      filename: 'src/layouts/Layout.astro',
      content: layoutCode,
      description: 'Base layout that renders GTM and its noscript fallback'
    },
    { filename: 'src/components/SignupButton.astro', content: exampleUsage, description: 'Example event tracking' }
  ];
};

/**
 * Generate SvelteKit / Svelte setup code.
 * API used: createGtmStore, setGtmContext, getGtmContext.
 */
const generateSvelteSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const lang = ext === 'ts' ? ' lang="ts"' : '';
  const storeOptions = [
    `containers: ${containerValue}`,
    ...(dataLayerName ? [`dataLayerName: '${dataLayerName}'`] : []),
    ...(includeConsent
      ? [
          'onBeforeInit: (client) => {\n      // Consent defaults must be set before GTM loads\n      client.setConsentDefaults(eeaDefault);\n    }'
        ]
      : [])
  ].join(',\n    ');

  const layoutCode = `<!-- src/routes/+layout.svelte -->
<script${lang}>
  import { afterNavigate } from '$app/navigation';
  import { createGtmStore, setGtmContext } from '@jwiedeman/gtm-kit-svelte';
${includeConsent ? "  import { eeaDefault } from '@jwiedeman/gtm-kit';\n" : ''}
  // Safe during server-side rendering: GTM only initializes in the browser.
  const gtm = createGtmStore({
    ${storeOptions}
  });
  setGtmContext(gtm);

  // Runs in the browser on first load and after every client-side navigation.
  afterNavigate(() => {
    $gtm.push({
      event: 'page_view',
      page_path: window.location.pathname + window.location.search,
      page_title: document.title
    });
  });
</script>

<slot />
`;

  const exampleUsage = `<!-- Example: track a button click from any page or component -->
<script${lang}>
  import { getGtmContext } from '@jwiedeman/gtm-kit-svelte';

  const gtm = getGtmContext();

  function handleClick() {
    $gtm.push({ event: 'button_click', button_name: 'signup_cta' });
  }
</script>

<button on:click={handleClick}>Sign Up</button>
`;

  return [
    {
      filename: 'src/routes/+layout.svelte',
      content: layoutCode,
      description: 'Root layout that creates the GTM store and tracks page views'
    },
    { filename: 'src/lib/SignupButton.svelte', content: exampleUsage, description: 'Example event tracking' }
  ];
};

/**
 * Generate SolidJS setup code.
 * API used: GtmProvider (client options as props), useGtmPush.
 */
const generateSolidSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const dataLayerProp = dataLayerName ? `\n      dataLayerName="${dataLayerName}"` : '';
  const consentProp = includeConsent
    ? '\n      onBeforeInit={(client) => {\n        // Consent defaults must be set before GTM loads\n        client.setConsentDefaults(eeaDefault);\n      }}'
    : '';

  const indexCode = `// src/index.${ext}x
import { render } from 'solid-js/web';
import { GtmProvider } from '@jwiedeman/gtm-kit-solid';
${includeConsent ? "import { eeaDefault } from '@jwiedeman/gtm-kit';\n" : ''}import App from './App';

render(
  () => (
    <GtmProvider
      containers={${containerValue}}${dataLayerProp}${consentProp}
    >
      <App />
    </GtmProvider>
  ),
  document.getElementById('root')${ext === 'ts' ? ' as HTMLElement' : ''}
);
`;

  const exampleUsage = `// Example: track a button click from any component
import { useGtmPush } from '@jwiedeman/gtm-kit-solid';

export function SignupButton() {
  const push = useGtmPush();

  return <button onClick={() => push({ event: 'button_click', button_name: 'signup_cta' })}>Sign Up</button>;
}
`;

  return [
    { filename: `src/index.${ext}x`, content: indexCode, description: 'App entry wrapped in the GTM provider' },
    { filename: `src/components/SignupButton.${ext}x`, content: exampleUsage, description: 'Example event tracking' }
  ];
};

/**
 * Generate Next.js App Router setup code
 */
const generateNextSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const dataLayerOption = dataLayerName ? `, dataLayerName: '${dataLayerName}'` : '';
  const consentProp = includeConsent
    ? '\n      onBeforeInit={(client) => {\n        // Consent defaults must be set before GTM loads\n        client.setConsentDefaults(eeaDefault);\n      }}'
    : '';

  const providerCode = `// app/providers/gtm-provider.${ext}x
'use client';

import { Suspense } from 'react';
import { GtmProvider, useGtmClient } from '@jwiedeman/gtm-kit-react';
import { useTrackPageViews } from '@jwiedeman/gtm-kit-next';
${ctx.ext === 'ts' ? "import type { ReactNode } from 'react';\n" : ''}
${includeConsent ? `import { eeaDefault } from '@jwiedeman/gtm-kit';\n` : ''}
${ctx.ext === 'ts' ? `interface GtmProviderWrapperProps {\n  children: ReactNode;\n}\n` : ''}
// Defined once, outside the component, so the provider always receives the same object.
const gtmConfig = { containers: ${containerValue}${dataLayerOption} };

export function GtmProviderWrapper({ children }${ctx.ext === 'ts' ? ': GtmProviderWrapperProps' : ''}) {
  return (
    <GtmProvider
      config={gtmConfig}${consentProp}
    >
      {/* useSearchParams() needs a Suspense boundary in the App Router */}
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
      {children}
    </GtmProvider>
  );
}

function PageViewTracker() {
  const client = useGtmClient();
  useTrackPageViews({ client });
  return null;
}
`;

  const layoutCode = `// app/layout.${ext}x
import { GtmProviderWrapper } from './providers/gtm-provider';
import { GtmNoScript } from '@jwiedeman/gtm-kit-next';
${ctx.ext === 'ts' ? "import type { ReactNode } from 'react';\n" : ''}
export default function RootLayout({ children }${ctx.ext === 'ts' ? ': { children: ReactNode }' : ''}) {
  return (
    <html lang="en">
      <body>
        <GtmNoScript containers={${containerValue}} />
        <GtmProviderWrapper>
          {children}
        </GtmProviderWrapper>
      </body>
    </html>
  );
}
`;

  const exampleUsage = `// Example: Track a button click
'use client';

import { useGtmPush } from '@jwiedeman/gtm-kit-react';

export function MyButton() {
  const push = useGtmPush();

  const handleClick = () => {
    push({
      event: 'button_click',
      button_name: 'signup_cta'
    });
  };

  return <button onClick={handleClick}>Sign Up</button>;
}
`;

  return [
    {
      filename: `app/providers/gtm-provider.${ext}x`,
      content: providerCode,
      description: 'GTM Provider wrapper with page view tracking'
    },
    {
      filename: `app/layout.${ext}x`,
      content: layoutCode,
      description: 'Root layout with GTM noscript tag'
    },
    {
      filename: `components/example-button.${ext}x`,
      content: exampleUsage,
      description: 'Example component showing how to track events'
    }
  ];
};

/**
 * Generate Nuxt 3 setup code
 */
const generateNuxtSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const pluginOptions = [
    `containers: ${containerValue}`,
    ...(dataLayerName ? [`dataLayerName: '${dataLayerName}'`] : []),
    ...(includeConsent
      ? [
          'onBeforeInit: (client) => {\n      // Consent defaults must be set before GTM loads\n      client.setConsentDefaults(eeaDefault);\n    }'
        ]
      : [])
  ].join(',\n    ');

  const pluginCode = `// plugins/gtm.client.${ext}
import { createNuxtGtmPlugin } from '@jwiedeman/gtm-kit-nuxt';
${includeConsent ? `import { eeaDefault } from '@jwiedeman/gtm-kit';\n` : ''}
export default defineNuxtPlugin((nuxtApp) => {
  createNuxtGtmPlugin(nuxtApp.vueApp, {
    ${pluginOptions}
  });
});
`;

  const pageTrackingCode = `// composables/usePageTracking.${ext}
import { useTrackPageViews } from '@jwiedeman/gtm-kit-nuxt';

/**
 * Call this composable in your app.vue or layouts to enable automatic page tracking
 */
export function usePageTracking() {
  const route = useRoute();

  useTrackPageViews({
    route,
    eventName: 'page_view',
    includeQueryParams: true
  });
}
`;

  const appVueCode = `<!-- app.vue -->
<script setup${ext === 'ts' ? ' lang="ts"' : ''}>
import { usePageTracking } from '~/composables/usePageTracking';

// Enable automatic page view tracking
usePageTracking();
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
`;

  const exampleUsage = `<!-- Example: Track a button click -->
<script setup${ext === 'ts' ? ' lang="ts"' : ''}>
import { useNuxtGtmPush } from '@jwiedeman/gtm-kit-nuxt';

const push = useNuxtGtmPush();

const handleClick = () => {
  push({
    event: 'button_click',
    button_name: 'signup_cta'
  });
};
</script>

<template>
  <button @click="handleClick">Sign Up</button>
</template>
`;

  return [
    {
      filename: `plugins/gtm.client.${ext}`,
      content: pluginCode,
      description: 'Nuxt plugin for GTM (client-side only)'
    },
    {
      filename: `composables/usePageTracking.${ext}`,
      content: pageTrackingCode,
      description: 'Composable for automatic page view tracking'
    },
    {
      filename: 'app.vue',
      content: appVueCode,
      description: 'App root with page tracking enabled'
    },
    {
      filename: `components/ExampleButton.vue`,
      content: exampleUsage,
      description: 'Example component showing how to track events'
    }
  ];
};

/**
 * Generate React (Vite/CRA) setup code
 */
const generateReactSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const dataLayerOption = dataLayerName ? `, dataLayerName: '${dataLayerName}'` : '';
  const consentProp = includeConsent
    ? '\n      onBeforeInit={(client) => {\n        // Consent defaults must be set before GTM loads\n        client.setConsentDefaults(eeaDefault);\n      }}'
    : '';
  const configCode = `// Defined once, outside the component, so the provider always receives the same object.
const gtmConfig = { containers: ${containerValue}${dataLayerOption} };
`;

  const appCode = `// src/App.${ext}x
import { GtmProvider } from '@jwiedeman/gtm-kit-react';
${includeConsent ? `import { eeaDefault } from '@jwiedeman/gtm-kit';\n` : ''}
${configCode}
function App() {
  return (
    <GtmProvider
      config={gtmConfig}${consentProp}
    >
      {/* Your app content */}
      <main>
        <h1>Hello GTM Kit!</h1>
      </main>
    </GtmProvider>
  );
}

export default App;
`;

  const routerCode = `// src/AppWithRouter.${ext}x
// Use this if you have react-router-dom
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { GtmProvider, useGtmPush } from '@jwiedeman/gtm-kit-react';
import { useEffect } from 'react';
${includeConsent ? `import { eeaDefault } from '@jwiedeman/gtm-kit';\n` : ''}
${configCode}
// Automatic page view tracking
function PageViewTracker() {
  const location = useLocation();
  const push = useGtmPush();

  useEffect(() => {
    push({
      event: 'page_view',
      page_path: location.pathname + location.search
    });
  }, [location, push]);

  return null;
}

function App() {
  return (
    <GtmProvider
      config={gtmConfig}${consentProp}
    >
      <BrowserRouter>
        <PageViewTracker />
        <Routes>
          <Route path="/" element={<Home />} />
          {/* Add your routes */}
        </Routes>
      </BrowserRouter>
    </GtmProvider>
  );
}

function Home() {
  return <h1>Home Page</h1>;
}

export default App;
`;

  const exampleUsage = `// src/components/TrackingExample.${ext}x
import { useGtmPush } from '@jwiedeman/gtm-kit-react';

export function SignupButton() {
  const push = useGtmPush();

  const handleClick = () => {
    push({
      event: 'button_click',
      button_name: 'signup_cta'
    });
  };

  return <button onClick={handleClick}>Sign Up</button>;
}

// Track form submission
export function ContactForm() {
  const push = useGtmPush();

  const handleSubmit = (e${ctx.ext === 'ts' ? ': React.FormEvent' : ''}) => {
    e.preventDefault();
    push({
      event: 'form_submit',
      form_name: 'contact'
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" placeholder="Email" />
      <button type="submit">Submit</button>
    </form>
  );
}
`;

  return [
    {
      filename: `src/App.${ext}x`,
      content: appCode,
      description: 'Basic App setup with GTM Provider'
    },
    {
      filename: `src/AppWithRouter.${ext}x`,
      content: routerCode,
      description: 'App setup with React Router and page tracking'
    },
    {
      filename: `src/components/TrackingExample.${ext}x`,
      content: exampleUsage,
      description: 'Example components showing how to track events'
    }
  ];
};

/**
 * Generate Vue 3 setup code
 */
const generateVueSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const pluginOptions = [
    `containers: ${containerValue}`,
    ...(dataLayerName ? [`dataLayerName: '${dataLayerName}'`] : []),
    ...(includeConsent
      ? [
          'onBeforeInit: (client) => {\n    // Consent defaults must be set before GTM loads\n    client.setConsentDefaults(eeaDefault);\n  }'
        ]
      : [])
  ].join(',\n  ');

  const mainCode = `// src/main.${ext}
import { createApp } from 'vue';
import { GtmPlugin } from '@jwiedeman/gtm-kit-vue';
${includeConsent ? `import { eeaDefault } from '@jwiedeman/gtm-kit';\n` : ''}import App from './App.vue';

const app = createApp(App);

app.use(GtmPlugin, {
  ${pluginOptions}
});

app.mount('#app');
`;

  const routerCode = `// src/router-tracking.${ext}
// Add this to your router setup for automatic page tracking
import { useGtmPush } from '@jwiedeman/gtm-kit-vue';
import { watch } from 'vue';
import { useRoute } from 'vue-router';

export function usePageTracking() {
  const route = useRoute();
  const push = useGtmPush();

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
}
`;

  const appVueCode = `<!-- src/App.vue -->
<script setup${ext === 'ts' ? ' lang="ts"' : ''}>
import { usePageTracking } from './router-tracking';

// Enable page view tracking if using vue-router
// usePageTracking();
</script>

<template>
  <main>
    <h1>Hello GTM Kit!</h1>
    <RouterView v-if="$router" />
  </main>
</template>
`;

  const exampleUsage = `<!-- src/components/TrackingExample.vue -->
<script setup${ext === 'ts' ? ' lang="ts"' : ''}>
import { useGtmPush } from '@jwiedeman/gtm-kit-vue';

const push = useGtmPush();

const handleClick = () => {
  push({
    event: 'button_click',
    button_name: 'signup_cta'
  });
};

const handleSubmit = () => {
  push({
    event: 'form_submit',
    form_name: 'contact'
  });
};
</script>

<template>
  <div>
    <!-- Track button click -->
    <button @click="handleClick">Sign Up</button>

    <!-- Track form submission -->
    <form @submit.prevent="handleSubmit">
      <input type="email" placeholder="Email" />
      <button type="submit">Submit</button>
    </form>
  </div>
</template>
`;

  return [
    {
      filename: `src/main.${ext}`,
      content: mainCode,
      description: 'Main entry point with GTM Plugin'
    },
    {
      filename: `src/router-tracking.${ext}`,
      content: routerCode,
      description: 'Page tracking composable for Vue Router'
    },
    {
      filename: 'src/App.vue',
      content: appVueCode,
      description: 'App component with tracking setup'
    },
    {
      filename: 'src/components/TrackingExample.vue',
      content: exampleUsage,
      description: 'Example component showing how to track events'
    }
  ];
};

/**
 * Generate Vanilla JavaScript setup code
 */
const generateVanillaSetupCode = (ctx: CodeGenContext): GeneratedCode[] => {
  const { containerValue, dataLayerName, includeConsent, ext } = ctx;
  const dataLayerOption = dataLayerName ? `,\n  dataLayerName: '${dataLayerName}'` : '';

  const esmCode = `// gtm-setup.${ext}
import { createGtmClient${includeConsent ? ', eeaDefault' : ''} } from '@jwiedeman/gtm-kit';

// Create the GTM client
const gtm = createGtmClient({
  containers: ${containerValue}${dataLayerOption}
});
${includeConsent ? '\n// Set consent defaults BEFORE init (all denied until your consent banner updates them)\ngtm.setConsentDefaults(eeaDefault);\n' : ''}
// Initialize GTM
gtm.init();

// Track events
export function trackEvent(event${ctx.ext === 'ts' ? ': string' : ''}, data${ctx.ext === 'ts' ? '?: Record<string, unknown>' : ''} = {}) {
  gtm.push({
    event,
    ...data
  });
}

// Track page views
export function trackPageView(path${ctx.ext === 'ts' ? '?: string' : ''}) {
  gtm.push({
    event: 'page_view',
    page_path: path || window.location.pathname + window.location.search,
    page_title: document.title
  });
}

// Update consent (call this when user accepts/rejects)
export function updateConsent(analytics${ctx.ext === 'ts' ? ': boolean' : ''}, marketing${ctx.ext === 'ts' ? ': boolean' : ''}) {
  gtm.updateConsent({
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing ? 'granted' : 'denied'
  });
}

// Example usage
trackPageView();

// Export client for advanced usage
export { gtm };
`;

  const htmlCode = `<!-- index.html -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GTM Kit - Vanilla JS</title>
</head>
<body>
  <!-- GTM noscript fallback (optional but recommended) -->
  <noscript>
    <iframe
      src="https://www.googletagmanager.com/ns.html?id=${Array.isArray(containerValue) ? 'YOUR-GTM-ID' : containerValue.replace(/'/g, '')}"
      height="0"
      width="0"
      style="display:none;visibility:hidden"
    ></iframe>
  </noscript>

  <main>
    <h1>Hello GTM Kit!</h1>
    <button id="signup-btn">Sign Up</button>
    <button id="consent-btn">Accept Cookies</button>
  </main>

  <script type="module">
    import { trackEvent, updateConsent } from './gtm-setup.${ext}';

    // Track button click
    document.getElementById('signup-btn').addEventListener('click', () => {
      trackEvent('button_click', { button_name: 'signup_cta' });
    });

    // Handle consent
    document.getElementById('consent-btn').addEventListener('click', () => {
      updateConsent(true, true);
    });
  </script>
</body>
</html>
`;

  const cdnCode = `<!-- Alternative: no build step, load GTM Kit straight from a CDN -->
<!-- Add this in your HTML head. The package ships ES modules only (there is no UMD build). -->
<script type="module">
  import { createGtmClient${includeConsent ? ', eeaDefault' : ''} } from 'https://unpkg.com/@jwiedeman/gtm-kit/dist/index.js';

  const gtm = createGtmClient({
    containers: ${containerValue}${dataLayerOption ? dataLayerOption.replace(/\n\s*/g, ' ') : ''}
  });
${includeConsent ? '\n  // Set consent defaults BEFORE init\n  gtm.setConsentDefaults(eeaDefault);\n' : ''}
  // Initialize
  gtm.init();

  // Track page view
  gtm.push({
    event: 'page_view',
    page_path: window.location.pathname
  });

  // Make gtm available globally for other scripts
  window.gtm = gtm;
</script>
`;

  return [
    {
      filename: `gtm-setup.${ext}`,
      content: esmCode,
      description: 'ESM setup with helper functions'
    },
    {
      filename: 'index.html',
      content: htmlCode,
      description: 'Example HTML with tracking'
    },
    {
      filename: 'cdn-setup.html',
      content: cdnCode,
      description: 'Alternative script tag setup, no build step'
    }
  ];
};

/**
 * Format generated code for display
 */
export const formatGeneratedCode = (files: GeneratedCode[]): string => {
  return files
    .map((file) => {
      const separator = '─'.repeat(60);
      return `${separator}\n📄 ${file.filename}\n${file.description}\n${separator}\n${file.content}`;
    })
    .join('\n\n');
};
