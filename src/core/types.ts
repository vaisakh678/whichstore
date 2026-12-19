/** The visitor's operating system, reduced to what matters for picking a store. */
export type Platform = 'ios' | 'android' | 'mac' | 'windows' | 'other';

/** Apps whose built-in browsers are known to mishandle store links. */
export type InAppBrowser =
  | 'instagram'
  | 'facebook'
  | 'messenger'
  | 'tiktok'
  | 'linkedin'
  | 'snapchat'
  | 'twitter'
  | 'pinterest'
  | 'line'
  | 'wechat';

/** Where each kind of visitor should be sent. Provide at least one. */
export interface StoreLinks {
  /** App Store URL, used for iPhone, iPad and iPod. */
  ios?: string;
  /** Google Play URL. */
  android?: string;
  /** Mac App Store (or direct download) URL. */
  mac?: string;
  /** Microsoft Store (or direct download) URL. */
  windows?: string;
  /** Where to send everyone else, e.g. your website. */
  fallback?: string;
}

/** Extra signals that the user-agent string alone cannot provide. */
export interface PlatformHints {
  /**
   * `navigator.maxTouchPoints`. Needed to tell an iPad (which reports a Mac
   * user agent since iPadOS 13) from a real Mac.
   */
  maxTouchPoints?: number;
}

export interface ResolveOptions extends PlatformHints {
  /** Skip detection and use this platform. */
  platform?: Platform;
  /** User-agent string to detect from, e.g. a request header on the server. */
  userAgent?: string;
}

export interface ResolvedStore {
  /** The URL to send the visitor to. */
  url: string;
  /** The platform that was detected (or passed in). */
  platform: Platform;
  /** True when there was no link for this platform and another link was used. */
  isFallback: boolean;
}

export interface OpenStoreOptions extends ResolveOptions {
  /**
   * When to rewrite store links to the native `itms-apps://` / `market://`
   * schemes, which open the store app directly.
   * - `'in-app'` (default): only inside in-app browsers (Instagram, TikTok…),
   *   where https store links often load as a web page inside the app.
   * - `'always'` / `'never'`.
   */
  nativeScheme?: 'in-app' | 'always' | 'never';
}

export interface StoreHrefOptions extends OpenStoreOptions {
  /** Skip in-app browser detection and use this value (`null` = regular browser). */
  inAppBrowser?: InAppBrowser | null;
}

export interface StoreHref extends ResolvedStore {
  /** The value for a link's `href`: `url`, or its native-scheme form in in-app browsers. */
  href: string;
  /** The in-app browser the page is open in, or `null`. */
  inAppBrowser: InAppBrowser | null;
}

export interface AppStoreUrlOptions {
  /** Two-letter storefront country code, e.g. `'us'`, `'in'`. */
  country?: string;
  /** Campaign token (`ct`) shown in App Store Connect analytics. Max 40 chars. */
  campaign?: string;
  /** Provider token (`pt`) from App Store Connect, required for campaign analytics. */
  providerToken?: string;
}

export interface PlayStoreUrlOptions {
  /**
   * Install referrer, readable by the app through the Play Install Referrer API.
   * Pass a string, or an object such as `{ utm_source: 'site', utm_medium: 'button' }`.
   */
  referrer?: string | Record<string, string>;
  /** Language of the store page, e.g. `'en'`, `'hi'`. */
  language?: string;
}
