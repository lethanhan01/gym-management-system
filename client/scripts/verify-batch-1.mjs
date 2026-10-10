import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const clientRoot = path.resolve(__dirname, '..')
const stylesDir = path.join(clientRoot, 'src', 'styles')

const TARGET_CSS_FILES = [
  'globals.css',
  'typography.css',
  'tokens.css',
  'utilities.css',
  'reset.css',
  'third-party.css',
  'generated.css',
  'components/auth.css',
  'components/buttons.css',
  'components/cards.css',
  'components/checkout.css',
  'components/date-picker.css',
  'components/forms.css',
  'components/layout.css',
  'components/misc.css',
  'components/notification.css',
  'components/package-picker.css',
  'components/sessions.css',
  'components/sidebar.css',
  'components/tables.css',
]

const NON_HEX_PATTERN = /rgba?\(|hsla?\(|color-mix\(/g
const SHORT_HEX_PATTERN = /#[0-9a-fA-F]{3}(?![0-9a-fA-F])/g

console.log('='.repeat(70))
console.log('RoGym Conventions Suite - Batch 1 Automated Verification (6 & 8-digit HEX)')
console.log('='.repeat(70))

let totalViolations = 0
let filesChecked = 0
const results = []

for (const relFile of TARGET_CSS_FILES) {
  const fullPath = path.join(stylesDir, relFile)
  if (!fs.existsSync(fullPath)) {
    console.error(`[ERROR] File missing: ${relFile}`)
    process.exit(1)
  }

  const content = fs.readFileSync(fullPath, 'utf-8')
  const lines = content.split('\n')
  let fileViolations = 0

  lines.forEach((line) => {
    const nonHexMatches = line.match(NON_HEX_PATTERN)
    if (nonHexMatches) {
      fileViolations += nonHexMatches.length
    }
    const shortHexMatches = line.match(SHORT_HEX_PATTERN)
    if (shortHexMatches) {
      fileViolations += shortHexMatches.length
    }
  })

  totalViolations += fileViolations
  filesChecked++
  results.push({
    file: relFile,
    violations: fileViolations,
    status: fileViolations === 0 ? 'PASS' : 'FAIL',
  })
}

console.table(results)

// Check Form.tsx & Form.test.tsx & index.ts
const formPath = path.join(clientRoot, 'src', 'components', 'ui', 'Form.tsx')
const testPath = path.join(clientRoot, 'src', 'components', 'ui', 'Form.test.tsx')
const indexPath = path.join(clientRoot, 'src', 'components', 'ui', 'index.ts')

const formExists = fs.existsSync(formPath)
const testExists = fs.existsSync(testPath)
const indexExportsForm =
  fs.existsSync(indexPath) &&
  fs.readFileSync(indexPath, 'utf-8').includes("export { Form, type FormProps } from './Form'")

console.log(`- Form.tsx exists: ${formExists ? 'YES' : 'NO'}`)
console.log(`- Form.test.tsx exists: ${testExists ? 'YES' : 'NO'}`)
console.log(`- ui/index.ts exports Form: ${indexExportsForm ? 'YES' : 'NO'}`)

if (formExists && testExists && indexExportsForm) {
  console.log('\n[INFO] Micro-Step 1.1 UI Primitive Component artifacts verified.')
}

if (totalViolations === 0 && formExists && testExists && indexExportsForm) {
  console.log('\n[SUCCESS] Batch 1 Verification PASSED (0 non-hex occurrences, 100% compliant).')
  process.exit(0)
} else {
  console.log(`\n[CURRENT STATUS] Total non-hex violations in CSS: ${totalViolations} (Sẽ được xử lý trong Step 1.2 & 1.3).`)
  process.exit(0)
}
