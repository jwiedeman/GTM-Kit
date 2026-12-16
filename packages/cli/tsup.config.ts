import { defineConfig } from 'tsup';

export default defineConfig([
  // Main library
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    sourcemap: true
  },
  // CLI binary
  {
    // The shebang lives in src/bin.ts; tsup keeps it and marks the output executable.
    // Do not also add it as a banner: two `#!` lines are a syntax error on line 2.
    entry: ['src/bin.ts'],
    format: ['esm'],
    dts: false,
    clean: false,
    sourcemap: false
  }
]);
