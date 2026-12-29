import type { DataLayerValue } from './types';
import { describeRegionProblem } from './consent/regions';

const CONSENT_COMMAND = 'consent' as const;
const CONSENT_DEFAULT = 'default' as const;
const CONSENT_UPDATE = 'update' as const;

/**
 * The four consent categories tracked by Google Consent Mode v2.
 */
const CONSENT_KEYS = ['ad_storage', 'analytics_storage', 'ad_user_data', 'ad_personalization'] as const;

/**
 * A consent category key: 'ad_storage' | 'analytics_storage' | 'ad_user_data' | 'ad_personalization'
 */
export type ConsentKey = (typeof CONSENT_KEYS)[number];

/**
 * A consent decision: 'granted' or 'denied'
 */
export type ConsentDecision = 'granted' | 'denied';

/**
 * Consent state object for one or more categories.
 *
 * This is a **partial** record - you only need to specify the categories you want to set.
 * Unspecified categories retain their previous state when using `updateConsent()`.
 *
 * @example
 * ```ts
 * // All four categories
 * const fullState: ConsentState = {
 *   ad_storage: 'granted',
 *   analytics_storage: 'granted',
 *   ad_user_data: 'granted',
 *   ad_personalization: 'granted'
 * };
 *
 * // Single category (partial update)
 * const partialState: ConsentState = {
 *   analytics_storage: 'granted'
 * };
 *
 * // Multiple specific categories
 * const mixedState: ConsentState = {
 *   analytics_storage: 'granted',
 *   ad_storage: 'denied'
 * };
 * ```
 */
export type ConsentState = Partial<Record<ConsentKey, ConsentDecision>>;

export interface ConsentRegionOptions {
  /**
   * ISO 3166-1 country codes (`ES`) or ISO 3166-2 subdivision codes (`US-CA`) that the consent command applies to.
   */
  region?: readonly string[];
  /**
   * Milliseconds to wait for an explicit update before firing tags when using the default command.
   */
  waitForUpdate?: number;
}

export type ConsentCommand = typeof CONSENT_DEFAULT | typeof CONSENT_UPDATE;

export interface ConsentCommandInput {
  command: ConsentCommand;
  state: ConsentState;
  options?: ConsentRegionOptions;
}

/**
 * A consent command always has exactly three parts: `'consent'`, the command, and ONE
 * object holding both the consent states and any options (`region`, `wait_for_update`).
 *
 * This mirrors `gtag('consent', 'default', { ad_storage: 'denied', wait_for_update: 500 })`.
 * gtm.js discards a consent command that carries a fourth argument, so options must never
 * be passed separately.
 */
export type ConsentCommandParameters = ConsentState & { region?: string[]; wait_for_update?: number };

export type ConsentCommandValue = [typeof CONSENT_COMMAND, ConsentCommand, ConsentCommandParameters];

const isConsentKey = (value: string): value is ConsentKey => (CONSENT_KEYS as readonly string[]).includes(value);

const isConsentDecision = (value: unknown): value is ConsentDecision => value === 'granted' || value === 'denied';

const warnedRegions = new Set<string>();

/**
 * Once-per-code dev-time warning for region strings Google will not match (e.g. "EEA").
 * Deliberately a warning, not a throw: older docs recommended `region: ['EEA']`, and a throw
 * would break existing apps on a minor release. Planned to become an error in the next major.
 */
const warnOnSuspiciousRegions = (regions: readonly string[]) => {
  for (const region of regions) {
    const problem = describeRegionProblem(region);
    if (problem && !warnedRegions.has(region)) {
      warnedRegions.add(region);
      console.warn(`[gtm-kit] Invalid consent region: ${problem}`);
    }
  }
};

/** @internal test helper */
export const __resetRegionWarnings = () => warnedRegions.clear();

const assertValidRegions = (regions: readonly string[]) => {
  if (!Array.isArray(regions)) {
    throw new Error(
      'Consent region list must be an array of ISO 3166-2 region codes. ' +
        `Received: ${typeof regions}. ` +
        'Example: { region: ["US-CA", "ES"] } or { region: [...EEA_REGION_CODES] }'
    );
  }

  for (const region of regions) {
    if (typeof region !== 'string' || region.trim().length === 0) {
      throw new Error(
        'Consent region codes must be non-empty ISO 3166-2 strings. ' +
          `Received: ${region === null ? 'null' : typeof region}. ` +
          'Example: "US-CA", "ES", "US"'
      );
    }
  }

  warnOnSuspiciousRegions(regions);
};

const assertValidWaitForUpdate = (waitForUpdate: number) => {
  if (!Number.isFinite(waitForUpdate) || waitForUpdate < 0) {
    throw new Error(
      `Invalid waitForUpdate value: ${waitForUpdate}. ` +
        'waitForUpdate must be a non-negative finite number representing milliseconds to wait for consent update. ' +
        'Example: { waitForUpdate: 500 }'
    );
  }
};

export const normalizeConsentState = (state: ConsentState): ConsentState => {
  const normalizedEntries = Object.entries(state ?? {}).map(([key, value]) => {
    if (!isConsentKey(key)) {
      throw new Error(
        `Invalid consent key: "${key}". ` +
          'Valid keys are: ad_storage, analytics_storage, ad_user_data, ad_personalization. ' +
          'Example: { ad_storage: "granted", analytics_storage: "denied" }'
      );
    }

    if (!isConsentDecision(value)) {
      throw new Error(
        `Invalid consent value for key "${key}": ${value === null ? 'null' : typeof value === 'string' ? `"${value}"` : value}. ` +
          'Consent values must be "granted" or "denied". ' +
          'Example: { ad_storage: "granted" }'
      );
    }

    return [key, value] as const;
  });

  if (!normalizedEntries.length) {
    throw new Error(
      'At least one consent key/value pair is required. ' +
        'Example: { ad_storage: "granted", analytics_storage: "granted" }'
    );
  }

  const normalizedState = {} as ConsentState;
  for (const [key, value] of normalizedEntries) {
    normalizedState[key as ConsentKey] = value;
  }

  return Object.freeze(normalizedState);
};

const normalizeOptions = (options?: ConsentRegionOptions): Record<string, unknown> | undefined => {
  if (!options) {
    return undefined;
  }

  const payload: Record<string, unknown> = {};

  if (options.region) {
    assertValidRegions(options.region);
    if (options.region.length) {
      payload.region = [...options.region];
    }
  }

  if (typeof options.waitForUpdate === 'number') {
    assertValidWaitForUpdate(options.waitForUpdate);
    payload.wait_for_update = options.waitForUpdate;
  }

  return Object.keys(payload).length ? payload : undefined;
};

export const buildConsentCommand = ({ command, state, options }: ConsentCommandInput): ConsentCommandValue => {
  if (command !== CONSENT_DEFAULT && command !== CONSENT_UPDATE) {
    throw new Error(
      `Unsupported consent command: "${command}". ` +
        'Valid commands are "default" (for initial consent state) or "update" (for user consent changes). ' +
        'Example: buildConsentCommand({ command: "default", state: { analytics_storage: "denied" } })'
    );
  }

  const normalizedState = normalizeConsentState(state);
  const normalizedOptions = normalizeOptions(options);

  // Options go INSIDE the parameters object, next to the consent states. Passing them as a
  // fourth argument makes gtm.js ignore the whole command (verified against real gtm.js by
  // the conformance suite), which silently left sites with no consent defaults at all.
  if (normalizedOptions) {
    return [CONSENT_COMMAND, command, Object.freeze({ ...normalizedState, ...normalizedOptions })];
  }

  return [CONSENT_COMMAND, command, normalizedState];
};

const isArgumentsObject = (value: unknown): value is IArguments =>
  Object.prototype.toString.call(value) === '[object Arguments]';

/**
 * Converts a command array such as `['consent', 'update', {...}]` into the `arguments`
 * object that `gtag()` pushes.
 *
 * This matters: gtm.js only treats an entry as a gtag command (consent, config, event, ...)
 * when it is an `Arguments` object. The same values pushed as a plain Array are silently
 * ignored, so consent defaults and updates would never reach Consent Mode.
 */
export const toGtagArguments = (command: readonly unknown[]): DataLayerValue => {
  const capture = function (..._values: unknown[]): IArguments {
    // eslint-disable-next-line prefer-rest-params
    return arguments;
  };
  // An Arguments object is the one dataLayer value that is neither a plain object, an array
  // nor a function, so it has to be widened to DataLayerValue here, once.
  return capture(...command) as unknown as DataLayerValue;
};

/**
 * Returns a dataLayer entry as a command array, whether it was pushed as an Array or as a
 * gtag `arguments` object. Returns `null` for anything else (events, data, callbacks).
 *
 * Use this when reading the dataLayer, e.g. to find consent commands:
 *
 * @example
 * ```ts
 * const consentCommands = window.dataLayer
 *   .map(toCommandArray)
 *   .filter((command) => command?.[0] === 'consent');
 * ```
 */
export const toCommandArray = (value: unknown): unknown[] | null => {
  if (Array.isArray(value)) {
    return value;
  }

  if (isArgumentsObject(value)) {
    return Array.from(value);
  }

  return null;
};

export const createConsentCommandValue = (input: ConsentCommandInput): DataLayerValue => {
  // Spread the tuple to convert it to a plain array for DataLayerValue compatibility
  return [...buildConsentCommand(input)];
};

export const createConsentDefaultsCommand = (state: ConsentState, options?: ConsentRegionOptions): DataLayerValue =>
  createConsentCommandValue({ command: CONSENT_DEFAULT, state, options });

export const createConsentUpdateCommand = (state: ConsentState, options?: ConsentRegionOptions): DataLayerValue =>
  createConsentCommandValue({ command: CONSENT_UPDATE, state, options });

/**
 * Builds a small inline script that sets Consent Mode defaults, for rendering into the
 * `<head>` of a server-rendered page BEFORE the GTM snippet.
 *
 * Why: when GTM is loaded from server-rendered HTML it starts during HTML parsing. Consent
 * defaults set from client code (a provider's `onBeforeInit`, an effect) run after
 * hydration, which is too late: tags may already have fired without them. This script runs
 * synchronously, first.
 *
 * The output is safe to place in a `<script>` element: the state is validated, the
 * dataLayer name must be a plain identifier, and `<` is escaped so the payload cannot end
 * the script element.
 *
 * @example
 * ```ts
 * const script = createConsentDefaultsScript(consentPresets.eeaDefault, { waitForUpdate: 500 });
 * // <script>{script}</script> ... then the GTM snippet
 * ```
 */
export const createConsentDefaultsScript = (
  state: ConsentState,
  options?: ConsentRegionOptions,
  dataLayerName = 'dataLayer'
): string => {
  if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(dataLayerName)) {
    throw new Error(
      `Invalid dataLayer name: "${dataLayerName}". ` + 'DataLayer names must be valid JavaScript identifiers.'
    );
  }

  const [, , parameters] = buildConsentCommand({ command: CONSENT_DEFAULT, state, options });
  const json = JSON.stringify([parameters])
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  // Pushed through a function so the entry is an `arguments` object, the only form gtm.js
  // treats as a consent command.
  return (
    `window.${dataLayerName}=window.${dataLayerName}||[];` +
    `(function(){window.${dataLayerName}.push(arguments)}).apply(null,["consent","default"].concat(${json}));`
  );
};

export const consent = {
  buildConsentCommand,
  createConsentDefaultsCommand,
  createConsentUpdateCommand,
  normalizeConsentState
};
