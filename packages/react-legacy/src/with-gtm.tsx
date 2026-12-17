import { Component, type ComponentType, type ReactNode } from 'react';
import {
  createGtmClient,
  type ConsentRegionOptions,
  type ConsentState,
  type CreateGtmClientOptions,
  type DataLayerValue,
  type GtmClient
} from '@jwiedeman/gtm-kit';

export interface LegacyGtmApi {
  client: GtmClient;
  push: (value: DataLayerValue) => void;
  setConsentDefaults: (state: ConsentState, options?: ConsentRegionOptions) => void;
  updateConsent: (state: ConsentState, options?: ConsentRegionOptions) => void;
}

export interface WithGtmOptions<PropName extends string = 'gtm'> {
  config: CreateGtmClientOptions;
  propName?: PropName;
}

export type LegacyGtmProps<PropName extends string = 'gtm'> = {
  [Key in PropName]: LegacyGtmApi;
};

const createLegacyApi = (client: GtmClient): LegacyGtmApi => ({
  client,
  push: (value) => client.push(value),
  setConsentDefaults: (state, options) => client.setConsentDefaults(state, options),
  updateConsent: (state, options) => client.updateConsent(state, options)
});

/**
 * One client per distinct configuration, shared by every component wrapped with it.
 *
 * The usual way to use this HOC is to wrap several components (App, a button, a banner)
 * with the same config. Giving each its own client meant several clients on one dataLayer,
 * each injecting or guarding the GTM script and each tearing things down when its component
 * unmounted. Sharing one client, reference-counted by mounted components, keeps a single
 * owner: GTM starts with the first mount and is torn down when the last one unmounts.
 */
interface SharedClient {
  client: GtmClient;
  api: LegacyGtmApi;
  mounted: number;
}

const sharedClients = new Map<string, SharedClient>();

/**
 * Forgets every shared client. For tests only: not exported from the package entry.
 * @internal
 */
export const resetSharedGtmClients = (): void => {
  sharedClients.clear();
};

const configKey = (config: CreateGtmClientOptions): string =>
  JSON.stringify([
    config.containers,
    config.dataLayerName ?? null,
    config.host ?? null,
    config.defaultQueryParams ?? null
  ]);

const getSharedClient = (config: CreateGtmClientOptions): SharedClient => {
  const key = configKey(config);
  let shared = sharedClients.get(key);
  if (!shared) {
    const client = createGtmClient(config);
    shared = { client, api: createLegacyApi(client), mounted: 0 };
    sharedClients.set(key, shared);
  }
  return shared;
};

export const withGtm = <PropName extends string = 'gtm'>(options: WithGtmOptions<PropName>) => {
  const { config, propName } = options;
  const resolvedPropName = (propName ?? 'gtm') as PropName;

  type InjectedProps = LegacyGtmProps<PropName>;

  return function wrapWithGtm<WrappedProps extends InjectedProps>(
    WrappedComponent: ComponentType<WrappedProps>
  ): ComponentType<Omit<WrappedProps, PropName>> {
    type OuterProps = Omit<WrappedProps, PropName>;

    class WithGtmComponent extends Component<OuterProps> {
      static displayName: string;

      private shared: SharedClient = getSharedClient(config);

      componentDidMount(): void {
        this.shared.mounted++;
        if (this.shared.mounted === 1) {
          this.shared.client.init();
        }
      }

      componentWillUnmount(): void {
        this.shared.mounted--;
        if (this.shared.mounted === 0) {
          // The client can be initialized again if a wrapped component mounts later.
          this.shared.client.teardown();
        }
      }

      render(): ReactNode {
        const injectedProps = {
          [resolvedPropName]: this.shared.api
        } as InjectedProps;

        return <WrappedComponent {...(this.props as WrappedProps)} {...injectedProps} />;
      }
    }

    WithGtmComponent.displayName = `withGtm(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

    return WithGtmComponent;
  };
};
