/**
 * query-keys.ts — Centralized TanStack Query Key Factory Pattern.
 * Nguồn chân lý duy nhất quản lý toàn bộ cache keys cho TanStack Query v5.
 */

export const queryKeys = {
  packages: {
    all: ['packages'] as const,
    active: () => ['packages', 'active'] as const,
    list: (params?: Record<string, unknown>) => ['packages', 'list', params] as const,
    detail: (id: string) => ['packages', 'detail', id] as const,
  },
  trainers: {
    all: ['trainers'] as const,
    available: () => ['trainers', 'available'] as const,
    detail: (id: string) => ['trainers', 'detail', id] as const,
  },
  subscription: {
    all: ['subscription'] as const,
    member: (memberId?: string) => ['subscription', 'member', memberId] as const,
    current: () => ['subscription', 'current'] as const,
  },
  members: {
    all: ['members'] as const,
    profile: (id?: string) => ['members', 'profile', id] as const,
    list: (params?: Record<string, unknown>) => ['members', 'list', params] as const,
  },
  classes: {
    all: ['classes'] as const,
    schedule: (params?: Record<string, unknown>) => ['classes', 'schedule', params] as const,
    detail: (id: string) => ['classes', 'detail', id] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    unread: () => ['notifications', 'unread'] as const,
    list: (params?: Record<string, unknown>) => ['notifications', 'list', params] as const,
  },
  payments: {
    all: ['payments'] as const,
    history: (memberId?: string) => ['payments', 'history', memberId] as const,
    accounts: (memberId?: string) => ['payments', 'accounts', memberId] as const,
  },
  feedback: {
    all: ['feedback'] as const,
    list: (params?: Record<string, unknown>) => ['feedback', 'list', params] as const,
  },
  facilities: {
    all: ['facilities'] as const,
    list: () => ['facilities', 'list'] as const,
  },
  equipment: {
    all: ['equipment'] as const,
    list: (params?: Record<string, unknown>) => ['equipment', 'list', params] as const,
  },
  workouts: {
    all: ['workouts'] as const,
    plans: () => ['workouts', 'plans'] as const,
    planDetail: (id: string) => ['workouts', 'plans', id] as const,
    metadata: () => ['workouts', 'metadata'] as const,
  },
  sessions: {
    all: ['sessions'] as const,
    list: (params?: Record<string, unknown>) => ['sessions', 'list', params] as const,
    detail: (id: string) => ['sessions', 'detail', id] as const,
  },
  attendance: {
    all: ['attendance'] as const,
    list: (params?: Record<string, unknown>) => ['attendance', 'list', params] as const,
  },
  nutrition: {
    all: ['nutrition'] as const,
    plans: () => ['nutrition', 'plans'] as const,
    planDetail: (id: string) => ['nutrition', 'plans', id] as const,
    memberAssignments: (memberId: string) => ['nutrition', 'assignments', memberId] as const,
  },
  promotions: {
    all: ['promotions'] as const,
    list: (params?: Record<string, unknown>) => ['promotions', 'list', params] as const,
    detail: (id: string) => ['promotions', 'detail', id] as const,
    my: () => ['promotions', 'my'] as const,
  },
  news: {
    all: ['news'] as const,
    feed: (params?: Record<string, unknown>) => ['news', 'feed', params] as const,
    feedDetail: (id: string) => ['news', 'feed', 'detail', id] as const,
    adminList: (params?: Record<string, unknown>) => ['news', 'admin', 'list', params] as const,
    adminDetail: (id: string) => ['news', 'admin', 'detail', id] as const,
  },
} as const

export type QueryKeys = typeof queryKeys
