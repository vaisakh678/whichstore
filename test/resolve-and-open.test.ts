import { afterEach, describe, expect, it, vi } from 'vitest';
import { openStore, resolveStoreUrl, type StoreLinks } from '../src/core';
import { UA } from './fixtures/user-agents';

const links: StoreLinks = {
  ios: 'https://apps.apple.com/app/id123',
  android: 'https://play.google.com/store/apps/details?id=com.example.app',
  fallback: 'https://example.com',
};

describe('resolveStoreUrl', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('picks the platform link', () => {
    expect(resolveStoreUrl(links, { userAgent: UA.iphoneSafari })).toEqual({
      url: links.ios,
      platform: 'ios',
      isFallback: false,
    });
    expect(resolveStoreUrl(links, { userAgent: UA.androidChrome }).url).toBe(links.android);
  });

  it('sends an iPad in desktop mode to the App Store', () => {
    const r = resolveStoreUrl(links, { userAgent: UA.ipadDesktopMode, maxTouchPoints: 5 });
    expect(r.url).toBe(links.ios);
  });

  it('uses the fallback when the platform has no link', () => {
    expect(resolveStoreUrl(links, { userAgent: UA.macSafari })).toEqual({
      url: links.fallback,
      platform: 'mac',
      isFallback: true,
    });
    expect(resolveStoreUrl(links, { userAgent: UA.linuxChrome }).url).toBe(links.fallback);
  });

  it('uses any link when there is no fallback', () => {
    const r = resolveStoreUrl({ android: links.android }, { userAgent: UA.windowsChrome });
    expect(r).toEqual({ url: links.android, platform: 'windows', isFallback: true });
  });

  it('honours an explicit platform', () => {
    expect(resolveStoreUrl(links, { platform: 'android' }).url).toBe(links.android);
  });

  it('ignores blank links', () => {
    expect(resolveStoreUrl({ ios: '  ', fallback: links.fallback }, { platform: 'ios' }).url).toBe(
      links.fallback,
    );
  });

  it('throws when no links are given', () => {
    expect(() => resolveStoreUrl({})).toThrow(/at least one link/);
  });

  it('detects from navigator by default', () => {
    vi.stubGlobal('navigator', { userAgent: UA.androidChrome, maxTouchPoints: 5 });
    expect(resolveStoreUrl(links).platform).toBe('android');
  });
});

describe('openStore', () => {
  const assign = vi.fn();

  afterEach(() => {
    vi.unstubAllGlobals();
    assign.mockReset();
  });

  const stubBrowser = (userAgent: string) => {
    vi.stubGlobal('navigator', { userAgent, maxTouchPoints: 0 });
    vi.stubGlobal('window', { location: { assign } });
  };

  it('navigates to the https link in a regular browser', () => {
    stubBrowser(UA.iphoneSafari);
    expect(openStore(links).platform).toBe('ios');
    expect(assign).toHaveBeenCalledWith(links.ios);
  });

  it('uses itms-apps inside an iOS in-app browser', () => {
    stubBrowser(UA.instagramIos);
    openStore(links);
    expect(assign).toHaveBeenCalledWith('itms-apps://apps.apple.com/app/id123');
  });

  it('uses market:// inside an Android in-app browser', () => {
    stubBrowser(UA.tiktokAndroid);
    openStore(links);
    expect(assign).toHaveBeenCalledWith('market://details?id=com.example.app');
  });

  it('respects nativeScheme: never and always', () => {
    stubBrowser(UA.instagramIos);
    openStore(links, { nativeScheme: 'never' });
    expect(assign).toHaveBeenLastCalledWith(links.ios);

    stubBrowser(UA.androidChrome);
    openStore(links, { nativeScheme: 'always' });
    expect(assign).toHaveBeenLastCalledWith('market://details?id=com.example.app');
  });

  it('never rewrites desktop fallbacks', () => {
    stubBrowser(UA.macChrome);
    openStore(links, { nativeScheme: 'always' });
    expect(assign).toHaveBeenCalledWith(links.fallback);
  });

  it('does nothing on the server but still resolves', () => {
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('navigator', undefined);
    expect(openStore(links, { userAgent: UA.androidChrome }).url).toBe(links.android);
    expect(assign).not.toHaveBeenCalled();
  });
});
