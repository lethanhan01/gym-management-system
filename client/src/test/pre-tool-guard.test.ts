import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

interface HookDecision {
  decision: 'allow' | 'deny'
  reason?: string
}

const repoRoot = path.resolve(__dirname, '../../..')
const hookPath = path.join(repoRoot, '.agents', 'hooks', 'pre-tool-guard.mjs')

function runHookCli(payload: Record<string, unknown>): HookDecision {
  const result = spawnSync(process.execPath, [hookPath], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    timeout: 5000,
  })
  expect(result.status).toBe(0)
  return JSON.parse(result.stdout.trim()) as HookDecision
}

function runCommandHook(commandLine: string): HookDecision {
  return runHookCli({
    toolCall: {
      name: 'run_command',
      args: { CommandLine: commandLine },
    },
  })
}

describe('pre-tool-guard.mjs command and markdown guardrails', () => {
  describe('blocks interactive watch mode (TEST-HW-04)', () => {
    it.each([
      'npm --prefix client run test:watch',
      'npm --prefix server run test:watch',
      'npm run test:watch',
      'npx jest --watch',
      'npx jest --watchAll',
      'npx vitest',
      'npx vitest src/utils/utils.test.ts',
    ])('denies interactive watch command: %s', (commandLine) => {
      const result = runCommandHook(commandLine)
      expect(result.decision).toBe('deny')
      expect(result.reason).toContain('TEST-HW-04')
    })
  })

  describe('blocks global process kills (TEST-HW-06)', () => {
    it.each([
      'taskkill /IM node.exe /F',
      'taskkill.exe /F /IM "chrome.exe"',
      'taskkill /IM msedge.exe /T /F',
      'Stop-Process -Name node -Force',
      'Stop-Process -Name "chrome" -Force',
      'pkill node',
      'killall chromium',
    ])('denies global process kill command: %s', (commandLine) => {
      const result = runCommandHook(commandLine)
      expect(result.decision).toBe('deny')
      expect(result.reason).toContain('TEST-HW-06')
    })
  })

  describe('preserves destructive Prisma DB blocks', () => {
    it.each([
      'npx prisma migrate reset',
      'npx prisma migrate dev',
      'npx prisma db seed',
      'npm --prefix server run prisma:push -- --accept-data-loss',
      'prisma db push --force-reset',
    ])('denies destructive Prisma command: %s', (commandLine) => {
      const result = runCommandHook(commandLine)
      expect(result.decision).toBe('deny')
      expect(result.reason).toContain('Prisma')
    })
  })

  describe('allows safe non-watch, PID-tree, and read-only search commands', () => {
    it.each([
      'npm --prefix client test',
      'npm --prefix client test -- src/utils/utils.test.ts',
      'npx vitest run src/utils/utils.test.ts',
      'npx vitest --run',
      'npx vitest --version',
      'npm --prefix server test -- src/prisma/database-errors.spec.ts',
      'pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory client -Command "npm test"',
      'taskkill /PID 12345 /T /F',
      'git grep "taskkill /IM node.exe"',
      'Select-String -Path docs/a.md -Pattern "test:watch"',
      'rg "prisma migrate reset" server/',
    ])('allows safe command: %s', (commandLine) => {
      expect(runCommandHook(commandLine)).toEqual({ decision: 'allow' })
    })
  })

  describe('preserves markdown relative path guard', () => {
    it('denies file:// URI in repo markdown and allows relative links', () => {
      const denied = runHookCli({
        workspacePaths: [repoRoot],
        toolCall: {
          name: 'write_file',
          args: {
            Path: path.join(repoRoot, 'docs', 'sample.md'),
            Content: '[bad](file:///C:/Users/An/test.md)',
          },
        },
      })
      expect(denied.decision).toBe('deny')
      expect(denied.reason).toContain('file:// URI')

      const allowed = runHookCli({
        workspacePaths: [repoRoot],
        toolCall: {
          name: 'write_file',
          args: {
            Path: path.join(repoRoot, 'docs', 'sample.md'),
            Content: '[ok](../README.md) and `file:///` example',
          },
        },
      })
      expect(allowed).toEqual({ decision: 'allow' })
    })
  })
})
