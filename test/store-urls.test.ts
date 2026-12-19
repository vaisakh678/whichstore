import { describe, expect, it } from 'vitest';
import { appStoreUrl, microsoftStoreUrl, playStoreUrl } from '../src/core';
import { toNativeStoreUrl } from '../src/core/store-urls';

describe('appStoreUrl', () => {
  it('builds a plain link', () => {
    expect(appStoreUrl('6822544316')).toBe('https://apps.apple.com/app/id6822544316');
  });

  it('accepts a number and an "id" prefix', () => {
    expect(appStoreUrl(6822544316)).toBe('https://apps.apple.com/app/id6822544316');
    expect(appStoreUrl('id6822544316')).toBe('https://apps.apple.com/app/id6822544316');
  });

  it('adds country and campaign parameters', () => {
    expect(
      appStoreUrl('123', { country: 'IN', campaign: 'landing page', providerToken: '118' }),
    ).toBe('https://apps.apple.com/in/app/id123?pt=118&ct=landing+page&mt=8');
  });

  it('caps the campaign token at 40 characters', () => {
    const url = new URL(appStoreUrl('123', { campaign: 'x'.repeat(60) }));
    expect(url.searchParams.get('ct')).toHaveLength(40);
  });

  it('rejects non-numeric ids', () => {
    expect(() => appStoreUrl('com.example.app')).toThrow(TypeError);
  });
});

describe('playStoreUrl', () => {
  it('builds a plain link', () => {
    expect(playStoreUrl('com.cortexlumora.pegtune')).toBe(
      'https://play.google.com/store/apps/details?id=com.cortexlumora.pegtune',
    );
  });

  it('encodes an object referrer once, as Play expects', () => {
    const url = new URL(
      playStoreUrl('com.example.app', {
        referrer: { utm_source: 'site', utm_medium: 'get app' },
        language: 'en',
      }),
    );
    expect(url.searchParams.get('referrer')).toBe('utm_source=site&utm_medium=get+app');
    expect(url.searchParams.get('hl')).toBe('en');
  });

  it('accepts a string referrer', () => {
    const url = new URL(playStoreUrl('com.example.app', { referrer: 'utm_source=site' }));
    expect(url.searchParams.get('referrer')).toBe('utm_source=site');
  });

  it('rejects invalid package names', () => {
    expect(() => playStoreUrl('not a package')).toThrow(TypeError);
    expect(() => playStoreUrl('single')).toThrow(TypeError);
  });
});

describe('microsoftStoreUrl', () => {
  it('builds a link', () => {
    expect(microsoftStoreUrl('9NBLGGH4NNS1')).toBe('https://apps.microsoft.com/detail/9NBLGGH4NNS1');
  });

  it('rejects invalid ids', () => {
    expect(() => microsoftStoreUrl('../evil')).toThrow(TypeError);
  });
});

describe('toNativeStoreUrl', () => {
  it('rewrites App Store links to itms-apps', () => {
    expect(toNativeStoreUrl('https://apps.apple.com/in/app/id123?ct=x')).toBe(
      'itms-apps://apps.apple.com/in/app/id123?ct=x',
    );
  });

  it('rewrites Play Store links to market, keeping the referrer', () => {
    const link = playStoreUrl('com.example.app', { referrer: { utm_source: 'site' } });
    expect(toNativeStoreUrl(link)).toBe(
      'market://details?id=com.example.app&referrer=utm_source%3Dsite',
    );
  });

  it('leaves other URLs and invalid input alone', () => {
    expect(toNativeStoreUrl('https://myapp.com')).toBe('https://myapp.com');
    expect(toNativeStoreUrl('/relative')).toBe('/relative');
  });
});
