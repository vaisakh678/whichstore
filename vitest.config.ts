import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Bindings import the core as 'whichstore'; point that at the source in tests.
    alias: { whichstore: fileURLToPath(new URL('./src/core/index.ts', import.meta.url)) },
  },
  test: {
    environment: 'happy-dom',
    passWithNoTests: true,
  },
});
