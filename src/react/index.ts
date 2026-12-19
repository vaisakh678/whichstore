// whichstore/react — React bindings. Requires React 18+.
// The "use client" directive is added to the built bundle by tsup (see tsup.config.ts).

export { StoreLink, type StoreLinkProps } from './store-link';
export {
  useInAppBrowser,
  usePlatform,
  useStoreLink,
  type StoreLinkState,
  type UseStoreLinkOptions,
} from './use-store-link';
export type { InAppBrowser, Platform, StoreLinks } from 'whichstore';
