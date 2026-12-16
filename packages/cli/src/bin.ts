#!/usr/bin/env node
/**
 * Executable entry point for `gtm-kit` / `gtm-kit-init`.
 *
 * Kept separate from cli.ts so that importing `run` from the library entry never starts
 * the CLI, and so the bin does not need a "was I executed directly?" check (the previous
 * `require.main === module` test threw in the ESM build).
 */
import { run } from './cli';

void run();
