import { createConsentDefaultsScript, createGtmClient, installAutoQueue, toCommandArray } from '../../src';
// gtag commands sit in the dataLayer as `arguments` objects (the only form gtm.js treats
// as a command), so "is this a command?" must accept those as well as arrays.
const isCommand = (value: unknown): value is unknown[] => toCommandArray(value) !== null;

const globalScope = globalThis as Record<string, unknown>;
const getDataLayer = (name = 'dataLayer') => globalScope[name] as unknown[];

const isConsentUpdate = (value: unknown): value is unknown[] =>
  isCommand(value) && value[0] === 'consent' && value[1] === 'update';

/**
 * Simulates what gtm.js does when it loads: it replaces `dataLayer.push` with its own
 * function so every later push is processed. Returns the values GTM "saw".
 */
const hookLikeGtm = (name = 'dataLayer'): unknown[] => {
  const seen: unknown[] = [];
  const dataLayer = globalScope[name] as unknown[];
  const originalPush = dataLayer.push;
  dataLayer.push = function (...args: unknown[]) {
    seen.push(...args);
    return originalPush.apply(dataLayer, args);
  };
  return seen;
};

describe('regressions', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    delete globalScope.dataLayer;
    delete globalScope.__gtmkit_buffer;
  });

  describe('consent updates', () => {
    it('delivers a consent state again after the user changed their mind in between', () => {
      const client = createGtmClient({ containers: 'GTM-CONSENT1' });
      client.init();

      client.updateConsent({ ad_storage: 'granted' });
      client.updateConsent({ ad_storage: 'denied' });
      client.updateConsent({ ad_storage: 'granted' });

      const updates = getDataLayer().filter(isConsentUpdate);
      expect(updates.map((entry) => entry[2])).toEqual([
        { ad_storage: 'granted' },
        { ad_storage: 'denied' },
        { ad_storage: 'granted' }
      ]);
      client.teardown();
    });

    it('delivers a second revocation (deny, grant, deny) so tags stop firing', () => {
      const client = createGtmClient({ containers: 'GTM-CONSENT2' });
      client.init();

      client.updateConsent({ analytics_storage: 'denied' });
      client.updateConsent({ analytics_storage: 'granted' });
      client.updateConsent({ analytics_storage: 'denied' });

      const updates = getDataLayer().filter(isConsentUpdate);
      expect(updates).toHaveLength(3);
      expect(updates[2][2]).toEqual({ analytics_storage: 'denied' });
      client.teardown();
    });

    it('still drops an immediately repeated identical update', () => {
      const client = createGtmClient({ containers: 'GTM-CONSENT3' });
      client.init();

      client.updateConsent({ ad_storage: 'granted' });
      client.updateConsent({ ad_storage: 'granted' });

      expect(getDataLayer().filter(isConsentUpdate)).toHaveLength(1);
      client.teardown();
    });

    it('replays a change of mind made before init in the order it happened', () => {
      const client = createGtmClient({ containers: 'GTM-CONSENT4' });

      client.updateConsent({ ad_storage: 'granted' });
      client.updateConsent({ ad_storage: 'denied' });
      client.updateConsent({ ad_storage: 'granted' });
      client.init();

      const updates = getDataLayer().filter(isConsentUpdate);
      expect(updates.map((entry) => entry[2])).toEqual([
        { ad_storage: 'granted' },
        { ad_storage: 'denied' },
        { ad_storage: 'granted' }
      ]);
      client.teardown();
    });
  });

  describe('debug mode', () => {
    it('routes pushes through the push function GTM installs after loading', () => {
      const logger = { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() };
      const client = createGtmClient({ containers: 'GTM-DEBUG1', debug: true, logger });
      client.init();

      const seenByGtm = hookLikeGtm();
      client.push({ event: 'after_gtm_loaded' });

      expect(seenByGtm).toContainEqual({ event: 'after_gtm_loaded' });
      expect(getDataLayer()).toContainEqual({ event: 'after_gtm_loaded' });
      client.teardown();
    });

    it('routes pushes through a push hook that existed before init', () => {
      globalScope.dataLayer = [];
      const seenByGtm = hookLikeGtm();

      const client = createGtmClient({ containers: 'GTM-DEBUG2', debug: true });
      client.init();
      client.push({ event: 'with_existing_hook' });

      expect(seenByGtm).toContainEqual({ event: 'with_existing_hook' });
      client.teardown();
    });
  });

  describe('hydration de-duplication', () => {
    it('skips a pre-existing value once, then delivers later identical events', () => {
      globalScope.dataLayer = [{ event: 'page_view', page_path: '/' }];
      const client = createGtmClient({ containers: 'GTM-HYDRATE1' });
      client.init();

      // Hydration replay of what the server already rendered: dropped.
      client.push({ event: 'page_view', page_path: '/' });
      // The visitor navigates away and comes back: a real second page view.
      client.push({ event: 'page_view', page_path: '/' });

      const pageViews = getDataLayer().filter(
        (value) => typeof value === 'object' && value !== null && (value as { event?: string }).event === 'page_view'
      );
      expect(pageViews).toHaveLength(2);
      client.teardown();
    });

    it('skips one hydration replay per pre-existing copy', () => {
      globalScope.dataLayer = [{ event: 'impression' }, { event: 'impression' }];
      const client = createGtmClient({ containers: 'GTM-HYDRATE2' });
      client.init();

      client.push({ event: 'impression' });
      client.push({ event: 'impression' });
      client.push({ event: 'impression' });

      const impressions = getDataLayer().filter(
        (value) => typeof value === 'object' && value !== null && (value as { event?: string }).event === 'impression'
      );
      expect(impressions).toHaveLength(3);
      client.teardown();
    });
  });

  describe('auto-queue', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('does not put early events into the dataLayer twice', () => {
      const state = installAutoQueue();
      const dataLayer = getDataLayer();

      dataLayer.push({ event: 'early_purchase', value: 100 });
      dataLayer.push({ 'gtm.start': 1, event: 'gtm.js' });
      jest.advanceTimersByTime(100);

      expect(state.gtmReady).toBe(true);
      expect(dataLayer.filter((value) => (value as { event?: string }).event === 'early_purchase')).toHaveLength(1);
      expect(dataLayer.filter((value) => (value as { event?: string }).event === 'gtm.js')).toHaveLength(1);
    });

    it('does not remove a push hook GTM installed while the queue was active', () => {
      const state = installAutoQueue();
      const dataLayer = getDataLayer();
      dataLayer.push({ event: 'early' });

      const seenByGtm = hookLikeGtm();
      state.replay();
      dataLayer.push({ event: 'late' });

      expect(seenByGtm).toContainEqual({ event: 'late' });
    });
  });

  describe('existing script detection', () => {
    it('does not mistake a container whose id merely starts with ours for our own', () => {
      const other = document.createElement('script');
      other.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-ABCD';
      document.head.appendChild(other);

      const client = createGtmClient({ containers: 'GTM-ABC' });
      client.init();

      expect(document.querySelectorAll('script[data-gtm-container-id="GTM-ABC"]')).toHaveLength(1);
      client.teardown();
    });

    it('recognises an existing snippet for the same container', () => {
      const existing = document.createElement('script');
      existing.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-SAME&l=dataLayer';
      document.head.appendChild(existing);

      const client = createGtmClient({ containers: 'GTM-SAME' });
      client.init();

      expect(document.querySelectorAll('script[src*="GTM-SAME"]')).toHaveLength(1);
      client.teardown();
    });

    it('does not throw when a container id contains characters that are special in CSS selectors', () => {
      const client = createGtmClient({ containers: 'GTM-A"]B' });
      expect(() => client.init()).not.toThrow();
      client.teardown();
    });
  });
  describe('consent command format', () => {
    const isArgumentsObject = (value: unknown) => Object.prototype.toString.call(value) === '[object Arguments]';

    it('pushes consent defaults and updates as gtag arguments objects, which is the only form gtm.js honours', () => {
      const client = createGtmClient({ containers: 'GTM-FORMAT1' });
      client.setConsentDefaults({ ad_storage: 'denied' }, { waitForUpdate: 500 });
      client.init();
      client.updateConsent({ ad_storage: 'granted' });

      const commands = getDataLayer().filter((value) => toCommandArray(value)?.[0] === 'consent');
      expect(commands).toHaveLength(2);
      expect(commands.every(isArgumentsObject)).toBe(true);
      expect(commands.some((value) => Array.isArray(value))).toBe(false);
      expect(Array.from(commands[0] as ArrayLike<unknown>)).toEqual([
        'consent',
        'default',
        { ad_storage: 'denied', wait_for_update: 500 }
      ]);
      client.teardown();
    });

    it('recognises a default set by a gtag() snippet before init and does not repeat it', () => {
      const dataLayer: unknown[] = [];
      globalScope.dataLayer = dataLayer;
      (function gtag(..._args: unknown[]) {
        // eslint-disable-next-line prefer-rest-params
        dataLayer.push(arguments);
      })('consent', 'default', { analytics_storage: 'denied' });

      const client = createGtmClient({ containers: 'GTM-FORMAT2' });
      client.setConsentDefaults({ analytics_storage: 'denied' });
      client.init();

      expect(getDataLayer().filter((value) => toCommandArray(value)?.[0] === 'consent')).toHaveLength(1);
      client.teardown();
    });
  });

  describe('teardown', () => {
    it('keeps the same dataLayer array when it existed before init, so a push hook survives', () => {
      const original: unknown[] = [{ event: 'before' }];
      globalScope.dataLayer = original;

      const client = createGtmClient({ containers: 'GTM-TEARDOWN1' });
      client.init();
      const seenByGtm = hookLikeGtm();
      client.push({ event: 'during' });
      client.teardown();

      expect(globalScope.dataLayer).toBe(original);
      expect(Array.from(original)).toEqual([{ event: 'before' }]);

      original.push({ event: 'after' });
      expect(seenByGtm).toContainEqual({ event: 'after' });
    });

    it('leaves the dataLayer alone while another client is still using it', () => {
      const first = createGtmClient({
        containers: 'GTM-TEARDOWN2',
        logger: { debug() {}, info() {}, warn() {}, error() {} }
      });
      const second = createGtmClient({
        containers: 'GTM-TEARDOWN3',
        logger: { debug() {}, info() {}, warn() {}, error() {} }
      });
      first.init();
      second.init();
      const shared = getDataLayer();
      second.push({ event: 'from_second' });

      first.teardown();

      expect(globalScope.dataLayer).toBe(shared);
      expect(shared).toContainEqual({ event: 'from_second' });

      second.push({ event: 'still_works' });
      expect(shared).toContainEqual({ event: 'still_works' });

      second.teardown();
      expect(globalScope.dataLayer).toBeUndefined();
    });
  });

  describe('createConsentDefaultsScript', () => {
    const run = (script: string): void => {
      // The script is meant to be inlined into a page; evaluate it the same way.
      new Function(script)();
    };

    it('pushes the defaults as a gtag arguments object, creating the dataLayer if needed', () => {
      run(createConsentDefaultsScript({ ad_storage: 'denied', analytics_storage: 'denied' }, { waitForUpdate: 500 }));

      const entry = getDataLayer()[0];
      expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]');
      expect(Array.from(entry as ArrayLike<unknown>)).toEqual([
        'consent',
        'default',
        { ad_storage: 'denied', analytics_storage: 'denied', wait_for_update: 500 }
      ]);
    });

    it('is not repeated when the client later sets the same defaults', () => {
      run(createConsentDefaultsScript({ ad_storage: 'denied' }));

      const client = createGtmClient({ containers: 'GTM-INLINE1' });
      client.setConsentDefaults({ ad_storage: 'denied' });
      client.init();

      expect(getDataLayer().filter((value) => toCommandArray(value)?.[0] === 'consent')).toHaveLength(1);
      client.teardown();
    });

    it('supports a custom dataLayer name and rejects one that is not an identifier', () => {
      run(createConsentDefaultsScript({ ad_storage: 'granted' }, undefined, 'customLayer'));
      expect(getDataLayer('customLayer')).toHaveLength(1);
      delete globalScope.customLayer;

      expect(() => createConsentDefaultsScript({ ad_storage: 'granted' }, undefined, "x'];alert(1);//")).toThrow(
        /Invalid dataLayer name/
      );
    });

    it('cannot close the script element it is rendered into', () => {
      const script = createConsentDefaultsScript({ ad_storage: 'denied' }, { region: ['</script><script>alert(1)//'] });
      expect(script).not.toContain('</script');
      run(script);
      const options = Array.from(getDataLayer()[0] as ArrayLike<unknown>)[2] as { region: string[] };
      expect(options.region).toEqual(['</script><script>alert(1)//']);
    });

    it('validates the consent state', () => {
      expect(() => createConsentDefaultsScript({} as never)).toThrow();
      expect(() => createConsentDefaultsScript({ ad_storage: 'maybe' } as never)).toThrow();
    });
  });

  describe('consent options', () => {
    it('never sends a fourth argument: gtm.js discards a consent command that has one', () => {
      const client = createGtmClient({ containers: 'GTM-OPTIONS1' });
      client.setConsentDefaults({ ad_storage: 'denied' }, { region: ['ES', 'US-CA'], waitForUpdate: 500 });
      client.init();
      client.updateConsent({ ad_storage: 'granted' }, { region: ['DE', 'FR'] });

      const commands = getDataLayer()
        .map((value) => toCommandArray(value))
        .filter((command): command is unknown[] => command?.[0] === 'consent');

      expect(commands).toHaveLength(2);
      for (const command of commands) {
        expect(command).toHaveLength(3);
      }
      // Options sit beside the consent states, as in gtag('consent', 'default', {...}).
      expect(commands[0][2]).toEqual({ ad_storage: 'denied', region: ['ES', 'US-CA'], wait_for_update: 500 });
      expect(commands[1][2]).toEqual({ ad_storage: 'granted', region: ['DE', 'FR'] });
      client.teardown();
    });
  });
});
