/**
 * @jest-environment node
 */
import type { App } from 'vue';
import { GtmPlugin } from '../plugin';

describe('GtmPlugin during server-side rendering', () => {
  it('does not initialize GTM or create a process-wide dataLayer', () => {
    const provided = new Map<unknown, unknown>();
    const app = {
      provide: (key: unknown, value: unknown) => provided.set(key, value),
      config: { globalProperties: {} as Record<string, unknown> },
      unmount: () => undefined
    } as unknown as App;

    GtmPlugin.install?.(app, { containers: 'GTM-SSR' });

    const context = Array.from(provided.values())[0] as {
      client: { isInitialized(): boolean };
      push(v: unknown): void;
    };
    expect(context.client.isInitialized()).toBe(false);
    // Pushing on the server must not throw and must not leak into the Node process.
    context.push({ event: 'ssr_event' });
    expect((globalThis as Record<string, unknown>).dataLayer).toBeUndefined();
  });
});
