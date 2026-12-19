import { detectInAppBrowser } from './in-app-browser';
import { resolveStoreUrl } from './resolve';
import { toNativeStoreUrl } from './store-urls';
import type { StoreHref, StoreHrefOptions, StoreLinks } from './types';

/**
 * Resolve the store link and the exact `href` to put on a link element.
 *
 * `href` equals `url`, except inside in-app browsers (Instagram, TikTok…) where
 * store links are rewritten to `itms-apps://` / `market://` so the store app
 * opens instead of a web page. Controlled by `nativeScheme`.
 *
 * @example
 * const { href } = getStoreHref({ ios, android, fallback })
 * anchor.href = href
 */
export function getStoreHref(links: StoreLinks, options: StoreHrefOptions = {}): StoreHref {
  const resolved = resolveStoreUrl(links, options);
  const inAppBrowser =
    options.inAppBrowser !== undefined ? options.inAppBrowser : detectInAppBrowser(options.userAgent);
  const { nativeScheme = 'in-app' } = options;

  const mobile = resolved.platform === 'ios' || resolved.platform === 'android';
  const useNative =
    mobile && (nativeScheme === 'always' || (nativeScheme === 'in-app' && inAppBrowser !== null));

  return {
    ...resolved,
    href: useNative ? toNativeStoreUrl(resolved.url) : resolved.url,
    inAppBrowser,
  };
}
