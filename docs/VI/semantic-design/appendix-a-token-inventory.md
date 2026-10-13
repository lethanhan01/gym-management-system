# Appendix A — Inventory & Mapping Token

> Nguồn: `client/src/styles/tokens.css` (120 dòng) và `styles/components/*.css`, đo ngày 2026-10-14. Phase 0 (P0-04) xác minh lại; Phase 4 (P4-01) chốt tên. Cột **Semantic** là *đề xuất* cho tới khi người dùng duyệt ở P4-01.

## 1. Số liệu CSS hiện tại
| File | HEX | `var(--rogym-*)` | Token tự khai báo trong file |
|---|---|---|---|
| tokens.css | 41 | – | (nguồn) |
| generated.css | 274 | – | (class `rogym-sx-*`, OQ4) |
| components/misc.css | 67 | 39 | `--rogym-tone`, `--rogym-tone-badge-bg`, `--rogym-tone-badge-border` |
| components/notification.css | 53 | 6 | `--rogym-tone`, `-tone-bg`, `-tone-border`, `-tone-text`, `-tone-alert-bg`, `-tone-alert-border` |
| components/auth.css | 41 | 20 | `--line-brand-green(-hover)`, `--rogym-role-color`, `--rogym-role-soft` |
| components/sessions.css | 41 | 20 | `--rogym-session-bg`, `-border`, `-color` |
| components/sidebar.css | 28 | 24 | `--rogym-button-sweep` |
| components/cards.css | 23 | 46 | `--rogym-button-sweep` |
| components/package-picker.css | 16 | 10 | – |
| components/buttons.css | 12 | 39 | `--btn-*` (kích thước, không phải màu), `--rogym-button-sweep` |
| components/checkout.css | 12 | 13 | – |
| components/forms.css | 11 | 27 | – |
| components/tables.css | 7 | 15 | – |
| components/date-picker.css | 2 | 10 | `--rdp-accent-color(-dark)`, `--rdp-background-color(-dark)` |
| components/layout.css | 2 | 13 | – |
| third-party.css | 19 | – | override thư viện ngoài |
| Tổng HEX phân biệt trong `components/*.css` | **158** | | |

## 2. Primitive → Semantic (token cũ trong `tokens.css`)

### 2.1 Brand & action
| Token cũ | HEX | Semantic đề xuất | Ghi chú |
|---|---|---|---|
| `--rogym-green` | `#06c384` | `--color-action-primary` (và `--color-status-success-solid`) | Hai vai trò khác nhau cùng giá trị → 2 token semantic |
| `--rogym-green-hover` | `#08d891` | `--color-action-primary-hover` | |
| `--rogym-green-dark` | `#00492f` | `--color-action-primary-fg` (chữ trên primary) | = shadcn `--primary-foreground` |
| `--rogym-green-deeper` | `#003d28` | `--color-action-primary-fg-strong` hoặc xem lại khi dùng | kiểm usage trước khi giữ |
| `--rogym-teal` | `#42e09e` | `--color-focus-ring`, `--color-accent` (shadcn accent) | tách 2 vai trò |
| `--rogym-green-soft` | `#06c38414` | `--color-action-primary-soft` | alpha 8% |
| `--rogym-green-soft-border` | `#06c38438` | `--color-action-primary-soft-border` | alpha 22% |
| `--rogym-teal-soft` | `#42e09e1f` | `--color-accent-soft` | alpha 12% |
| `--rogym-amber-soft(-border)` | `#f59e0b14` / `#f59e0b38` | `--color-status-warning-bg` / `-border` | gộp vào status |

### 2.2 Surface
| Token cũ | HEX | Semantic đề xuất |
|---|---|---|
| `--rogym-bg-base` | `#080e0b` | `--color-surface-base` |
| `--rogym-bg-deep` | `#030907` | `--color-surface-sunken` |
| `--rogym-bg-deep-alt` | `#040d08` | `--color-surface-sunken-alt` *(xem xét gộp với sunken sau usage audit)* |
| `--rogym-bg-card` | `#0f1c16` | `--color-surface-card` |
| `--rogym-bg-card-hover` | `#132218` | `--color-surface-card-hover` |
| `--rogym-bg-card-darker` | `#0b1610` | `--color-surface-card-inset` |
| `--rogym-bg-elevated` | `#1a2520` | `--color-surface-elevated` |
| `--rogym-bg-elevated-green` | `#1a3326` | `--color-surface-elevated-accent` |
| `--rogym-bg-light` | `#ffffff` | `--color-surface-inverse` |
| `--rogym-bg-glass` | `#0c1611d1` | `--color-surface-glass` |

### 2.3 Foreground (text)
| Token cũ | HEX | Semantic đề xuất |
|---|---|---|
| `--rogym-text-primary` | `#ffffff` | `--color-fg-primary` |
| `--rogym-text-secondary` | `#bbcabf` | `--color-fg-secondary` |
| `--rogym-text-muted` | `#8ab89c` | `--color-fg-muted` |
| `--rogym-text-dim` | `#ffffff73` | `--color-fg-subtle` ⚠ contrast |
| `--rogym-text-faint` | `#ffffff40` | `--color-fg-disabled` (chỉ dùng cho disabled/placeholder) ⚠ |
| `--rogym-text-on-light` | `#0a0f0e` | `--color-fg-on-inverse` |
| `--rogym-text-on-light-muted` | `#00000080` | `--color-fg-on-inverse-muted` |
| `--rogym-error` | `#ff6b6b` | `--color-status-danger-fg` (OQ1) |

### 2.4 Line (border)
| Token cũ | HEX | Semantic đề xuất |
|---|---|---|
| `--rogym-border-subtle` | `#ffffff12` | `--color-line-subtle` (= shadcn `--border`) |
| `--rogym-border-section` | `#ffffff0a` | `--color-line-divider` |
| `--rogym-border-white-dim` | `#ffffff1a` | `--color-line-default` (= shadcn `--input`) |
| `--rogym-border-white-button` | `#ffffff73` | `--color-line-strong` |
| `--rogym-border-white-hover` | `#ffffff` | `--color-line-hover` |
| `--rogym-border-teal-dim` | `#42e09e1a` | `--color-line-accent-subtle` |
| `--rogym-border-teal-hover` | `#42e09e66` | `--color-line-accent-hover` |
| `--rogym-border-teal-focus` | `var(--rogym-teal)` | `--color-line-focus` (= `--color-focus-ring`) |

### 2.5 Shadow (token màu nằm trong shadow)
`--rogym-shadow-primary|card|glass|tone-sm|tone-md` — giữ ở `non-color.css`, nhưng phần màu nên dùng `color-mix` từ `--color-action-primary` / `--color-overlay-scrim` ở Phase 5 (không bắt buộc phase 4).

### 2.6 Alias shadcn (OQ3 — giữ làm lớp tương thích, trỏ vào semantic)
| shadcn | → semantic |
|---|---|
| `--background` | `surface-base` |
| `--foreground`, `--card-foreground`, `--popover-foreground`, `--secondary-foreground`, `--sidebar-foreground`, `--sidebar-accent-foreground` | `fg-primary` |
| `--card`, `--sidebar` | `surface-card` |
| `--popover`, `--secondary` | `surface-elevated` |
| `--primary`, `--sidebar-primary` | `action-primary` |
| `--primary-foreground`, `--sidebar-primary-foreground` | `action-primary-fg` |
| `--muted` | `surface-card` |
| `--muted-foreground` | `fg-muted` |
| `--accent`, `--ring`, `--sidebar-ring` | `accent` / `focus-ring` |
| `--accent-foreground` | `surface-base` |
| `--destructive` | `status-danger-fg` |
| `--border`, `--sidebar-border` | `line-subtle` / `line-accent-subtle` |
| `--input` | `line-default` |
| `--sidebar-accent` | `surface-card-hover` |
| `--radius` | giữ (non-color) |

## 3. Status tokens (thay thế toàn bộ `--rogym-tone*`, `--rogym-session-*`)

Nguồn: `misc.css` (badge: `neutral #6b7280`, `success #06c384`, `warning #f59e0b`, `danger #ef4444`, `info #3b82f6`, `accent #8b5cf6`), `notification.css` (success `#42e09e`, danger `#ef4444`, warning `#f59e0b`, info `#3b82f6`; nền đặc `#173527/#321616/#332412/#132238`; text `#b6f4d7/#fca5a5/#fcd34d/#93c5fd`), `sessions.css` (tím/neutral/amber theo trạng thái buổi tập).

| Tone | solid | fg (text trên nền nhạt) | bg (nhạt) | border | surface (nền đặc, toast) |
|---|---|---|---|---|---|
| success | `#06c384` (badge) / `#42e09e` (toast) ⚠ khác nhau | `#b6f4d7` | `#06c38421` | `#06c38445` | `#173527` |
| warning | `#f59e0b` | `#fcd34d` | `#f59e0b21` | `#f59e0b45` | `#332412` |
| danger | `#ef4444` | `#fca5a5` | `#ef444421` | `#ef444445` | `#321616` |
| info | `#3b82f6` | `#93c5fd` | `#3b82f621` | `#3b82f645` | `#132238` |
| neutral | `#6b7280` | cần xác định (badge dùng `--rogym-text-*`) | `#6b728021` | `#6b728045` | – |
| accent | `#8b5cf6` (OQ2) | cần xác định | `#8b5cf621` | `#8b5cf645` | – |

> ⚠ **Bất nhất cần quyết định ở P4-01**: (1) `success` có hai solid khác nhau (`#06c384` badge vs `#42e09e` toast) — mặc định giữ cả hai: `success-solid=#06c384`, `success-solid-bright=#42e09e` *(hoặc thống nhất — đổi UI nhẹ, cần người dùng duyệt)*; (2) danger text `#ff6b6b` (`--rogym-error`) vs `#fca5a5` (toast) vs solid `#ef4444`; (3) alpha badge `0x21` (13%) vs alert `0x1a` (10%) vs border `0x45`/`0x57`/`0x4d` — ba mức border khác nhau; đề xuất hợp nhất ở **Phase 5** (có thay đổi pixel cực nhỏ, cần duyệt), còn Phase 4 chỉ ánh xạ đúng giá trị hiện có bằng token phụ `status-<tone>-border-strong` nếu cần.

## 4. Tên semantic đầy đủ (tổng hợp, để Phase 4 tạo)
```
surface-{base,sunken,sunken-alt,card,card-hover,card-inset,elevated,elevated-accent,inverse,glass}
fg-{primary,secondary,muted,subtle,disabled,on-inverse,on-inverse-muted,on-solid}
line-{subtle,divider,default,strong,hover,accent-subtle,accent-hover,focus}
action-primary{,-hover,-fg,-soft,-soft-border}
accent{,-soft}
focus-ring
overlay-{scrim,sweep}                       ← thay --rogym-button-sweep
status-{success|warning|danger|info|neutral|accent}-{solid,on-solid,fg,bg,border,surface}
brand-line (LINE)                            ← thay --line-brand-green(-hover)  (tên theo thương hiệu bên thứ ba: giữ tên, chuyển sang primitive)
role-{member,trainer,staff,owner}-{fg,soft}  ← thay --rogym-role-color/soft (auth.css) — cần đọc auth.css để xác nhận số vai trò
chart-{1..n}                                 ← cho Recharts (token-values.ts)
```

## 5. Component-level token cần xử lý (D1 cấm)
| Token | File | Cách xử lý |
|---|---|---|
| `--rogym-tone`, `-tone-badge-*` | misc.css | Thay bằng data-attribute `data-tone` + class dùng `var(--color-status-<tone>-*)` hoặc tiện ích Tailwind (Phase 5/6) |
| `--rogym-tone`, `-tone-*`, `-tone-alert-*` | notification.css | Như trên |
| `--rogym-session-bg/border/color` | sessions.css | Map trạng thái buổi tập → tone (xem bảng trạng thái buổi tập ở Phase 5 §sessions) |
| `--rogym-button-sweep` | buttons/cards/sidebar.css | → `--color-overlay-sweep` (đổi giá trị theo biến thể ở selector) |
| `--rogym-role-color/soft` | auth.css | → `role-*` hoặc tone (cần xem lại ý nghĩa: màu theo vai trò đăng nhập) |
| `--rdp-*` | date-picker.css | Biến của thư viện `react-day-picker` — **ngoại lệ hợp lệ** (API của thư viện), gán `var(--color-*)` |
| `--line-brand-green*` | auth.css | Màu thương hiệu LINE (bên thứ ba) → primitive `--brand-line-*` |
| `--btn-*` | buttons.css | Không phải màu (kích thước) — ngoài phạm vi D1, nhưng nên chuyển thành variants cva ở Phase 6 |
| `--rogym-bottom-nav-height` | notification.css | Không phải màu; kiểm tra trùng khai báo với `tokens.css` (đã có) |

## 6. Hướng dẫn chọn giá trị light (khi làm Phase 4 P4-03)
- Bảo toàn **vai trò**: `surface-base` sáng nhất, `surface-card` trắng/xám rất nhạt, `fg-primary` gần đen, giữ hue xanh lá nhận diện.
- Với mọi cặp trong `contrast-pairs.json` light phải đạt WCAG AA (script kiểm).
- Brand `action-primary` có thể đậm hơn ở light để chữ trắng trên nền primary đạt 4.5:1 (`#06c384` trắng ≈ 2.3:1 → **không đạt**; cần `action-primary-fg` tối hoặc primary đậm).
- Ảnh/shadow glow xanh ở dark → shadow trung tính ở light.
