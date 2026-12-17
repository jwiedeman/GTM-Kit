# GTM-Kit TODO

Canonical task tracker for this repo. **Never delete items — move them between sections.** Keep statuses honest. When you finish something, move it to "Done" with a date.

## In Progress

_(nothing right now)_

## Todo — Critical

- **Wire Codecov upload** — `CODECOV_TOKEN` secret is not set in GitHub repo settings, so `codecov/codecov-action@v6` in `.github/workflows/ci.yml` silently skips. This is why the README badge reads "unknown." See _Codecov setup_ below.

## Todo — Should-fix

- **`initialized` is not reactive after a manual `init()`** in the Svelte store and Solid context: it now reads correctly, but subscribers are not notified when `client.init()` is called by hand with `autoInit: false`.

- **Next `useTrackPageViews` always calls `useSearchParams()`** — even with `includeSearchParams: false`, and the README mounts it without `<Suspense>`, which fails `next build` on static routes in Next 14.1+. The CLI template now adds the boundary; the README and the hook do not.
- **`pnpm typecheck` cannot run on Windows** — `packages/core/scripts/run-tsd.mjs` spawns `pnpm` without a shell and fails with `ENOENT`. `tsc --noEmit` passes in every package; the tsd step was not run locally on 2026-12-16.
- **`packages/next`: single bundled entry mixes server and client code** — a 2026-12-16 review predicted that importing the published bundle from a Server Component throws ("Class extends value undefined"), because the entry has no `'use client'` and defines `GtmErrorBoundary` at module top level. **Checked 2026-12-16 and it does not reproduce:** `examples/next-app` built against `packages/next/dist/index.js` instead of the `src` alias compiles and prerenders all 7 pages on Next 14.2.33 with `app/layout.tsx` importing `GtmHeadScript` and `GtmNoScript`. Not checked on Next 15/16. The entry split below is still the right structure; this is no longer urgent.
- **`packages/next` should split server vs client entries** — The package mixes Server Components (`GtmHeadScript`, `GtmNoScript`) with client APIs (`useTrackPageViews`, `GtmErrorBoundary`) in a single bundled entry. A proper `./client` subpath export would let consumers and tooling distinguish them. Current friction: `examples/next-app/next.config.mjs` aliases the package to its src dir, so any split has to keep working under that alias too. Skipped in this round; the previous broken `'use client'` banner has been removed.

## Todo — Nice-to-have

- **Astro components (`GtmHead.astro`, `GtmScript.astro`, `GtmNoScript.astro`)** exist in `packages/astro/src/components/` but are not exported or published. As of 2026-12-17 the README no longer mentions them and uses `generateGtmScript()` / `generateNoscriptTags()` throughout, so nothing is broken for users. To ship them: publish the `.astro` files (they are not in `dist`), and fix what a 2026-12-16 review found in them: a bare `import()` inside `define:vars`, `initScript` never rendered, and no nonce on the inline script. Otherwise delete the three files.

- **Enrich example-app READMEs** — most are 22-37 line stubs; `examples/nuxt-app/README.md` (238 lines) is the template to match.
- **Nuxt CI coverage** — Nuxt is skipped in CI due to `oxc-parser` native binding. Revisit with newer Nuxt versions; currently gated via `CI=true` in `e2e/playwright.config.ts:12` and `--filter '!@gtm-kit/example-nuxt-app'` in `.github/workflows/*.yml`.

## Done

- **2026-12-17** — **Consent options were sent in a form gtm.js discards (core).** `setConsentDefaults(state, { waitForUpdate })` and `{ region }` produced a consent command with the options as a fourth argument. Google's API takes them inside the parameters object; with a fourth argument gtm.js ignores the entire command, so a site using either option had no consent defaults at all. This survived the 1.3.0 fix, whose own regression test asserted the wrong shape. Commands now always have three parts. Found by the new conformance suite on its first run.
- **2026-12-17** — **Conformance suite** (`conformance/`, `pnpm run conformance`): runs the built core against real gtm.js in a headless browser with every other request blocked, and asserts on GTM's own state. Nine cases: defaults, updates and revocation, options, the inline consent script, events before and after load, debug mode, and two control tests that pin Google's behaviour. Runs nightly, on core changes on main, and on demand (`.github/workflows/conformance.yml`, repository variable `GTM_CONFORMANCE_CONTAINER`).

- **2026-12-17** — Documentation pass:
  - **Wrong advice removed.** `docs/how-to/ssr.md` and `ssr-noscript-csp.md` told readers to seed consent defaults as a plain array, which gtm.js ignores; they now use `createConsentDefaultsScript()`. `GOTCHAS.md`, the consent and CMP guides and the testing guide explain that consent commands are `arguments` objects. `docs/API_REFERENCE.md` documented an Astro `GtmHead` component that was never published; it now documents the two helpers. `docs/reference/api.md` no longer says auto-queue replays events.
  - **Numbers made true.** Three size tables disagreed with each other and with reality (core was listed as 3.6, 3.7 and 5.3 KB; a full import measures 8.3 KB). All now show the size-limit measurements and say what they measure. README test counts and the support matrix are updated (1,072 unit tests; React adapter needs 18+).
  - **Navigation.** Root README gains a "Start Here" section: a package table linking each README and npm page, and an "I want to…" table linking the guides. Every package README gains a Documentation section with absolute links (so they work on npmjs.com).
  - **Links.** 9 broken relative links and anchors fixed; a table of contents listed six sections that do not exist. 11 links from `docs/` to files outside it are now GitHub URLs, so they work on the docs site too.
  - **Docs site builds again.** `pnpm docs:build` had been failing on `{{ }}` inside inline code in three pages. Fixed, and `docs:build` is now a CI task.
  - Checked while writing the consent docs: with real gtm.js it makes no difference whether the consent default sits before or after the `gtm.js` start event in the dataLayer when GTM loads (`wasSetLate` is false either way), so the client's ordering is left as it is.

- **2026-12-17** — Remix `GtmScripts` accepts `defaultQueryParams` (applied to every container's script and noscript URL; a container's own `queryParams` win). Svelte README: the SvelteKit setup creates the store unconditionally and tracks pages with `afterNavigate`; the old snippet put `$:` inside an `if`, which is not valid Svelte.

- **2026-12-17** — **1.5.1 released** (all 11 packages). Verified from npm: strict CommonJS and ESM type checks pass against the published core with `skipLibCheck: false`.
- **2026-12-17** — Maintenance:
  - `pnpm verify:cli-templates` (new, in CI): generates the React, Next, Remix and Solid setups in two option combinations and compiles each against its adapter with `tsc`. Vue, Nuxt, Svelte and Astro templates are single-file components and remain covered only by the import-name test.
  - Dev dependencies: vue 3.5.47, ts-jest 29.4.15, @testing-library/svelte 5.4.2, eslint-config-prettier 10.2.0. Published peer ranges are unchanged.
  - Repo: 86 old `claude/*` and `codex/*` branches deleted (all were already merged into main; a bundle of every branch is kept outside the repo), "delete branch on merge" turned on.
  - Still open from dependabot, all major bumps that need their own testing: TypeScript 5.9, Vite 7, Astro 5, Nuxt 4, eslint-config-next 16, plus the `pnpm/action-setup` and `codecov-action` v6 workflow actions.

- **2026-12-17** — **1.5.0 released** (all 11 packages, trusted publishing). Checked from npm: CLI detects a Remix project, the Svelte store does not initialize or create a dataLayer on the server, and CommonJS consumers get working types under `skipLibCheck: true`.
- **2026-12-17** — Core: `index.d.cts` imported a shared type chunk that only existed in ESM flavour, so a CommonJS consumer with `skipLibCheck: false` got TS1479. `@arethetypeswrong/cli` did not flag it; a real `tsc` run against the published 1.5.0 did. The index and inspector entries are now built separately so each declaration file is self-contained. Verified against the packed tarball with strict CommonJS and ESM type checks, including using both entries together.

- **2026-12-17** — Round 4 (polish):
  - **react-legacy:** components wrapped with the same configuration share one client, reference-counted by mounted components, instead of one client each. GTM starts with the first mount and is torn down with the last.
  - **remix:** `GtmProvider` now tears GTM down after a real unmount. The effect returned no cleanup when it ran with the client already initialized, and a second effect cancelled the deferred teardown. A test fails on the old code.
  - **nuxt:** `useNuxtGtmReady`, `useNuxtIsGtmReady`, `useIsGtmReady` and the `TrackPageViewsOptions` type are exported.
  - **svelte / solid:** `initialized` reads through to the client, so it is true after a manual `client.init()` with `autoInit: false`.
  - **READMEs and descriptions:** Next nonce example uses async `headers()`; React example no longer calls a hook conditionally; core is described as a dependency, not a peer dependency, in nine READMEs; Remix no longer claims React Router v6; Nuxt no longer claims a native module or automatic page tracking and documents `useTrackPageViews`; CLI programmatic example uses the real exports and the framework table lists all nine; package descriptions no longer advertise Svelte "actions", "Vue Router support" or a Nuxt "module".
  - **Astro README:** every remaining example that used the unpublished components (consent, View Transitions, multiple containers, CSP, islands) now uses the shipped helpers, and the component reference is replaced by a reference for `generateGtmScript()` and `generateNoscriptTags()`.

- **2026-12-17** — Round 3:
  - **Types:** every package declared one `types` file for both `import` and `require`, so CommonJS consumers on `node16`/`nodenext` got ESM-flavoured declarations. Now declared per condition, with `typesVersions` for the `inspector` and `components` subpaths. All 11 packed tarballs pass `@arethetypeswrong/cli` with no problems. (This closes the `exports["."].types` item.)
  - **SSR:** the Vue plugin, Svelte `createGtmStore` and Solid `GtmProvider` no longer call `init()` when there is no `document`. Node-environment tests for Vue and Svelte fail without the guard; Solid has the same one-line guard but no dedicated test (its test suite mocks `solid-js`).
  - **Astro README:** the quick start now uses `generateGtmScript()` / `generateNoscriptTags()`, which are in the package, and says plainly that `<GtmHead />`, `<GtmScript />` and `<GtmNoScript />` are not published. Shipping the components is still open (see Critical).
  - **CLI:** detects Remix, Astro, SvelteKit/Svelte and Solid and generates a setup for each (Remix and Astro are checked before React/Vue because they depend on or integrate them). A new test reads every generated file for all nine frameworks and fails if a name imported from a gtm-kit package is not exported by that package's entry point, which is the drift that broke the earlier templates. The generated code itself is not compiled or run in a real project of each kind.

- **2026-12-16** — **1.3.0 released through trusted publishing; Astro was left behind.** Ten packages published at 1.3.0 with signed provenance (OIDC exchange succeeded for all 11). `@jwiedeman/gtm-kit-astro` was rejected with a 404 because 1.3.0 and 1.3.1 already exist on npm: they were published by hand on 2026-03-18, minutes before 1.2.2, and 1.3.0 is deprecated as broken. `latest` stayed on 1.2.2, but `^1.2.x` ranges resolve to that old 1.3.1. The shared version therefore has to pass 1.3.1 before Astro can publish again; the next release is a minor (1.4.0) for that reason. The GitHub release for v1.3.0 was not created because the run stopped at the Astro publish. Core 1.3.0 took about five minutes to become visible on the registry after npm accepted it, during which the freshly published adapters could not be installed.
- **2026-12-16** — Astro `generateGtmScript()` accepts `consentDefaults` / `consentDefaultsOptions` and emits the consent command ahead of the GTM snippet, matching Next and Remix.

- **2026-12-16** — Bug-fix round from a full code review. Each fix has a regression test; the core and React ones were confirmed failing before the change, and the CLI crash was confirmed by running the built binary. Workspace: 1,032 unit tests passing, lint and `tsc --noEmit` clean in all 11 packages.
  - **Consent Mode never reached GTM (core, all adapters).** `setConsentDefaults()` / `updateConsent()` pushed `['consent', 'default', {...}]` as a plain Array. gtm.js only treats an entry as a gtag command when it is an `arguments` object, so both were ignored. Verified against real gtm.js in headless Chromium with every other request blocked: array form leaves `google_tag_data.ics.usedDefault/usedUpdate` false; arguments form sets them. Commands are now pushed as `arguments` objects; `toCommandArray()` is exported for reading them back. **Behaviour change:** code that inspects the dataLayer with `Array.isArray(entry)` to find consent commands must use `toCommandArray(entry)`.
  - **Repeated consent states were dropped (core).** Updates were de-duplicated against every state ever sent, so grant → deny → grant lost the second grant and deny → grant → deny lost the second deny (tracking continued after revocation). Only an update identical to the one immediately before it is skipped now. The test named "handles rapid consent updates correctly without data loss" asserted the buggy count and was corrected.
  - **`debug: true` stopped events reaching GTM (core).** The tracing proxy's `push` called `Array.prototype.push` directly, bypassing the `push` gtm.js installs when it loads. It now calls whatever is currently installed.
  - **Events identical to a pre-existing dataLayer entry were dropped for the life of the page (core).** Hydration de-duplication now uses each pre-existing entry up once.
  - **Auto-queue fired every early event twice and could unhook GTM (core).** "Replay" re-pushed values that were already in the dataLayer, and restoring `push` could remove a hook installed meanwhile. It no longer re-pushes, restores only when its own wrapper is still installed, and stops the inline snippet's private buffer growing forever.
  - **`teardown()` replaced the dataLayer array (core).** A pre-existing dataLayer was swapped for a clone, so GTM's hook was lost and other clients' events were wiped. It is now restored in place, left alone while another client is attached to it, and a kit-created dataLayer is removed when its last client tears down.
  - **Existing-script detection (core).** `src.includes('id=GTM-ABC')` matched `GTM-ABCD`, and a container id containing `"` or `]` threw from `querySelector`. Now compares the `id` query parameter exactly.
  - **CLI could not start.** `dist/cli.js` had two shebang lines (source + tsup banner) and used `require.main === module` in an ESM build. Added `src/bin.ts` as the executable entry; `bin` now points at `dist/bin.js`.
  - **CLI generated code that did not match the adapters.** `<GtmProvider containers=…>` (prop is `config`), `consentDefaults` / `trackPageViews` options that do not exist (so "yes" to Consent Mode produced no consent defaults), `useTrackPageViews()` with no client, `<GtmNoScript containerId=…>`, a UMD URL that 404s, and a missing comma before `dataLayerName`. Templates rewritten and pinned by tests.
  - **React `GtmProvider` re-initialised GTM on every parent re-render** when `config` or the callbacks were written inline (as in every README example): script removed and re-injected, dataLayer reset. Now initialises once per mount.
  - **Solid `GtmProvider` dropped most options** (`defaultQueryParams`, `debug`, `logger`, `retry`, `onScriptError`, `scriptTimeout`, `maxDataLayerSize`), so a GTM environment configured through it loaded the live container.
  - **Next `useTrackPageViews` with `waitForReady`** could push the same page view once per effect run.
  - **Remix `GtmScripts`** emitted `<noscript><noscript><iframe>`.
  - **Peer ranges:** Nuxt now allows `^4`, Next allows `^16`; `@jwiedeman/gtm-kit-react` now requires React 18+ (it imports `useSyncExternalStore`, which React 16/17 do not export, so the old range was never true).
  - Bundle budgets raised slightly for the added code: tree-shaking minimal 26→27 KB, full 32→33 KB, React provider and Svelte store 27→28 KB; size-limit Svelte 10→10.5 KB, Solid 12.5→13 KB.
  - **(later the same day)** Release switched to npm trusted publishing (OIDC). `release.yml` has `id-token: write`, upgrades npm, and no longer reads `NPM_TOKEN` or falls back to a GitHub-only release. `@semantic-release/npm` is 13.2.0, forced with a pnpm override: semantic-release 23 loads its own bundled copy of the plugin (12.x) before the workspace's, so adding 13.x as a devDependency alone would have been ignored. The trusted publisher on npmjs.com is tied to this repo, the file name `release.yml` and the `Prod` environment; renaming any of them breaks publishing. Not exercised until the first release after this lands. Once semantic-release itself is upgraded to 25+ (which bundles the 13.x plugin) the override can go.
  - **(later the same day)** CLI detection: the text `bun.lock` is recognised; React ranges with no number (`latest`, `workspace:*`, `catalog:`) no longer select the legacy adapter; React 16/17 now get the legacy adapter, since the hooks adapter needs 18+; a `.tsx` file no longer means React when Solid, Preact, Qwik, Vue or Svelte is a dependency; 4–6 character container IDs are accepted.
  - **(later the same day)** Inline consent defaults for server-rendered GTM: new core helper `createConsentDefaultsScript()`, and `consentDefaults` / `consentDefaultsOptions` props on Next `GtmHeadScript` and Remix `GtmScripts`, so defaults are set before the GTM snippet instead of after hydration. READMEs updated.
  - **(later the same day)** Auto-queue wording corrected in the root and core READMEs: nothing is lost before GTM loads and nothing is replayed.
  - **(later the same day)** Nuxt `useTrackPageViews` waits for the render flush plus a tick before reading `document.title`, and ignores hash-only changes. Covered by unit tests with a stand-in for `useHead`; not checked in a real Nuxt app.
  - **(later the same day)** E2E workflow pinned to `ubuntu-24.04`: `ubuntu-latest` moved to 26.04, for which the Playwright version in use has no Chromium build, so the job failed before running any test. Bumping Playwright is the longer-term fix.

- **2026-04-15** — **E2E now 98/98, zero flakes.** Root cause: every framework-example test file calls `spawnSync('pnpm', ['--filter', ..., 'build'])` in `beforeAll`, writing into a single shared `examples/<app>/dist` (or `build`) directory. With Playwright `fullyParallel: true` + `workers: 2` on CI, two workers would occasionally both pick up the same framework's tests and race each other's builds — producing transient "Failed to build" errors on svelte, nuxt, and (previously fixed) astro. Applied `test.describe.configure({ mode: 'serial' })` to all eight framework example specs. Tests within a describe now pin to a single worker, while distinct frameworks still run in parallel across workers.
- **2026-04-15** — Round 3, adoption investments:
  - **DataLayer Inspector** (`@jwiedeman/gtm-kit/inspector` subpath). Ships a `window.__gtmKit` helper with `dump()`, `status()`, `watch()`, `filter()`, `uninstall()`. Tree-shakeable — 1.03 KB gzipped, zero dependencies, not pulled in by main entry. 11 unit tests; wired as a dev-only async chunk in `examples/react-strict-mode/src/main.tsx`. Size-limit budget enforced in CI at 2 KB.
  - **Competitor migration guides** under `docs/how-to/migrations/`: `from-react-gtm-module.md`, `from-next-third-parties.md`, `from-vue-gtm.md` — each with concrete before/after snippets, feature-comparison tables, and gotchas. Cross-linked from the existing `docs/how-to/migration.md`.
  - Root README and `packages/core/README.md` both gained a Inspector section; main README's DX table now advertises it.
  - Added `"@jwiedeman/gtm-kit/inspector"` path alias to `tsconfig.base.json` so example apps resolve the subpath during development builds (mirrors the published-package alias pattern).
- **2026-04-15** — Round 2 cleanup:
  - Reset `packages/astro/package.json` version `1.3.1` → `1.0.0` (semantic-release writes the real version at publish time; matches every other workspace package).
  - Swapped deprecated `page.waitForSelector` for `locator.waitFor` in `e2e/tests/checkout-flow.spec.ts:128` (also removed the duplicated locator declaration).
  - Wired `eslint-config-next` in `examples/next-app/.eslintrc.json`; `next lint` now reports clean.
  - Removed unused `normalizeContainer` re-export in `packages/next/src/internal/container-helpers.ts` (silenced an esbuild warning).
  - Removed the dead `'use client'` banner from `packages/next/tsup.config.ts` — esbuild stripped it during bundling so it was a no-op that produced two warnings on every build.
  - Hardened consent-defaults timing in `examples/react-strict-mode` and `examples/fullstack-web`: moved `setConsentDefaults` from a child `useEffect` into `GtmProvider`'s `onBeforeInit` hook (mirrors the next-app fix from earlier in the day; defends against the same throw if Suspense is ever introduced between provider and consumer).
- **2026-04-15** — Greened the E2E badge. Four root causes:
  1. **Astro race** — `fullyParallel: true` + `workers: 2` split astro-app's 7 tests across 2 workers; each ran `pnpm --filter astro-app build` into the same `dist/`, racing `renderers.mjs`. Fixed via `test.describe.configure({ mode: 'serial' })` in `e2e/tests/astro-app.spec.ts`.
  2. **next-app `body > noscript` missing** — React 18 strips `<noscript>` from the DOM after hydration in App Router. Switched to verifying noscript in the SSR HTML response (`page.request.get`).
  3. **next-app dataLayer empty** — `gtm-bridge.tsx` called `setConsentDefaults` from a `useEffect` AFTER `GtmProvider` had already auto-init'd the client; the security-hardening commit (e1140d3) made this throw. Moved consent-defaults call into `GtmProvider`'s `onBeforeInit` hook.
  4. **ssr-csp `toHaveAttribute('nonce', '')`** — Chromium hides the `nonce` content attribute under CSP (returns `null`, not `""`); the IDL `.nonce` property is preserved. Removed the broken attribute assertion; the bootstrap-driven `data-gtm-nonce-prop` body attr already verifies the IDL prop is intact.
- **2026-04-14** — Created this file. CLAUDE.md had mandated `/TODO.md` but it didn't exist.
- **2026-04-14** — Added `LICENSE` at repo root (package.json declared MIT with no file backing it).
- **2026-04-14** — Added `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.github/pull_request_template.md`.

## Codecov setup

Owner action required (can't be done from a PR):

1. Go to <https://codecov.io>, sign in with GitHub, add `jwiedeman/GTM-Kit`.
2. Copy the upload token from the Codecov project settings.
3. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**.
   - Name: `CODECOV_TOKEN`
   - Value: _(paste the token)_
4. Re-run the latest CI workflow (or push a commit). The badge will flip from "unknown" to the coverage percentage after the first successful upload from `main`.

The upload step at `.github/workflows/ci.yml:66-83` is already correctly wired and gated on the secret being present, so no workflow changes are needed.
