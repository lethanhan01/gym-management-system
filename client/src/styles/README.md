# RoGym Styles & Design Tokens Architecture

> **Tài liệu chuẩn kiến trúc CSS & Hệ thống Design Token cho RoGym Frontend (`client/src/styles`)**  
> Tuân thủ nghiêm ngặt chuẩn Semantic HTML & Design Tokens 2 tầng, kỷ luật 100% HEX và WCAG 2.1 AA.

---

## 1. Tổng quan Kiến trúc Design Tokens

Hệ thống token của RoGym được xây dựng theo mô hình **2-layer token architecture** hiện đại:

```
┌────────────────────────────────────────────────────────┐
│ Layer 1: Primitive Tokens (tokens/primitive.css)       │
│ Định nghĩa giá trị vật lý thô (100% HEX 6-digit/8-digit)│
│ Ví dụ: --rogym-green: #06c384, --rogym-dark-3: #0f1c16 │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ Layer 2: Semantic Tokens (tokens/semantic.css)         │
│ Gắn ý nghĩa ngữ cảnh và vai trò sử dụng trong giao diện│
│ Ví dụ: --color-surface-card: var(--rogym-dark-3)       │
│        --color-action-primary: var(--rogym-green)      │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│ Tailwind v4 Bridge (theme.css)                         │
│ Ánh xạ semantic token thành utility class Tailwind      │
│ Ví dụ: bg-surface-card, text-fg-primary, border-line   │
└────────────────────────────────────────────────────────┘
```

### Nguyên tắc Cốt lõi
1. **Dark Mode First & Theme-Agnostic**: Toàn bộ hệ thống mặc định vận hành trên nền tối cao cấp (`#080e0b`). Khi switch sang light mode, các semantic tokens tự động điều chỉnh ánh xạ, mã JSX không cần đổi class.
2. **Kỷ luật 100% HEX**: Tất cả mã màu trong CSS bắt buộc phải là HEX 6 ký tự (`#RRGGBB`) hoặc 8 ký tự (`#RRGGBBAA`). Tuyệt đối **CẤM** dùng `rgb()`, `rgba()`, `hsl()`, `hsla()` hay tên màu HTML (`red`, `blue`...).
3. **WCAG 2.1 AA Compliant**: Toàn bộ 26 cặp màu tương phản FG/BG đã được kiểm toán tự động qua `contrast-check.mjs` đảm bảo tỉ lệ tối thiểu 4.5:1 (Normal Text) và 3:1 (Large Text / UI Components).

---

## 2. Bản đồ Cấu trúc Thư mục `src/styles/`

Thư mục `client/src/styles/` đã được tinh gọn và tổ chức theo nguyên tắc **Single Responsibility**:

```
client/src/styles/
├── __tests__/                    # Bộ unit tests cho hệ thống token
│   ├── __snapshots__/            # Snapshot giá trị tính toán của tokens
│   └── semantic-tokens.test.ts   # Kiểm tra mapping và tính hợp lệ của tokens
├── tokens/
│   ├── compat.css                # Tương thích ngược có deprecation warning
│   ├── contrast-pairs.json       # NGUỒN SỰ THẬT DUY NHẤT cho 26 cặp tương phản WCAG
│   ├── non-color.css             # Tokens kích thước, bo góc, bóng đổ, z-index
│   ├── primitive.css             # Primitive Palette (100% HEX, không ngữ cảnh)
│   ├── semantic.css              # Semantic Tokens theo ngữ cảnh (:root & [data-theme=light])
│   └── shadcn.css                # Bridge cho các primitive shadcn/ui
├── globals.css                   # Global styles: font, scrollbar, utilities tối thiểu (.rogym-eyebrow, .no-scrollbar)
├── reset.css                     # Reset chuẩn cho thẻ HTML
├── theme.css                     # Tailwind v4 theme configuration & token utility mapping
├── token-values.ts               # Runtime TypeScript exports cho JS, Recharts, Canvas
├── tokens.css                    # Entry point gom toàn bộ các file trong tokens/
└── README.md                     # Tài liệu này
```

> [!NOTE]
> **Các file và class đã bị KHAI TỬ hoàn toàn:**
> - `typography.css`: Đã xóa. Selector `.rogym-eyebrow` đã được gộp vào `globals.css`.
> - `utilities.css`: Đã xóa. Selector `.no-scrollbar` đã được gộp vào `globals.css`. Các utility rác khác đã bị dọn dẹp.
> - `contrast-pairs.json` (tại thư mục root `src/styles/`): Đã xóa để tránh dữ liệu trùng lặp. Toàn bộ công cụ kiểm toán hiện trỏ về `tokens/contrast-pairs.json`.
> - Các class cũ: `.btn-primary`, `.btn-secondary`, `.rogym-btn`, `.input-base`, `.rogym-text-secondary`, `.rogym-text-dim`, `.rogym-text-accent`, `.rogym-text-green-dark` đã bị cấm và xóa sạch.

---

## 3. Bảng Tra Cứu Toàn Diện Semantic Tokens (Cheat Sheet)

Khi xây dựng giao diện trong React / TSX, luôn sử dụng các class Tailwind đã được ánh xạ từ Semantic Tokens dưới đây:

### 3.1. Surfaces (Nền & Bề mặt)
| Tailwind Class | Token Biến CSS | Ý nghĩa & Vị trí Sử dụng |
| :--- | :--- | :--- |
| `bg-surface-base` | `--color-surface-base` | Nền canvas chính của toàn bộ ứng dụng (`#080e0b`) |
| `bg-surface-card` | `--color-surface-card` | Nền thẻ (card), panel, modal, widget floating (`#0f1c16`) |
| `bg-surface-card-hover` | `--color-surface-card-hover` | Trạng thái hover của các thẻ tương tác (`#132218`) |
| `bg-surface-card-inset` | `--color-surface-card-inset` | Nền input, dropdown item chìm, header bảng (`#0b1610`) |
| `bg-surface-overlay` | `--color-surface-overlay` | Lớp backdrop làm mờ nền khi bật modal/dialog |

### 3.2. Foregrounds (Màu Chữ & Biểu tượng)
| Tailwind Class | Token Biến CSS | Ý nghĩa & Vị trí Sử dụng |
| :--- | :--- | :--- |
| `text-fg-primary` | `--color-fg-primary` | Tiêu đề chính, văn bản quan trọng bậc nhất (`#ffffff`) |
| `text-fg-secondary` | `--color-fg-secondary` | Văn bản nội dung phụ, nhãn mô tả thông thường (`#bbcabf`) |
| `text-fg-muted` | `--color-fg-muted` | Placeholder, text chú thích, timestamp mờ (`#8ab89c`) |
| `text-fg-subtle` | `--color-fg-subtle` | Icon vô hiệu, text trạng thái mờ tinh tế (`#ffffff73`) |
| `text-fg-on-solid` | `--color-fg-on-solid` | Chữ nằm trên nền solid có màu (nút bấm đỏ, badge đậm) |

### 3.3. Lines & Borders (Viền & Vùng phân cách)
| Tailwind Class | Token Biến CSS | Ý nghĩa & Vị trí Sử dụng |
| :--- | :--- | :--- |
| `border-line-subtle` | `--color-line-subtle` | Đường kẻ mờ, phân cách giữa các item (`#ffffff14`) |
| `border-line-default` | `--color-line-default` | Viền mặc định cho card, container, bảng (`#ffffff24`) |
| `border-line-strong` | `--color-line-strong` | Viền tương tác nổi bật khi focus hoặc active (`#06c38466`) |
| `ring-line-focus` | `--color-line-focus` | Vòng sáng focus-visible đạt chuẩn trợ năng (`#42e09e`) |

### 3.4. Actions (Tương tác & Nút Bấm)
| Tailwind Class | Token Biến CSS | Ý nghĩa & Vị trí Sử dụng |
| :--- | :--- | :--- |
| `bg-action-primary` | `--color-action-primary` | Nền nút bấm chính CTA (Call To Action) (`#06c384`) |
| `hover:bg-action-primary-hover` | `--color-action-primary-hover` | Trạng thái hover của nút CTA (`#42e09e`) |
| `active:bg-action-primary-active`| `--color-action-primary-active`| Trạng thái nhấn nút CTA (`#05a36e`) |
| `text-action-primary-fg` | `--color-action-primary-fg` | Chữ hiển thị trên nền nút bấm CTA (`#00492f`) |
| `bg-action-disabled` | `--color-action-disabled` | Nền nút bấm bị vô hiệu hóa (`#ffffff14`) |
| `text-action-disabled-fg` | `--color-action-disabled-fg`| Chữ hiển thị trên nút bấm bị vô hiệu (`#ffffff40`) |

### 3.5. Statuses (Trạng thái Phản hồi)
Mỗi trạng thái cung cấp đầy đủ bộ 3 thành phần: `bg` (nền nhạt kèm alpha), `fg` (chữ tương phản cao), và `solid` (nền đậm cho badge/nút cảnh báo):

| Trạng thái | Nền Nhạt (`bg`) | Màu Chữ (`fg`) | Nền Đậm (`solid`) |
| :--- | :--- | :--- | :--- |
| **Success** | `bg-status-success-bg` | `text-status-success-fg` | `bg-status-success-solid` |
| **Warning** | `bg-status-warning-bg` | `text-status-warning-fg` | `bg-status-warning-solid` |
| **Danger** | `bg-status-danger-bg` | `text-status-danger-fg` | `bg-status-danger-solid` |
| **Info** | `bg-status-info-bg` | `text-status-info-fg` | `bg-status-info-solid` |
| **Neutral** | `bg-status-neutral-bg` | `text-status-neutral-fg` | `bg-status-neutral-solid` |
| **Accent** | `bg-status-accent-bg` | `text-status-accent-fg` | `bg-status-accent-solid` |

---

## 4. Sử dụng Design Tokens trong TypeScript / JS (Recharts, Canvas)

Khi vẽ biểu đồ (Recharts) hoặc thao tác đồ họa canvas, **tuyệt đối không hardcode chuỗi mã màu hex** (như `stroke="#06c384"`). Hãy sử dụng hằng số định nghĩa sẵn từ `token-values.ts`:

```tsx
import { SEMANTIC_TOKEN_COLORS } from '@/styles/token-values'
import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts'

export function WorkoutChart({ data }: { data: any[] }) {
  return (
    <LineChart data={data}>
      <XAxis stroke={SEMANTIC_TOKEN_COLORS.fg.muted} />
      <YAxis stroke={SEMANTIC_TOKEN_COLORS.fg.muted} />
      <Tooltip
        contentStyle={{
          backgroundColor: SEMANTIC_TOKEN_COLORS.surface.card,
          borderColor: SEMANTIC_TOKEN_COLORS.line.default,
          color: SEMANTIC_TOKEN_COLORS.fg.primary,
        }}
      />
      <Line
        type="monotone"
        dataKey="weight"
        stroke={SEMANTIC_TOKEN_COLORS.action.primary}
        strokeWidth={2}
      />
    </LineChart>
  )
}
```

---

## 5. Bảy Điều Cấm Kỵ Tối Cao (Seven Deadly Sins)

Hệ thống CI/CD và Script kiểm toán tĩnh `client/scripts/audit-conventions.mjs` sẽ **chặn đứng (Exit Code 1)** mọi PR hoặc commit vi phạm các điều sau:

1. **Cấm viết màu thô trong JSX (Rule: `NO_RAW_COLORS_IN_JSX`)**:
   - ❌ Sai: `<div className="bg-[#0f1c16] text-[#bbcabf]">`
   - ✅ Đúng: `<div className="bg-surface-card text-fg-secondary">`
2. **Cấm dùng hàm màu không phải HEX trong CSS (Rule: `HEX_COLOR_ONLY_IN_CSS`)**:
   - ❌ Sai: `color: rgb(255, 255, 255);`, `background: rgba(6, 195, 132, 0.2);`
   - ✅ Đúng: `color: #ffffff;`, `background: #06c38433;`
3. **Cấm tự ý đặt class tiện ích tùy tiện (Rule: `NO_ARBITRARY_CLASSES_OR_TOKENS` - `SEM-TOKEN-012`)**:
   - ❌ Cấm: Tự tạo class `.my-custom-box`, `.btn-blue` trong CSS hoặc sử dụng `rogym-text-secondary`, `rogym-bg-card` đã bị khai tử.
   - ✅ Đúng: Sử dụng các utility classes của Tailwind hoặc thiết kế Component UI Primitive tái sử dụng.
4. **Cấm dùng trực tiếp biến Primitive trong Component (Rule: `NO_PRIMITIVE_IN_COMPONENT`)**:
   - ❌ Sai: `className="bg-[var(--rogym-green)]"`
   - ✅ Đúng: `className="bg-action-primary"`
5. **Cấm dùng palette mặc định của Tailwind (Rule: `NO_RAW_TAILWIND_PALETTE`)**:
   - ❌ Sai: `className="bg-slate-900 text-gray-400 border-red-500"`
   - ✅ Đúng: `className="bg-surface-base text-fg-secondary border-status-danger-solid"`
6. **Cấm viết CSS inline trong JSX (Rule: `NO_INLINE_STYLE`)**:
   - ❌ Sai: `<div style={{ backgroundColor: '#0f1c16', padding: '16px' }}>`
   - ✅ Đúng: `<div className="bg-surface-card p-4">`
7. **Cấm bỏ viền outline mà không có focus-visible (Rule: `A11Y_OUTLINE_NONE`)**:
   - ❌ Sai: `className="outline-none"`
   - ✅ Đúng: `className="outline-none focus-visible:ring-2 focus-visible:ring-line-focus"`

---

## 6. Cây Quyết Định (Developer Decision Tree)

Khi bạn muốn áp dụng kiểu dáng cho một phần tử giao diện, hãy tuân theo lưu đồ sau:

```
Bạn muốn style một phần tử giao diện?
  │
  ├── 1. Phần tử là một UI Component cốt lõi (Nút, Input, Modal, Dropdown)?
  │     └── Dùng Primitive Component từ `@/components/ui` (<Button>, <Input>, <Dialog>...)
  │
  ├── 2. Bạn muốn chỉnh màu nền?
  │     ├── Nền chính toàn trang ──> `bg-surface-base`
  │     ├── Nền card/panel/widget ──> `bg-surface-card`
  │     ├── Nền input/hàng bảng ──> `bg-surface-card-inset`
  │     └── Nền tương tác hover ──> `hover:bg-surface-card-hover`
  │
  ├── 3. Bạn muốn chỉnh màu chữ?
  │     ├── Tiêu đề chính / Text quan trọng ──> `text-fg-primary`
  │     ├── Văn bản bình thường / Nhãn ──> `text-fg-secondary`
  │     ├── Text chú thích / Chữ mờ ──> `text-fg-muted`
  │     └── Nằm trên nút bấm CTA xanh ──> `text-action-primary-fg`
  │
  ├── 4. Bạn muốn hiển thị thông báo trạng thái?
  │     └── Dùng bộ ba `status-{type}-bg`, `status-{type}-fg`, `status-{type}-solid`
  │
  └── 5. Không tìm thấy token phù hợp?
        └── KHÔNG ĐƯỢC TỰ TẠO TOKEN BỪA BÃI. Hãy thảo luận với Tech Lead / Design Lead
            để mở rộng bộ semantic tokens tại `tokens/semantic.css`.
```

---

## 7. Các Lệnh Kiểm Toán Thường Dùng (Audit Commands)

Trước khi gửi pull request hoặc kết thúc công việc, hãy chạy các script kiểm tra để đảm bảo không có vi phạm:

```bash
# Kiểm tra độ tương phản 26 cặp màu WCAG 2.1 AA
npm run audit:contrast

# Kiểm toán toàn bộ 34 quy tắc conventions tĩnh
npm run audit:summary

# Kiểm toán chế độ nghiêm ngặt (chốt chặn CI/CD với baseline snapshot)
npm run audit:strict

# Kiểm tra kỷ luật 100% HEX trong CSS
npm run verify:batch-1

# Chạy test suite của styles & tokens
npm test -- src/styles/
```
