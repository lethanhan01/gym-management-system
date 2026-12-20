import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const serverRoot = path.resolve(__dirname, '../..')
const scriptPath = path.join(serverRoot, 'scripts', 'verify-test-hygiene.mjs')

function runHygiene(args: string[] = []): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: serverRoot,
    encoding: 'utf8',
    timeout: 10000,
  })
  return {
    status: result.status,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
  }
}

describe('verify-test-hygiene.mjs (server static test hygiene gate)', () => {
  const tempDirs: string[] = []

  function createTempSpec(fileName: string, content: string): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rogym-server-hygiene-'))
    tempDirs.push(dir)
    fs.writeFileSync(path.join(dir, fileName), content, 'utf8')
    return dir
  }

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()
      if (dir && fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true })
      }
    }
  })

  it('passes with exit code 0 on a clean spec file', () => {
    const dir = createTempSpec(
      'clean.spec.ts',
      [
        "describe('clean', () => {",
        "  it('computes sum', () => {",
        '    const total = 2 + 3',
        '    expect(total).toBe(5)',
        '  })',
        '})',
      ].join('\n')
    )

    const result = runHygiene(['--target', dir])
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('0 violations')
  })

  it('fails with NO_SKIPPED_OR_FOCUSED_TESTS on skipped or focused specs', () => {
    const skippedCall = ['it', '.skip', "('skipped', () => {})"].join('')
    const focusedCall = ['describe', '.only', "('focused', () => {})"].join('')
    const dir = createTempSpec('skipped.spec.ts', `${skippedCall}\n${focusedCall}\n`)

    const result = runHygiene(['--target', dir])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('NO_SKIPPED_OR_FOCUSED_TESTS')
    expect(result.stderr).toContain('skipped.spec.ts:1')
    expect(result.stderr).toContain('skipped.spec.ts:2')
  })

  it('fails with NO_TEST_SLEEP when sleep timer is used in a spec', () => {
    const sleepCall = ['await new Promise((r) => set', 'Timeout(r, 100))'].join('')
    const dir = createTempSpec('sleep.spec.ts', `async function run() {\n  ${sleepCall}\n}\n`)

    const result = runHygiene(['--target', dir])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('NO_TEST_SLEEP')
    expect(result.stderr).toContain('sleep.spec.ts:2')
  })

  it('fails with NO_TAUTOLOGY_ASSERTION on literal tautologies', () => {
    const tautology = ['expect(tr', 'ue).toBe(tr', 'ue)'].join('')
    const dir = createTempSpec('tautology.spec.ts', `it('bad', () => {\n  ${tautology}\n})\n`)

    const result = runHygiene(['--target', dir])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('NO_TAUTOLOGY_ASSERTION')
    expect(result.stderr).toContain('tautology.spec.ts:2')
  })

  it('ignores violations inside single-line and block comments', () => {
    const skipText = ['it', '.skip("commented")'].join('')
    const sleepText = ['set', 'Timeout(() => {}, 50)'].join('')
    const tautText = ['expect(tr', 'ue).toBe(tr', 'ue)'].join('')
    const dir = createTempSpec(
      'comments.spec.ts',
      [
        `// ${skipText}`,
        '/*',
        ` * ${sleepText}`,
        ` * ${tautText}`,
        ' */',
        "it('clean', () => { expect(1 + 1).toBe(2) })",
      ].join('\n')
    )

    const result = runHygiene(['--target', dir])
    expect(result.status).toBe(0)
  })

  it('respects inline rogym-test-hygiene-exempt comments', () => {
    const sleepCall = ['await new Promise((r) => set', 'Timeout(r, 10))'].join('')
    const dir = createTempSpec(
      'exempt.spec.ts',
      [
        '// rogym-test-hygiene-exempt: NO_TEST_SLEEP [timer harness verification]',
        `async function run() { ${sleepCall} }`,
      ].join('\n')
    )

    const result = runHygiene(['--target', dir])
    expect(result.status).toBe(0)
  })

  it('passes cleanly on the live server/src spec suite', () => {
    const result = runHygiene()
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('0 violations')
  })
})
