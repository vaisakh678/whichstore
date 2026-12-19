import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { createRef } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  StoreLink,
  useInAppBrowser,
  usePlatform,
  useStoreLink,
  type StoreLinks,
} from '../../src/react';
import { UA } from '../fixtures/user-agents';

const links: StoreLinks = {
  ios: 'https://apps.apple.com/app/id123',
  android: 'https://play.google.com/store/apps/details?id=com.example.app',
  fallback: 'https://example.com',
};

const stubDevice = (userAgent: string, maxTouchPoints = 0) =>
  vi.stubGlobal('navigator', { ...navigator, userAgent, maxTouchPoints });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useStoreLink', () => {
  it('resolves the store for the device on the first client render', () => {
    stubDevice(UA.androidChrome);
    const { result } = renderHook(() => useStoreLink(links));
    expect(result.current).toMatchObject({
      url: links.android,
      href: links.android,
      platform: 'android',
      isFallback: false,
      inAppBrowser: null,
      isResolved: true,
    });
  });

  it('detects an iPad in desktop mode', () => {
    stubDevice(UA.ipadDesktopMode, 5);
    const { result } = renderHook(() => useStoreLink(links));
    expect(result.current.platform).toBe('ios');
    expect(result.current.url).toBe(links.ios);
  });

  it('gives a native-scheme href inside an in-app browser', () => {
    stubDevice(UA.instagramIos);
    const { result } = renderHook(() => useStoreLink(links));
    expect(result.current.url).toBe(links.ios);
    expect(result.current.href).toBe('itms-apps://apps.apple.com/app/id123');
    expect(result.current.inAppBrowser).toBe('instagram');
  });

  it('respects nativeScheme: never', () => {
    stubDevice(UA.instagramIos);
    const { result } = renderHook(() => useStoreLink(links, { nativeScheme: 'never' }));
    expect(result.current.href).toBe(links.ios);
  });

  it('returns the same object across re-renders with inline links', () => {
    stubDevice(UA.iphoneSafari);
    const { result, rerender } = renderHook(() => useStoreLink({ ...links }));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it('uses the fallback on desktop', () => {
    stubDevice(UA.windowsChrome);
    const { result } = renderHook(() => useStoreLink(links));
    expect(result.current).toMatchObject({ url: links.fallback, platform: 'windows', isFallback: true });
  });
});

describe('usePlatform / useInAppBrowser', () => {
  it('report the device', () => {
    stubDevice(UA.tiktokAndroid);
    expect(renderHook(() => usePlatform()).result.current).toBe('android');
    expect(renderHook(() => useInAppBrowser()).result.current).toBe('tiktok');
  });
});

describe('<StoreLink>', () => {
  it('renders an anchor with the store href and passes props through', () => {
    stubDevice(UA.iphoneSafari);
    render(
      <StoreLink links={links} className="btn" target="_blank" aria-label="Download">
        Get the app
      </StoreLink>,
    );
    const a = screen.getByRole('link', { name: 'Download' });
    expect(a.getAttribute('href')).toBe(links.ios);
    expect(a.className).toBe('btn');
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('data-platform')).toBe('ios');
    expect(a.textContent).toBe('Get the app');
  });

  it('supports function children for platform-specific labels', () => {
    stubDevice(UA.androidChrome);
    render(
      <StoreLink links={links}>
        {({ platform }) => (platform === 'android' ? 'Get it on Google Play' : 'Download')}
      </StoreLink>,
    );
    expect(screen.getByRole('link').textContent).toBe('Get it on Google Play');
  });

  it('forwards the ref to the anchor', () => {
    stubDevice(UA.iphoneSafari);
    const ref = createRef<HTMLAnchorElement>();
    render(<StoreLink links={links} ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });

  it('renders the fallback on the server, with no data-platform', () => {
    stubDevice(UA.iphoneSafari);
    const html = renderToString(<StoreLink links={links}>Get the app</StoreLink>);
    expect(html).toContain(`href="${links.fallback}"`);
    expect(html).not.toContain('data-platform');
  });

  it('hydrates without a mismatch, then switches to the device store', async () => {
    stubDevice(UA.iphoneSafari);
    const container = document.createElement('div');
    container.innerHTML = renderToString(<StoreLink links={links}>Get the app</StoreLink>);
    document.body.appendChild(container);

    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const recoverable = vi.fn();
    await act(async () => {
      hydrateRoot(container, <StoreLink links={links}>Get the app</StoreLink>, {
        onRecoverableError: recoverable,
      });
    });

    expect(recoverable).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    const a = container.querySelector('a')!;
    expect(a.getAttribute('href')).toBe(links.ios);
    expect(a.getAttribute('data-platform')).toBe('ios');
    container.remove();
  });
});
