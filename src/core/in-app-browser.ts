import { getUserAgent } from './env';
import type { InAppBrowser } from './types';

// Checked in order: Messenger before Facebook, since Messenger's UA also has FBAN/FBAV.
const IN_APP_BROWSERS: ReadonlyArray<readonly [InAppBrowser, RegExp]> = [
  ['instagram', /Instagram/i],
  ['messenger', /FBAN\/Messenger|FB_IAB\/MESSENGER|\bMessenger(ForiOS|LiteForiOS)?\b/i],
  ['facebook', /FBAN|FBAV|FB_IAB|FBIOS|FB4A/i],
  ['tiktok', /musical_ly|BytedanceWebview|TikTok|trill_/i],
  ['linkedin', /LinkedInApp/i],
  ['snapchat', /Snapchat/i],
  ['twitter', /Twitter for|TwitterAndroid/i],
  ['pinterest', /Pinterest/i],
  ['line', /\bLine\//],
  ['wechat', /MicroMessenger/i],
];

/**
 * Detect whether the page is open inside a social app's built-in browser,
 * where store links often fail to open the store app.
 *
 * @returns the app's name, or `null` in a regular browser.
 */
export function detectInAppBrowser(userAgent?: string | null): InAppBrowser | null {
  const ua = userAgent ?? getUserAgent();
  for (const [name, pattern] of IN_APP_BROWSERS) {
    if (pattern.test(ua)) return name;
  }
  return null;
}
