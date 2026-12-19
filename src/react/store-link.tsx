import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import type { StoreLinks } from 'whichstore';
import { useStoreLink, type StoreLinkState, type UseStoreLinkOptions } from './use-store-link';

export interface StoreLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'>,
    UseStoreLinkOptions {
  /** Store links; provide at least one. */
  links: StoreLinks;
  /** Content, or a function of the resolved link for platform-specific labels. */
  children?: ReactNode | ((state: StoreLinkState) => ReactNode);
}

/**
 * A link that sends each visitor to the right app store.
 *
 * Renders a plain `<a>` (all anchor props and `ref` are passed through) with a
 * `data-platform` attribute for styling. On the server it points to `fallback`.
 *
 * @example
 * <StoreLink links={{ ios, android, fallback }} className="btn">Get the app</StoreLink>
 *
 * <StoreLink links={links}>
 *   {({ platform }) => (platform === 'android' ? 'Get it on Google Play' : 'Download on the App Store')}
 * </StoreLink>
 */
export const StoreLink = forwardRef<HTMLAnchorElement, StoreLinkProps>(function StoreLink(
  { links, nativeScheme, children, ...anchorProps },
  ref,
) {
  const state = useStoreLink(links, { nativeScheme });

  return (
    <a
      {...anchorProps}
      ref={ref}
      href={state.href}
      data-platform={state.isResolved ? state.platform : undefined}
    >
      {typeof children === 'function' ? children(state) : children}
    </a>
  );
});
