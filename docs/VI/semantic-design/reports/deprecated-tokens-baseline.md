# RoGym Deprecated Tokens Baseline Report

> **Phase 4 Snapshot** — Được tạo tự động bởi `scripts/audit/deprecated-tokens.mjs` vào ngày **2026-10-16**.

## 1. Tổng quan Thống kê

- **Tổng số Token Deprecated (trong `tokens/compat.css`):** 36 tokens
- **Tổng số lần xuất hiện trong `client/src/`:** 805 lần
- **Tổng số tập tin bị ảnh hưởng:** 109 tập tin

Mục tiêu Ratchet: Số lượng này chỉ được phép giảm (không bao giờ tăng) qua các Phase 5 (CSS Token Migration) và Phase 6 (Semantic Props).

## 2. Bảng Thống kê Chi tiết Từng Token

| Token Cũ (`@deprecated`) | Semantic Thay Thế | Số Lượng Dùng | Số File Dùng |
| :--- | :--- | :---: | :---: |
| `--rogym-teal` | `--color-accent` (`accent`) | **288** | 77 |
| `--rogym-green` | `--color-action-primary` (`action-primary`) | **106** | 37 |
| `--rogym-bg-card` | `--color-surface-card` (`surface-card`) | **54** | 33 |
| `--rogym-text-secondary` | `--color-fg-secondary` (`fg-secondary`) | **53** | 25 |
| `--rogym-border-teal-dim` | `--color-line-accent-subtle` (`line-accent-subtle`) | **45** | 28 |
| `--rogym-bg-base` | `--color-surface-base` (`surface-base`) | **30** | 15 |
| `--rogym-text-dim` | `--color-fg-subtle` (`fg-subtle`) | **30** | 15 |
| `--rogym-text-primary` | `--color-fg-primary` (`fg-primary`) | **27** | 12 |
| `--rogym-green-dark` | `--color-action-primary-fg` (`action-primary-fg`) | **25** | 14 |
| `--rogym-text-muted` | `--color-fg-muted` (`fg-muted`) | **17** | 10 |
| `--rogym-border-teal-hover` | `--color-line-accent-hover` (`line-accent-hover`) | **14** | 7 |
| `--rogym-border-subtle` | `--color-line-subtle` (`line-subtle`) | **12** | 5 |
| `--rogym-bg-card-hover` | `--color-surface-card-hover` (`surface-card-hover`) | **8** | 6 |
| `--rogym-bg-elevated` | `--color-surface-elevated` (`surface-elevated`) | **7** | 6 |
| `--rogym-green-hover` | `--color-action-primary-hover` (`action-primary-hover`) | **7** | 5 |
| `--rogym-teal-soft` | `--color-action-accent-soft` (`action-accent-soft`) | **7** | 4 |
| `--rogym-bg-card-darker` | `--color-surface-card-inset` (`surface-card-inset`) | **6** | 4 |
| `--rogym-bg-elevated-green` | `--color-surface-elevated-accent` (`surface-elevated-accent`) | **6** | 5 |
| `--rogym-bg-deep` | `--color-surface-sunken` (`surface-sunken`) | **5** | 3 |
| `--rogym-bg-deep-alt` | `--color-surface-sunken-alt` (`surface-sunken-alt`) | **5** | 4 |
| `--rogym-bg-glass` | `--color-surface-glass` (`surface-glass`) | **5** | 4 |
| `--rogym-border-white-dim` | `--color-line-default` (`line-default`) | **5** | 4 |
| `--rogym-bg-light` | `--color-surface-inverse` (`surface-inverse`) | **4** | 3 |
| `--rogym-border-section` | `--color-line-divider` (`line-divider`) | **4** | 3 |
| `--rogym-text-on-light` | `--color-fg-on-inverse` (`fg-on-inverse`) | **4** | 3 |
| `--rogym-amber-soft` | `--color-status-warning-bg` (`status-warning-bg`) | **3** | 2 |
| `--rogym-amber-soft-border` | `--color-status-warning-border` (`status-warning-border`) | **3** | 2 |
| `--rogym-border-white-button` | `--color-line-strong` (`line-strong`) | **3** | 2 |
| `--rogym-border-white-hover` | `--color-line-hover` (`line-hover`) | **3** | 2 |
| `--rogym-error` | `--color-status-danger-fg` (`status-danger-fg`) | **3** | 2 |
| `--rogym-green-deeper` | `--color-action-primary-fg-strong` (`action-primary-fg-strong`) | **3** | 2 |
| `--rogym-green-soft` | `--color-action-primary-soft` (`action-primary-soft`) | **3** | 2 |
| `--rogym-green-soft-border` | `--color-action-primary-soft-border` (`action-primary-soft-border`) | **3** | 2 |
| `--rogym-text-faint` | `--color-fg-disabled` (`fg-disabled`) | **3** | 2 |
| `--rogym-border-teal-focus` | `--color-line-focus` (`line-focus`) | **2** | 1 |
| `--rogym-text-on-light-muted` | `--color-fg-on-inverse-muted` (`fg-on-inverse-muted`) | **2** | 1 |

## 3. Top 15 Tập Tin Sử Dụng Nhiều Token Cũ Nhất

| Tập Tin | Số Lần Sử Dụng | Ưu Tiên Chuyển Đổi |
| :--- | :---: | :--- |
| `src/styles/token-values.ts` | **70** | Cao (P5) |
| `src/styles/components/misc.css` | **32** | Cao (P5) |
| `src/styles/components/cards.css` | **31** | Cao (P5) |
| `src/styles/components/buttons.css` | **28** | Cao (P5) |
| `src/components/ui/Card.tsx` | **27** | Cao (P5) |
| `src/pages/member/chat/MemberChatPage.tsx` | **21** | Cao (P5) |
| `src/components/chat/FloatingChatWidget.tsx` | **20** | Cao (P5) |
| `src/styles/components/sidebar.css` | **20** | Cao (P5) |
| `src/components/ui/Stepper.tsx` | **19** | Trung bình (P5-P6) |
| `src/styles/theme.css` | **19** | Trung bình (P5-P6) |
| `src/styles/components/forms.css` | **18** | Trung bình (P5-P6) |
| `src/pages/staff/renewal/RenewalPage.tsx` | **17** | Trung bình (P5-P6) |
| `src/styles/utilities.css` | **16** | Trung bình (P5-P6) |
| `src/components/chat/ChatWindow.tsx` | **15** | Trung bình (P5-P6) |
| `src/pages/trainer/chat/TrainerChatPage.tsx` | **15** | Trung bình (P5-P6) |

---
*RoGym Semantic Design System — Phase 4 Deprecation Ratchet Baseline*
