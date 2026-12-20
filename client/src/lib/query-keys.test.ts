import { describe, expect, it } from 'vitest'
import { queryKeys } from './query-keys'

describe('query-keys.ts — Centralized TanStack Query Key Factory', () => {
  it('defines all 10 core domains', () => {
    const domains = [
      'packages',
      'trainers',
      'subscription',
      'members',
      'classes',
      'notifications',
      'payments',
      'feedback',
      'facilities',
      'equipment',
      'workouts',
      'sessions',
    ]

    for (const domain of domains) {
      expect(queryKeys, `Domain "${domain}" must be defined`).toHaveProperty(domain)
    }
  })

  it('produces correct query key tuples for packages', () => {
    expect(queryKeys.packages.all).toEqual(['packages'])
    expect(queryKeys.packages.active()).toEqual(['packages', 'active'])
    expect(queryKeys.packages.list({ page: 1 })).toEqual(['packages', 'list', { page: 1 }])
    expect(queryKeys.packages.detail('pkg-123')).toEqual(['packages', 'detail', 'pkg-123'])
  })

  it('produces correct query key tuples for trainers', () => {
    expect(queryKeys.trainers.all).toEqual(['trainers'])
    expect(queryKeys.trainers.available()).toEqual(['trainers', 'available'])
    expect(queryKeys.trainers.detail('tr-456')).toEqual(['trainers', 'detail', 'tr-456'])
  })

  it('produces correct query key tuples for subscription', () => {
    expect(queryKeys.subscription.all).toEqual(['subscription'])
    expect(queryKeys.subscription.member('m-789')).toEqual(['subscription', 'member', 'm-789'])
    expect(queryKeys.subscription.current()).toEqual(['subscription', 'current'])
  })

  it('produces correct query key tuples for members', () => {
    expect(queryKeys.members.all).toEqual(['members'])
    expect(queryKeys.members.profile('m-1')).toEqual(['members', 'profile', 'm-1'])
    expect(queryKeys.members.list({ status: 'active' })).toEqual(['members', 'list', { status: 'active' }])
  })

  it('produces correct query key tuples for classes', () => {
    expect(queryKeys.classes.all).toEqual(['classes'])
    expect(queryKeys.classes.schedule({ date: '2026-10-12' })).toEqual(['classes', 'schedule', { date: '2026-10-12' }])
    expect(queryKeys.classes.detail('c-1')).toEqual(['classes', 'detail', 'c-1'])
  })

  it('produces correct query key tuples for notifications', () => {
    expect(queryKeys.notifications.all).toEqual(['notifications'])
    expect(queryKeys.notifications.unread()).toEqual(['notifications', 'unread'])
    expect(queryKeys.notifications.list({ limit: 10 })).toEqual(['notifications', 'list', { limit: 10 }])
  })

  it('produces correct query key tuples for payments', () => {
    expect(queryKeys.payments.all).toEqual(['payments'])
    expect(queryKeys.payments.history('m-1')).toEqual(['payments', 'history', 'm-1'])
    expect(queryKeys.payments.accounts('m-1')).toEqual(['payments', 'accounts', 'm-1'])
  })

  it('produces correct query key tuples for feedback, facilities, and equipment', () => {
    expect(queryKeys.feedback.all).toEqual(['feedback'])
    expect(queryKeys.feedback.list()).toEqual(['feedback', 'list', undefined])
    expect(queryKeys.facilities.all).toEqual(['facilities'])
    expect(queryKeys.facilities.list()).toEqual(['facilities', 'list'])
    expect(queryKeys.equipment.all).toEqual(['equipment'])
    expect(queryKeys.equipment.list({ type: 'cardio' })).toEqual(['equipment', 'list', { type: 'cardio' }])
  })

  it('produces correct query key tuples for workouts and sessions', () => {
    expect(queryKeys.workouts.all).toEqual(['workouts'])
    expect(queryKeys.workouts.plans()).toEqual(['workouts', 'plans'])
    expect(queryKeys.workouts.planDetail('p-1')).toEqual(['workouts', 'plans', 'p-1'])
    expect(queryKeys.sessions.all).toEqual(['sessions'])
    expect(queryKeys.sessions.list({ status: 'scheduled' })).toEqual(['sessions', 'list', { status: 'scheduled' }])
    expect(queryKeys.sessions.detail('s-1')).toEqual(['sessions', 'detail', 's-1'])
  })

  it('produces correct query key tuples for attendance', () => {
    expect(queryKeys.attendance.all).toEqual(['attendance'])
    expect(queryKeys.attendance.list({ memberId: 'm-1' })).toEqual([
      'attendance',
      'list',
      { memberId: 'm-1' },
    ])
  })
})
