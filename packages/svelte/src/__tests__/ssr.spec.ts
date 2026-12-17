/**
 * @jest-environment node
 */
import { get } from 'svelte/store';
import { createGtmStore } from '../store';

describe('createGtmStore during server-side rendering', () => {
  it('does not initialize GTM or create a process-wide dataLayer', () => {
    const store = createGtmStore({ containers: 'GTM-SSR' });
    const value = get(store);

    expect(value.initialized).toBe(false);
    expect(value.client.isInitialized()).toBe(false);
    value.push({ event: 'ssr_event' });
    expect((globalThis as Record<string, unknown>).dataLayer).toBeUndefined();
  });
});
