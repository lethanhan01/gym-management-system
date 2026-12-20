import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RULES = [
  {
    id: 'NO_SKIPPED_OR_FOCUSED_TESTS',
    pattern: /\b(?:it|test|describe)\.(?:skip|only|todo)\b|\b(?:xit|xtest|xdescribe|fit|ftest|fdescribe)\s*\(/,
    message: 'Skipped/focused/todo test detected; fix the root cause instead of silencing tests (TEST-OBJ-04).',
  },
  {
    id: 'NO_TEST_SLEEP',
    pattern: /\bsetTimeout\s*\(/,
    message: 'Raw setTimeout detected in spec; use fake timers or deterministic assertions (TEST-OBJ-04).',
  },
  {
    id: 'NO_TAUTOLOGY_ASSERTION',
    pattern: /\bexpect\s*\(\s*(?:true|false|1|0|''|"")\s*\)\.(?:toBe|toEqual|toStrictEqual)\s*\(\s*(?:true|false|1|0|''|"")\s*\)/,
    message: 'Literal tautology assertion detected; assert observable output or state (TEST-OBJ-04).',
  },
]

const EXEMPT_PATTERN = /rogym-test-hygiene-exempt:\s*([A-Z0-9_,\s]+)/i

function stripBlockCommentsPreserveLines(content) {
  return content.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '))
}

function extractLineExemptions(rawLine) {
  const found = new Set()
  if (!rawLine) return found
  const match = rawLine.match(EXEMPT_PATTERN)
  if (!match) return found
  for (const token of match[1].split(/[,\s]+/)) {
    const cleaned = token.trim().toUpperCase()
    if (cleaned && cleaned !== '[') found.add(cleaned)
  }
  return found
}

export function scanSpecContent(content, relPath) {
  const rawLines = content.split(/\r?\n/)
  const maskedLines = stripBlockCommentsPreserveLines(content).split(/\r?\n/)
  const violations = []

  for (let idx = 0; idx < maskedLines.length; idx += 1) {
    const rawTrimmed = rawLines[idx].trim()
    if (rawTrimmed.startsWith('//')) continue

    let lineToCheck = maskedLines[idx]
    const commentIdx = lineToCheck.indexOf('//')
    if (commentIdx !== -1) {
      lineToCheck = lineToCheck.slice(0, commentIdx)
    }

    const exemptions = new Set([
      ...extractLineExemptions(rawLines[idx]),
      ...extractLineExemptions(rawLines[idx - 1]),
    ])

    for (const rule of RULES) {
      if (exemptions.has('ALL') || exemptions.has(rule.id)) continue
      if (rule.pattern.test(lineToCheck)) {
        violations.push({
          file: relPath,
          line: idx + 1,
          ruleId: rule.id,
          message: rule.message,
        })
      }
    }
  }

  return violations
}

function collectSpecFiles(dirPath, results = []) {
  if (!fs.existsSync(dirPath)) return results
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  for (const entry of entries) {
    if (['node_modules', 'dist', 'coverage', '.git'].includes(entry.name)) continue
    const fullPath = path.join(dirPath, entry.name)
    if (entry.isDirectory()) {
      collectSpecFiles(fullPath, results)
    } else if (entry.isFile() && entry.name.endsWith('.spec.ts')) {
      results.push(fullPath)
    }
  }
  return results
}

function parseTargetArg(argv) {
  const idx = argv.indexOf('--target')
  if (idx !== -1 && argv[idx + 1]) {
    return path.resolve(argv[idx + 1])
  }
  return null
}

function main() {
  const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const targetDir = parseTargetArg(process.argv.slice(2))
  const scanDirs = targetDir ? [targetDir] : [path.join(serverRoot, 'src'), path.join(serverRoot, 'test')]
  const baseForRel = targetDir || serverRoot

  const specFiles = []
  for (const dir of scanDirs) {
    collectSpecFiles(dir, specFiles)
  }

  const allViolations = []
  for (const filePath of specFiles) {
    const relPath = path.relative(baseForRel, filePath).replace(/\\/g, '/')
    const content = fs.readFileSync(filePath, 'utf8')
    allViolations.push(...scanSpecContent(content, relPath))
  }

  if (allViolations.length > 0) {
    const lines = allViolations.map(
      (v) => `  - ${v.file}:${v.line} [${v.ruleId}] ${v.message}`
    )
    console.error(`Server test hygiene check failed (${allViolations.length} violations):\n${lines.join('\n')}`)
    process.exit(1)
  }

  console.log(`Server test hygiene check passed (${specFiles.length} spec files scanned, 0 violations).`)
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase()

if (isDirectRun) {
  main()
}
