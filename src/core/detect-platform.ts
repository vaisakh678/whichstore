import { getMaxTouchPoints, getUserAgent } from './env';
import type { Platform, PlatformHints } from './types';

/**
 * Detect the visitor's platform.
 *
 * With no arguments it reads `navigator` (returns `'other'` on the server).
 * Pass a user-agent string to detect from a request header or in tests.
 *
 * @example
 * detectPlatform()                                  // in the browser
 * detectPlatform(request.headers.get('user-agent')) // on the server
 */
export function detectPlatform(userAgent?: string | null, hints: PlatformHints = {}): Platform {
  const fromBrowser = userAgent == null;
  const ua = fromBrowser ? getUserAgent() : userAgent;
  const maxTouchPoints = hints.maxTouchPoints ?? (fromBrowser ? getMaxTouchPoints() : 0);

  // Order matters: iPhone UAs contain "like Mac OS X", Android UAs contain "Linux",
  // and Windows Phone UAs contain "Android" and "iPhone".
  if (/Windows Phone|IEMobile/i.test(ua)) return 'other';
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  if (/Macintosh|Mac OS X/.test(ua)) {
    // iPadOS 13+ Safari reports a desktop Mac user agent; only the touch screen gives it away.
    return maxTouchPoints > 1 ? 'ios' : 'mac';
  }
  if (/Windows NT|Win64|WOW64/.test(ua)) return 'windows';
  return 'other';
}
