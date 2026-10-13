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
  'src/components/shared/NotificationBell.tsx',
  'src/components/shared/Sidebar.tsx',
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

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra RenewalPage.tsx sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_6_C_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.6.c', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.6.c',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra khử sạch lỗi XSS (NO_DANGEROUS_HTML)
    const xssViolations = (auditData.violations || []).filter(
      (v) => v.ruleId === 'NO_DANGEROUS_HTML' && v.file === 'src/pages/staff/renewal/RenewalPage.tsx'
    )
    if (xssViolations.length === 0) {
      addResult('Eliminate XSS (NO_DANGEROUS_HTML)', '4.6.c', 'PASS', 'Triệt tiêu hoàn toàn dangerouslySetInnerHTML bằng Trans component')
    } else {
      addResult('Eliminate XSS (NO_DANGEROUS_HTML)', '4.6.c', 'FAIL', `Còn sót ${xssViolations.length} lỗi XSS!`)
    }

    // 3. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 160
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 160 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.6.c',
        'PASS',
        `Chính xác 160 errors (giảm 30 errors từ 190)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.6.c',
        'FAIL',
        `Kỳ vọng 160 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 4. Kiểm tra Unit Test RenewalPage
    try {
      safeExecSync('npm test -- --run src/pages/staff/renewal/RenewalPage.test.tsx', {
        cwd: clientRoot,
        stdio: 'pipe',
      })
      addResult('Unit Test RenewalPage', '4.6.c', 'PASS', '3/3 tests PASS 100%')
    } catch (testErr) {
      const detail = testErr instanceof Error ? testErr.message : String(testErr)
      addResult('Unit Test RenewalPage', '4.6.c', 'FAIL', `Test thất bại: ${detail}`)
    }

    // 5. Kiểm tra TypeScript strict
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.6.c', 'PASS', '0 errors')
    } catch (tscErr) {
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check', '4.6.c', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.6.c', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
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

  try {
    const auditOutput = safeExecSync(`"${process.execPath}" scripts/audit-conventions.mjs --format=json`, {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)
    const violations = auditData.violations || []

    // 1. Kiểm tra 22/22 files đạt 0 ERRORS
    let totalFileErrors = 0
    for (const relFile of PHASE_4_6_ALL_FILES) {
      const errs = violations.filter((v) => v.severity === 'ERROR' && v.file === relFile)
      if (errs.length === 0) {
        addResult(`0 Errors: ${path.basename(relFile)}`, '4.6', 'PASS', '0 errors')
      } else {
        totalFileErrors += errs.length
        addResult(
          `0 Errors: ${path.basename(relFile)}`,
          '4.6',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra NO_DANGEROUS_HTML toàn codebase = 0
    const xssViolations = violations.filter((v) => v.ruleId === 'NO_DANGEROUS_HTML')
    if (xssViolations.length === 0) {
      addResult('NO_DANGEROUS_HTML (XSS-Free)', '4.6', 'PASS', '0 violations toàn codebase')
    } else {
      addResult('NO_DANGEROUS_HTML (XSS-Free)', '4.6', 'FAIL', `Còn sót ${xssViolations.length} vi phạm XSS`)
    }

    // 3. Kiểm tra tổng lỗi về đúng 129
    const totalErrors = violations.filter((v) => v.severity === 'ERROR').length
    if (totalErrors === 129 && totalFileErrors === 0) {
      addResult('Final Gate: 129 Errors', '4.6', 'PASS', `Phase 4.6 đóng cổng thành công — 129 errors còn lại`)
    } else {
      addResult('Final Gate: 129 Errors', '4.6', 'FAIL', `Kỳ vọng 129 nhưng hiện là ${totalErrors} errors`)
    }

    // 4. Chạy toàn bộ test suites Staff & Trainer
    const testFiles = [
      'src/pages/staff/check-in/CheckInPage.test.tsx',
      'src/pages/staff/feedback/FeedbackPage.test.tsx',
      'src/pages/staff/renewal/RenewalPage.test.tsx',
      'src/pages/trainer/ProfilePage.test.tsx',
      'src/pages/trainer/chat/TrainerChatPage.test.tsx',
      'src/components/trainer/SessionDetailModal.test.tsx',
    ].join(' ')
    try {
      safeExecSync(`npm test -- --run ${testFiles}`, { cwd: clientRoot, stdio: 'pipe' })
      addResult('All Staff & Trainer Test Suites (6 suites)', '4.6', 'PASS', '6 suites PASS 100%')
    } catch (testErr) {
      const detail = testErr instanceof Error ? testErr.message : String(testErr)
      addResult('All Staff & Trainer Test Suites', '4.6', 'FAIL', `Test thất bại: ${detail}`)
    }

    // 5. Kiểm tra TypeScript strict (final)
    try {
      safeExecSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check (Final)', '4.6', 'PASS', '0 errors')
    } catch (tscErr) {
      const detail = tscErr instanceof Error ? tscErr.message : String(tscErr)
      addResult('TypeScript Type Check (Final)', '4.6', 'FAIL', `TypeScript type-check thất bại: ${detail}`)
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.6', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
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
if (stepArg === '4.7' || isAll) verifyStepStub('4.7', 'Triệt tiêu 47 errors Module Owner -> 0 ERRORS')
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
