import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    'core/index': 'src/core/index.ts',
    'element/index': 'src/element/index.ts',
    'react/index': 'src/react/index.ts',
    'vue/index': 'src/vue/index.ts',
    'angular/index': 'src/angular/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: false, // types are emitted by tsc (see tsconfig.build.json)
  clean: true,
  sourcemap: true,
  treeshake: true,
  external: ['react', 'vue', '@angular/core'],
});
