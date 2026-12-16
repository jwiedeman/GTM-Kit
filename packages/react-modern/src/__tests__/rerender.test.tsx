import { render } from '@testing-library/react';
import { useState } from 'react';
import type { JSX } from 'react';
import { GtmProvider, useGtmPush } from '../provider';

const globalScope = globalThis as Record<string, unknown>;

const startEvents = (): unknown[] =>
  ((globalScope.dataLayer as unknown[]) ?? []).filter(
    (entry) => typeof entry === 'object' && entry !== null && (entry as { event?: string }).event === 'gtm.js'
  );

const PushOnce = (): JSX.Element => {
  const push = useGtmPush();
  return (
    <button type="button" onClick={() => push({ event: 'clicked' })}>
      push
    </button>
  );
};

describe('GtmProvider re-renders', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    delete globalScope.dataLayer;
  });

  it('does not tear GTM down and start it again when the parent re-renders with an inline config', () => {
    let rerenderParent: () => void = () => undefined;
    const beforeInit = jest.fn();

    // This is how every README example passes config: a new object (and new callbacks) on
    // each render of the parent.
    const App = (): JSX.Element => {
      const [, setTick] = useState(0);
      rerenderParent = () => setTick((tick) => tick + 1);
      return (
        <GtmProvider config={{ containers: 'GTM-RERENDER' }} onBeforeInit={(client) => beforeInit(client)}>
          <PushOnce />
        </GtmProvider>
      );
    };

    const { getByText, unmount } = render(<App />);
    const scriptBefore = document.querySelector('script[data-gtm-container-id="GTM-RERENDER"]');
    const dataLayerBefore = globalScope.dataLayer;
    getByText('push').click();

    for (let index = 0; index < 3; index++) {
      const { act } = jest.requireActual('@testing-library/react');
      act(() => rerenderParent());
    }

    expect(document.querySelector('script[data-gtm-container-id="GTM-RERENDER"]')).toBe(scriptBefore);
    expect(document.querySelectorAll('script[data-gtm-container-id="GTM-RERENDER"]')).toHaveLength(1);
    expect(globalScope.dataLayer).toBe(dataLayerBefore);
    expect(globalScope.dataLayer).toContainEqual({ event: 'clicked' });
    expect(startEvents()).toHaveLength(1);
    expect(beforeInit).toHaveBeenCalledTimes(1);

    unmount();
  });

  it('still tears down when the provider unmounts', () => {
    const { unmount } = render(
      <GtmProvider config={{ containers: 'GTM-UNMOUNT' }}>
        <span>child</span>
      </GtmProvider>
    );
    expect(document.querySelectorAll('script[data-gtm-container-id="GTM-UNMOUNT"]')).toHaveLength(1);

    unmount();
    expect(document.querySelectorAll('script[data-gtm-container-id="GTM-UNMOUNT"]')).toHaveLength(0);
  });
});
