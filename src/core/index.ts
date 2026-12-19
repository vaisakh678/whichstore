// whichstore — core helpers. Framework-agnostic, no dependencies, SSR-safe.

export type {
  AppStoreUrlOptions,
  InAppBrowser,
  OpenStoreOptions,
  Platform,
  PlatformHints,
  PlayStoreUrlOptions,
  ResolvedStore,
  ResolveOptions,
  StoreLinks,
} from './types';
export { detectPlatform } from './detect-platform';
export { detectInAppBrowser } from './in-app-browser';
export { resolveStoreUrl } from './resolve';
export { openStore } from './open-store';
export { appStoreUrl, microsoftStoreUrl, playStoreUrl } from './store-urls';
