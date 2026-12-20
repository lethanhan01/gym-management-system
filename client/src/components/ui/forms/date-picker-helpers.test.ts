import { describe, it, expect } from 'vitest'
import {
  YEAR_GRID_SIZE,
  getYearPageStart,
  isYearDisabled,
  isMonthDisabled,
  clampMonthToRange,
  isDateInRange,
} from './date-picker-helpers'

describe('date-picker-helpers', () => {
  const fromDate = new Date(2020, 4, 15) // 15/05/2020
  const toDate = new Date(2026, 5, 20) // 20/06/2026

  describe('getYearPageStart', () => {
    it('aligns any year to the start of its 12-year block', () => {
      expect(YEAR_GRID_SIZE).toBe(12)
      expect(getYearPageStart(2026)).toBe(2016)
      expect(getYearPageStart(2016)).toBe(2016)
      expect(getYearPageStart(2027)).toBe(2016)
      expect(getYearPageStart(2028)).toBe(2028)
      expect(getYearPageStart(1999)).toBe(1992)
    })
  })

  describe('isYearDisabled', () => {
    it('disables years strictly outside [fromDate, toDate]', () => {
      expect(isYearDisabled(2019, fromDate, toDate)).toBe(true)
      expect(isYearDisabled(2020, fromDate, toDate)).toBe(false)
      expect(isYearDisabled(2023, fromDate, toDate)).toBe(false)
      expect(isYearDisabled(2026, fromDate, toDate)).toBe(false)
      expect(isYearDisabled(2027, fromDate, toDate)).toBe(true)
    })
  })

  describe('isMonthDisabled', () => {
    it('disables months before fromDate or after toDate at boundary years', () => {
      // 2020 starts in May (index 4)
      expect(isMonthDisabled(2020, 3, fromDate, toDate)).toBe(true)
      expect(isMonthDisabled(2020, 4, fromDate, toDate)).toBe(false)
      expect(isMonthDisabled(2020, 11, fromDate, toDate)).toBe(false)

      // 2026 ends in June (index 5)
      expect(isMonthDisabled(2026, 0, fromDate, toDate)).toBe(false)
      expect(isMonthDisabled(2026, 5, fromDate, toDate)).toBe(false)
      expect(isMonthDisabled(2026, 6, fromDate, toDate)).toBe(true)

      // Middle year: all months enabled; outside years: all disabled
      expect(isMonthDisabled(2023, 0, fromDate, toDate)).toBe(false)
      expect(isMonthDisabled(2019, 11, fromDate, toDate)).toBe(true)
      expect(isMonthDisabled(2027, 0, fromDate, toDate)).toBe(true)
    })
  })

  describe('clampMonthToRange', () => {
    it('clamps month into valid range when switching to a boundary year', () => {
      // Switching from Dec 2025 -> 2026 (max Jun 2026) clamps to Jun 2026
      const clampedMax = clampMonthToRange(2026, 11, fromDate, toDate)
      expect(clampedMax.getFullYear()).toBe(2026)
      expect(clampedMax.getMonth()).toBe(5)

      // Switching from Jan 2025 -> 2020 (min May 2020) clamps to May 2020
      const clampedMin = clampMonthToRange(2020, 0, fromDate, toDate)
      expect(clampedMin.getFullYear()).toBe(2020)
      expect(clampedMin.getMonth()).toBe(4)

      // In-range month stays unchanged
      const unchanged = clampMonthToRange(2023, 8, fromDate, toDate)
      expect(unchanged.getFullYear()).toBe(2023)
      expect(unchanged.getMonth()).toBe(8)
    })
  })

  describe('isDateInRange', () => {
    it('checks calendar day inclusively regardless of time-of-day', () => {
      expect(isDateInRange(new Date(2020, 4, 14, 23, 59), fromDate, toDate)).toBe(false)
      expect(isDateInRange(new Date(2020, 4, 15, 0, 0), fromDate, toDate)).toBe(true)
      expect(isDateInRange(new Date(2026, 5, 20, 23, 59), fromDate, toDate)).toBe(true)
      expect(isDateInRange(new Date(2026, 5, 21, 0, 0), fromDate, toDate)).toBe(false)
    })
  })
})
