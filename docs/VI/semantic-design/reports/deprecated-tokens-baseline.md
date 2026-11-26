# RoGym Deprecated Tokens Baseline Report

> **Phase 4 Snapshot** — Được tạo tự động bởi `scripts/audit/deprecated-tokens.mjs` vào ngày **2026-11-26**.

## 1. Tổng quan Thống kê

- **Tổng số Token Deprecated (trong `tokens/compat.css`):** 36 tokens
- **Tổng số lần xuất hiện trong `client/src/`:** 114 lần
- **Tổng số tập tin bị ảnh hưởng:** 19 tập tin

Mục tiêu Ratchet: Số lượng này chỉ được phép giảm (không bao giờ tăng) qua các Phase 5 (CSS Token Migration) và Phase 6 (Semantic Props).

## 2. Bảng Thống kê Chi tiết Từng Token

| Token Cũ (`@deprecated`) | Semantic Thay Thế | Số Lượng Dùng | Số File Dùng |
| :--- | :--- | :---: | :---: |
| `--rogym-teal` | `--color-accent` (`accent`) | **58** | 18 |
| `--rogym-green` | `--color-action-primary` (`action-primary`) | **4** | 4 |
| `--rogym-bg-base` | `--color-surface-base` (`surface-base`) | **3** | 3 |
| `--rogym-bg-card` | `--color-surface-card` (`surface-card`) | **2** | 2 |
| `--rogym-bg-card-darker` | `--color-surface-card-inset` (`surface-card-inset`) | **2** | 2 |
| `--rogym-bg-card-hover` | `--color-surface-card-hover` (`surface-card-hover`) | **2** | 2 |
| `--rogym-bg-deep` | `--color-surface-sunken` (`surface-sunken`) | **2** | 2 |
| `--rogym-bg-deep-alt` | `--color-surface-sunken-alt` (`surface-sunken-alt`) | **2** | 2 |
| `--rogym-bg-elevated` | `--color-surface-elevated` (`surface-elevated`) | **2** | 2 |
| `--rogym-bg-elevated-green` | `--color-surface-elevated-accent` (`surface-elevated-accent`) | **2** | 2 |
| `--rogym-bg-light` | `--color-surface-inverse` (`surface-inverse`) | **2** | 2 |
| `--rogym-border-teal-dim` | `--color-line-accent-subtle` (`line-accent-subtle`) | **2** | 2 |
| `--rogym-error` | `--color-status-danger-fg` (`status-danger-fg`) | **2** | 2 |
| `--rogym-green-dark` | `--color-action-primary-fg` (`action-primary-fg`) | **2** | 2 |
| `--rogym-green-deeper` | `--color-action-primary-fg-strong` (`action-primary-fg-strong`) | **2** | 2 |
| `--rogym-green-hover` | `--color-action-primary-hover` (`action-primary-hover`) | **2** | 2 |
| `--rogym-text-muted` | `--color-fg-muted` (`fg-muted`) | **2** | 2 |
| `--rogym-text-on-light` | `--color-fg-on-inverse` (`fg-on-inverse`) | **2** | 2 |
| `--rogym-text-primary` | `--color-fg-primary` (`fg-primary`) | **2** | 2 |
| `--rogym-text-secondary` | `--color-fg-secondary` (`fg-secondary`) | **2** | 2 |
| `--rogym-amber-soft` | `--color-status-warning-bg` (`status-warning-bg`) | **1** | 1 |
| `--rogym-amber-soft-border` | `--color-status-warning-border` (`status-warning-border`) | **1** | 1 |
| `--rogym-bg-glass` | `--color-surface-glass` (`surface-glass`) | **1** | 1 |
| `--rogym-border-section` | `--color-line-divider` (`line-divider`) | **1** | 1 |
| `--rogym-border-subtle` | `--color-line-subtle` (`line-subtle`) | **1** | 1 |
| `--rogym-border-teal-hover` | `--color-line-accent-hover` (`line-accent-hover`) | **1** | 1 |
| `--rogym-border-white-button` | `--color-line-strong` (`line-strong`) | **1** | 1 |
| `--rogym-border-white-dim` | `--color-line-default` (`line-default`) | **1** | 1 |
| `--rogym-border-white-hover` | `--color-line-hover` (`line-hover`) | **1** | 1 |
| `--rogym-green-soft` | `--color-action-primary-soft` (`action-primary-soft`) | **1** | 1 |
| `--rogym-green-soft-border` | `--color-action-primary-soft-border` (`action-primary-soft-border`) | **1** | 1 |
| `--rogym-teal-soft` | `--color-action-accent-soft` (`action-accent-soft`) | **1** | 1 |
| `--rogym-text-dim` | `--color-fg-subtle` (`fg-subtle`) | **1** | 1 |
| `--rogym-text-faint` | `--color-fg-disabled` (`fg-disabled`) | **1** | 1 |
| `--rogym-text-on-light-muted` | `--color-fg-on-inverse-muted` (`fg-on-inverse-muted`) | **1** | 1 |
| `--rogym-border-teal-focus` | `--color-line-focus` (`line-focus`) | **0** | 0 |

## 3. Top 15 Tập Tin Sử Dụng Nhiều Token Cũ Nhất

| Tập Tin | Số Lần Sử Dụng | Ưu Tiên Chuyển Đổi |
| :--- | :---: | :--- |
| `src/styles/token-values.ts` | **35** | Cao (P5) |
| `src/styles/theme.css` | **19** | Trung bình (P5-P6) |
| `src/pages/dev/showcase/sections/DataDisplayShowcase.tsx` | **9** | Trung bình (P5-P6) |
| `src/pages/dev/showcase/sections/GymDomainFlowsShowcase.tsx` | **9** | Trung bình (P5-P6) |
| `src/pages/dev/showcase/components/QuickComponentFinder.tsx` | **6** | Trung bình (P5-P6) |
| `src/components/chat/ChatInput.tsx` | **4** | Thấp (P6) |
| `src/components/chat/ChatMessageBubble.tsx` | **4** | Thấp (P6) |
| `src/components/workout/ExercisePickerItem.tsx` | **4** | Thấp (P6) |
| `src/components/workout/ExercisePickerPreview.tsx` | **4** | Thấp (P6) |
| `src/pages/dev/DesignSystemShowcasePage.tsx` | **4** | Thấp (P6) |
| `src/components/chat/ChatTypingIndicator.tsx` | **3** | Thấp (P6) |
| `src/components/chat/ChatWidgetHeaderInfo.tsx` | **3** | Thấp (P6) |
| `src/components/chat/ChatEmojiButton.tsx` | **2** | Thấp (P6) |
| `src/components/workout/ExerciseSearchPicker.tsx` | **2** | Thấp (P6) |
| `src/pages/dev/showcase/sections/FormsShowcase.tsx` | **2** | Thấp (P6) |

---
*RoGym Semantic Design System — Phase 4 Deprecation Ratchet Baseline*
