import {
  buildConsentCommand,
  consent,
  consentPresets,
  createConsentDefaultsCommand,
  createConsentUpdateCommand,
  getConsentPreset,
  eeaDefault,
  allGranted,
  analyticsOnly,
  EEA_REGION_CODES,
  UK_CH_REGION_CODES,
  EEA_UK_CH_REGION_CODES
} from '../../src';
import { __resetRegionWarnings } from '../consent';

describe('consent helpers', () => {
  it('normalizes and freezes consent state', () => {
    const state = consent.normalizeConsentState({
      ad_storage: 'granted',
      analytics_storage: 'denied'
    });

    expect(state).toEqual({
      ad_storage: 'granted',
      analytics_storage: 'denied'
    });
    expect(Object.isFrozen(state)).toBe(true);
  });

  it('throws on invalid consent keys', () => {
    expect(() =>
      consent.normalizeConsentState({
        // @ts-expect-error intentional invalid key for runtime validation test
        invalid_key: 'granted'
      })
    ).toThrow(/Invalid consent key/);
  });

  it('throws on invalid consent values', () => {
    expect(() =>
      consent.normalizeConsentState({
        // @ts-expect-error intentional invalid value for runtime validation test
        ad_storage: 'maybe'
      })
    ).toThrow(/Invalid consent value/);
  });

  it('throws when state is empty', () => {
    expect(() => consent.normalizeConsentState({})).toThrow(/At least one consent key/);
  });

  it('builds consent commands with optional metadata', () => {
    expect(
      buildConsentCommand({
        command: 'update',
        state: { ad_storage: 'granted' }
      })
    ).toEqual(['consent', 'update', { ad_storage: 'granted' }]);

    expect(
      buildConsentCommand({
        command: 'default',
        state: { ad_storage: 'denied', analytics_storage: 'denied' },
        options: { region: ['US-CA', 'ES'], waitForUpdate: 5000 }
      })
    ).toEqual([
      'consent',
      'default',
      { ad_storage: 'denied', analytics_storage: 'denied', region: ['US-CA', 'ES'], wait_for_update: 5000 }
    ]);
  });

  it('creates typed consent helpers for defaults and updates', () => {
    expect(
      createConsentDefaultsCommand({ analytics_storage: 'denied' }, { region: ['DE', 'FR'], waitForUpdate: 1000 })
    ).toEqual(['consent', 'default', { analytics_storage: 'denied', region: ['DE', 'FR'], wait_for_update: 1000 }]);

    expect(createConsentUpdateCommand({ ad_personalization: 'granted' })).toEqual([
      'consent',
      'update',
      { ad_personalization: 'granted' }
    ]);
  });

  it('throws when consent metadata is invalid', () => {
    expect(() =>
      buildConsentCommand({
        command: 'default',
        state: { ad_storage: 'granted' },
        options: { region: [''] }
      })
    ).toThrow(/Consent region codes must be non-empty ISO 3166-2 strings/);

    expect(() =>
      buildConsentCommand({
        command: 'default',
        state: { ad_storage: 'granted' },
        options: { waitForUpdate: -10 }
      })
    ).toThrow(/waitForUpdate must be a non-negative/);
  });

  it('exposes immutable presets and clone helper', () => {
    expect(consentPresets.eeaDefault.ad_storage).toBe('denied');
    expect(Object.isFrozen(consentPresets.analyticsOnly)).toBe(true);

    const clone = getConsentPreset('allGranted');
    expect(clone).toEqual(consentPresets.allGranted);
    expect(Object.isFrozen(clone)).toBe(false);
    clone.ad_storage = 'denied';
    expect(consentPresets.allGranted.ad_storage).toBe('granted');
  });

  it('exports convenience preset references', () => {
    // Verify direct exports match the presets object
    expect(eeaDefault).toBe(consentPresets.eeaDefault);
    expect(allGranted).toBe(consentPresets.allGranted);
    expect(analyticsOnly).toBe(consentPresets.analyticsOnly);

    // Verify the content
    expect(eeaDefault.ad_storage).toBe('denied');
    expect(eeaDefault.analytics_storage).toBe('denied');
    expect(allGranted.ad_storage).toBe('granted');
    expect(allGranted.analytics_storage).toBe('granted');
    expect(analyticsOnly.analytics_storage).toBe('granted');
    expect(analyticsOnly.ad_storage).toBe('denied');
  });
});

describe('consent region validation', () => {
  let warn: jest.SpyInstance;
  beforeEach(() => {
    __resetRegionWarnings();
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => warn.mockRestore());

  it('warns (without throwing) that "EEA" is not a valid region and points at EEA_REGION_CODES', () => {
    const cmd = createConsentDefaultsCommand({ ad_storage: 'denied' }, { region: ['EEA'] });
    expect((cmd as unknown as unknown[])[2]).toEqual({ ad_storage: 'denied', region: ['EEA'] });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toMatch(/"EEA" is not an ISO 3166 country.*EEA_REGION_CODES/);
  });

  it('warns once per distinct bad code', () => {
    createConsentDefaultsCommand({ ad_storage: 'denied' }, { region: ['EEA'] });
    createConsentDefaultsCommand({ ad_storage: 'denied' }, { region: ['EEA', 'UK'] });
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls[1][0]).toMatch(/"GB"/);
  });

  it('does not warn for country and subdivision codes or the exported lists', () => {
    createConsentDefaultsCommand({ ad_storage: 'denied' }, { region: ['ES', 'US-CA', ...EEA_UK_CH_REGION_CODES] });
    expect(warn).not.toHaveBeenCalled();
  });

  it('exports 30 EEA codes plus GB and CH, all ISO alpha-2 shaped and unique', () => {
    expect(EEA_REGION_CODES).toHaveLength(30);
    expect(new Set(EEA_REGION_CODES).size).toBe(30);
    expect(EEA_REGION_CODES).toEqual(expect.arrayContaining(['DE', 'GR', 'IS', 'LI', 'NO']));
    expect(EEA_REGION_CODES).not.toContain('GB');
    expect(EEA_REGION_CODES).not.toContain('CH');
    expect([...UK_CH_REGION_CODES]).toEqual(['GB', 'CH']);
    expect(EEA_UK_CH_REGION_CODES).toHaveLength(32);
    for (const c of EEA_UK_CH_REGION_CODES) expect(c).toMatch(/^[A-Z]{2}$/);
  });
});
