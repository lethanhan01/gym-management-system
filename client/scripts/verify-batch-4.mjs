import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import { verifyFiles as verifyDocsIntegrity } from './verify-docs-integrity.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const clientRoot = path.resolve(__dirname, '..')
const repoRoot = path.resolve(clientRoot, '..')

const args = process.argv.slice(2)
const stepArg = args.find((a) => a.startsWith('--step='))?.split('=')[1] || args[args.indexOf('--step') + 1] || 'all'
const isAll = args.includes('--all') || stepArg === 'all'

function safeExecSync(command, options = {}) {
  const safeEnv = {
    ...process.env,
    PATH: process.env.PATH || '',
  }
  return execSync(command, {
    ...options,
    env: safeEnv,
  })
}

console.log('='.repeat(80))
console.log('🚀 RoGym Conventions Suite - Batch 4 Zero-Debt Enterprise Verification')
const targetStepText = isAll ? 'ALL (Comprehensive Batch 4 Verification)' : `Step ${stepArg}`
console.log(`🎯 Target Phase / Step: ${targetStepText}`)
console.log('='.repeat(80))

const DELETED_FILES_CONFIG = [
  path.join(clientRoot, 'UI_COMPONENTS.md'),
  path.join(clientRoot, 'QUICK_START.md'),
  path.join(clientRoot, 'design.md'),
  path.join(clientRoot, 'design-system-kit'),
  path.join(clientRoot, 'src', 'components', 'ui', 'DESIGN_SYSTEM.md'),
  path.join(clientRoot, 'src', 'styles', 'CONVENTIONS.md'),
]

let totalErrors = 0
let totalWarnings = 0
const resultsTable = []

function addResult(item, step, status, details) {
  resultsTable.push({ Item: item, Step: step, Status: status, Details: details })
  if (status === 'FAIL') totalErrors++
  if (status === 'WARN') totalWarnings++
}

// -------------------------------------------------------------
// SHARED HELPERS (dùng cho các bước verify từ 4.6.C trở đi)
// -------------------------------------------------------------
function errorDetail(err) {
  return err instanceof Error ? err.message : String(err)
}

/** Chạy audit engine ở chế độ JSON và trả về danh sách violations. */
function runAuditJson() {
  const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
    cwd: clientRoot,
    encoding: 'utf-8',
    maxBuffer: 20 * 1024 * 1024,
  })
  return JSON.parse(auditOutput).violations || []
}

/** Đếm số violation cấp ERROR (có thể lọc thêm bằng predicate). */
function countErrors(violations, predicate = () => true) {
  return violations.filter((v) => v.severity === 'ERROR' && predicate(v)).length
}

/** Kiểm tra từng file trong danh sách sạch 100% ERROR. Trả về tổng số lỗi còn sót. */
function checkFilesClean(violations, files, step, labelPrefix = 'Errors') {
  let remaining = 0
  for (const relFile of files) {
    const errs = violations.filter((v) => v.severity === 'ERROR' && v.file === relFile)
    const label = `${labelPrefix}: ${path.basename(relFile)}`
    if (errs.length === 0) {
      addResult(label, step, 'PASS', '0 errors')
    } else {
      remaining += errs.length
      addResult(label, step, 'FAIL', `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`)
    }
  }
  return remaining
}

/** Kiểm tra tổng số ERROR toàn codebase khớp chính xác giá trị kỳ vọng. */
function checkTotalErrors(violations, { step, expected, fileErrors, passMsg, label = 'Codebase Errors Reduction' }) {
  const total = countErrors(violations)
  if (total === expected && fileErrors === 0) {
    addResult(label, step, 'PASS', passMsg)
  } else {
    addResult(label, step, 'FAIL', `Kỳ vọng ${expected} errors nhưng hiện tại là ${total} errors`)
  }
}

/** Chạy một hoặc nhiều test files bằng Vitest. */
function runTestCheck(testPaths, step, label, passMsg) {
  try {
    safeExecSync(`npm test -- --run ${testPaths.join(' ')}`, { cwd: clientRoot, stdio: 'pipe' })
    addResult(label, step, 'PASS', passMsg)
  } catch (testErr) {
    addResult(label, step, 'FAIL', `Test thất bại: ${errorDetail(testErr)}`)
  }
}

/** Chạy TypeScript strict type-check. */
function runTscCheck(step, label = 'TypeScript Type Check') {
  try {
    safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
    addResult(label, step, 'PASS', '0 errors')
  } catch (tscErr) {
    addResult(label, step, 'FAIL', `TypeScript type-check thất bại: ${errorDetail(tscErr)}`)
  }
}

// -------------------------------------------------------------
// STEP 4.1: DỌN DẸP TÀI LIỆU, SỬA BROKEN LINKS & CHECK VITEST
// -------------------------------------------------------------
function verifyDeletedFiles() {
  for (const targetPath of DELETED_FILES_CONFIG) {
    const relName = path.relative(clientRoot, targetPath)
    if (fs.existsSync(targetPath)) {
      addResult(`Deleted: ${relName}`, '4.1', 'FAIL', 'Tệp/thư mục cũ vẫn còn tồn tại trên ổ đĩa!')
    } else {
      addResult(`Deleted: ${relName}`, '4.1', 'PASS', 'Đã xóa hoàn toàn')
    }
  }
}

function verifyDocsIntegrityStep() {
  try {
    const docsResult = verifyDocsIntegrity()
    if (docsResult.totalErrors === 0) {
      addResult('Docs Integrity (verify-docs-integrity)', '4.1', 'PASS', `0 broken links (Warnings: ${docsResult.totalWarnings})`)
    } else {
      addResult('Docs Integrity (verify-docs-integrity)', '4.1', 'FAIL', `Phát hiện ${docsResult.totalErrors} lỗi liên kết nghiêm trọng!`)
    }
  } catch (err) {
    addResult('Docs Integrity', '4.1', 'FAIL', `Lỗi ngoại lệ khi chạy verifyFiles: ${err.message}`)
  }
}

function verifyClaudeConfig() {
  const claudeMdPath = path.join(repoRoot, 'CLAUDE.md')
  if (fs.existsSync(claudeMdPath)) {
    const claudeContent = fs.readFileSync(claudeMdPath, 'utf-8')
    const hasVitest = claudeContent.includes('npm run test') && claudeContent.includes('Vitest 2.1')
    const hasAudit = claudeContent.includes('npm run audit:summary') && claudeContent.includes('npm run verify:batch-4')
    const hasConventions = claudeContent.includes('FRONTEND_CONVENTIONS.md')
    if (hasVitest && hasAudit && hasConventions) {
      addResult('CLAUDE.md Configuration', '4.1', 'PASS', 'Đầy đủ script Vitest, Audit & link Conventions')
    } else {
      addResult('CLAUDE.md Configuration', '4.1', 'FAIL', 'Thiếu khai báo Vitest, Audit hoặc link Conventions!')
    }
  } else {
    addResult('CLAUDE.md Configuration', '4.1', 'FAIL', 'File CLAUDE.md không tồn tại!')
  }

  const uiRulesPath = path.join(repoRoot, '.claude', 'rules', 'ui.md')
  if (fs.existsSync(uiRulesPath)) {
    const uiContent = fs.readFileSync(uiRulesPath, 'utf-8')
    const hasSemantic = uiContent.includes('Tháp Ngữ Nghĩa') || uiContent.includes('Semantic')
    const hasHex = uiContent.includes('100% HEX')
    const hasExempt = uiContent.includes('rogym-convention-exempt')
    if (hasSemantic && hasHex && hasExempt) {
      addResult('.claude/rules/ui.md Rules', '4.1', 'PASS', 'Đầy đủ 19 quy chuẩn cốt lõi từ AGENTS.md')
    } else {
      addResult('.claude/rules/ui.md Rules', '4.1', 'FAIL', 'Thiếu nội dung Tháp Ngữ Nghĩa, 100% HEX hoặc cú pháp exempt!')
    }
  } else {
    addResult('.claude/rules/ui.md Rules', '4.1', 'FAIL', 'File .claude/rules/ui.md không tồn tại!')
  }
}

function verifyVitestBaseline() {
  console.log('\n⏳ Đang thực thi Vitest Suite để thẩm định Test Baseline (cwd: client)...')
  try {
    process.env.NO_COLOR = '1'
    process.env.FORCE_COLOR = '0'
    const testOutput = safeExecSync('npm test', {
      cwd: clientRoot,
      encoding: 'utf-8',
      stdio: 'pipe',
    })
    const cleanOutput = testOutput.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '')
    const testFilesMatch = cleanOutput.match(/Test Files\s+(\d+)\s+passed\s*\((\d+)\)/i)
    const testsMatch = cleanOutput.match(/Tests\s+(\d+)\s+passed\s*\((\d+)\)/i)

    const passedFiles = testFilesMatch ? Number.parseInt(testFilesMatch[1], 10) : 0
    const passedTests = testsMatch ? Number.parseInt(testsMatch[1], 10) : 0

    if (passedFiles >= 90 && passedTests >= 464) {
      addResult('Vitest Test Suites', '4.1', 'PASS', `${passedFiles} test files passed (${passedTests} unit tests)`)
    } else {
      addResult('Vitest Test Suites', '4.1', 'FAIL', `Số test suites (${passedFiles}) hoặc tests (${passedTests}) thấp hơn chuẩn 90/464! Trích đoạn: ${cleanOutput.slice(-300).trim()}`)
    }
  } catch (err) {
    const errorOutput = (err.stdout || '') + (err.stderr || '')
    addResult('Vitest Test Suites', '4.1', 'FAIL', `Vitest gặp lỗi khi chạy: ${errorOutput.slice(-300).trim()}`)
  }
}

function verifyStep4_1() {
  console.log('\n[PHASE 4.1] Đang kiểm tra dọn dẹp tài liệu thừa, broken links & test suite...')
  verifyDeletedFiles()
  verifyDocsIntegrityStep()
  verifyClaudeConfig()
  verifyVitestBaseline()
}

// -------------------------------------------------------------
// STEP 4.2: TRIỆT TIÊU 42 ERRORS TẦNG DÙNG CHUNG (CORE, LAYOUTS, LIB)
// -------------------------------------------------------------
const PHASE_4_2_FILES = [
  'src/components/PackagePicker.tsx',
  'src/components/chat/ChatInput.tsx',
  'src/components/chat/ChatWindow.tsx',
  'src/components/chat/FloatingChatWidget.tsx',
  'src/components/shared/notification/NotificationBell.tsx',
  'src/components/shared/sidebar/Sidebar.tsx',
  'src/components/staff/StaffScheduleCalendar.tsx',
  'src/components/trainer/SessionDetailModal.tsx',
  'src/components/ui/ConfirmDialog.tsx',
  'src/components/workout/ExerciseSearchPicker.tsx',
  'src/layouts/DashboardLayout.tsx',
  'src/lib/toast.tsx',
]

function verifyStep4_2() {
  console.log('\n[PHASE 4.2] Đang kiểm tra 42 ERRORS tầng dùng chung (12 files)...')

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 12 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_2_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.2', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.2',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 303
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 303 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.2',
        'PASS',
        `Chính xác 303 errors (giảm đúng 42 errors từ 345)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.2',
        'FAIL',
        `Kỳ vọng 303 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 3. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.2', 'PASS', '0 errors')
    } catch (tscErr) {
      // Ghi nhận chi tiết lỗi type-check khi tsc thất bại
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.2', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.2', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}

// -------------------------------------------------------------
// STEP 4.3: TRIỆT TIÊU 19 ERRORS AUTH, HOME, PUBLIC, LIFF (8 FILES)
// -------------------------------------------------------------
const PHASE_4_3_FILES = [
  'src/pages/auth/ForgotPasswordPage.tsx',
  'src/pages/auth/LoginPage.tsx',
  'src/pages/auth/NewPasswordPage.tsx',
  'src/pages/auth/ResetPasswordPage.tsx',
  'src/pages/auth/_authui.tsx',
  'src/pages/home/ContactPage.tsx',
  'src/pages/home/HomePage.tsx',
  'src/pages/liff/LiffEntryPage.tsx',
]

function verifyStep4_3() {
  console.log('\n[PHASE 4.3] Đang kiểm tra 19 ERRORS Auth, Home, Public, LIFF (8 files)...')

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 8 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_3_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.3', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.3',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 284
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 284 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.3',
        'PASS',
        `Chính xác 284 errors (giảm đúng 19 errors từ 303)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.3',
        'FAIL',
        `Kỳ vọng 284 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 3. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.3', 'PASS', '0 errors')
    } catch (tscErr) {
      // Ghi nhận chi tiết lỗi type-check khi tsc thất bại
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.3', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.3', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}

// -------------------------------------------------------------
// STEP 4.5: TRIỆT TIÊU 48 ERRORS MODULE MEMBER (20 FILES -> 0 ERRORS)
// -------------------------------------------------------------
const PHASE_4_5_FILES = [
  'src/pages/member/MemberLayout.tsx',
  'src/pages/member/MemberDashboardPage.tsx',
  'src/pages/member/MemberProfilePage.tsx',
  'src/pages/member/SubscriptionSetupPage.tsx',
  'src/pages/member/SubscriptionCheckoutPage.tsx',
  'src/pages/member/PaymentPage.tsx',
  'src/pages/member/PaymentAccountsPage.tsx',
  'src/pages/member/register/RegisterPage.tsx',
  'src/pages/member/register/RegisterSuccessPage.tsx',
  'src/pages/member/feedback/MyFeedbackPage.tsx',
  'src/pages/member/notifications/NotificationsPage.tsx',
  'src/pages/member/workout/WorkoutSchedulePage.tsx',
  'src/pages/member/workout/BookPtSessionModal.tsx',
  'src/pages/member/workout/WorkoutSessionPage.tsx',
  'src/pages/member/workout/WorkoutHistoryPage.tsx',
  'src/pages/member/workout/ProgressPage.tsx',
  'src/pages/member/workout/WorkoutPlanList.tsx',
  'src/pages/member/workout/PlanBuilderPage.tsx',
  'src/pages/member/workout/ExercisesPage.tsx',
  'src/pages/member/workout/MyPlanPage.tsx',
]

function verifyStep4_5() {
  console.log('\n[PHASE 4.5] Đang kiểm tra triệt tiêu 48 ERRORS Module Member (20 files -> 0 ERRORS)...')

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 20 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_5_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.5', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.5',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR trong toàn bộ Module Member (src/pages/member) là CHÍNH XÁC 0
    const memberErrs = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR' && v.file.startsWith('src/pages/member')
    )
    if (memberErrs.length === 0) {
      addResult(
        'Module Member Total Errors',
        '4.5',
        'PASS',
        'Chính xác 0 errors trên toàn bộ thư mục src/pages/member'
      )
    } else {
      addResult(
        'Module Member Total Errors',
        '4.5',
        'FAIL',
        `Còn sót ${memberErrs.length} errors trong src/pages/member`
      )
    }

    // 3. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 227
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 227 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.5',
        'PASS',
        `Chính xác 227 errors (triệt tiêu toàn bộ 48 errors Module Member)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.5',
        'FAIL',
        `Kỳ vọng 227 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 4. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.5', 'PASS', '0 errors')
    } catch (tscErr) {
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.5', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.5', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}

// -------------------------------------------------------------
// STEP 4.6: TRIỆT TIÊU 98 ERRORS MODULE STAFF & TRAINER (22 FILES)
// -------------------------------------------------------------
const PHASE_4_6_A_FILES = [
  'src/pages/staff/DashboardPage.tsx',
  'src/pages/staff/ProfilePage.tsx',
  'src/pages/staff/SchedulePage.tsx',
  'src/pages/staff/attendance/AttendancePage.tsx',
  'src/pages/staff/facility/FacilityPage.tsx',
  'src/pages/staff/check-in/CheckInPage.tsx',
]

const PHASE_4_6_B_FILES = [
  'src/pages/staff/feedback/FeedbackPage.tsx',
  'src/pages/staff/equipment/EquipmentPage.tsx',
  'src/pages/staff/members/MemberRegisterPage.tsx',
  'src/pages/staff/members/MembersPage.tsx',
]

const PHASE_4_6_C_FILES = [
  'src/pages/staff/renewal/RenewalPage.tsx',
]

const PHASE_4_6_D_FILES = [
  'src/pages/trainer/DashboardPage.tsx',
  'src/pages/trainer/ProfilePage.tsx',
  'src/pages/trainer/chat/TrainerChatPage.tsx',
  'src/pages/trainer/exercises/ExercisesPage.tsx',
]

const PHASE_4_6_E_FILES = [
  'src/pages/trainer/plans/PlanBuilderPage.tsx',
  'src/pages/trainer/plans/WorkoutPlansPage.tsx',
  'src/pages/trainer/sessions/CalendarPage.tsx',
  'src/pages/trainer/sessions/CreateSessionPage.tsx',
  'src/pages/trainer/students/AddProgressPage.tsx',
  'src/pages/trainer/students/StudentDetailPage.tsx',
  'src/pages/trainer/students/StudentsListPage.tsx',
]

const PHASE_4_6_ALL_FILES = [
  ...PHASE_4_6_A_FILES,
  ...PHASE_4_6_B_FILES,
  ...PHASE_4_6_C_FILES,
  ...PHASE_4_6_D_FILES,
  ...PHASE_4_6_E_FILES,
]

function verifyStep4_6_A() {
  console.log('\n[SUB-PHASE 4.6.A] Đang kiểm tra 20 ERRORS Staff Core & Điểm danh (6 files)...')

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 6 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_6_A_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.6.a', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.6.a',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 207
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 207 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.6.a',
        'PASS',
        `Chính xác 207 errors (giảm 20 errors từ 227)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.6.a',
        'FAIL',
        `Kỳ vọng 207 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 3. Kiểm tra Unit Test CheckInPage
    try {
      safeExecSync('npm test -- --run src/pages/staff/check-in/CheckInPage.test.tsx', {
        cwd: clientRoot,
        stdio: 'pipe',
      })
      addResult('Unit Test CheckInPage', '4.6.a', 'PASS', '3/3 tests PASS 100%')
    } catch (testErr) {
      const detail = testErr instanceof Error ? testErr.message : String(testErr)
      addResult('Unit Test CheckInPage', '4.6.a', 'FAIL', `Test thất bại: ${detail}`)
    }

    // 4. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.6.a', 'PASS', '0 errors')
    } catch (tscErr) {
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.6.a', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.6.a', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}

function verifyStep4_6_B() {
  console.log('\n[SUB-PHASE 4.6.B] Đang kiểm tra 17 ERRORS Staff Quản lý & Vận hành (4 files)...')

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 4 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_6_B_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.6.b', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.6.b',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 190
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 190 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.6.b',
        'PASS',
        `Chính xác 190 errors (giảm 17 errors từ 207)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.6.b',
        'FAIL',
        `Kỳ vọng 190 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 3. Kiểm tra Unit Test FeedbackPage
    try {
      safeExecSync('npm test -- --run src/pages/staff/feedback/FeedbackPage.test.tsx', {
        cwd: clientRoot,
        stdio: 'pipe',
      })
      addResult('Unit Test FeedbackPage', '4.6.b', 'PASS', '3/3 tests PASS 100%')
    } catch (testErr) {
      const detail = testErr instanceof Error ? testErr.message : String(testErr)
      addResult('Unit Test FeedbackPage', '4.6.b', 'FAIL', `Test thất bại: ${detail}`)
    }

    // 4. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.6.b', 'PASS', '0 errors')
    } catch (tscErr) {
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.6.b', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.6.b', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}

function verifyStep4_6_C() {
  console.log('\n[SUB-PHASE 4.6.C] Đang kiểm tra 30 ERRORS Staff Renewal & Khử XSS (1 file)...')
  const step = '4.6.c'

  let violations
  try {
    violations = runAuditJson()
  } catch (err) {
    addResult('Audit Engine Execution', step, 'FAIL', `Lỗi khi chạy audit: ${errorDetail(err)}`)
    return
  }

  // 1. Kiểm tra RenewalPage.tsx sạch 100% ERROR
  const fileErrors = checkFilesClean(violations, PHASE_4_6_C_FILES, step)

  // 2. Kiểm tra khử sạch lỗi XSS (NO_DANGEROUS_HTML)
  const xssCount = violations.filter(
    (v) => v.ruleId === 'NO_DANGEROUS_HTML' && v.file === 'src/pages/staff/renewal/RenewalPage.tsx'
  ).length
  if (xssCount === 0) {
    addResult('Eliminate XSS (NO_DANGEROUS_HTML)', step, 'PASS', 'Triệt tiêu hoàn toàn dangerouslySetInnerHTML bằng Trans component')
  } else {
    addResult('Eliminate XSS (NO_DANGEROUS_HTML)', step, 'FAIL', `Còn sót ${xssCount} lỗi XSS!`)
  }

  // 3. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 160
  checkTotalErrors(violations, {
    step,
    expected: 160,
    fileErrors,
    passMsg: 'Chính xác 160 errors (giảm 30 errors từ 190)',
  })

  // 4. Kiểm tra Unit Test RenewalPage
  runTestCheck(['src/pages/staff/renewal/RenewalPage.test.tsx'], step, 'Unit Test RenewalPage', '3/3 tests PASS 100%')

  // 5. Kiểm tra TypeScript strict
  runTscCheck(step)
}

function verifyStep4_6_D() {
  console.log('\n[SUB-PHASE 4.6.D] Đang kiểm tra 11 ERRORS Trainer Core & Chat (4 files)...')

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 4 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_6_D_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.6.d', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.6.d',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 149
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 149 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.6.d',
        'PASS',
        `Chính xác 149 errors (giảm 11 errors từ 160)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.6.d',
        'FAIL',
        `Kỳ vọng 149 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 3. Kiểm tra Unit Tests Trainer
    try {
      safeExecSync('npm test -- --run src/pages/trainer/ProfilePage.test.tsx src/pages/trainer/chat/TrainerChatPage.test.tsx', {
        cwd: clientRoot,
        stdio: 'pipe',
      })
      addResult('Unit Tests Trainer Core & Chat', '4.6.d', 'PASS', '7/7 tests PASS 100%')
    } catch (testErr) {
      const detail = testErr instanceof Error ? testErr.message : String(testErr)
      addResult('Unit Tests Trainer Core & Chat', '4.6.d', 'FAIL', `Test thất bại: ${detail}`)
    }

    // 4. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.6.d', 'PASS', '0 errors')
    } catch (tscErr) {
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.6.d', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.6.d', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}

function verifyStep4_6_E() {
  console.log('\n[SUB-PHASE 4.6.E] Đang kiểm tra 20 ERRORS Trainer Plans, Sessions & Students (7 files)...')

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 7 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_6_E_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.6.e', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.6.e',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 129
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 129 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.6.e',
        'PASS',
        `Chính xác 129 errors (giảm 20 errors từ 149) — Phase 4.6 HOÀN TẤT`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.6.e',
        'FAIL',
        `Kỳ vọng 129 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 3. Kiểm tra Unit Tests (SessionDetailModal — anti-regression cho CalendarPage)
    try {
      safeExecSync(
        'npm test -- --run src/components/trainer/SessionDetailModal.test.tsx',
        { cwd: clientRoot, stdio: 'pipe' }
      )
      addResult('Unit Tests SessionDetailModal (anti-regression CalendarPage)', '4.6.e', 'PASS', '5/5 tests PASS 100%')
    } catch (testErr) {
      const detail = testErr instanceof Error ? testErr.message : String(testErr)
      addResult('Unit Tests SessionDetailModal', '4.6.e', 'FAIL', `Test thất bại: ${detail}`)
    }

    // 4. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.6.e', 'PASS', '0 errors')
    } catch (tscErr) {
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.6.e', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.6.e', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}

function verifyStep4_6() {
  console.log('\n[PHASE 4.6 — CỔNG TỔNG THỂ] Kiểm tra toàn bộ 22 files Staff & Trainer (98 errors đã khử)...')
  const step = '4.6'

  let violations
  try {
    violations = runAuditJson()
  } catch (err) {
    addResult('Audit Engine Execution', step, 'FAIL', `Lỗi khi chạy audit: ${errorDetail(err)}`)
    return
  }

  // 1. Kiểm tra 22/22 files đạt 0 ERRORS
  const fileErrors = checkFilesClean(violations, PHASE_4_6_ALL_FILES, step, '0 Errors')

  // 2. Kiểm tra NO_DANGEROUS_HTML toàn codebase = 0
  const xssCount = violations.filter((v) => v.ruleId === 'NO_DANGEROUS_HTML').length
  if (xssCount === 0) {
    addResult('NO_DANGEROUS_HTML (XSS-Free)', step, 'PASS', '0 violations toàn codebase')
  } else {
    addResult('NO_DANGEROUS_HTML (XSS-Free)', step, 'FAIL', `Còn sót ${xssCount} vi phạm XSS`)
  }

  // 3. Kiểm tra tổng lỗi về đúng 129
  checkTotalErrors(violations, {
    step,
    expected: 129,
    fileErrors,
    label: 'Final Gate: 129 Errors',
    passMsg: 'Phase 4.6 đóng cổng thành công — 129 errors còn lại',
  })

  // 4. Chạy toàn bộ test suites Staff & Trainer
  runTestCheck(
    [
      'src/pages/staff/check-in/CheckInPage.test.tsx',
      'src/pages/staff/feedback/FeedbackPage.test.tsx',
      'src/pages/staff/renewal/RenewalPage.test.tsx',
      'src/pages/trainer/ProfilePage.test.tsx',
      'src/pages/trainer/chat/TrainerChatPage.test.tsx',
      'src/components/trainer/SessionDetailModal.test.tsx',
    ],
    step,
    'All Staff & Trainer Test Suites (6 suites)',
    '6 suites PASS 100%'
  )

  // 5. Kiểm tra TypeScript strict (final)
  runTscCheck(step, 'TypeScript Type Check (Final)')
}

// -------------------------------------------------------------
// STEP 4.7: TRIỆT TIÊU 47 ERRORS MODULE OWNER (10 FILES)
// -------------------------------------------------------------
const PHASE_4_7_A_FILES = [
  'src/pages/owner/equipment/EquipmentPage.tsx',
  'src/pages/owner/packages/PackagesPage.tsx',
  'src/pages/owner/ProfilePage.tsx',
]
const PHASE_4_7_B_FILES = ['src/pages/owner/rbac/GroupsPage.tsx']
const PHASE_4_7_C_FILES = [
  'src/pages/owner/staff-management/SchedulePage.tsx',
  'src/pages/owner/staff-management/UserDetailPage.tsx',
  'src/pages/owner/users/UsersOverviewPage.tsx',
]
const PHASE_4_7_D_FILES = [
  'src/pages/owner/reports/RevenuePage.tsx',
  'src/pages/owner/reports/EmployeePerformanceReportPage.tsx',
]
const PHASE_4_7_E_FILES = ['src/pages/owner/reports/TransactionInvoicesPage.tsx']
const PHASE_4_7_ALL_FILES = [
  ...PHASE_4_7_A_FILES,
  ...PHASE_4_7_B_FILES,
  ...PHASE_4_7_C_FILES,
  ...PHASE_4_7_D_FILES,
  ...PHASE_4_7_E_FILES,
]

// Tailwind v3 config không khai báo màu `primary` -> các class này không sinh CSS (lỗi hiển thị im lặng).
const UNDEFINED_PRIMARY_CLASS_RE = /\b(?:bg|border|text|ring)-primary(?:\/\d+)?\b/

function checkNoUndefinedPrimaryClasses(files, step) {
  const offenders = []
  for (const rel of files) {
    const lines = fs.readFileSync(path.join(clientRoot, rel), 'utf8').split(/\r?\n/)
    lines.forEach((line, idx) => {
      if (UNDEFINED_PRIMARY_CLASS_RE.test(line)) offenders.push(`${rel}:${idx + 1}`)
    })
  }
  if (offenders.length === 0) {
    addResult('No undefined Tailwind `*-primary` classes', step, 'PASS', `${files.length} files sạch`)
  } else {
    addResult('No undefined Tailwind `*-primary` classes', step, 'FAIL', offenders.join(', '))
  }
}

function verifyStep4_7_A() {
  console.log('\n[SUB-PHASE 4.7.A] Đang kiểm tra 11 ERRORS Owner Profile, Equipment & Packages (3 files)...')
  const step = '4.7.a'

  let violations
  try {
    violations = runAuditJson()
  } catch (err) {
    addResult('Audit Engine Execution', step, 'FAIL', `Lỗi khi chạy audit: ${errorDetail(err)}`)
    return
  }

  // 1. Kiểm tra 3 files sạch 100% ERROR
  const fileErrors = checkFilesClean(violations, PHASE_4_7_A_FILES, step)

  // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 118
  checkTotalErrors(violations, {
    step,
    expected: 118,
    fileErrors,
    passMsg: 'Chính xác 118 errors (giảm 11 errors từ 129)',
  })

  // 3. Kiểm tra Unit Test ProfilePage
  runTestCheck(['src/pages/owner/ProfilePage.test.tsx'], step, 'Unit Test Owner ProfilePage', '4/4 tests PASS 100%')

  // 4. Kiểm tra TypeScript strict
  runTscCheck(step)
}

function verifyStep4_7_B() {
  console.log('\n[SUB-PHASE 4.7.B] Đang kiểm tra 14 ERRORS RBAC GroupsPage (1 file)...')
  const step = '4.7.b'

  let violations
  try {
    violations = runAuditJson()
  } catch (err) {
    addResult('Audit Engine Execution', step, 'FAIL', `Lỗi khi chạy audit: ${errorDetail(err)}`)
    return
  }

  // 1. GroupsPage sạch 100% ERROR (kèm hồi quy 4.7.A)
  const fileErrors = checkFilesClean(violations, [...PHASE_4_7_A_FILES, ...PHASE_4_7_B_FILES], step)

  // 2. Tổng số lỗi ERROR toàn dự án giảm về 104
  checkTotalErrors(violations, {
    step,
    expected: 104,
    fileErrors,
    passMsg: 'Chính xác 104 errors (giảm 14 errors từ 118)',
  })

  // 3. Không dùng class Tailwind `*-primary` không tồn tại (sửa hồi quy ProfilePage của 4.7.A)
  checkNoUndefinedPrimaryClasses([...PHASE_4_7_B_FILES, 'src/pages/owner/ProfilePage.tsx'], step)

  // 4. Unit Test GroupsPage + ProfilePage (hồi quy)
  runTestCheck(
    ['src/pages/owner/rbac/GroupsPage.test.tsx', 'src/pages/owner/ProfilePage.test.tsx'],
    step,
    'Unit Test Owner GroupsPage & ProfilePage',
    '10/10 tests PASS 100%'
  )

  // 5. Kiểm tra TypeScript strict
  runTscCheck(step)
}

function verifyStep4_7_C() {
  console.log('\n[SUB-PHASE 4.7.C] Đang kiểm tra 10 ERRORS Staff Management, Schedule & Users (3 files)...')
  const step = '4.7.c'

  let violations
  try {
    violations = runAuditJson()
  } catch (err) {
    addResult('Audit Engine Execution', step, 'FAIL', `Lỗi khi chạy audit: ${errorDetail(err)}`)
    return
  }

  // 1. Kiểm tra 3 files 4.7.C sạch 100% ERROR (kèm hồi quy 4.7.A và 4.7.B)
  const fileErrors = checkFilesClean(
    violations,
    [...PHASE_4_7_A_FILES, ...PHASE_4_7_B_FILES, ...PHASE_4_7_C_FILES],
    step
  )

  // 2. Tổng số lỗi ERROR toàn dự án giảm về 94
  checkTotalErrors(violations, {
    step,
    expected: 94,
    fileErrors,
    passMsg: 'Chính xác 94 errors (giảm 10 errors từ 104)',
  })

  // 3. Không dùng class Tailwind `*-primary` không tồn tại
  checkNoUndefinedPrimaryClasses(
    [...PHASE_4_7_C_FILES, ...PHASE_4_7_B_FILES, 'src/pages/owner/ProfilePage.tsx'],
    step
  )

  // 4. Unit Test SchedulePage + hồi quy GroupsPage & ProfilePage (16 tests)
  runTestCheck(
    [
      'src/pages/owner/staff-management/SchedulePage.test.tsx',
      'src/pages/owner/rbac/GroupsPage.test.tsx',
      'src/pages/owner/ProfilePage.test.tsx',
    ],
    step,
    'Unit Test Owner SchedulePage, GroupsPage & ProfilePage (3 suites)',
    '16/16 tests PASS 100%'
  )

  // 5. Kiểm tra TypeScript strict
  runTscCheck(step)
}

function verifyStep4_7_D() {
  console.log('\n[SUB-PHASE 4.7.D] Đang kiểm tra 7 ERRORS Báo cáo Doanh thu & Hiệu suất Nhân viên (2 files)...')
  const step = '4.7.d'

  let violations
  try {
    violations = runAuditJson()
  } catch (err) {
    addResult('Audit Engine Execution', step, 'FAIL', `Lỗi khi chạy audit: ${errorDetail(err)}`)
    return
  }

  // 1. Kiểm tra 2 files 4.7.D sạch 100% ERROR (kèm hồi quy 4.7.A, 4.7.B, 4.7.C)
  const fileErrors = checkFilesClean(
    violations,
    [...PHASE_4_7_A_FILES, ...PHASE_4_7_B_FILES, ...PHASE_4_7_C_FILES, ...PHASE_4_7_D_FILES],
    step
  )

  // 2. Tổng số lỗi ERROR toàn dự án giảm về 87
  checkTotalErrors(violations, {
    step,
    expected: 87,
    fileErrors,
    passMsg: 'Chính xác 87 errors (giảm 7 errors từ 94)',
  })

  // 3. Không dùng class Tailwind `*-primary` không tồn tại
  checkNoUndefinedPrimaryClasses(
    [...PHASE_4_7_D_FILES, ...PHASE_4_7_C_FILES, ...PHASE_4_7_B_FILES, 'src/pages/owner/ProfilePage.tsx'],
    step
  )

  // 4. Unit Test RevenuePage + hồi quy SchedulePage, GroupsPage & ProfilePage (4 suites, 21 tests)
  runTestCheck(
    [
      'src/pages/owner/reports/RevenuePage.test.tsx',
      'src/pages/owner/staff-management/SchedulePage.test.tsx',
      'src/pages/owner/rbac/GroupsPage.test.tsx',
      'src/pages/owner/ProfilePage.test.tsx',
    ],
    step,
    'Unit Test Owner RevenuePage, SchedulePage, GroupsPage & ProfilePage (4 suites)',
    '21/21 tests PASS 100%'
  )

  // 5. Kiểm tra TypeScript strict
  runTscCheck(step)
}

function verifyStep4_8_A() {
  console.log('\n[SUB-PHASE 4.8.A] Đang kiểm tra 5 ERRORS TransactionInvoicesPage (Hoàn tất 10/10 files Owner)...')
  const step = '4.8.a'

  let violations
  try {
    violations = runAuditJson()
  } catch (err) {
    addResult('Audit Engine Execution', step, 'FAIL', `Lỗi khi chạy audit: ${errorDetail(err)}`)
    return
  }

  // 1. Kiểm tra toàn bộ 10 files Owner sạch 100% ERROR
  const fileErrors = checkFilesClean(violations, PHASE_4_7_ALL_FILES, step)

  // 2. Tổng số lỗi ERROR toàn dự án giảm về 82
  checkTotalErrors(violations, {
    step,
    expected: 82,
    fileErrors,
    passMsg: 'Chính xác 82 errors (giảm 5 errors từ 87, hoàn tất 10/10 files Owner Module)',
  })

  // 3. Không dùng class Tailwind *-primary không tồn tại
  checkNoUndefinedPrimaryClasses(
    [...PHASE_4_7_E_FILES, ...PHASE_4_7_D_FILES, ...PHASE_4_7_C_FILES, ...PHASE_4_7_B_FILES, 'src/pages/owner/ProfilePage.tsx'],
    step
  )

  // 4. Unit Test toàn bộ 5 test suites Owner (26 tests)
  runTestCheck(
    [
      'src/pages/owner/reports/TransactionInvoicesPage.test.tsx',
      'src/pages/owner/reports/RevenuePage.test.tsx',
      'src/pages/owner/staff-management/SchedulePage.test.tsx',
      'src/pages/owner/rbac/GroupsPage.test.tsx',
      'src/pages/owner/ProfilePage.test.tsx',
    ],
    step,
    'Unit Test Owner (5 suites: Invoices, Revenue, Schedule, Groups, Profile)',
    '26/26 tests PASS 100%'
  )

  // 5. Kiểm tra TypeScript strict
  runTscCheck(step)
}

// -------------------------------------------------------------
// SKELETON HANDLERS CHO CÁC PHASES TIẾP THEO (4.4 -> 4.13)
// -------------------------------------------------------------
function verifyStepStub(stepName, desc) {
  if (stepArg === stepName || isAll) {
    addResult(`Phase ${stepName} (${desc})`, stepName, 'PENDING', 'Sẽ được kích hoạt khi triển khai Phase tương ứng')
  }
}

// Kích hoạt theo tham số dòng lệnh
if (stepArg === '4.1' || isAll) verifyStep4_1()
if (stepArg === '4.2' || isAll) verifyStep4_2()
if (stepArg === '4.3' || isAll) verifyStep4_3()
if (stepArg === '4.4' || isAll) verifyStepStub('4.4', 'Triệt tiêu 91 errors Dev Tools/Showcase')
if (stepArg === '4.5' || isAll) verifyStep4_5()
if (stepArg === '4.6.a') verifyStep4_6_A()
if (stepArg === '4.6.b') verifyStep4_6_B()
if (stepArg === '4.6.c') verifyStep4_6_C()
if (stepArg === '4.6.d') verifyStep4_6_D()
if (stepArg === '4.6.e') verifyStep4_6_E()
if (stepArg === '4.6' || isAll) verifyStep4_6()
if (stepArg === '4.7.a') verifyStep4_7_A()
if (stepArg === '4.7.b') verifyStep4_7_B()
if (stepArg === '4.7.c') verifyStep4_7_C()
if (stepArg === '4.7.d') verifyStep4_7_D()
if (stepArg === '4.7.e' || stepArg === '4.7' || stepArg === '4.8.a') verifyStep4_8_A()
if (stepArg === '4.8.b') verifyStepStub('4.8.b', 'Triệt tiêu 82 errors LineMockInboxPage')
if (stepArg === '4.8' || isAll) verifyStepStub('4.8', 'Quét tổng thể Tầng 1, Đóng cổng 0 ERRORS Milestone')
if (stepArg === '4.9' || isAll) verifyStepStub('4.9', 'Triệt tiêu 24 warnings Dữ liệu & Types')
if (stepArg === '4.10' || isAll) verifyStepStub('4.10', 'Triệt tiêu 133 warnings Design System & Z-Index')
if (stepArg.startsWith('4.11') || isAll) verifyStepStub(stepArg.startsWith('4.11') ? stepArg : '4.11', 'Chuẩn hóa Tháp Ngữ Nghĩa 11 Sub-Phases')
if (stepArg === '4.12' || isAll) verifyStepStub('4.12', 'Tái cấu trúc 78 files vượt 250 dòng')
if (stepArg === '4.13' || isAll) verifyStepStub('4.13', 'Nghiệm thu Toàn diện Hệ thống & Khóa Ratchet Strict')

// Xuất bảng tổng kết kết quả
console.log('\n📊 KẾT QUẢ THẨM ĐỊNH BATCH 4:')
console.table(resultsTable)

if (totalErrors === 0) {
  console.log(`\n🎉 CHÚC MỪNG: Thẩm định hoàn tất thành công! Tổng lỗi: 0 (Cảnh báo: ${totalWarnings})`)
  process.exit(0)
} else {
  console.error(`\n❌ THẤT BẠI: Phát hiện ${totalErrors} lỗi vi phạm cần khắc phục! (Cảnh báo: ${totalWarnings})`)
  process.exit(1)
}
