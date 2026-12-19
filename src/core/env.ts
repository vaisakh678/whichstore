// Internal: the only place that touches browser globals, so every other module
// stays safe to import during server-side rendering. Not exported publicly.

export const isBrowser = (): boolean =>
  typeof window !== 'undefined' && typeof navigator !== 'undefined';

export const getUserAgent = (): string =>
  typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
    ? navigator.userAgent
    : '';

export const getMaxTouchPoints = (): number =>
  typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number'
    ? navigator.maxTouchPoints
    : 0;

export const navigate = (url: string): void => {
  if (isBrowser()) window.location.assign(url);
};
