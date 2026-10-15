/**
 * @fileoverview Domain: state (STD-ASYNC-001 / SEM-STATE-001)
 */

import { isTestFile, isInsideUseEffect } from '../lib/files.mjs'

export const rules = {
  NO_EFFECT_FETCH: {
    id: 'NO_EFFECT_FETCH',
    domain: 'state',
    canonicalId: 'STD-ASYNC-001',
    docRef: 'SEM-STATE-001',
    severity: 'WARNING',
    description: 'Cấm gọi API (fetch, axios, api, Service) trực tiếp trong useEffect thay vì dùng TanStack Query.',
    filter: (rel) => (rel.endsWith('.tsx') || rel.endsWith('.ts')) && !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_EFFECT_FETCH')) return false
      const isApiCall = /(?:fetch\(|axios\.(?:get|post|put|patch|delete)\(|api\.(?:get|post|put|patch|delete)\(|Service\.\w+\()/.test(line)
      if (isApiCall) {
        return isInsideUseEffect(lines, idx)
      }
      return false
    },
    message: 'Gọi API trực tiếp bên trong useEffect thay vì dùng TanStack Query v5',
  },
}
