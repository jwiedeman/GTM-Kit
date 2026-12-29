/* eslint-disable no-console */
/**
 * GTM Kit CLI - Zero-config setup for Google Tag Manager
 *
 * Usage:
 *   npx @jwiedeman/gtm-kit-cli init          # Interactive setup
 *   npx @jwiedeman/gtm-kit-cli init GTM-XXX  # Quick setup with container ID
 *   npx @jwiedeman/gtm-kit-cli detect        # Just detect framework
 *   npx @jwiedeman/gtm-kit-cli validate ID   # Validate a container ID
 *
 * For scripts and coding agents: add --json for one machine-readable JSON document on
 * stdout and no prompts, and --yes to accept every default without asking.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import {
  detectFramework,
  frameworkInfoFor,
  getDetectionSummary,
  getInstallCommand,
  isFramework,
  type FrameworkInfo
} from './detect';
import { validateGtmId } from './validate';
import { generateSetupCode, formatGeneratedCode } from './codegen';

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

const c = (color: keyof typeof colors, text: string): string => `${colors[color]}${text}${colors.reset}`;

/**
 * Output mode for the current run.
 * - json: print nothing for humans; emit exactly one JSON document on stdout at the end.
 * - interactive: may ask questions. False with --yes, with --json, or when stdin is not a
 *   terminal (a script or agent cannot answer, and readline would wait forever).
 */
const mode = { json: false, interactive: true };

/** Human output. Silent in --json mode so stdout stays a single JSON document. */
const log = (...args: unknown[]): void => {
  if (!mode.json) console.log(...args);
};

/**
 * Print styled output
 */
const print = {
  header: (text: string) => log(`\n${c('bold', c('cyan', text))}\n`),
  success: (text: string) => log(`${c('green', '✓')} ${text}`),
  error: (text: string) => log(`${c('red', '✗')} ${text}`),
  warning: (text: string) => log(`${c('yellow', '⚠')} ${text}`),
  info: (text: string) => log(`${c('blue', 'ℹ')} ${text}`),
  step: (n: number, text: string) => log(`\n${c('bold', `Step ${n}:`)} ${text}`),
  code: (text: string) => log(`  ${c('dim', '$')} ${c('cyan', text)}`),
  box: (lines: string[]) => {
    const maxLen = Math.max(...lines.map((l) => l.length));
    const border = '─'.repeat(maxLen + 2);
    log(`┌${border}┐`);
    lines.forEach((line) => log(`│ ${line.padEnd(maxLen)} │`));
    log(`└${border}┘`);
  }
};

/** A failure with a stable code that scripts can branch on. */
class CliError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly suggestion?: string
  ) {
    super(message);
  }
}

const emitJson = (value: unknown): void => {
  process.stdout.write(JSON.stringify(value, null, 2) + '\n');
};

/**
 * Simple readline prompt
 */
const prompt = (question: string): Promise<string> => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
};

/**
 * Yes/No prompt with default
 */
const confirm = async (question: string, defaultYes = true): Promise<boolean> => {
  if (!mode.interactive) return defaultYes;
  const suffix = defaultYes ? '[Y/n]' : '[y/N]';
  const answer = await prompt(`${question} ${suffix} `);

  if (!answer) return defaultYes;
  return answer.toLowerCase().startsWith('y');
};

/**
 * Show banner
 */
const showBanner = () => {
  log(`
${c('cyan', '╔═══════════════════════════════════════════╗')}
${c('cyan', '║')}  ${c('bold', 'GTM Kit')} - Easy Google Tag Manager Setup  ${c('cyan', '║')}
${c('cyan', '╚═══════════════════════════════════════════╝')}
`);
};

/**
 * Show help
 */
const showHelp = () => {
  showBanner();
  log(`${c('bold', 'Usage:')}
  npx @jwiedeman/gtm-kit-cli <command> [options]

${c('bold', 'Commands:')}
  ${c('cyan', 'init')} [GTM-ID]     Set up GTM Kit in this project (interactive unless --yes/--json)
  ${c('cyan', 'detect')} [dir]      Detect framework and show install command
  ${c('cyan', 'validate')} <ID>     Validate a GTM container ID (exit code 1 if invalid)
  ${c('cyan', 'generate')} <ID>     Print setup code for your framework
  ${c('cyan', 'help')}              Show this help message

${c('bold', 'Examples:')}
  ${c('dim', '$')} npx @jwiedeman/gtm-kit-cli init
  ${c('dim', '$')} npx @jwiedeman/gtm-kit-cli init GTM-ABC1234 --yes --write --consent
  ${c('dim', '$')} npx @jwiedeman/gtm-kit-cli detect --json
  ${c('dim', '$')} npx @jwiedeman/gtm-kit-cli validate GTM-ABC1234

${c('bold', 'Options:')}
  --typescript, -ts    Generate TypeScript code (default)
  --javascript, -js    Generate JavaScript code
  --consent            Include Consent Mode setup
  --framework <name>   Skip detection (next, nuxt, remix, astro, svelte, solid, react, vue, vanilla)
  --dry-run            Show what would be done without doing it

${c('bold', 'For scripts and coding agents:')}
  --json               Print one JSON document to stdout, no prompts, no colours
  --yes, -y            Never prompt; accept every default (installs packages)
  --write              With --yes or --json: create the generated files
  --force              With --write: overwrite files that already exist
  --no-install         Do not run the package manager

${c('bold', 'More info:')} https://github.com/jwiedeman/GTM-Kit
`);
};

interface Options {
  typescript?: boolean;
  consent?: boolean;
  dryRun: boolean;
  framework?: string;
  write: boolean;
  force: boolean;
  install: boolean;
}

/** Detects the framework, or uses --framework when it was given. */
const resolveFramework = (options: Pick<Options, 'framework'>, dir?: string): FrameworkInfo => {
  const detected = detectFramework(dir);
  if (!options.framework) return detected;
  if (!isFramework(options.framework)) {
    throw new CliError(
      'unknown_framework',
      `Unknown framework "${options.framework}".`,
      'Use one of: next, nuxt, remix, astro, svelte, solid, react, vue, vanilla.'
    );
  }
  return frameworkInfoFor(options.framework, detected);
};

/** Throws a CliError for an invalid container ID. */
const requireValidId = (id: string | undefined): string => {
  if (!id) {
    throw new CliError(
      'missing_container_id',
      'A GTM container ID is required.',
      'Pass it as an argument, e.g. `init GTM-ABC1234`. Find it at https://tagmanager.google.com'
    );
  }
  const validation = validateGtmId(id);
  if (!validation.valid) {
    throw new CliError('invalid_container_id', validation.error ?? 'Invalid GTM container ID.', validation.suggestion);
  }
  return id;
};

/**
 * Detect command - show framework detection
 */
const runDetect = (dir: string | undefined, options: Options) => {
  showBanner();
  print.header('Framework Detection');

  const info = resolveFramework(options, dir);
  const installCommand = getInstallCommand(info.packageManager, info.packages);
  log(getDetectionSummary(info));

  log('\n' + c('bold', 'Install command:'));
  print.code(installCommand);

  return { ok: true, command: 'detect', ...info, installCommand };
};

/**
 * Validate command - validate GTM ID
 */
const runValidate = (id: string) => {
  showBanner();
  print.header('GTM ID Validation');

  const result = validateGtmId(id);

  log(`ID: ${c('cyan', id)}`);

  if (result.valid) {
    print.success('Valid GTM container ID');
    if (result.warning) {
      print.warning(result.warning);
    }
  } else {
    print.error(result.error ?? 'Invalid');
    if (result.suggestion) {
      print.info(`Suggestion: ${result.suggestion}`);
    }
    process.exitCode = 1;
  }

  return { ok: result.valid, command: 'validate', id, ...result };
};

/**
 * Generate command - generate setup code
 */
const runGenerate = (containerId: string, options: Options) => {
  showBanner();
  print.header('Generating Setup Code');

  const info = resolveFramework(options);
  requireValidId(containerId);

  print.success(`Framework: ${info.displayName}`);
  print.success(`Container: ${containerId}`);

  const files = generateSetupCode({
    framework: info.framework,
    containers: containerId,
    typescript: options.typescript ?? true,
    includeConsent: options.consent ?? false
  });

  log('\n' + formatGeneratedCode(files));

  return {
    ok: true,
    command: 'generate',
    framework: info.framework,
    containerId,
    packages: info.packages,
    installCommand: getInstallCommand(info.packageManager, info.packages),
    files: files.map((file) => ({ path: file.filename, description: file.description, content: file.content }))
  };
};

interface FileResult {
  path: string;
  description: string;
  status: 'created' | 'overwritten' | 'skipped_exists' | 'not_written' | 'failed';
  error?: string;
}

/**
 * Init command - detect, install, generate, write
 */
const runInit = async (quickId: string | undefined, options: Options) => {
  showBanner();
  print.header('GTM Kit Setup');

  const info = resolveFramework(options);

  // Step 1: Show detection
  print.step(1, 'Detecting your project...');
  log(`\n  Framework: ${c('green', info.displayName)}`);
  log(`  Package Manager: ${c('green', info.packageManager)}`);
  log(`  Confidence: ${info.confidence}%`);

  // Step 2: Get GTM ID
  print.step(2, 'GTM Container ID');

  let containerId = quickId ?? '';
  if (!containerId && mode.interactive) {
    containerId = await prompt(`\n  Enter your GTM container ID (e.g., GTM-ABC1234): `);
  }
  requireValidId(containerId);

  print.success(`Valid container ID: ${containerId}`);

  // Step 3: Options
  print.step(3, 'Configuration');

  const useConsent = options.consent ?? (await confirm('\n  Include Consent Mode v2 setup (denied by default)?', true));
  const useTypescript = options.typescript ?? (await confirm('  Use TypeScript?', true));

  // Step 4: Install packages
  print.step(4, 'Installing packages...');

  const installCommand = getInstallCommand(info.packageManager, info.packages);
  log(`\n  Command: ${c('cyan', installCommand)}`);

  let installed: boolean | null = null;
  if (options.dryRun || !options.install) {
    print.warning(options.dryRun ? 'Dry run - skipping installation' : 'Skipping installation (--no-install)');
  } else if (await confirm('\n  Run installation now?', true)) {
    const { execSync } = await import('child_process');
    try {
      log('');
      // In --json mode the package manager's own output goes to stderr, keeping stdout JSON.
      execSync(installCommand, { stdio: mode.json ? ['ignore', 2, 2] : 'inherit' });
      installed = true;
      print.success('Packages installed successfully');
    } catch {
      installed = false;
      print.error('Installation failed');
      log(`\n  ${c('dim', 'Try running manually:')} ${c('cyan', installCommand)}\n`);
    }
  } else {
    print.info('Skipped installation. Run manually:');
    print.code(installCommand);
  }

  // Step 5: Generate code
  print.step(5, 'Generating setup code...');

  const files = generateSetupCode({
    framework: info.framework,
    containers: containerId,
    typescript: useTypescript,
    includeConsent: useConsent
  });

  log('\n' + formatGeneratedCode(files));

  // Step 6: Write files
  print.step(6, 'Creating files...');

  const results: FileResult[] = [];
  // Interactively the user is asked; otherwise files are only written with --write.
  const shouldWrite = options.dryRun
    ? false
    : mode.interactive
      ? await confirm('\n  Create these files in your project?', false)
      : options.write;

  for (const file of files) {
    const result: FileResult = { path: file.filename, description: file.description, status: 'not_written' };
    results.push(result);

    if (!shouldWrite) {
      if (options.dryRun) log(`  Would create: ${c('cyan', file.filename)}`);
      continue;
    }

    const filePath = path.join(process.cwd(), file.filename);
    try {
      const exists = fs.existsSync(filePath);
      if (exists) {
        const overwrite = mode.interactive
          ? await confirm(`  ${file.filename} exists. Overwrite?`, false)
          : options.force;
        if (!overwrite) {
          result.status = 'skipped_exists';
          print.info(`Skipped (already exists): ${file.filename}`);
          continue;
        }
      }
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, file.content);
      result.status = exists ? 'overwritten' : 'created';
      print.success(`${exists ? 'Overwrote' : 'Created'}: ${file.filename}`);
    } catch (error) {
      result.status = 'failed';
      result.error = error instanceof Error ? error.message : String(error);
      print.error(`Failed to create ${file.filename}: ${result.error}`);
    }
  }

  if (options.dryRun) {
    print.warning('Dry run - skipping file creation');
  } else if (!shouldWrite) {
    print.info(
      mode.interactive
        ? 'Files not created. Copy the code above manually.'
        : 'Files not written. Add --write to create them.'
    );
  }

  // Done!
  print.header('Setup Complete!');

  print.box([
    `GTM Kit is ready to use with ${info.displayName}!`,
    '',
    `Container: ${containerId}`,
    useConsent ? 'Consent Mode: Enabled' : 'Consent Mode: Disabled',
    '',
    'Next steps:',
    '1. Review the generated code',
    '2. Add your routes/pages',
    '3. Test with GTM Preview mode',
    '',
    'Docs: https://jwiedeman.github.io/GTM-Kit/'
  ]);

  const failed = results.some((r) => r.status === 'failed') || installed === false;
  if (failed) process.exitCode = 1;

  return {
    ok: !failed,
    command: 'init',
    framework: info.framework,
    packageManager: info.packageManager,
    packages: info.packages,
    installCommand,
    installed,
    containerId,
    consent: useConsent,
    typescript: useTypescript,
    dryRun: options.dryRun,
    files: results,
    nextSteps: [
      'Open the site with GTM Preview mode (https://tagassistant.google.com/) and confirm the container loads.',
      useConsent
        ? 'In Preview, the Consent tab should show your defaults on page load.'
        : 'Consent Mode is not set up; re-run with --consent if your site needs it.'
    ]
  };
};

/** Flags that take a value: `--framework remix` or `--framework=remix`. */
const VALUE_FLAGS = new Set(['framework']);

/**
 * Parse CLI arguments
 */
const parseArgs = (
  args: string[]
): { command: string; positional: string[]; flags: Record<string, boolean>; values: Record<string, string> } => {
  const command = args[0] ?? 'help';
  const positional: string[] = [];
  const flags: Record<string, boolean> = {};
  const values: Record<string, string> = {};

  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const [name, inline] = arg.slice(2).split('=', 2);
      if (VALUE_FLAGS.has(name)) {
        const value = inline ?? args[i + 1];
        if (inline === undefined) i++;
        if (value !== undefined) values[name] = value;
      } else {
        flags[name] = true;
      }
    } else if (arg.startsWith('-')) {
      flags[arg.slice(1)] = true;
    } else {
      positional.push(arg);
    }
  }

  return { command, positional, flags, values };
};

/**
 * Main entry point
 */
export const run = async (args: string[] = process.argv.slice(2)): Promise<void> => {
  const { command, positional, flags, values } = parseArgs(args);

  mode.json = Boolean(flags.json);
  mode.interactive = !mode.json && !flags.yes && !flags.y && Boolean(process.stdin.isTTY);

  const options: Options = {
    typescript: flags.typescript || flags.ts ? true : flags.javascript || flags.js ? false : undefined,
    consent: flags.consent ? true : undefined,
    dryRun: Boolean(flags['dry-run']),
    framework: values.framework,
    write: Boolean(flags.write),
    force: Boolean(flags.force),
    install: !flags['no-install']
  };

  try {
    let result: unknown;
    switch (command) {
      case 'init':
        result = await runInit(positional[0], options);
        break;

      case 'detect':
        result = runDetect(positional[0], options);
        break;

      case 'validate':
        if (!positional[0]) {
          throw new CliError(
            'missing_container_id',
            'Please provide a GTM container ID to validate',
            'Usage: npx @jwiedeman/gtm-kit-cli validate GTM-ABC1234'
          );
        }
        result = runValidate(positional[0]);
        break;

      case 'generate':
      case 'gen':
        if (!positional[0]) {
          throw new CliError(
            'missing_container_id',
            'Please provide a GTM container ID',
            'Usage: npx @jwiedeman/gtm-kit-cli generate GTM-ABC1234'
          );
        }
        result = runGenerate(positional[0], options);
        break;

      case 'help':
      case '-h':
      case '--help':
      default:
        if (mode.json) {
          result = {
            ok: true,
            command: 'help',
            commands: ['init', 'detect', 'validate', 'generate', 'help'],
            docs: 'https://jwiedeman.github.io/GTM-Kit/'
          };
        } else {
          showHelp();
        }
        break;
    }

    if (mode.json && result !== undefined) emitJson(result);
  } catch (error) {
    const code = error instanceof CliError ? error.code : 'unexpected_error';
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';
    const suggestion = error instanceof CliError ? error.suggestion : undefined;

    if (mode.json) {
      emitJson({ ok: false, command, error: { code, message, ...(suggestion ? { suggestion } : {}) } });
      process.exitCode = 1;
      return;
    }

    print.error(message);
    if (suggestion) print.info(suggestion);
    process.exit(1);
  }
};
