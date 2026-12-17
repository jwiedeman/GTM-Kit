import { defineConfig } from 'tsup';
import baseConfig from '../../config/tsup.base';

// The two entries are built separately on purpose. Built together, tsup moves the types
// they share into a chunk (types-<hash>.d.ts) that exists only in ESM flavour, and
// index.d.cts imports it. A CommonJS consumer that type-checks libraries
// (skipLibCheck: false) then gets TS1479, "the referenced file is an ECMAScript module".
// Separate builds keep every declaration file self-contained.
export default defineConfig([
  {
    ...baseConfig,
    dts: true,
    // dist is emptied by the build script before tsup starts. Letting one of two
    // concurrent builds clean it could delete the other's output.
    clean: false,
    entry: ['src/index.ts']
  },
  {
    ...baseConfig,
    dts: true,
    clean: false,
    entry: ['src/inspector.ts']
  }
]);
