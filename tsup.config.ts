import { defineConfig, type Options } from 'tsup';

// Shared by every entry. Framework bindings import the core as 'whichstore'
// (external), so the published bundles share one copy of the core.
const shared: Options = {
  format: ['esm', 'cjs'],
  dts: false, // types are emitted by tsc (see tsconfig.build.json)
  clean: false, // dist/ is cleaned by the build script; configs run in parallel
  sourcemap: true,
  treeshake: true,
  external: ['whichstore', 'react', 'react-dom', 'vue', '@angular/core'],
};

export default defineConfig([
  {
    ...shared,
    entry: {
      'core/index': 'src/core/index.ts',
      'element/index': 'src/element/index.ts',
      'vue/index': 'src/vue/index.ts',
      'angular/index': 'src/angular/index.ts',
    },
  },
  {
    ...shared,
    entry: { 'react/index': 'src/react/index.ts' },
    // Marks the bindings as client components for React Server Components (Next.js App Router).
    banner: { js: '"use client";' },
    // Rollup tree-shaking strips module directives; esbuild alone keeps the banner.
    treeshake: false,
  },
]);
