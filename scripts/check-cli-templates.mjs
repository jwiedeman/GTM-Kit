#!/usr/bin/env node
/**
 * Type-checks the code the CLI generates against the adapters it targets.
 *
 * The CLI's templates are strings, so nothing stops them drifting from the real adapter
 * APIs (they once passed props that did not exist). For each framework whose template is
 * plain TypeScript/TSX, this writes the generated files into the adapter's package and
 * compiles them with that package's own compiler settings and dependencies.
 *
 * Vue, Nuxt, Svelte and Astro templates are single-file components and are not covered
 * here; the import-name test in packages/cli covers those.
 *
 * Requires the workspace to be built first (it imports packages/cli/dist).
 */
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const cliEntry = join(repo, 'packages/cli/dist/index.js');

if (!existsSync(cliEntry)) {
  console.error('packages/cli/dist is missing. Run `pnpm build` first.');
  process.exit(1);
}

const { generateSetupCode } = await import(pathToFileURL(cliEntry).href);

/** framework -> the package whose tsconfig and dependencies the template is checked with */
const targets = {
  react: 'packages/react-modern',
  next: 'packages/next',
  remix: 'packages/remix',
  solid: 'packages/solid'
};

/** Option combinations worth compiling: the minimal setup and everything switched on. */
const variants = [{ includeConsent: false }, { includeConsent: true, dataLayerName: 'customLayer' }];

let failures = 0;

for (const [framework, packageDir] of Object.entries(targets)) {
  for (const variant of variants) {
    const out = join(repo, packageDir, '.cli-check');
    rmSync(out, { recursive: true, force: true });
    mkdirSync(join(out, 'providers'), { recursive: true });

    const files = generateSetupCode({ framework, containers: 'GTM-ABC1234', typescript: true, ...variant });
    const written = [];
    for (const file of files) {
      if (!/\.tsx?$/.test(file.filename)) continue;
      const name = basename(file.filename);
      writeFileSync(join(out, name), file.content);
      // The Next layout imports './providers/gtm-provider'.
      if (name === 'gtm-provider.tsx') writeFileSync(join(out, 'providers', name), file.content);
      written.push(name);
    }
    // Templates import the user's own './App'; give them one unless it was generated.
    if (!written.includes('App.tsx')) {
      writeFileSync(join(out, 'App.tsx'), 'export default function App() {\n  return null;\n}\n');
    }

    writeFileSync(
      join(out, 'tsconfig.json'),
      JSON.stringify(
        {
          extends: '../tsconfig.json',
          compilerOptions: {
            noEmit: true,
            rootDir: '../../..',
            noUnusedLocals: false,
            composite: false,
            incremental: false,
            declaration: false,
            emitDeclarationOnly: false
          },
          include: ['./*.ts', './*.tsx', './providers/*.tsx'],
          exclude: []
        },
        null,
        2
      )
    );

    const label = `${framework} (${variant.includeConsent ? 'consent + custom dataLayer' : 'minimal'})`;
    // One command string with shell: true, so `pnpm` resolves on Windows (pnpm.cmd) too.
    const result = spawnSync('pnpm exec tsc -p .cli-check/tsconfig.json', {
      cwd: join(repo, packageDir),
      encoding: 'utf8',
      shell: true
    });
    rmSync(out, { recursive: true, force: true });

    if (result.status === 0) {
      console.log(`✓ ${label}: ${written.join(', ')}`);
    } else {
      failures++;
      console.error(`✗ ${label}`);
      console.error((result.stdout || '') + (result.stderr || ''));
    }
  }
}

if (failures > 0) {
  console.error(`\n${failures} generated setup(s) do not compile against their adapter.`);
  process.exit(1);
}
console.log('\nAll generated setups compile against their adapters.');
