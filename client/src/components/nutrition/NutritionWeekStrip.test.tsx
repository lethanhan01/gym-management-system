import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NutritionWeekStrip } from './NutritionWeekStrip'

describe('NutritionWeekStrip', () => {
  it('renders 7 weekday tabs with current week dates, today badge/button, and distinct selected vs today state in member mode', async () => {
    const user = userEvent.setup()
    const onSelectDay = vi.fn()

    render(
      <NutritionWeekStrip
        namespace="member"
        ariaLabel="Chọn thứ trong tuần"
        showCurrentWeekDates
        selectedDay={1}
        todayDayOfWeek={7}
        onSelectDay={onSelectDay}
        daySummaries={{
          1: { mealCount: 4, calories: 1900 },
          7: { mealCount: 2, calories: 1200 },
        }}
      />
    )

    const tablist = screen.getByRole('tablist', { name: 'Chọn thứ trong tuần' })
    const tabs = within(tablist).getAllByRole('tab')
    expect(tabs).toHaveLength(7)

    // Thứ 2 đang chọn, Chủ nhật là hôm nay (vẫn giữ badge Hôm nay dù không chọn)
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(tabs[6]).toHaveAttribute('aria-selected', 'false')
    expect(within(tabs[0]).getByText('4 bữa')).toBeInTheDocument()
    expect(within(tabs[0]).getByText('1900 kcal')).toBeInTheDocument()
    expect(within(tabs[2]).getByText('Chưa có bữa')).toBeInTheDocument()
    expect(within(tabs[6]).getByText('Hôm nay')).toBeInTheDocument()

    // Bấm nút Hôm nay trên thanh header nhảy về ngày hôm nay (7)
    await user.click(screen.getByRole('button', { name: 'Hôm nay' }))
    expect(onSelectDay).toHaveBeenCalledWith(7)

    // Bấm thẻ Thứ 4 gọi onSelectDay(3)
    await user.click(tabs[2])
    expect(onSelectDay).toHaveBeenCalledWith(3)
  })

  it('renders template weekday cards without calendar dates or today button in trainer mode', async () => {
    const user = userEvent.setup()
    const onSelectDay = vi.fn()

    render(
      <NutritionWeekStrip
        namespace="trainer"
        ariaLabel="Chọn ngày trong tuần"
        showCurrentWeekDates={false}
        selectedDay={1}
        onSelectDay={onSelectDay}
        daySummaries={{
          1: { mealCount: 3, calories: 1500 },
        }}
      />
    )

    expect(screen.queryByRole('button', { name: 'Hôm nay' })).not.toBeInTheDocument()
    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(7)
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(within(tabs[0]).getByText('Ngày 1')).toBeInTheDocument()
    expect(within(tabs[0]).getByText('Thứ 2')).toBeInTheDocument()
    expect(within(tabs[0]).getByText('3 bữa')).toBeInTheDocument()
    expect(within(tabs[0]).getByText('1500 kcal')).toBeInTheDocument()
    expect(within(tabs[3]).getByText('Chưa có bữa')).toBeInTheDocument()

    await user.click(tabs[2])
    expect(onSelectDay).toHaveBeenCalledWith(3)
  })
})
