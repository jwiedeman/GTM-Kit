import type { DefaultTheme, UserConfig } from 'vitepress';

const sidebar: DefaultTheme.Sidebar = {
  '/how-to/': [
    {
      text: 'How-to Guides',
      items: [
        { text: 'Initialize GTM Kit', link: '/how-to/setup' },
        { text: 'Migrate from existing GTM setups', link: '/how-to/migration' },
        { text: 'Debug GTM integrations', link: '/how-to/debugging' },
        { text: 'Send analytics events', link: '/how-to/analytics-integration' },
        { text: 'Track GA4 ecommerce', link: '/how-to/ga4-ecommerce' },
        { text: 'Consent Mode integration', link: '/how-to/consent' },
        { text: 'Enterprise consent patterns', link: '/how-to/enterprise-consent' },
        { text: 'CMP integration & QA', link: '/how-to/cmp-integration' },
        { text: 'React legacy adapter', link: '/how-to/react-legacy-adapter' },
        { text: 'React Router pageviews', link: '/how-to/react-router' },
        { text: 'Multi-container custom hosts', link: '/how-to/multi-container-custom-hosts' },
        { text: 'Server-side integration', link: '/how-to/server-integration' },
        { text: 'SSR and CSP setup', link: '/how-to/ssr' },
        { text: 'SSR noscript + CSP nonces', link: '/how-to/ssr-noscript-csp' },
        { text: 'Keep bundles lightweight', link: '/how-to/optimization' },
        { text: 'Auto-queue for race conditions', link: '/how-to/auto-queue' },
        { text: 'Examples & smoke tests', link: '/how-to/examples' },
        { text: 'Troubleshooting install issues', link: '/how-to/troubleshooting-install' },
        { text: 'Troubleshooting & FAQ', link: '/how-to/troubleshooting' }
      ]
    }
  ],
  '/concepts/': [
    {
      text: 'Concepts',
      items: [
        { text: 'Architecture overview', link: '/concepts/architecture' },
        { text: 'Consent lifecycle', link: '/concepts/consent-lifecycle' },
        { text: 'SSR strategy', link: '/concepts/ssr-strategy' }
      ]
    }
  ],
  '/design/': [
    {
      text: 'Design Docs',
      items: [
        { text: 'API sign-off', link: '/design/api-signoff' },
        { text: 'Tracking matrix', link: '/design/tracking-matrix' },
        { text: 'Decisions log', link: '/design/DECISIONS' }
      ]
    }
  ],
  '/governance/': [
    {
      text: 'Governance',
      items: [
        { text: 'Engineering principles', link: '/governance/engineering-principles' },
        { text: 'OWNERS', link: '/governance/OWNERS' },
        { text: 'Privacy guidance', link: '/governance/privacy' },
        { text: 'DPIA & consent evidence', link: '/governance/dpia' },
        { text: 'Risk log', link: '/governance/risk-log' },
        { text: 'Security review', link: '/governance/security-review' },
        { text: 'Operability plan', link: '/governance/operability' },
        { text: 'Support runbook', link: '/governance/support-runbook' },
        { text: 'Maintenance cadence', link: '/governance/maintenance' },
        { text: 'Contributing guide', link: '/governance/contributing' },
        { text: 'Release process', link: '/governance/release-process' },
        { text: 'Release checklist', link: '/governance/release-checklist' }
      ]
    }
  ],
  '/reference/': [
    {
      text: 'API Reference',
      items: [
        { text: 'Public API surface', link: '/reference/api' },
        { text: 'Event helpers', link: '/reference/events' }
      ]
    }
  ],
  '/releases/': [
    {
      text: 'Releases',
      items: [
        { text: 'Consent Mode advisory (1.3.0, 1.6.1)', link: '/releases/consent-mode-advisory' },
        { text: 'Alpha notes', link: '/releases/alpha' }
      ]
    }
  ],
  '/': [
    {
      text: 'Overview',
      items: [
        { text: 'Project charter', link: '/#project-charter' },
        { text: 'Scope & non-goals', link: '/#scope--non-goals' },
        { text: 'Functional requirements', link: '/#functional-requirements' },
        { text: 'Milestones', link: '/#milestones' }
      ]
    }
  ]
};

const config: UserConfig = {
  title: 'GTM Kit',
  description: 'Google Tag Manager for any JavaScript app, with Consent Mode verified against the real gtm.js.',
  // Served from https://jwiedeman.github.io/GTM-Kit/ by .github/workflows/docs.yml.
  // DOCS_BASE lets a local build or another host use a different path.
  base: process.env.DOCS_BASE ?? '/GTM-Kit/',
  lastUpdated: true,
  cleanUrls: true,
  ignoreDeadLinks: false,
  // Internal planning notes stay in the repo but are not published.
  srcExclude: ['marketing/**', 'reviews/**'],
  head: [['meta', { name: 'theme-color', content: '#246BFD' }]],
  themeConfig: {
    nav: [
      { text: 'Getting Started', link: '/' },
      { text: 'How-to Guides', link: '/how-to/consent' },
      { text: 'Concepts', link: '/concepts/architecture' },
      { text: 'Reference', link: '/reference/api' },
      { text: 'Governance', link: '/governance/OWNERS' },
      {
        text: 'Packages',
        items: [
          { text: 'Core', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/core#readme' },
          { text: 'React', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/react-modern#readme' },
          { text: 'Next.js', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/next#readme' },
          { text: 'Remix', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/remix#readme' },
          { text: 'Vue', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/vue#readme' },
          { text: 'Nuxt', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/nuxt#readme' },
          { text: 'Svelte', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/svelte#readme' },
          { text: 'SolidJS', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/solid#readme' },
          { text: 'Astro', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/astro#readme' },
          {
            text: 'React (legacy)',
            link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/react-legacy#readme'
          },
          { text: 'CLI', link: 'https://github.com/jwiedeman/GTM-Kit/tree/main/packages/cli#readme' }
        ]
      }
    ],
    sidebar,
    search: { provider: 'local' },
    editLink: {
      pattern: 'https://github.com/jwiedeman/GTM-Kit/edit/main/docs/:path',
      text: 'Edit this page on GitHub'
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/jwiedeman/GTM-Kit' },
      { icon: 'npm', link: 'https://www.npmjs.com/package/@jwiedeman/gtm-kit' }
    ],
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2025–present GTM Kit maintainers'
    }
  }
};

export default config;
