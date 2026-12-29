# React GTM Kit × Next.js example

This example demonstrates how to combine the Next.js App Router with React GTM Kit. It stitches together the head/no-script
helpers, the React provider, Consent Mode toggles, and the page-view listener so you can validate end-to-end flows locally.

## What it showcases

- **Head + noscript helpers** – `GtmHeadScript` and `GtmNoScript` render on the server. `GtmHeadScript` also emits the Consent
  Mode defaults inline, ahead of the GTM snippet, using the visitor's stored choice (all denied on a first visit).
- **Per-request nonce** – the layout reads the consent cookie, so it renders on every request and generates a fresh nonce for the
  script tags. This example does **not** send a `Content-Security-Policy` header; to enforce one, set it in `middleware.ts` with the
  same nonce (see the [CSP guide](../../docs/CSP_TROUBLESHOOTING.md)).
- **React provider bridge** – `GtmProvider` initializes the GTM client, queues pre-init pushes, and exposes consent helpers.
- **App Router awareness** – `useTrackPageViews` automatically fires `page_view` events as you navigate between home, pricing,
  and parameterized product routes.
- **Consent Mode toggles** – The floating banner calls `updateConsent` to flip signals between denied and granted, and stores the
  choice in a cookie that the next server render reads back.
- **Edge/runtime compatibility** – Middleware seeds a default (all denied) consent cookie in the Edge runtime for first-time visitors.

## Running the example

```bash
pnpm install
pnpm --filter @gtm-kit/example-next-app dev
```

The dev server binds to `127.0.0.1:3000` by default. Navigate around the app and type `nextAppDataLayer` in the browser console to see page_view events and consent updates.

## Production build

```bash
pnpm --filter @gtm-kit/example-next-app build
pnpm --filter @gtm-kit/example-next-app start
```

This runs `next start` with the same CSP-aware markup so you can test route transitions in a production bundle.
