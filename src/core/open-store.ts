import { navigate } from './env';
import { getStoreHref } from './href';
import type { OpenStoreOptions, StoreHref, StoreLinks } from './types';

/**
 * Send the visitor to the right store.
 *
 * Inside in-app browsers (Instagram, TikTok…) store links are rewritten to
 * `itms-apps://` / `market://` so the store app opens instead of a web page.
 * Does nothing on the server.
 *
 * @returns what was resolved, e.g. to show a QR code when `platform` is desktop.
 */
export function openStore(links: StoreLinks, options: OpenStoreOptions = {}): StoreHref {
  const result = getStoreHref(links, options);
  navigate(result.href);
  return result;
}
