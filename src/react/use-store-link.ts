import { useMemo, useSyncExternalStore } from 'react';
import {
  detectInAppBrowser,
  detectPlatform,
  getStoreHref,
  type InAppBrowser,
  type OpenStoreOptions,
  type Platform,
  type StoreHref,
  type StoreLinks,
} from 'whichstore';

/** Options for `useStoreLink` and `<StoreLink>`. */
export type UseStoreLinkOptions = Pick<OpenStoreOptions, 'nativeScheme'>;

export interface StoreLinkState extends StoreHref {
  /**
   * `false` during server rendering and hydration, when the device is not known
   * yet and the fallback link is used; `true` once detected in the browser.
   */
  isResolved: boolean;
}

interface Environment {
  platform: Platform;
  inAppBrowser: InAppBrowser | null;
}

// The device never changes while the page is open, so there is nothing to subscribe to.
const subscribe = () => () => {};

// useSyncExternalStore compares snapshots with Object.is, so return a string
// (stable by value) rather than a fresh object on every call.
const getClientSnapshot = (): string => `${detectPlatform()}|${detectInAppBrowser() ?? ''}`;
const getServerSnapshot = (): null => null;

const parseSnapshot = (snapshot: string): Environment => {
  const [platform, inApp] = snapshot.split('|');
  return {
    platform: platform as Platform,
    inAppBrowser: (inApp || null) as InAppBrowser | null,
  };
};

/**
 * The visitor's platform and in-app browser, or `null` before they are known
 * (server rendering and hydration).
 */
function useEnvironment(): Environment | null {
  const snapshot = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  return useMemo(() => (snapshot === null ? null : parseSnapshot(snapshot)), [snapshot]);
}

/**
 * Resolve the store link for the current visitor.
 *
 * During server rendering and hydration it returns the `fallback` link (or the
 * first link given), then switches to the visitor's store, so there is no
 * hydration mismatch. In client-only apps it is correct on the first render.
 *
 * @example
 * const { href, platform } = useStoreLink({ ios, android, fallback })
 * return <Button as="a" href={href}>Download for {platform}</Button>
 */
export function useStoreLink(links: StoreLinks, options: UseStoreLinkOptions = {}): StoreLinkState {
  const env = useEnvironment();
  const { ios, android, mac, windows, fallback } = links;
  const { nativeScheme } = options;

  // Depend on the link strings, not the object, so inline `links={{…}}` props don't recompute.
  return useMemo(() => {
    const current: StoreLinks = { ios, android, mac, windows, fallback };
    if (env === null) {
      return {
        ...getStoreHref(current, { platform: 'other', inAppBrowser: null, nativeScheme }),
        isResolved: false,
      };
    }
    return {
      ...getStoreHref(current, { ...env, nativeScheme }),
      isResolved: true,
    };
  }, [env, ios, android, mac, windows, fallback, nativeScheme]);
}

/**
 * The visitor's platform, or `null` during server rendering and hydration.
 *
 * @example
 * const platform = usePlatform()
 * if (platform === 'ios' || platform === 'android') return null // hide desktop section
 */
export function usePlatform(): Platform | null {
  return useEnvironment()?.platform ?? null;
}

/**
 * The in-app browser the page is open in (Instagram, TikTok…), or `null` in a
 * regular browser and during server rendering.
 */
export function useInAppBrowser(): InAppBrowser | null {
  return useEnvironment()?.inAppBrowser ?? null;
}
