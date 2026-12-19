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

## Development

```bash
pnpm install
pnpm build      # build all entries into dist/
pnpm test       # run tests
pnpm typecheck
```

## License

[MIT](./LICENSE)
