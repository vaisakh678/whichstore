import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectPlatform, type Platform } from '../src/core';
import { UA } from './fixtures/user-agents';

const cases: Array<[keyof typeof UA, Platform]> = [
  ['iphoneSafari', 'ios'],
  ['iphoneChrome', 'ios'],
  ['iphoneFirefox', 'ios'],
  ['ipadLegacy', 'ios'],
  ['ipod', 'ios'],
  ['androidChrome', 'android'],
  ['androidSamsung', 'android'],
  ['androidFirefox', 'android'],
  ['androidTablet', 'android'],
  ['macSafari', 'mac'],
  ['macChrome', 'mac'],
  ['macFirefox', 'mac'],
  ['windowsChrome', 'windows'],
  ['windowsEdge', 'windows'],
  ['windowsFirefox', 'windows'],
  ['linuxChrome', 'other'],
  ['chromeOS', 'other'],
  ['windowsPhone', 'other'],
  ['googlebot', 'other'],
  ['instagramIos', 'ios'],
  ['instagramAndroid', 'android'],
  ['facebookIos', 'ios'],
  ['tiktokAndroid', 'android'],
];

describe('detectPlatform', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(cases)('%s → %s', (name, expected) => {
    expect(detectPlatform(UA[name])).toBe(expected);
  });

  it('treats a Mac user agent with a touch screen as an iPad', () => {
    expect(detectPlatform(UA.ipadDesktopMode, { maxTouchPoints: 5 })).toBe('ios');
  });

  it('keeps a Mac with no touch support as mac', () => {
    expect(detectPlatform(UA.ipadDesktopMode, { maxTouchPoints: 0 })).toBe('mac');
  });

  it('reads navigator when no user agent is passed (iPad in desktop mode)', () => {
    vi.stubGlobal('navigator', { userAgent: UA.ipadDesktopMode, maxTouchPoints: 5 });
    expect(detectPlatform()).toBe('ios');
  });

  it('does not use navigator touch points for a user agent passed in', () => {
    vi.stubGlobal('navigator', { userAgent: UA.iphoneSafari, maxTouchPoints: 5 });
    expect(detectPlatform(UA.macSafari)).toBe('mac');
  });

  it('returns other when navigator is unavailable (server)', () => {
    vi.stubGlobal('navigator', undefined);
    expect(detectPlatform()).toBe('other');
  });

  it('handles empty and null user agents', () => {
    expect(detectPlatform('')).toBe('other');
    vi.stubGlobal('navigator', undefined);
    expect(detectPlatform(null)).toBe('other');
  });
});
