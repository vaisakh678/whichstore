import { detectPlatform } from './detect-platform';
import type { Platform, ResolvedStore, ResolveOptions, StoreLinks } from './types';

const PLATFORM_LINK: Record<Platform, keyof StoreLinks | undefined> = {
  ios: 'ios',
  android: 'android',
  mac: 'mac',
  windows: 'windows',
  other: undefined,
};

// Last resort when there is neither a platform link nor a fallback: store web
// pages open fine in any browser, so a desktop visitor still lands somewhere useful.
const ANY_LINK_ORDER: ReadonlyArray<keyof StoreLinks> = ['ios', 'android', 'mac', 'windows'];

const clean = (value: string | undefined): string | undefined => value?.trim() || undefined;

/**
 * Pick the link for the visitor's platform.
 *
 * Order: the platform's own link → `fallback` → the first link provided.
 *
 * @example
 * resolveStoreUrl({ ios, android, fallback: 'https://myapp.com' })
 * // { url: 'https://apps.apple.com/…', platform: 'ios', isFallback: false }
 */
export function resolveStoreUrl(links: StoreLinks, options: ResolveOptions = {}): ResolvedStore {
  const platform =
    options.platform ??
    detectPlatform(options.userAgent, { maxTouchPoints: options.maxTouchPoints });

  const key = PLATFORM_LINK[platform];
  const own = key ? clean(links[key]) : undefined;
  if (own) return { url: own, platform, isFallback: false };

  const fallback = clean(links.fallback);
  if (fallback) return { url: fallback, platform, isFallback: true };

  for (const k of ANY_LINK_ORDER) {
    const url = clean(links[k]);
    if (url) return { url, platform, isFallback: true };
  }

  throw new TypeError('whichstore: provide at least one link (ios, android, mac, windows or fallback)');
}
