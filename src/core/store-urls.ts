import type { AppStoreUrlOptions, PlayStoreUrlOptions } from './types';

/**
 * Build an App Store link from the numeric app ID (the digits after `id` in
 * your App Store URL). Works for iOS and Mac App Store apps.
 *
 * @example
 * appStoreUrl('6822544316', { campaign: 'landing', providerToken: '123456' })
 * // https://apps.apple.com/app/id6822544316?pt=123456&ct=landing&mt=8
 */
export function appStoreUrl(id: string | number, options: AppStoreUrlOptions = {}): string {
  const appId = String(id).trim().replace(/^id/i, '');
  if (!/^\d+$/.test(appId)) {
    throw new TypeError(`whichstore: App Store id must be numeric, got "${id}"`);
  }

  const country = options.country?.trim().toLowerCase();
  const url = new URL(`https://apps.apple.com/${country ? `${country}/` : ''}app/id${appId}`);
  if (options.providerToken) url.searchParams.set('pt', options.providerToken);
  if (options.campaign) url.searchParams.set('ct', options.campaign.slice(0, 40));
  if (options.providerToken || options.campaign) url.searchParams.set('mt', '8');
  return url.toString();
}

/**
 * Build a Google Play link from the app's package name.
 *
 * @example
 * playStoreUrl('com.example.app', { referrer: { utm_source: 'site' } })
 * // https://play.google.com/store/apps/details?id=com.example.app&referrer=utm_source%3Dsite
 */
export function playStoreUrl(packageName: string, options: PlayStoreUrlOptions = {}): string {
  const pkg = packageName.trim();
  if (!/^[A-Za-z][\w]*(\.[A-Za-z][\w]*)+$/.test(pkg)) {
    throw new TypeError(`whichstore: invalid Android package name "${packageName}"`);
  }

  const url = new URL('https://play.google.com/store/apps/details');
  url.searchParams.set('id', pkg);
  const { referrer, language } = options;
  if (referrer) {
    url.searchParams.set(
      'referrer',
      typeof referrer === 'string' ? referrer : new URLSearchParams(referrer).toString(),
    );
  }
  if (language) url.searchParams.set('hl', language);
  return url.toString();
}

/**
 * Build a Microsoft Store link from the product ID (e.g. `9NBLGGH4NNS1`).
 */
export function microsoftStoreUrl(productId: string): string {
  const id = productId.trim();
  if (!/^[A-Za-z0-9]+$/.test(id)) {
    throw new TypeError(`whichstore: invalid Microsoft Store product id "${productId}"`);
  }
  return `https://apps.microsoft.com/detail/${id}`;
}

/**
 * Internal: rewrite an https App Store / Play Store link to the native scheme
 * that opens the store app directly. Other URLs are returned unchanged.
 */
export function toNativeStoreUrl(link: string): string {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return link;
  }
  if (url.hostname === 'apps.apple.com' || url.hostname === 'itunes.apple.com') {
    return `itms-apps://${url.host}${url.pathname}${url.search}`;
  }
  if (url.hostname === 'play.google.com' && url.pathname === '/store/apps/details') {
    return `market://details${url.search}`;
  }
  return link;
}
