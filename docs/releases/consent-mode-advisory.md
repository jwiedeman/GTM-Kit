# Advisory: Consent Mode did not reach Google Tag Manager

**Upgrade to 1.6.1 or later.** If you use Consent Mode with GTM Kit, your consent signals may
never have reached Google Tag Manager, depending on the version and the options you used.

| You use                                                  | Broken in        | Fixed in |
| -------------------------------------------------------- | ---------------- | -------- |
| `setConsentDefaults()` / `updateConsent()`               | 1.2.2 and before | 1.3.0    |
| `waitForUpdate` or `region` options with either function | 1.6.0 and before | 1.6.1    |
| `createConsentDefaultsScript()` with options             | 1.3.0 to 1.6.0   | 1.6.1    |
| Granting, revoking, then granting again (or the reverse) | 1.2.2 and before | 1.3.0    |
| `debug: true`                                            | 1.2.2 and before | 1.3.0    |

## What went wrong

**Consent commands were pushed in a form gtm.js ignores (fixed in 1.3.0).** GTM only treats
a dataLayer entry as a command such as `consent` when it is the `arguments` object that
`gtag()` pushes. GTM Kit pushed a plain array with the same contents. gtm.js accepted the
array into the dataLayer and did nothing with it, so no consent default or update ever took
effect.

**Options were sent as a separate argument (fixed in 1.6.1).** Google's API takes
`region` and `wait_for_update` in the same object as the consent states:

```js
gtag('consent', 'default', { ad_storage: 'denied', wait_for_update: 500 });
```

GTM Kit sent them as a fourth argument. gtm.js discards a consent command that has one, so
anyone passing `waitForUpdate` or `region` still had no consent defaults after 1.3.0.

**Repeated states were de-duplicated (fixed in 1.3.0).** Updates were compared against
every state ever sent, so grant, deny, grant lost the second grant, and deny, grant, deny
lost the second deny: tags kept running after a visitor withdrew consent.

**Debug mode bypassed GTM (fixed in 1.3.0).** With `debug: true`, pushes made after GTM had
loaded were appended to the dataLayer without passing through GTM's own push function, so
GTM never processed them.

## Who is affected

- Anyone on 1.2.2 or earlier who relied on Consent Mode.
- Anyone on 1.3.0 to 1.6.0 who passed `waitForUpdate` or `region`.

If your GTM container reads consent state (Google tags with Consent Mode, or tags with
consent requirements), those tags behaved as if no consent default had been set.

## What to do

1. Upgrade every `@jwiedeman/gtm-kit*` package to 1.6.1 or later. They are versioned
   together.
2. Check in [Tag Assistant](https://tagassistant.google.com/) or GTM's Preview mode: the
   **Consent** tab should show your default state on page load and each update afterwards.
3. If you read consent commands back out of the dataLayer in your own code, use
   `toCommandArray(entry)` instead of `Array.isArray(entry)`. Commands are `arguments`
   objects now.

## How this is prevented from now on

Unit tests checked what GTM Kit wrote to the dataLayer, and the wrong shapes looked fine.
The [conformance suite](https://github.com/jwiedeman/GTM-Kit/tree/main/conformance) now runs
GTM Kit against the real gtm.js every night and asserts on what Google Tag Manager itself
recorded. It found the 1.6.1 issue on its first run, and includes control tests that will
fail if Google ever changes how it treats these forms.
