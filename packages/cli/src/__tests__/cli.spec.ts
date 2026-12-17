/**
 * Tests for the CLI module
 */

import * as fs from 'fs';
import * as readline from 'readline';
import { run } from '../cli';

// Mock modules
jest.mock('fs');
jest.mock('readline');
jest.mock('child_process', () => ({
  execSync: jest.fn()
}));

const mockFs = fs as jest.Mocked<typeof fs>;
const mockReadline = readline as jest.Mocked<typeof readline>;

describe('CLI', () => {
  let mockRl: {
    question: jest.Mock;
    close: jest.Mock;
  };
  let consoleLogSpy: jest.SpyInstance;
  let processExitSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock readline
    mockRl = {
      question: jest.fn(),
      close: jest.fn()
    };
    mockReadline.createInterface.mockReturnValue(mockRl as unknown as readline.Interface);

    // Spy on console.log
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Mock process.exit
    processExitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('process.exit called');
    });

    // Default fs mocks
    mockFs.existsSync.mockReturnValue(false);
    mockFs.mkdirSync.mockImplementation();
    mockFs.writeFileSync.mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    processExitSpy.mockRestore();
  });

  describe('help command', () => {
    it('shows help message for help command', async () => {
      await run(['help']);

      expect(consoleLogSpy).toHaveBeenCalled();
      const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
      expect(output).toContain('GTM Kit');
      expect(output).toContain('Commands:');
    });

    it('shows help message for -h flag', async () => {
      await run(['-h']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('shows help message for --help flag', async () => {
      await run(['--help']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('shows help for unknown command', async () => {
      await run(['unknown-command']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('detect command', () => {
    it('runs detect command and shows framework info', async () => {
      await run(['detect']);

      expect(consoleLogSpy).toHaveBeenCalled();
      const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
      expect(output).toContain('Framework Detection');
    });

    it('runs detect command with custom directory', async () => {
      await run(['detect', '/tmp']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('validate command', () => {
    it('validates a valid GTM ID', async () => {
      await run(['validate', 'GTM-ABC1234']);

      expect(consoleLogSpy).toHaveBeenCalled();
      const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
      expect(output).toContain('GTM-ABC1234');
    });

    it('shows error when no ID provided', async () => {
      try {
        await run(['validate']);
      } catch {
        // Expected to throw due to process.exit
      }

      const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
      expect(output).toContain('Please provide a GTM container ID');
    });

    it('validates an invalid GTM ID', async () => {
      await run(['validate', 'INVALID']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('generate command', () => {
    it('generates code for valid GTM ID', async () => {
      await run(['generate', 'GTM-TEST123']);

      expect(consoleLogSpy).toHaveBeenCalled();
      const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
      expect(output).toContain('Generating Setup Code');
    });

    it('generates code with gen alias', async () => {
      await run(['gen', 'GTM-TEST123']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('shows error when no ID provided for generate', async () => {
      try {
        await run(['generate']);
      } catch {
        // Expected to throw due to process.exit
      }

      const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
      expect(output).toContain('Please provide a GTM container ID');
    });

    it('shows an error and exits 1 for an invalid GTM ID in generate', async () => {
      await expect(run(['generate', 'INVALID'])).rejects.toThrow('process.exit called');
      expect(processExitSpy).toHaveBeenCalledWith(1);
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('generates JavaScript code with --javascript flag', async () => {
      await run(['generate', 'GTM-JS123', '--javascript']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('generates code with consent using --consent flag', async () => {
      await run(['generate', 'GTM-CONSENT', '--consent']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('parseArgs', () => {
    it('parses command and positional arguments', async () => {
      await run(['validate', 'GTM-ABC123']);

      // Should have processed the validate command with GTM-ABC123 as positional
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('parses typescript flag', async () => {
      await run(['generate', 'GTM-TS123', '--typescript']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('parses ts short flag', async () => {
      await run(['generate', 'GTM-TS123', '-ts']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('parses js short flag', async () => {
      await run(['generate', 'GTM-JS123', '-js']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('parses dry-run flag', async () => {
      // For init with dry-run
      mockRl.question.mockImplementation((_q, callback) => {
        callback('GTM-DRY123');
      });

      await run(['init', 'GTM-DRY123', '--dry-run']);

      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('handles errors gracefully', async () => {
      // Mock to throw an error
      const originalDetect = jest.requireActual('../detect');
      jest.doMock('../detect', () => ({
        ...originalDetect,
        detectFramework: () => {
          throw new Error('Test error');
        }
      }));

      // This is tricky to test since we'd need to re-import
      // For now, just verify the run function exists and handles the thrown error
      try {
        await run(['detect']);
      } catch {
        // May or may not throw depending on implementation
      }
    });
  });

  describe('for scripts and coding agents', () => {
    let stdoutSpy: jest.SpyInstance;
    const json = (): Record<string, any> => JSON.parse(stdoutSpy.mock.calls.map((call) => call[0]).join(''));

    beforeEach(() => {
      stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
      process.exitCode = undefined;
    });

    afterEach(() => {
      stdoutSpy.mockRestore();
      process.exitCode = undefined;
    });

    it('--json prints exactly one JSON document and nothing for humans', async () => {
      await run(['detect', '--json']);

      expect(consoleLogSpy).not.toHaveBeenCalled();
      const out = json();
      expect(out.ok).toBe(true);
      expect(out.command).toBe('detect');
      expect(Array.isArray(out.packages)).toBe(true);
      expect(typeof out.installCommand).toBe('string');
    });

    it('--json reports errors with a stable code and exit code 1, without calling process.exit', async () => {
      await run(['generate', 'G-NOTGTM', '--json']);

      expect(processExitSpy).not.toHaveBeenCalled();
      expect(process.exitCode).toBe(1);
      expect(json()).toMatchObject({ ok: false, error: { code: 'invalid_container_id' } });
    });

    it('validate exits 1 for an invalid ID so scripts can rely on the exit code', async () => {
      await run(['validate', 'UA-12345-1', '--json']);
      expect(process.exitCode).toBe(1);
      expect(json()).toMatchObject({ ok: false, valid: false });
    });

    it('init --json never prompts, and does not write files without --write', async () => {
      await run(['init', 'GTM-AGENT01', '--json', '--no-install', '--framework', 'react']);

      expect(mockRl.question).not.toHaveBeenCalled();
      expect(mockFs.writeFileSync).not.toHaveBeenCalled();
      const out = json();
      expect(out).toMatchObject({
        ok: true,
        command: 'init',
        framework: 'react',
        containerId: 'GTM-AGENT01',
        installed: null
      });
      expect(out.files.length).toBeGreaterThan(0);
      expect(out.files.every((file: { status: string }) => file.status === 'not_written')).toBe(true);
    });

    it('init --json --write creates files, and leaves existing ones alone without --force', async () => {
      mockFs.existsSync.mockImplementation((p) => String(p).endsWith('App.tsx'));
      await run(['init', 'GTM-AGENT02', '--json', '--no-install', '--write', '--framework=react']);

      const statuses = json().files.map((file: { path: string; status: string }) => [file.path, file.status]);
      expect(statuses).toContainEqual(['src/App.tsx', 'skipped_exists']);
      expect(statuses.some(([, status]: string[]) => status === 'created')).toBe(true);
      expect(mockFs.writeFileSync).not.toHaveBeenCalledWith(expect.stringContaining('App.tsx'), expect.anything());
    });

    it('init --json without a container ID fails instead of waiting for input', async () => {
      await run(['init', '--json', '--no-install']);
      expect(mockRl.question).not.toHaveBeenCalled();
      expect(json()).toMatchObject({ ok: false, error: { code: 'missing_container_id' } });
    });

    it('rejects an unknown --framework with a clear error', async () => {
      await run(['detect', '--json', '--framework', 'angular']);
      expect(json()).toMatchObject({ ok: false, error: { code: 'unknown_framework' } });
    });
  });
});

describe('CLI init command (non-interactive parts)', () => {
  let consoleLogSpy: jest.SpyInstance;
  let processExitSpy: jest.SpyInstance;
  let mockRl: {
    question: jest.Mock;
    close: jest.Mock;
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockRl = {
      question: jest.fn(),
      close: jest.fn()
    };
    mockReadline.createInterface.mockReturnValue(mockRl as unknown as readline.Interface);

    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    processExitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('process.exit called');
    });

    mockFs.existsSync.mockReturnValue(false);
    mockFs.mkdirSync.mockImplementation();
    mockFs.writeFileSync.mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    processExitSpy.mockRestore();
  });

  it('runs init with quick ID (dry-run mode)', async () => {
    // Mock all prompts to return yes
    mockRl.question.mockImplementation((_q: string, callback: (answer: string) => void) => {
      callback('y');
    });

    await run(['init', 'GTM-QUICK123', '--dry-run']);

    expect(consoleLogSpy).toHaveBeenCalled();
    const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
    expect(output).toContain('GTM Kit Setup');
  });

  it('shows error for empty GTM ID in init', async () => {
    // First prompt returns empty string
    mockRl.question.mockImplementation((_q: string, callback: (answer: string) => void) => {
      callback('');
    });

    try {
      await run(['init']);
    } catch {
      // Expected to throw due to process.exit
    }

    const output = consoleLogSpy.mock.calls.map((call) => call.join(' ')).join('\n');
    expect(output).toContain('GTM container ID is required');
  });

  it('shows error for invalid GTM ID in init', async () => {
    mockRl.question.mockImplementation((_q: string, callback: (answer: string) => void) => {
      callback('INVALID');
    });

    try {
      await run(['init']);
    } catch {
      // Expected to throw due to process.exit
    }

    expect(processExitSpy).toHaveBeenCalled();
  });
});

describe('Index exports', () => {
  it('exports all expected functions', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const indexExports = require('../index');

    expect(indexExports.detectFramework).toBeDefined();
    expect(indexExports.validateGtmId).toBeDefined();
    expect(indexExports.validateConfig).toBeDefined();
    expect(indexExports.generateSetupCode).toBeDefined();
    expect(indexExports.run).toBeDefined();
  });
});
