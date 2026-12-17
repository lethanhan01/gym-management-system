/**
 * @fileoverview Domain: testing (Phase 7 — TEST-SCOPE-01/05, TEST-OBJ-04, TEST-ORG-01 / SEM-TEST-001..007)
 */

import { isTestFile } from '../lib/files.mjs'

const isTsTestFile = (rel) => (rel.endsWith('.ts') || rel.endsWith('.tsx')) && isTestFile(rel)

export const rules = {
  NO_SKIPPED_OR_FOCUSED_TESTS: {
    id: 'NO_SKIPPED_OR_FOCUSED_TESTS',
    domain: 'testing',
    canonicalId: 'TEST-OBJ-04',
    docRef: 'SEM-TEST-001',
    severity: 'ERROR',
    description: 'Cấm tắt hoặc cô lập test bằng .skip/.only/.todo/xit/fit/xdescribe/fdescribe (chống tự hợp lý hóa).',
    filter: isTsTestFile,
    checkLine: (line, _idx, _lines, isExempt) => {
      if (isExempt('NO_SKIPPED_OR_FOCUSED_TESTS')) return false
      return /\b(?:it|test|describe)\.(?:skip|only|todo)\b|\b(?:xit|xtest|xdescribe|fit|ftest|fdescribe)\s*\(/.test(line)
    },
    message: 'Phát hiện test bị skip/only/todo. Sửa nguyên nhân gốc thay vì tắt test (TEST-OBJ-04)',
  },

  NO_TEST_SLEEP: {
    id: 'NO_TEST_SLEEP',
    domain: 'testing',
    canonicalId: 'TEST-OBJ-04',
    docRef: 'SEM-TEST-002',
    severity: 'ERROR',
    description: 'Cấm chèn setTimeout trong file test để vá flaky; ưu tiên findBy*, waitFor, hoặc vi.useFakeTimers().',
    filter: (rel) => isTsTestFile(rel) && rel !== 'src/test/setup.ts',
    checkLine: (line, _idx, _lines, isExempt) => {
      if (isExempt('NO_TEST_SLEEP')) return false
      return /\bsetTimeout\s*\(/.test(line)
    },
    message: 'Phát hiện setTimeout trong file test. Dùng findBy*, waitFor, hoặc vi.useFakeTimers() (TEST-OBJ-04)',
  },

  NO_TAUTOLOGY_ASSERTION: {
    id: 'NO_TAUTOLOGY_ASSERTION',
    domain: 'testing',
    canonicalId: 'TEST-OBJ-04',
    docRef: 'SEM-TEST-003',
    severity: 'ERROR',
    description: 'Cấm assertion rỗng kiểu tautology (expect(true).toBe(true), expect(1).toEqual(1), ...).',
    filter: isTsTestFile,
    checkLine: (line, _idx, _lines, isExempt) => {
      if (isExempt('NO_TAUTOLOGY_ASSERTION')) return false
      return /\bexpect\s*\(\s*(?:true|false|1|0|''|"")\s*\)\.(?:toBe|toEqual|toStrictEqual)\s*\(\s*(?:true|false|1|0|''|"")\s*\)/.test(line)
    },
    message: 'Phát hiện tautology assertion vô nghĩa. Phải assert output/state/DOM quan sát được (TEST-OBJ-04)',
  },

  NO_TESTID_QUERY: {
    id: 'NO_TESTID_QUERY',
    domain: 'testing',
    canonicalId: 'TEST-SCOPE-01',
    docRef: 'SEM-TEST-004',
    severity: 'ERROR',
    description: 'Ưu tiên W3C accessible queries (getByRole -> getByLabelText -> getByText); cấm lạm dụng *ByTestId khi chưa có exemption.',
    filter: isTsTestFile,
    checkLine: (line, _idx, _lines, isExempt) => {
      if (isExempt('NO_TESTID_QUERY')) return false
      return /\b(?:get|find|query)(?:All)?ByTestId\s*\(/.test(line)
    },
    message: 'Lạm dụng *ByTestId. Chuyển sang getByRole/getByLabelText/getByText hoặc gắn rogym-convention-exempt cho SVG/Canvas',
  },

  NO_MOCK_TANSTACK_QUERY: {
    id: 'NO_MOCK_TANSTACK_QUERY',
    domain: 'testing',
    canonicalId: 'TEST-SCOPE-05',
    docRef: 'SEM-TEST-005',
    severity: 'ERROR',
    description: 'Cấm vi.mock("@tanstack/react-query"); dùng renderWithQueryClient / createTestQueryClient từ @/test/query-test-utils.',
    filter: isTsTestFile,
    checkLine: (line, _idx, _lines, isExempt) => {
      if (isExempt('NO_MOCK_TANSTACK_QUERY')) return false
      return /\bvi\.mock\s*\(\s*['"]@tanstack\/react-query['"]/.test(line)
    },
    message: 'Không mock @tanstack/react-query trực tiếp. Dùng renderWithQueryClient từ @/test/query-test-utils (TEST-SCOPE-05)',
  },

  NO_EMPTY_WAITFOR: {
    id: 'NO_EMPTY_WAITFOR',
    domain: 'testing',
    canonicalId: 'TEST-OBJ-04',
    docRef: 'SEM-TEST-006',
    severity: 'ERROR',
    description: 'Cấm waitFor với callback rỗng (() => {}); bắt buộc có assertion bên trong waitFor hoặc dùng findBy*.',
    filter: isTsTestFile,
    checkLine: (line, _idx, _lines, isExempt) => {
      if (isExempt('NO_EMPTY_WAITFOR')) return false
      return /\bwaitFor\s*\(\s*(?:async\s*)?\(\s*\)\s*=>\s*\{\s*\}\s*(?:[),])/.test(line)
    },
    message: 'Phát hiện waitFor callback rỗng. Dùng findBy* hoặc đặt assertion rõ ràng bên trong waitFor (TEST-OBJ-04)',
  },

  PREFER_USER_EVENT: {
    id: 'PREFER_USER_EVENT',
    domain: 'testing',
    canonicalId: 'TEST-ORG-01',
    docRef: 'SEM-TEST-007',
    severity: 'WARNING',
    description: 'Khuyến nghị dùng userEvent.setup() thay cho fireEvent để mô phỏng tương tác người dùng thật.',
    filter: isTsTestFile,
    checkLine: (line, _idx, _lines, isExempt) => {
      if (isExempt('PREFER_USER_EVENT')) return false
      return /\bfireEvent\./.test(line)
    },
    message: 'Nên dùng userEvent.setup() thay cho fireEvent trong test tương tác UI mới',
  },
}
