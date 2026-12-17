import { render, waitFor } from '@testing-library/react';
import React, { StrictMode } from 'react';
import type { ComponentType, JSX } from 'react';
import {
  resetSharedGtmClients,
  withGtm,
  type LegacyGtmApi,
  type LegacyGtmProps,
  type WithGtmOptions
} from '../with-gtm';
import { createGtmClient } from '@jwiedeman/gtm-kit';
import type {
  ConsentRegionOptions,
  ConsentState,
  CreateGtmClientOptions,
  DataLayerValue,
  GtmClient,
  ScriptLoadState
} from '@jwiedeman/gtm-kit';

jest.mock('@jwiedeman/gtm-kit', () => {
  const actual = jest.requireActual('@jwiedeman/gtm-kit');
  return {
    ...actual,
    createGtmClient: jest.fn()
  };
});

type MockClient = GtmClient & {
  init: jest.Mock<void, []>;
  teardown: jest.Mock<void, []>;
  push: jest.Mock<void, [DataLayerValue]>;
  setConsentDefaults: jest.Mock<void, [ConsentState, ConsentRegionOptions | undefined]>;
  updateConsent: jest.Mock<void, [ConsentState, ConsentRegionOptions | undefined]>;
  isInitialized: jest.Mock<boolean, []>;
  isReady: jest.Mock<boolean, []>;
  whenReady: jest.Mock<Promise<ScriptLoadState[]>, []>;
  onReady: jest.Mock<() => void, [(state: ScriptLoadState[]) => void]>;
  getDiagnostics: jest.Mock;
};

const createMockClient = (): MockClient => ({
  dataLayerName: 'dataLayer',
  init: jest.fn(),
  teardown: jest.fn(),
  push: jest.fn(),
  setConsentDefaults: jest.fn(),
  updateConsent: jest.fn(),
  isInitialized: jest.fn(() => true),
  isReady: jest.fn(() => true),
  whenReady: jest.fn(() => Promise.resolve([])),
  onReady: jest.fn((callback: (state: ScriptLoadState[]) => void) => {
    callback([]);
    return jest.fn();
  }),
  getDiagnostics: jest.fn(() => ({
    initialized: true,
    ready: true,
    dataLayerName: 'dataLayer',
    dataLayerSize: 0,
    queueSize: 0,
    consentCommandsDelivered: 0,
    containers: ['GTM-LEGACY'],
    scriptStates: [],
    uptimeMs: 0,
    debugMode: false
  }))
});

const baseConfig: CreateGtmClientOptions = { containers: 'GTM-LEGACY' };

const mockedCreateClient = jest.mocked(createGtmClient);

describe('withGtm', () => {
  beforeEach(() => {
    // Clients are shared per configuration across wrapped components; start each test clean.
    resetSharedGtmClients();
    mockedCreateClient.mockReset();
  });

  const createHarness = <PropName extends string = 'gtm'>(options: WithGtmOptions<PropName>) => {
    return function wrapComponent<P extends LegacyGtmProps<PropName>>(ComponentToWrap: ComponentType<P>) {
      return withGtm(options)(ComponentToWrap);
    };
  };

  it('injects a GTM API prop and delegates calls to the client', async () => {
    const client = createMockClient();
    mockedCreateClient.mockReturnValue(client);

    type Props = LegacyGtmProps & { onRender: (api: LegacyGtmApi) => void };

    class LegacyComponent extends React.Component<Props> {
      componentDidMount(): void {
        const { gtm, onRender } = this.props;
        gtm.push({ event: 'legacy-event' });
        gtm.updateConsent({ ad_storage: 'granted' });
        onRender(gtm);
      }

      render(): JSX.Element {
        return <div>legacy-ready</div>;
      }
    }

    const Wrapped = createHarness({ config: baseConfig })(LegacyComponent);

    const onRender = jest.fn();

    const { findByText } = render(<Wrapped onRender={onRender} />);

    await findByText('legacy-ready');

    expect(client.init).toHaveBeenCalledTimes(1);
    expect(client.push).toHaveBeenCalledWith({ event: 'legacy-event' });
    expect(client.updateConsent).toHaveBeenCalledWith({ ad_storage: 'granted' }, undefined);
    expect(onRender).toHaveBeenCalledTimes(1);
    expect(onRender.mock.calls[0][0].client).toBe(client);
  });

  it('tears down the client on unmount', async () => {
    const client = createMockClient();
    mockedCreateClient.mockReturnValue(client);

    class LegacyComponent extends React.Component<LegacyGtmProps> {
      render(): JSX.Element {
        return <div>legacy</div>;
      }
    }

    const Wrapped = createHarness({ config: baseConfig })(LegacyComponent);

    const { unmount, findByText } = render(<Wrapped />);

    await findByText('legacy');

    unmount();

    expect(client.teardown).toHaveBeenCalledTimes(1);
  });

  it('remains StrictMode-safe by tearing down between development re-renders', async () => {
    const clients: MockClient[] = [];
    mockedCreateClient.mockImplementation(() => {
      const client = createMockClient();
      clients.push(client);
      return client;
    });

    class LegacyComponent extends React.Component<LegacyGtmProps> {
      render(): JSX.Element {
        return <div>strict</div>;
      }
    }

    const Wrapped = createHarness({ config: baseConfig })(LegacyComponent);

    const { unmount } = render(
      <StrictMode>
        <Wrapped />
      </StrictMode>
    );

    await waitFor(() => {
      expect(clients.length).toBeGreaterThanOrEqual(1);
    });

    const latest = clients[clients.length - 1];

    await waitFor(() => {
      expect(latest.init).toHaveBeenCalled();
    });

    clients.slice(0, -1).forEach((client) => {
      expect(client.teardown.mock.calls.length).toBe(client.init.mock.calls.length);
    });

    unmount();

    expect(latest.teardown.mock.calls.length).toBe(latest.init.mock.calls.length);
  });

  it('supports custom prop names for the injected API', async () => {
    const client = createMockClient();
    mockedCreateClient.mockReturnValue(client);

    type CustomProps = LegacyGtmProps<'tracker'>;

    class LegacyComponent extends React.Component<CustomProps> {
      render(): JSX.Element {
        this.props.tracker.push({ event: 'custom-prop' });
        return <div>custom</div>;
      }
    }

    const Wrapped = createHarness({ config: baseConfig, propName: 'tracker' })(LegacyComponent);

    const { findByText } = render(<Wrapped />);

    await findByText('custom');

    expect(client.push).toHaveBeenCalledWith({ event: 'custom-prop' });
  });

  it('shares one client between components wrapped with the same configuration', async () => {
    const client = createMockClient();
    (createGtmClient as jest.Mock).mockReturnValue(client);
    const config: CreateGtmClientOptions = { containers: 'GTM-SHARED' };

    const First = withGtm({ config })(({ gtm }: LegacyGtmProps) => (
      <button type="button" onClick={() => gtm.push({ event: 'first' })}>
        first
      </button>
    ));
    // A separate withGtm() call with an equal (not identical) config object, as in the README.
    const Second = withGtm({ config: { containers: 'GTM-SHARED' } })(({ gtm }: LegacyGtmProps) => (
      <button type="button" onClick={() => gtm.push({ event: 'second' })}>
        second
      </button>
    ));

    const first = render(<First />);
    const second = render(<Second />);

    expect(createGtmClient).toHaveBeenCalledTimes(1);
    expect(client.init).toHaveBeenCalledTimes(1);

    // Unmounting one of them must not tear GTM down for the other.
    first.unmount();
    expect(client.teardown).not.toHaveBeenCalled();

    second.getByText('second').click();
    expect(client.push).toHaveBeenCalledWith({ event: 'second' });

    second.unmount();
    expect(client.teardown).toHaveBeenCalledTimes(1);
  });

  it('uses separate clients for different configurations', () => {
    (createGtmClient as jest.Mock).mockImplementation(() => createMockClient());

    const A = withGtm({ config: { containers: 'GTM-AAA' } })(() => <span>a</span>);
    const B = withGtm({ config: { containers: 'GTM-BBB' } })(() => <span>b</span>);
    render(<A />);
    render(<B />);

    expect(createGtmClient).toHaveBeenCalledTimes(2);
  });
});
