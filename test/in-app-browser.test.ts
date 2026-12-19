import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectInAppBrowser, type InAppBrowser } from '../src/core';
import { UA } from './fixtures/user-agents';

const inApp: Array<[keyof typeof UA, InAppBrowser]> = [
  ['instagramIos', 'instagram'],
  ['instagramAndroid', 'instagram'],
  ['facebookIos', 'facebook'],
  ['facebookAndroid', 'facebook'],
  ['messengerIos', 'messenger'],
  ['tiktokAndroid', 'tiktok'],
  ['linkedinIos', 'linkedin'],
  ['snapchatIos', 'snapchat'],
  ['twitterIos', 'twitter'],
  ['pinterestAndroid', 'pinterest'],
  ['lineIos', 'line'],
  ['wechatAndroid', 'wechat'],
];

const regular: Array<keyof typeof UA> = [
  'iphoneSafari',
  'iphoneChrome',
  'iphoneFirefox',
  'androidChrome',
  'androidSamsung',
  'androidFirefox',
  'macSafari',
  'windowsEdge',
  'linuxChrome',
];

describe('detectInAppBrowser', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(inApp)('%s → %s', (name, expected) => {
    expect(detectInAppBrowser(UA[name])).toBe(expected);
  });

  it.each(regular)('%s → null', (name) => {
    expect(detectInAppBrowser(UA[name])).toBeNull();
  });

  it('reads navigator when no user agent is passed', () => {
    vi.stubGlobal('navigator', { userAgent: UA.instagramIos });
    expect(detectInAppBrowser()).toBe('instagram');
  });

  it('returns null on the server', () => {
    vi.stubGlobal('navigator', undefined);
    expect(detectInAppBrowser()).toBeNull();
  });
});
