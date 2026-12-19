import { navigate } from './env';
import { detectInAppBrowser } from './in-app-browser';
import { resolveStoreUrl } from './resolve';
import { toNativeStoreUrl } from './store-urls';
import type { OpenStoreOptions, ResolvedStore, StoreLinks } from './types';

/**
 * Send the visitor to the right store.
 *
 * Inside in-app browsers (Instagram, TikTok…) store links are rewritten to
 * `itms-apps://` / `market://` so the store app opens instead of a web page.
 * Does nothing on the server.
 *
 * @returns what was resolved, e.g. to show a QR code when `platform` is desktop.
 */
export function openStore(links: StoreLinks, options: OpenStoreOptions = {}): ResolvedStore {
  const resolved = resolveStoreUrl(links, options);
  const { nativeScheme = 'in-app' } = options;

  const mobile = resolved.platform === 'ios' || resolved.platform === 'android';
  const useNative =
    mobile &&
    (nativeScheme === 'always' ||
      (nativeScheme === 'in-app' && detectInAppBrowser(options.userAgent) !== null));

  navigate(useNative ? toNativeStoreUrl(resolved.url) : resolved.url);
  return resolved;
}
