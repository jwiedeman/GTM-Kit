/**
 * Shape check for consent `region` strings. Kept apart from `region-codes.ts` so the code lists
 * stay tree-shakeable out of bundles that only import `createGtmClient`.
 */

const REGION_SHAPE = /^[A-Z]{2}(-[A-Z0-9]{1,3})?$/;

/** Returns a short description of what is wrong with a region string, or undefined if it looks valid. */
export const describeRegionProblem = (region: string): string | undefined => {
  const code = region.trim();
  // "UK" is shaped like a country code but is not the ISO 3166-1 code for the United Kingdom ("GB").
  if (REGION_SHAPE.test(code) && code !== 'UK') {
    return undefined;
  }
  return (
    `"${region}" is not an ISO 3166 country ("ES") or subdivision ("US-CA") code and will not match any visitor. ` +
    (/^(EEA|EU)$/i.test(code) ? 'Use EEA_REGION_CODES.' : code === 'UK' ? 'Use "GB".' : '')
  );
};
