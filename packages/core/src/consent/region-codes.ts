/**
 * Region codes for the consent-mode `region` parameter.
 *
 * Google's `region` takes ISO 3166-1 alpha-2 country codes (`ES`) or ISO 3166-2
 * subdivision codes (`US-CA`). It does NOT accept group names such as `EEA` or `EU`;
 * list the countries instead. Google's own example: `'region': ['ES', 'US-AK']`
 * (https://developers.google.com/tag-platform/security/guides/consent).
 *
 * Sources: the 27 EU member states from https://european-union.europa.eu/principles-countries-history/eu-countries_en ;
 * the three EEA EFTA states (Iceland, Liechtenstein, Norway) from https://www.efta.int/eea/eea-agreement/eea-basic-features
 * (30 EEA states in total). Codes are ISO 3166-1 alpha-2 (note Greece is `GR`, not `EL`).
 * This is a snapshot: if EEA membership changes, update this list or pass your own codes.
 */

/** The 27 EU member states plus Iceland, Liechtenstein and Norway (30 EEA states). */
export const EEA_REGION_CODES: readonly string[] = /*#__PURE__*/ Object.freeze([
  // EU27
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  // EEA EFTA states
  'IS',
  'LI',
  'NO'
]);

/**
 * United Kingdom and Switzerland. Not EEA members, but commonly given the same treatment
 * (UK GDPR / Swiss FADP). Kept separate so you opt in deliberately.
 */
export const UK_CH_REGION_CODES: readonly string[] = /*#__PURE__*/ Object.freeze(['GB', 'CH']);

/** EEA plus United Kingdom and Switzerland: the usual "European" consent-default audience. */
export const EEA_UK_CH_REGION_CODES: readonly string[] = /*#__PURE__*/ Object.freeze([
  ...EEA_REGION_CODES,
  ...UK_CH_REGION_CODES
]);
