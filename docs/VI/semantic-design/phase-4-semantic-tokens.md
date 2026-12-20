# Phase 4 — Semantic Tokens, Dual-Theme Architecture & Lớp Tương Thích

> Mục tiêu: Dựng **lớp Semantic Design Tokens** (vai trò) trên lớp Primitive; thiết lập **kiến trúc Dual-Theme đối xứng** (Dark mặc định + Light) kèm **state runtime themeStore**; biến mọi token cũ thành **alias `@deprecated`** trỏ vào semantic; tách riêng lớp tương thích `tokens/shadcn.css`; đồng thời **thống nhất 100% Spacing & Layout theo chuẩn Tailwind**.
> **Ràng buộc bất biến:** Giá trị computed của token cũ không đổi (Oracle P0-02). Chưa sửa đổi file TSX hay CSS của component.
> Rủi ro: **Trung bình** · Đổi UI: Không · Phụ thuộc: Phase 3 (Đã hoàn tất nâng cấp Tailwind v4 và qua Gate 3).

---

## 1. Kiến trúc Đích (Quyết định D1, D8, D15, D16)

```mermaid
flowchart TB
  subgraph L1["Tầng 1 - Primitive Tokens"]
    PRIM["primitive.css\n100% 6/8-digit HEX (#06c384, #080e0b...)\nThang màu thuần túy, không chứa ngữ nghĩa"]
  end

  subgraph L2["Tầng 2 - Semantic Tokens (Dual-Theme)"]
    SEM_DARK[":root, [data-theme='dark']\n--color-surface-base\n--color-surface-card\n--color-status-success-fg..."]
    SEM_LIGHT["[data-theme='light']\n--color-surface-base\n--color-surface-card\n--color-status-success-fg..."]
  end

  subgraph L3["Tầng Tiêu Thụ & Tương Thích"]
    TW["Tailwind v4 Utilities\nbg-surface-card · text-status-success-fg\n(qua theme.css @theme inline)"]
    SHADCN["tokens/shadcn.css (Lớp tương thích lâu dài)\n--background, --primary, --ring... trỏ Semantic"]
    COMPAT["tokens/compat.css (Lớp tương thích có thời hạn)\n--rogym-* @deprecated trỏ Semantic (ratchet về 0)"]
    TS["token-values.ts + themeStore.ts\nState Runtime (Zustand) & JS Consumers (Canvas/Charts)"]
  end

  PRIM --> SEM_DARK
  PRIM --> SEM_LIGHT
  SEM_DARK --> TW
  SEM_LIGHT --> TW
  SEM_DARK --> SHADCN
  SEM_LIGHT --> SHADCN
  SEM_DARK --> COMPAT
  SEM_LIGHT --> COMPAT
  SEM_DARK --> TS
  SEM_LIGHT --> TS
```

### Nguyên tắc kiến trúc cốt lõi:
1. **Semantic là nơi duy nhất component/utility được phép tham chiếu**: Primitive chỉ phục vụ việc gán giá trị cho Semantic và cấu hình màu gốc.
2. **Cấm tuyệt đối Component-level token** (D1): Không tạo `--rogym-tone*`, `--rogym-session-*`, `--rogym-button-sweep`. Mọi component dùng chung hệ thống Semantic Tokens.
3. **Kiến trúc Dual-Theme sẵn sàng mở rộng & Chống giật giao diện (FOUT)** (D8 nâng cấp): Khai báo đối xứng 100% tokens giữa Dark và Light mode; kết hợp store runtime [themeStore.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/stores/themeStore.ts) và đoạn inline bootstrap script trong `index.html` giúp việc chuyển theme tức thì, không giật màn hình (zero FOUT).
4. **Chuẩn hóa 100% Spacing & Layout theo Tailwind** (D16): Không tạo token spacing tự chế; toàn bộ spacing vi mô và layout vĩ mô tuân thủ thang đo Tailwind tiêu chuẩn.
5. **Tiêu biến hoàn toàn thư mục `styles/components/` ở End-State**: Thư mục `styles/components/` chỉ tồn tại tạm thời trong giai đoạn chuyển tiếp (Phase 4–5). Khi hoàn thành toàn bộ kế hoạch (sau Phase 8), 100% component giao diện sẽ chuyển sang sử dụng Semantic Tailwind utility classes thông qua CVA primitives (`src/components/ui/*`), không còn bất kỳ token hay class CSS màu riêng lẻ nào trong `styles/components/`. Toàn bộ thư mục `styles/components/` sẽ được xóa bỏ sạch sẽ.

---

## 2. Cấu trúc Thư mục CSS: Giai đoạn Chuyển tiếp vs. Đích Đến Hoàn Thành

### 2.1 Cấu trúc trong giai đoạn chuyển tiếp (Phase 4 – Phase 5)
```
src/styles/
  ├── tokens/                              ← [TẦNG 1 & 2] Nguồn chân lý Design Tokens
  │   ├── primitive.css                    ← 100% 6/8-digit HEX; nguồn gốc duy nhất của mã màu thô
  │   ├── semantic.css                     ← Dual-theme: :root, [data-theme='dark'] và [data-theme='light']
  │   ├── non-color.css                    ← Typography, motion, shadow, radius, z-index (KHÔNG chứa custom spacing)
  │   ├── compat.css                       ← Alias deprecated: --rogym-* trỏ semantic (ratchet giảm dần ở Phase 5-8)
  │   ├── shadcn.css                       ← Lớp tương thích shadcn: --background, --primary, --ring... trỏ semantic
  │   └── contrast-pairs.json              ← Cặp màu (fg, bg, threshold) phục vụ audit:contrast WCAG AA
  │
  ├── base/                                ← [TẦNG NỀN TẢNG] Reset, Fonts & Typography
  │   ├── reset.css                        ← CSS reset, box-sizing, border-color: var(--border)
  │   └── typography.css                   ← Font headings, logo, text styles
  │
  ├── components/                          ← [TẦNG TẠM THỜI] 13 file CSS cũ (bọc @layer components, sẽ xóa dần)
  │   ├── auth.css, buttons.css, cards.css, date-picker.css, forms.css, layout.css, misc.css,
  │   │   notification.css, package-picker.css, sessions.css, sidebar.css, tables.css
  │   └── [Lộ trình P5]: Giải thể generated.css và migrate dần sang Tailwind utilities
  │
  ├── theme.css                            ← [CẦU NỐI TAILWIND] @theme inline phơi Semantic cho Tailwind utility
  ├── globals.css                          ← [ROOT ENTRY] Điểm import tổng hợp
  └── token-values.ts                      ← [TYPESCRIPT PROJECTION] Hình chiếu TS cho Recharts & runtime
```

### 2.2 Cấu trúc Đích Tối Thượng sau khi Hoàn thành Toàn bộ Plan (Sau Phase 8)
> **Đặc điểm kiến trúc:** **KHÔNG CÒN thư mục `components/`**, không còn `generated.css`, không còn `compat.css`. Mọi UI primitives và Business components trong `src/components/` và `src/pages/` đã được chuyển đổi hoàn toàn sang **Tailwind Semantic Utilities** kết hợp **CVA primitives** (`src/components/ui/`).
```
src/styles/
  ├── tokens/                              ← Tầng Design Tokens duy nhất
  │   ├── primitive.css                    ← 100% 6/8-digit HEX (nguồn gốc các nấc màu)
  │   ├── semantic.css                     ← Dual-theme dark/light tokens hoàn chỉnh
  │   ├── non-color.css                    ← Thang đo Typography, motion, radius, shadows, z-index
  │   ├── shadcn.css                       ← Lớp tương thích shadcn/Radix UI primitives lâu dài
  │   └── contrast-pairs.json              ← Cặp kiểm tra độ tương phản WCAG AA
  │
  ├── base/                                ← Tầng CSS nền tảng
  │   ├── reset.css                        ← Preflight và CSS reset chuẩn
  │   └── typography.css                   ← Global font declarations
  │
  ├── theme.css                            ← Tailwind v4 @theme inline kết nối Semantic Tokens
  ├── globals.css                          ← Root entry tinh gọn (chỉ còn import tokens, base, theme)
  └── token-values.ts                      ← TypeScript runtime projection duy nhất cho Canvas/Recharts
```
*(Thư mục `src/styles/components/` bị xóa sổ hoàn toàn; giảm thiểu 100% mã CSS dư thừa và trùng lặp).*

---

## 3. Quy ước Đặt tên & Tiêu chuẩn Hóa (SEM-TOKEN & D16)

### 3.1 Quy ước Semantic Token Màu sắc: `--color-<category>-<role>[-<variant>]`
- **Category chuẩn** (sinh utility Tailwind đọc tự nhiên):
  - `surface`: Nền khối, container, thẻ (`bg-surface-base`, `bg-surface-card`, `bg-surface-elevated`, `bg-surface-overlay`).
  - `fg`: Màu chữ, icon chính/phụ (`text-fg-primary`, `text-fg-secondary`, `text-fg-muted`, `text-fg-dim`, `text-fg-on-solid`).
  - `line`: Đường viền, dải ngăn cách (`border-line-subtle`, `border-line-section`, `border-line-focus`).
  - `action`: Trạng thái tương tác, nút bấm (`bg-action-primary`, `bg-action-primary-hover`).
  - `status`: Màu thông báo và trạng thái (`status-<tone>-<role>`).
  - `focus`: Vòng viền tiêu điểm truy cập (`focus-ring`).
  - `chart`: Màu biểu đồ báo cáo (`chart-1` đến `chart-5`).
- **Status Tone Enum**: `success` · `warning` · `danger` · `info` · `neutral` · `accent`.
- **Status Role**: `solid` (nền đặc), `on-solid` (chữ trên solid), `fg` (chữ/icon trên nền thường), `bg` (nền nhạt tint), `border` (viền nhạt).
- **Quy tắc cấm**:
  - Không dùng tên màu thô (`green`, `teal`, `amber`, `red`) ở tầng Semantic.
  - Không dùng category `text-*` (tránh `text-text-muted`) và `border-*` (tránh `border-border-*`).

### 3.2 Quy chuẩn 100% Spacing & Layout theo Tailwind (D16)
- **Thang đo Spacing vi mô (Padding, Margin, Gap)**:
  - Bắt buộc dùng 100% thang đo Tailwind tiêu chuẩn (bội số 4px):
    - `0.5` = 2px · `1` = 4px · `1.5` = 6px · `2` = 8px · `2.5` = 10px · `3` = 12px · `4` = 16px · `5` = 20px · `6` = 24px · `8` = 32px · `10` = 40px · `12` = 48px · `16` = 64px.
  - Cấm khai báo custom spacing token trong CSS. Cấm arbitrary pixel classes (`p-[15px]`, `m-[7px]`) qua rule `NO_MAGIC_DIMENSIONS` (`SEM-TOKEN-011`).
- **Layout vĩ mô**:
  - Container chính: Dùng `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (thay thế cho `--rogym-container-width: 1280px`).
  - Section dọc: Dùng `py-16 sm:py-24 lg:py-32` (thay thế cho `--rogym-section-padding: 128px`).
  - Dashboard content: Dùng `p-4 sm:p-6 lg:p-8` (thay thế cho `--rogym-dashboard-padding: 16px`).
  - Toàn bộ các biến layout cũ trong `tokens.css` chuyển sang alias `@deprecated` tại `tokens/non-color.css` kèm chú thích class Tailwind tương ứng.

---

## 4. Danh sách Task chi tiết

### P4-01 Chốt Hợp đồng Tên & Giá trị Semantic Tokens (Gate kỹ thuật trước khi code)
- Rà soát và hoàn thiện [Appendix A](./appendix-a-token-inventory.md) §3–§4 (bảng mapping đầy đủ giữa Token cũ → Token Semantic mới).
- **Chốt chính thức các câu hỏi mở:**
  - `OQ1`: Giữ tách biệt 2 giá trị Danger: `--color-status-danger-fg: #ff6b6b` (chữ/icon) và `--color-status-danger-solid: #ef4444` (nút/solid badge).
  - `OQ2`: Bổ sung tone `accent` (tím `#8b5cf6`) vào danh mục `status-accent-*` phục vụ các thẻ VIP/Highlight.
  - `OQ3`: Tách riêng lớp tương thích `tokens/shadcn.css` trỏ vào Semantic.
- Người dùng ký duyệt bảng tên; sau bước này, tên token trở thành giao ước bất biến (contract).

### P4-02 Phân tách `tokens.css` sang `tokens/primitive.css` & `tokens/non-color.css`
- **[NEW] `client/src/styles/tokens/primitive.css`:**
  - Chuyển toàn bộ 100% mã màu HEX hiện tại từ `tokens.css` sang file này trong khối `@layer base { :root { ... } }`.
  - Giữ nguyên các biến gốc `--rogym-*` để bảo toàn độ tương thích tuyệt đối; bổ sung các biến thang đo primitive mới `--primitive-<hue>-<step>`.
- **[NEW] `client/src/styles/tokens/non-color.css`:**
  - Chuyển toàn bộ các biến phông chữ, motion cubic-bezier, transition durations, radius, shadows, và z-index scale.
  - Đánh dấu `@deprecated` cho các biến layout vĩ mô cũ (`--rogym-container-*`, `--rogym-section-*`), ghi rõ class Tailwind thay thế tương ứng.
- **Bảo trì `tokens.css` làm Shim tổng hợp:**
  - Thay thế nội dung `tokens.css` bằng các dòng `@import` vào thư mục `tokens/`, đảm bảo các file import cũ không bị gãy:
    ```css
    @import "./tokens/primitive.css";
    @import "./tokens/semantic.css";
    @import "./tokens/non-color.css";
    @import "./tokens/compat.css";
    @import "./tokens/shadcn.css";
    ```
- **Cập nhật bài test đồng bộ [token-values.test.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/__tests__/token-values.test.ts):**
  - Cập nhật hàm đọc CSS để phân tích trực tiếp `tokens/primitive.css` và `tokens/semantic.css` thay vì quét đơn lẻ `tokens.css` rỗng, đảm bảo test suite không bị fail giả.

### P4-03a Xây dựng `tokens/semantic.css` (Kiến trúc Dual-Theme Đối xứng)
- **[NEW] `client/src/styles/tokens/semantic.css`:**
- **Khối Dark Theme (Mặc định hệ thống):**
  ```css
  :root,
  [data-theme='dark'] {
    color-scheme: dark;

    /* Surfaces */
    --color-surface-base: var(--rogym-bg-base);
    --color-surface-deep: var(--rogym-bg-deep);
    --color-surface-card: var(--rogym-bg-card);
    --color-surface-card-hover: var(--rogym-bg-card-hover);
    --color-surface-elevated: var(--rogym-bg-elevated);
    --color-surface-overlay: var(--rogym-bg-glass);

    /* Foregrounds */
    --color-fg-primary: var(--rogym-text-primary);
    --color-fg-secondary: var(--rogym-text-secondary);
    --color-fg-muted: var(--rogym-text-muted);
    --color-fg-dim: var(--rogym-text-dim);
    --color-fg-faint: var(--rogym-text-faint);
    --color-fg-on-solid: #ffffff;

    /* Lines & Borders */
    --color-line-subtle: var(--rogym-border-subtle);
    --color-line-section: var(--rogym-border-section);
    --color-line-focus: var(--rogym-teal);

    /* Actions */
    --color-action-primary: var(--rogym-green);
    --color-action-primary-hover: var(--rogym-green-hover);
    --color-action-accent: var(--rogym-teal);

    /* Status: Success */
    --color-status-success-solid: var(--rogym-green);
    --color-status-success-on-solid: var(--rogym-green-dark);
    --color-status-success-fg: var(--rogym-green);
    --color-status-success-bg: var(--rogym-green-soft);
    --color-status-success-border: var(--rogym-green-soft-border);

    /* Status: Warning / Danger / Info / Neutral / Accent */
    /* ... khai báo chi tiết theo Appendix A ... */
  }
  ```
- **Khối Light Theme (Chuẩn bị sẵn sàng):**
  ```css
  [data-theme='light'] {
    color-scheme: light;

    /* Surfaces Light */
    --color-surface-base: #f8fafc;
    --color-surface-deep: #f1f5f9;
    --color-surface-card: #ffffff;
    --color-surface-card-hover: #f1f5f9;
    --color-surface-elevated: #ffffff;
    --color-surface-overlay: #ffffffeb;

    /* Foregrounds Light */
    --color-fg-primary: #0f172a;
    --color-fg-secondary: #334155;
    --color-fg-muted: #64748b;
    --color-fg-dim: #94a3b8;
    --color-fg-faint: #cbd5e1;
    --color-fg-on-solid: #ffffff;

    /* Lines & Borders Light */
    --color-line-subtle: #e2e8f0;
    --color-line-section: #cbd5e1;
    --color-line-focus: #0d9488;

    /* Actions Light */
    --color-action-primary: #059669;
    --color-action-primary-hover: #047857;
    --color-action-accent: #0d9488;

    /* Status Light đối xứng đầy đủ */
    /* ... */
  }
  ```
- **Nguyên tắc độ chính xác Oracle:** Mọi computed value ở theme Dark bắt buộc phải khớp 100% với giá trị HEX cũ của RoGym.

### P4-03b Xây dựng State Runtime Theme Management (`themeStore.ts`)
- **[NEW] `client/src/stores/themeStore.ts`:**
  - Khởi tạo store bằng Zustand kết hợp middleware `persist` (`localStorage` key: `'rogym-theme'`).
  - Hỗ trợ 3 chế độ: `'dark' | 'light' | 'system'`.
  - Tự động áp dụng và đồng bộ thuộc tính `data-theme` trên thẻ gốc `<html>`:
    ```ts
    export function applyTheme(theme: 'dark' | 'light' | 'system') {
      const resolved =
        theme === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : theme
      document.documentElement.setAttribute('data-theme', resolved)
      document.documentElement.style.colorScheme = resolved
    }
    ```
  - Cung cấp hook `useTheme()` với các action: `theme`, `resolvedTheme`, `setTheme()`, `toggleTheme()`.
  - **Cơ chế chống giật màn hình (Zero FOUT):** Bổ sung đoạn script đồng bộ siêu nhẹ vào `<head>` của `client/index.html` (chạy trước khi React và CSS bundle nạp):
    ```html
    <script>
      (function () {
        try {
          var stored = localStorage.getItem('rogym-theme');
          var theme = stored ? JSON.parse(stored).state.theme : 'dark';
          var resolved = theme === 'system'
            ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
            : (theme || 'dark');
          document.documentElement.setAttribute('data-theme', resolved);
          document.documentElement.style.colorScheme = resolved;
        } catch (e) {
          document.documentElement.setAttribute('data-theme', 'dark');
        }
      })();
    </script>
    ```


### P4-04 Cấu hình `theme.css` phơi Semantic Tokens cho Tailwind v4
- Cập nhật `client/src/styles/theme.css`:
  - Sử dụng directive `@theme inline` để định nghĩa toàn bộ utility Semantic cho Tailwind v4:
    ```css
    @theme inline {
      /* Semantic Surface Utilities */
      --color-surface-base: var(--color-surface-base);
      --color-surface-deep: var(--color-surface-deep);
      --color-surface-card: var(--color-surface-card);
      --color-surface-card-hover: var(--color-surface-card-hover);
      --color-surface-elevated: var(--color-surface-elevated);
      --color-surface-overlay: var(--color-surface-overlay);

      /* Semantic Foreground Utilities */
      --color-fg-primary: var(--color-fg-primary);
      --color-fg-secondary: var(--color-fg-secondary);
      --color-fg-muted: var(--color-fg-muted);
      --color-fg-dim: var(--color-fg-dim);
      --color-fg-faint: var(--color-fg-faint);
      --color-fg-on-solid: var(--color-fg-on-solid);

      /* Semantic Line / Action / Status Utilities */
      --color-line-subtle: var(--color-line-subtle);
      --color-line-section: var(--color-line-section);
      --color-line-focus: var(--color-line-focus);
      --color-action-primary: var(--color-action-primary);
      --color-action-primary-hover: var(--color-action-primary-hover);
      --color-action-accent: var(--color-action-accent);
      --color-status-success-solid: var(--color-status-success-solid);
      --color-status-success-on-solid: var(--color-status-success-on-solid);
      --color-status-success-fg: var(--color-status-success-fg);
      --color-status-success-bg: var(--color-status-success-bg);
      --color-status-success-border: var(--color-status-success-border);
      /* ... đầy đủ toàn bộ bảng semantic ... */

      /* Giữ nguyên cầu nối tương thích cũ rogym.* cho tới Phase 5 */
      --color-rogym-green: var(--rogym-green);
      /* ... */
    }
    ```
  - **Cơ chế chống vòng lặp (Circular Dependency Guard):** Từ khóa `inline` trong `@theme inline` đảm bảo Tailwind v4 **không** tự động sinh lại `:root { --color-surface-card: ... }` (vốn gây lỗi vòng lặp `var(--x): var(--x)` trong CSS), mà chỉ sinh ra các utility class tương ứng (`.bg-surface-card { background-color: var(--color-surface-card); }`).

### P4-05a Xây dựng `tokens/compat.css` (Lớp tương thích Deprecated có thời hạn)
- **[NEW] `client/src/styles/tokens/compat.css`:**
  - Biến đổi toàn bộ các biến `--rogym-*` cũ thành alias trỏ vào các Semantic Tokens tương ứng:
    ```css
    @layer base {
      :root {
        /* Backgrounds deprecated aliases */
        --rogym-bg-base: var(--color-surface-base); /* @deprecated -> surface-base */
        --rogym-bg-card: var(--color-surface-card); /* @deprecated -> surface-card */
        --rogym-bg-card-hover: var(--color-surface-card-hover); /* @deprecated -> surface-card-hover */
        --rogym-bg-elevated: var(--color-surface-elevated); /* @deprecated -> surface-elevated */

        /* Text deprecated aliases */
        --rogym-text-primary: var(--color-fg-primary); /* @deprecated -> fg-primary */
        --rogym-text-secondary: var(--color-fg-secondary); /* @deprecated -> fg-secondary */
        --rogym-text-muted: var(--color-fg-muted); /* @deprecated -> fg-muted */

        /* Borders deprecated aliases */
        --rogym-border-subtle: var(--color-line-subtle); /* @deprecated -> line-subtle */
        --rogym-border-teal-focus: var(--color-line-focus); /* @deprecated -> line-focus */
        /* ... */
      }
    }
    ```
  - Mỗi dòng alias **bắt buộc** phải có chú thích `/* @deprecated -> <semantic-name> */` để script đếm ratchet tự động nhận diện.

### P4-05b Xây dựng `tokens/shadcn.css` (Lớp tương thích Thư viện UI lâu dài)
- **[NEW] `client/src/styles/tokens/shadcn.css`:**
  - Tách toàn bộ 28 biến CSS của shadcn / Radix UI sang file độc lập này và ánh xạ trực tiếp vào Semantic Tokens:
    ```css
    @layer base {
      :root {
        --background: var(--color-surface-base);
        --foreground: var(--color-fg-primary);
        --card: var(--color-surface-card);
        --card-foreground: var(--color-fg-primary);
        --popover: var(--color-surface-elevated);
        --popover-foreground: var(--color-fg-primary);
        --primary: var(--color-action-primary);
        --primary-foreground: var(--color-status-success-on-solid);
        --secondary: var(--color-surface-elevated);
        --secondary-foreground: var(--color-fg-primary);
        --muted: var(--color-surface-card);
        --muted-foreground: var(--color-fg-muted);
        --accent: var(--color-action-accent);
        --accent-foreground: var(--color-surface-base);
        --destructive: var(--color-status-danger-solid);
        --border: var(--color-line-subtle);
        --input: var(--color-line-subtle);
        --ring: var(--color-line-focus);
        --radius: 0.75rem;
        /* Sidebar tokens */
        --sidebar: var(--color-surface-card);
        --sidebar-foreground: var(--color-fg-primary);
        --sidebar-primary: var(--color-action-primary);
        --sidebar-primary-foreground: var(--color-status-success-on-solid);
        --sidebar-accent: var(--color-surface-card-hover);
        --sidebar-accent-foreground: var(--color-fg-primary);
        --sidebar-border: var(--color-line-subtle);
        --sidebar-ring: var(--color-line-focus);
      }
    }
    ```

### P4-06 Thiết lập Dữ liệu Kiểm thử Độ tương phản `contrast-pairs.json`
- **[NEW] `client/src/styles/tokens/contrast-pairs.json`:**
  - Định nghĩa danh sách các cặp tiền cảnh / hậu cảnh chuẩn WCAG AA (tối thiểu 4.5:1 cho text thường, 3.0:1 cho UI/heading lớn):
    ```json
    [
      { "fg": "fg-primary", "bg": "surface-base", "min": 4.5 },
      { "fg": "fg-secondary", "bg": "surface-base", "min": 4.5 },
      { "fg": "fg-muted", "bg": "surface-card", "min": 4.5 },
      { "fg": "status-success-on-solid", "bg": "status-success-solid", "min": 4.5 },
      { "fg": "status-danger-on-solid", "bg": "status-danger-solid", "min": 4.5 },
      { "fg": "line-focus", "bg": "surface-base", "min": 3.0 }
    ]
    ```
  - Chạy `npm run audit:contrast` đối chiếu cho cả hai chế độ **Dark** và **Light**.
  - Các cặp màu cũ vi phạm (như text alpha thấp `fg-faint`) được ghi vào báo cáo `known-failures` để xử lý ở Phase 7 (tuyệt đối không sửa màu ở Phase 4 để giữ nguyên pixel UI).

### P4-07 Xây dựng Bộ Kiểm thử Toàn diện Semantic Tokens
- **[NEW] `client/src/styles/__tests__/semantic-tokens.test.ts`:**
  - Test 1 (Tính đối xứng Dual-Theme): Mọi biến `--color-*` xuất hiện trong `:root, [data-theme='dark']` đều phải có mặt tương ứng trong `[data-theme='light']`.
  - Test 2 (Không rò rỉ HEX): Ngoại trừ `tokens/primitive.css`, không có bất kỳ file CSS nào khác trong `tokens/` chứa mã HEX trực tiếp.
  - Test 3 (Oracle Invariance & Định lượng dung sai): Mọi alias trong `compat.css` khi resolve ra computed value phải khớp 100% với snapshot baseline P0-02 (đối với các token alpha tính qua `color-mix`, chấp nhận dung sai làm tròn kênh màu `Math.abs(computed - expected) <= 1` trên thang 0–255).
  - Test 4 (Phơi bày Tailwind đầy đủ): Mọi semantic token đều có mặt trong `theme.css` dưới directive `@theme inline`.
  - Test 5 (Kiểm tra cách ly Primitive): File `compat.css` và `shadcn.css` chỉ được trỏ vào biến Semantic, không được trỏ tắt vào Primitive.

### P4-08 Xây dựng Công cụ Báo cáo Ratchet Token Deprecated
- **[NEW] `client/scripts/audit/deprecated-tokens.mjs`:**
  - Đọc danh sách token `@deprecated` từ `tokens/compat.css`.
  - Quét toàn bộ `src/**/*.{css,tsx}` để thống kê số lượng sử dụng của từng token theo từng file.
  - Xuất báo cáo chi tiết: `docs/VI/semantic-design/reports/deprecated-tokens-baseline.md`.
  - Bổ sung lệnh vào `package.json`: `"audit:deprecated": "node scripts/audit/deprecated-tokens.mjs"`.

### P4-09 Đồng bộ `token-values.ts`, Audit Rules & Tài liệu Kiến trúc
- **Cập nhật [token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts):**
  - Giữ nguyên 100% các key cũ trong `TOKEN_COLORS` (`green`, `bgCard`, `textPrimary`...) đánh dấu `@deprecated` trỏ vào giá trị Semantic tương ứng để không làm gãy các biểu đồ Recharts hiện hữu trong `RevenuePage.tsx` và `EmployeePerformanceReportPage.tsx`.
  - Bổ sung cấu trúc chuẩn ngữ nghĩa `SEMANTIC_TOKEN_COLORS`:
    ```ts
    export const SEMANTIC_TOKEN_COLORS = {
      surfaceCard: 'var(--color-surface-card)',
      surfaceBase: 'var(--color-surface-base)',
      fgPrimary: 'var(--color-fg-primary)',
      fgMuted: 'var(--color-fg-muted)',
      statusSuccessFg: 'var(--color-status-success-fg)',
      statusDangerSolid: 'var(--color-status-danger-solid)',
      actionPrimary: 'var(--color-action-primary)',
      chart1: 'var(--color-chart-1)',
      // ...
    } as const
    ```
  - Cập nhật hàm `getTokenColor(key)` hỗ trợ truy vấn cả hai bộ key (legacy và semantic).
- **Cập nhật Rule Audit:**
  - Cập nhật rule `HEX_COLOR_ONLY_IN_CSS`: Cho phép cú pháp `color-mix` và `var()` trong `src/styles/tokens/semantic.css`.
  - Đổi nhãn quy tắc `SEM-TOKEN-008` (Dual-theme semantic tokens) từ `Planned` sang `Audited`.


---

## 5. Definition of Done (Điều kiện hoàn thành Phase 4)
- [ ] Tách thành công thư mục `client/src/styles/tokens/` gồm 5 file CSS chuẩn (`primitive.css`, `semantic.css`, `non-color.css`, `compat.css`, `shadcn.css`).
- [ ] Khối semantic dual-theme đối xứng 100% giữa dark và light; có đầy đủ `contrast-pairs.json`.
- [ ] State runtime [themeStore.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/stores/themeStore.ts) được khởi tạo hoàn chỉnh (Zustand persist + sync DOM `data-theme`).
- [ ] Quy chuẩn Spacing & Layout 100% Tailwind được áp dụng; các token layout cũ được gắn `@deprecated`.
- [ ] Token Oracle test P0-02 pass 100% không lệch 1 giá trị HEX nào so với baseline.
- [ ] Test suite mới `semantic-tokens.test.ts` pass 100%.
- [ ] Script `audit:deprecated` sinh báo cáo baseline số liệu thành công.
- [ ] Không có bất kỳ file TSX hay `components/*.css` nào bị chỉnh sửa giao diện.
- [ ] Toàn bộ chuỗi lệnh kiểm thử `type-check`, `lint`, `test`, `build`, `audit:strict` đều đạt PASS.

---

## 6. Quy trình Kiểm thử & Xác minh (Verify)
```bash
cd client

# 1. Kiểm tra toàn bộ test suites và Token Oracle
npm test
npx vitest run src/styles/__tests__

# 2. Chạy audit kiểm tra tương phản và token deprecated
npm run audit:contrast
npm run audit:deprecated

# 3. Kiểm tra toàn diện hệ thống mã nguồn
npm run type-check
npm run lint
npm run build
npm run audit:strict

# 4. Kiểm tra thủ công tính năng Dual-Theme trên DevTools
# Mở trình duyệt, inspect thẻ <html> và gán thuộc tính: document.documentElement.setAttribute('data-theme', 'light')
# Kỳ vọng: Các biến --color-surface-* và --color-fg-* tự động chuyển sang bảng màu sáng; giao diện không phát sinh lỗi CSS.
```

---

## 7. Kế hoạch Phục hồi Sự cố (Rollback Plan)
Vì Phase 4 chỉ thao tác nội bộ trong thư mục `src/styles/tokens/` và không sửa đổi giao diện TSX:
1. Nếu phát sinh lỗi trong quá trình thực hiện nhánh:
   ```bash
   git checkout HEAD -- client/src/styles/
   git clean -fd client/src/styles/tokens/
   ```
2. Khôi phục lại file gốc [tokens.css](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/tokens.css) từ commit của Gate 3.

---

## 8. Bảng Quản trị Rủi ro
| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| Lệch giá trị màu làm vỡ Oracle P0-02 | **Cao** | Lấy 100% mã HEX gốc đưa vào `primitive.css`; test snapshot P0-02 kiểm tra tự động trước khi merge. |
| Vòng lặp tự tham chiếu trong `@theme inline` | **Cao** | Sử dụng directive `@theme inline` chuẩn Tailwind v4 để chỉ tạo utility class, không tái phát sinh custom property ở root. |
| Bảng màu Light theme chưa tối ưu độ tương phản | **Trung bình** | Sử dụng công cụ `audit:contrast` và ghi nhận `known-failures` vào báo cáo; tinh chỉnh thị giác sẽ thực hiện ở Phase 7. |
| Gãy bài test đồng bộ `token-values.test.ts` | **Trung bình** | Cập nhật hàm phân tích của test để đọc đồng thời cả `primitive.css` và `semantic.css` ngay tại Task P4-02. |
| Xung đột tên lớp `text-muted` và màu Tailwind | **Thấp** | Toàn bộ tiền tố text semantic sử dụng định dạng `--color-fg-*` (`text-fg-muted`). |

---

## 9. Tiêu chuẩn Nghiệm thu Gate Review (Gate 4)
Để vượt qua Gate 4 và chuyển sang Phase 5, cần được người dùng phê duyệt theo **5 Tiêu chí Gate Review chuẩn mở rộng** và các sản phẩm nghiệm thu đặc thù:

1. **Clean Working Tree & Code Quality**: `git status` sạch sẽ, không có file thừa; code format chuẩn Prettier, 0 debug log (`STD-CLEAN-001`).
2. **TypeScript & Build Budget**: `npm run type-check` và `npm run build` thành công 100% không có lỗi type; Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
3. **Test Suites & Oracle**:
   - `npm test` pass 100%.
   - Bài test Oracle snapshot giữ nguyên 100% giá trị so với baseline Phase 0.
   - Test suite `src/styles/__tests__/semantic-tokens.test.ts` đạt PASS.
4. **Audit Conventions**: `npm run audit:strict` không phát sinh lỗi vi phạm mới so với baseline.
5. **Visual Smoke & 12 DoD Verification**: Kiểm tra nhanh 5 màn hình chính xác nhận giao diện không bị lệch 1 pixel; đối soát đạt 12 Tiêu chí Vàng DoD từ Chuyên đề 07.
6. **Nghiệm thu Sản phẩm Đầu ra Đặc thù**:
   - Bảng hợp đồng Semantic Tokens được phê duyệt.
   - Báo cáo `audit:contrast` cho cả 2 theme được lưu vết (đạt WCAG AA).
   - Báo cáo kiểm kê `audit:deprecated` được ghi nhận vào [progress.md](./progress.md).
   - Module [themeStore.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/stores/themeStore.ts) hoạt động trơn tru trong DevTools (Zustand runtime state).

> **Chuyển Phase**: Sau khi Gate 4 được duyệt, người dùng tự tạo commit và bắt đầu chuyển sang **Phase 5: Di chuyển CSS & Token theo từng Module Nghiệp vụ**.

