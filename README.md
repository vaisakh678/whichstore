# whichstore

One **"Get the app"** button that sends every visitor to the right app store — App Store on iPhone/iPad, Google Play on Android, and a QR code or fallback on desktop.

Framework-agnostic core, with bindings for **React**, **Vue**, **Angular** and a **Web Component** that works anywhere.

> 🚧 Work in progress — not published yet.

## Packages (one install, subpath imports)

| Import | What |
|---|---|
| `whichstore` | Core helpers: platform detection, store URL resolution |
| `whichstore/element` | `<which-store>` Web Component |
| `whichstore/react` | React component + hook |
| `whichstore/vue` | Vue component + composable |
| `whichstore/angular` | Angular directive |

## Usage

### Core (any framework, or none)

```ts
import { getStoreHref, openStore, appStoreUrl, playStoreUrl } from 'whichstore';

const links = {
  ios: appStoreUrl('6822544316'),
  android: playStoreUrl('com.example.app'),
  fallback: 'https://example.com',
};

openStore(links);                 // redirect now
const { href } = getStoreHref(links); // or set it on your own link
```

### React (18+)

```tsx
import { StoreLink, useStoreLink } from 'whichstore/react';

<StoreLink links={links} className="btn">Get the app</StoreLink>

// platform-specific label
<StoreLink links={links}>
  {({ platform }) => (platform === 'android' ? 'Get it on Google Play' : 'Download on the App Store')}
</StoreLink>

// your own component
const { href } = useStoreLink(links);
<Button as="a" href={href}>Get the app</Button>
```

Server-rendered pages (Next.js, Remix…) render the `fallback` link, then switch to the visitor's store after hydration, with no mismatch warnings.

## Development

```bash
pnpm install
pnpm build      # build all entries into dist/
pnpm test       # run tests
pnpm typecheck
```

## License

[MIT](./LICENSE)
