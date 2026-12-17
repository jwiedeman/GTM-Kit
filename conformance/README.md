# Conformance suite

Runs GTM Kit against the **real** `gtm.js` and checks what Google Tag Manager did with the
dataLayer, by reading GTM's own internal state (`google_tag_data.ics` for Consent Mode, the
container's data model for events).

Unit and end-to-end tests check what GTM Kit writes. They cannot tell you whether GTM
accepts it. Two bugs got past more than a thousand such tests:

- Consent commands were pushed as plain arrays. gtm.js only treats a gtag `arguments`
  object as a command and silently ignored them.
- Consent options (`waitForUpdate`, `region`) were sent as a fourth argument. gtm.js
  discards a consent command that has one.

Both are now cases in this suite, along with control tests that pin Google's behaviour: if
gtm.js ever starts accepting those forms, a control test fails and we find out.

## Running it

```bash
pnpm --filter @jwiedeman/gtm-kit build
GTM_CONFORMANCE_CONTAINER=GTM-XXXXXXX pnpm run conformance
```

Use any real container ID. The harness aborts every request except the page itself and
`gtm.js`, so nothing a tag in that container tries to send leaves the machine.

If Playwright's bundled browser is not installed, point at one you have with
`PW_EXECUTABLE_PATH=/path/to/chrome`.

## In CI

`.github/workflows/conformance.yml` runs it nightly, after changes to core on `main`, and on
demand. It reads the container from the repository variable `GTM_CONFORMANCE_CONTAINER`. It
is not a pull-request gate because it depends on the network and on Google.
