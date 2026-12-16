import type React from 'react';
import { DEFAULT_DATA_LAYER_NAME, createConsentDefaultsScript } from '@jwiedeman/gtm-kit';
import type { ConsentRegionOptions, ConsentState, ContainerConfigInput, ScriptAttributes } from '@jwiedeman/gtm-kit';
import { buildScriptUrl, DEFAULT_GTM_HOST, normalizeContainers } from './internal/container-helpers';

export interface GtmHeadScriptProps {
  containers: ContainerConfigInput | ContainerConfigInput[];
  host?: string;
  defaultQueryParams?: Record<string, string | number | boolean>;
  scriptAttributes?: ScriptAttributes;
  dataLayerName?: string;
  /**
   * Consent Mode defaults to set inline, before GTM loads.
   *
   * Use this instead of calling `setConsentDefaults` from client code when GTM is rendered
   * by this component: the GTM script starts loading while the HTML is parsed, and client
   * code only runs after hydration, by which time tags may already have fired.
   *
   * @example
   * ```tsx
   * <GtmHeadScript containers="GTM-XXXXXX" consentDefaults={consentPresets.eeaDefault} />
   * ```
   */
  consentDefaults?: ConsentState;
  /** Region and `waitForUpdate` options for `consentDefaults`. */
  consentDefaultsOptions?: ConsentRegionOptions;
}

const DEFAULT_ASYNC = true;

export const GtmHeadScript = ({
  containers,
  host = DEFAULT_GTM_HOST,
  defaultQueryParams,
  scriptAttributes,
  dataLayerName = DEFAULT_DATA_LAYER_NAME,
  consentDefaults,
  consentDefaultsOptions
}: GtmHeadScriptProps): React.ReactElement => {
  const normalized = normalizeContainers(containers);

  if (!normalized.length) {
    throw new Error('At least one GTM container is required to render script tags.');
  }

  const consentScript = consentDefaults
    ? createConsentDefaultsScript(consentDefaults, consentDefaultsOptions, dataLayerName)
    : null;

  return (
    <>
      {consentScript ? (
        <script
          data-gtm-consent-defaults=""
          nonce={scriptAttributes?.nonce}
          dangerouslySetInnerHTML={{ __html: consentScript }}
        />
      ) : null}
      {normalized.map((container) => {
        if (!container.id) {
          throw new Error('Container id is required to render GTM script tags.');
        }

        const params = {
          ...defaultQueryParams,
          ...container.queryParams
        };

        const src = buildScriptUrl(host, container.id, params, dataLayerName);
        const { async: asyncAttr, defer, nonce, ...restAttributes } = scriptAttributes ?? {};

        const scriptProps: React.ScriptHTMLAttributes<HTMLScriptElement> = {
          src,
          async: asyncAttr ?? DEFAULT_ASYNC
        };

        if (defer !== undefined) {
          scriptProps.defer = defer;
        }

        if (nonce) {
          scriptProps.nonce = nonce;
        }

        for (const [attribute, value] of Object.entries(restAttributes)) {
          if (value === undefined || value === null) {
            continue;
          }

          // Block src (already set) and event handler attributes to prevent XSS
          const lowerAttr = attribute.toLowerCase();
          if (lowerAttr === 'src' || lowerAttr.startsWith('on')) {
            continue;
          }

          (scriptProps as Record<string, unknown>)[attribute] = value;
        }

        return <script key={container.id} data-gtm-container-id={container.id} {...scriptProps} />;
      })}
    </>
  );
};
