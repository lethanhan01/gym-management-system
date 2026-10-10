# KẾ HOẠCH NÂNG CẤP TOÀN DIỆN QUY CHUẨN FRONTEND (COMPREHENSIVE CONVENTIONS UPGRADE PLAN)

> **Mã kế hoạch:** `ROGYM-PLAN-CONV-2026-V1`  
> **Phiên bản:** `1.2.0-ENTERPRISE-WATER-TIGHT` (Đã chuẩn hóa toàn diện qua đợt phản biện kiến trúc /grill-me)  
> **Người khởi tạo:** RoGym Core Architecture & Pair Programming Agent  
> **Mục tiêu chiến lược:** Nâng cấp toàn diện và chặt chẽ các quy chuẩn frontend RoGym (cấm triệt để mã màu thô JSX, loại bỏ magic values, nâng cao tính dễ đọc, khả năng bảo trì, hệ thống công cụ kiểm toán tĩnh có Baseline Snapshot Per-Rule Per-File, Context-Aware Filter bảo toàn số dòng, và quản trị ngoại lệ có cấu trúc) trước khi nghiệm thu hoàn tất hệ thống.  
> **Tài liệu nền tảng:** [docs/VI/frontend-conventions-implementation-plan.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/frontend-conventions-implementation-plan.md)  
> **Trạng thái codebase hiện tại:** Commit `6a612d8` (Giữ nguyên toàn bộ mã nguồn hiện tại, không revert).  

---

## 1. BỐI CẢNH, TỰ ĐÁNH GIÁ & ĐỘNG LỰC NÂNG CẤP

### 1.1. Hiện trạng Codebase & Nợ Kỹ Thuật Hiện Hữu
Trong các đợt phát triển vừa qua, RoGym đã thiết lập nền tảng quy chuẩn với 16 rules kiểm toán tĩnh và các tài liệu kiến trúc. Tuy nhiên, việc rà soát thực tế (`node client/scripts/audit-conventions.mjs --summary`) cho thấy:
1. **Nợ kỹ thuật hiện hữu (345 ERRORS):**
   - `NO_RAW_INTERACTIVE_ELEMENTS`: 246 vị trí dùng thẻ `<button>`, `<a>`, `<form>` trần trong `src/pages/`.
   - `NO_RAW_COLORS_IN_JSX`: 98 vị trí còn chứa mã màu hardcode hoặc arbitrary classes trong JSX.
   - `NO_DANGEROUS_HTML`: 1 vị trí.
   - Cùng 2,619 WARNINGS (trong đó 2,533 vị trí thẻ non-semantic `div`/`span`).
2. **Nguy cơ nghẽn tiến độ nếu áp dụng `--strict` kiểu truyền thống:** Nếu chạy `audit:strict` ngay mà không có cơ chế chặn dòng (ratchet), toàn bộ pipeline CI/CD sẽ bị chặn đứng bởi 345 lỗi cũ.
3. **Cần Nguồn Chân Lý JS cho Màu Sắc:** [client/src/styles/tokens.css](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/tokens.css) đã chuẩn 100% HEX, nhưng [client/src/styles/token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts) mới chỉ chứa 7 mã màu cơ bản cho biểu đồ, cần mở rộng đầy đủ và có unit test tự động đối chiếu để triệt tiêu nguy cơ lệch màu (drift).
4. **Cơ Chế Ngoại Lệ Cũ Thiếu Chặt Chẽ:** Các comment ngoại lệ legacy dạng chuỗi lỏng lẻo (`exception-nonsemantic`, `exception-color`, `exception-style`, `exception-svg`) không chỉ định rõ rule nào được miễn trừ, dễ gây lạm dụng và làm mất tác dụng bảo vệ của công cụ kiểm toán.

### 1.2. Mục Tiêu Cốt Lõi Của Kế Hoạch 1.2.0
- Xây dựng bản thiết kế chuẩn mực bao gồm **4 Trụ Cột Doanh Nghiệp**:
  1. **Anti-Magic Values & Design System Hardening:** Đồng bộ 100% token JS, unit test chống lệch màu, đóng gói `<Icon>` primitive type-safe tree-shakeable, cấm magic dimensions, chuẩn hóa thang 5 tầng z-index, transitions và shadows.
  2. **JSX Readability & Component Craftsmanship:** Giới hạn file `.tsx` <= 250 dòng (WARNING), cấm falsy leakage `length &&` (WARNING), cấm arbitrary pixel dimensions `w-[327px]` (WARNING), chuẩn hóa độ sâu JSX <= 4, prop drilling <= 2, naming symmetry và ARIA keyboard navigation.
  3. **Clean Architecture, Separation of Concerns & Maintainability:** Pure render, immutability, 100% API qua Service Layer, Query Key Factory tập trung tại `src/lib/query-keys.ts` bao phủ 10 domain cốt lõi, co-location Error Boundaries và Skeletons.
  4. **Enterprise Tooling, Baseline Snapshot & Exemption Governance:** Context-aware filter với cơ chế Line-preserving Masking (0% false positives, 100% bảo toàn số dòng), Baseline Snapshot theo từng file và từng rule ID (Per-Rule, Per-File Boy Scout Rule), chuyển đổi toàn diện sang comment có cấu trúc `rogym-convention-exempt: RULE_ID [Lý do]`, và đồng bộ hóa cả các scripts xác minh hiện có (`verify-batch-2.mjs`, `verify-batch-3.mjs`).
- Thiết lập lộ trình thực thi tối ưu: **Phase A (Nền tảng Token & Icon) -> Phase C (Nâng cấp Tooling & Sinh Baseline) -> Phase B (Đồng bộ Tài liệu & Verify Scripts) -> Phase D (Kiểm thử Toàn diện & Gate Nghiệm thu)**.

---

## 2. KHUNG 4 TRỤ CỘT QUY CHUẨN TOÀN DIỆN (THE 4 PILLARS)

```mermaid
flowchart TD
    subgraph P1 ["Trụ Cột 1: Anti-Magic Values & Design System"]
        M1["token-values.ts đồng bộ 100% tokens.css"]
        M2["Unit test tự động đọc tokens.css đối chiếu 1:1 token-values.ts"]
        M3["Icon.tsx Primitive Type-safe, Tree-shakeable, ARIA default"]
        M4["Thang 5 Tầng Z-Index (z-0, z-10, z-20, z-50, z-100)"]
    end

    subgraph P2 ["Trụ Cột 2: Readability & Craftsmanship"]
        R1["NO_MAGIC_DIMENSIONS: Cấm arbitrary pixel [\\d+px] (WARNING)"]
        R2["NO_FALSY_LEAKAGE: Cấm \\w+\\.length && (WARNING)"]
        R3["FILE_SIZE_LIMIT: File .tsx <= 250 dòng vật lý (WARNING)"]
        R4["Nesting depth <= 4, Prop drilling <= 2, Naming Symmetry (Docs)"]
    end

    subgraph P3 ["Trụ Cột 3: Clean Architecture & Maintainability"]
        A1["Pure Render & Immutability trong Function Component"]
        A2["100% API qua Service Layer (Rules 14, 15 hiện có)"]
        A3["TanStack Query Key Factory tại src/lib/query-keys.ts (10 Domains)"]
        A4["Co-location Error Boundaries & Skeleton Loading"]
    end

    subgraph P4 ["Trụ Cột 4: Tooling, Baseline & Governance"]
        T1["Context-Aware Filter với Line-preserving Masking"]
        T2["Baseline Snapshot Per-Rule Per-File + Boy Scout Rule Chặt Chẽ"]
        T3["Cú pháp rogym-convention-exempt: RULE_ID [Lý do] có cấu trúc"]
        T4["Đồng bộ verify-batch-2, verify-batch-3 & Roadmap ESLint RFC"]
    end

    P1 --- P2
    P2 --- P3
    P3 --- P4
```

---

### TRỤ CỘT 1: ANTI-MAGIC VALUES & DESIGN SYSTEM HARDENING

#### 1.1. Cấm Triệt Để Mã Màu Thô trong JSX & Chuẩn Hóa JS Tokens
- **Ràng buộc:** Cấm tuyệt đối `#RGB`, `#RRGGBB`, `#RRGGBBAA`, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `color-mix()` trong Tailwind classes, inline `style`, hoặc component props.
- **Nguồn Chân Lý Duy Nhất (Single Source of Truth):**
  Mở rộng và chuẩn hóa trực tiếp [client/src/styles/token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts), đồng bộ 100% mã HEX từ [client/src/styles/tokens.css](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/tokens.css):
  ```typescript
  // src/styles/token-values.ts
  /**
   * token-values.ts — Nguồn chân lý giá trị màu CSS variables cho JS consumers (Recharts, Canvas).
   * ⚠️ KEEP IN SYNC WITH tokens.css
   */
  export const TOKEN_COLORS = {
    // Brand
    green: '#06c384',           // --rogym-green
    greenHover: '#08d891',      // --rogym-green-hover
    teal: '#42e09e',            // --rogym-teal
    greenDark: '#00492f',       // --rogym-green-dark
    greenDeeper: '#003d28',     // --rogym-green-deeper

    // Backgrounds
    bgBase: '#080e0b',          // --rogym-bg-base
    bgDeep: '#030907',          // --rogym-bg-deep
    bgDeepAlt: '#040d08',       // --rogym-bg-deep-alt
    bgCard: '#0f1c16',          // --rogym-bg-card
    bgCardHover: '#132218',     // --rogym-bg-card-hover
    bgCardDarker: '#0b1610',    // --rogym-bg-card-darker
    bgElevated: '#1a2520',      // --rogym-bg-elevated
    bgElevatedGreen: '#1a3326', // --rogym-bg-elevated-green
    bgLight: '#ffffff',         // --rogym-bg-light
    bgGlass: '#0c1611d1',       // --rogym-bg-glass

    // Text
    textPrimary: '#ffffff',     // --rogym-text-primary
    textSecondary: '#bbcabf',   // --rogym-text-secondary
    textMuted: '#8ab89c',       // --rogym-text-muted
    textDim: '#ffffff73',       // --rogym-text-dim
    textFaint: '#ffffff40',     // --rogym-text-faint
    textOnLight: '#0a0f0e',     // --rogym-text-on-light
    textOnLightMuted: '#00000080', // --rogym-text-on-light-muted
    error: '#ff6b6b',           // --rogym-error

    // Borders
    borderSubtle: '#ffffff12',  // --rogym-border-subtle
    borderSection: '#ffffff0a', // --rogym-border-section
    borderWhiteDim: '#ffffff1a',// --rogym-border-white-dim
    borderWhiteButton: '#ffffff73', // --rogym-border-white-button
    borderWhiteHover: '#ffffff',// --rogym-border-white-hover
    borderTealDim: '#42e09e1a', // --rogym-border-teal-dim
    borderTealHover: '#42e09e66'// --rogym-border-teal-hover
  } as const

  export const ROGYM_THEME_TOKENS = TOKEN_COLORS
  export type TokenColorKey = keyof typeof TOKEN_COLORS

  export function getTokenColor(key: TokenColorKey): string {
    return TOKEN_COLORS[key]
  }
  ```
- **Automated Drift Prevention Test:**
  Tạo unit test `client/src/styles/__tests__/token-values.test.ts` tự động đọc file `tokens.css`, trích xuất các biến `--rogym-*` và đối chiếu giá trị HEX với từng key tương ứng trong `TOKEN_COLORS`. Bất kỳ sự sai lệch nào sẽ làm thất bại test suite ngay lập tức.

#### 1.2. Đóng Gói UI Primitive `Icon.tsx` Chuẩn Doanh Nghiệp
Xây dựng component `client/src/components/ui/Icon.tsx`:
- **Kiến trúc Type-safe, Tree-shakeable:**
  Nhận trực tiếp Lucide icon component làm prop để Vite và Rollup loại bỏ code thừa (tree-shaking) tối đa:
  ```tsx
  import React from 'react'
  import type { LucideIcon, LucideProps } from 'lucide-react'

  export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  export type IconTone = 'primary' | 'muted' | 'dim' | 'teal' | 'error' | 'inherit'

  export interface IconProps extends Omit<LucideProps, 'size'> {
    icon: LucideIcon
    size?: IconSize | number
    tone?: IconTone
    label?: string
  }

  const SIZE_MAP: Record<IconSize, number> = {
    xs: 14,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
  }

  const TONE_CLASSES: Record<IconTone, string> = {
    primary: 'text-primary',
    muted: 'text-muted-foreground',
    dim: 'text-dim',
    teal: 'text-accent',
    error: 'text-destructive',
    inherit: '',
  }

  export const Icon: React.FC<IconProps> = ({
    icon: Component,
    size = 'md',
    tone = 'inherit',
    label,
    className = '',
    ...rest
  }) => {
    const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size]
    const toneClass = TONE_CLASSES[tone]

    return (
      <Component
        size={pixelSize}
        className={`${toneClass} ${className}`.trim()}
        aria-hidden={label ? undefined : 'true'}
        aria-label={label}
        {...rest}
      />
    )
  }

  Icon.displayName = 'Icon'
  ```
- **Quy chuẩn sử dụng trên Pages:**
  - Được phép import trực tiếp icon component từ `lucide-react` (ví dụ: `<CheckCircle className="w-5 h-5 text-accent" />`) hoặc sử dụng qua primitive `<Icon icon={CheckCircle} size="md" tone="teal" />`.
  - Cấm tuyệt đối nhúng thẻ `<svg>` HTML trần ngoài thư mục `ui/` và `shared/` (được giám sát bởi Rule `NO_RAW_SVG_IN_JSX`).

#### 1.3. Chuẩn Hóa 5 Tầng Z-Index Hệ Thống
Loại bỏ hoàn toàn z-index tự do (`z-[99]`, `z-[999]`, `z-[1000]`), tuân thủ nghiêm ngặt 5 tầng:
| Tầng Z-Index | Tailwind Class | Giá trị CSS | Phạm vi áp dụng UI |
| :--- | :--- | :--- | :--- |
| **Tầng 0 (Base)** | `z-0` | `0` | Nội dung văn bản, thẻ card, danh sách, bố cục nền tảng cơ bản. |
| **Tầng 1 (Sticky)** | `z-10` | `10` | Sticky navigation bar, floating action buttons, sub-headers. |
| **Tầng 2 (Dropdown)** | `z-20` | `20` | Menu dropdown, popovers, autocomplete overlays, datepicker popup. |
| **Tầng 3 (Modal)** | `z-50` | `50` | Modals, dialogs, drawers, bottom sheets, full-screen backdrops. |
| **Tầng 4 (Notification)**| `z-100` | `100` | Global toasts, instant notifications, top-level system tooltips. |

#### 1.4. Chuẩn Hóa Transitions & Elevation Shadows
- Cấm custom arbitrary duration `duration-[350ms]`: Bắt buộc dùng Design Scale: `duration-150` (micro), `duration-200` (standard), `duration-300` (large modal/sheet).
- Cấm arbitrary box-shadow: Sử dụng `shadow-sm`, `shadow-md`, `shadow-lg` hoặc utility tokens RoGym (`shadow-primary`, `shadow-card`, `shadow-glass`).

---

### TRỤ CỘT 2: JSX READABILITY & COMPONENT CRAFTSMANSHIP

#### 2.1. Phân Định 2 Tầng Thực Thi: Script Tự Động vs Quy Chuẩn Tài Liệu
- **Tầng 1 - Script Kiểm Toán Tự Động (`audit-conventions.mjs`):** Bổ sung 3 rules kiểm toán mới ở cấp độ **WARNING**:
  1. `NO_MAGIC_DIMENSIONS`: Bắt lỗi hardcode arbitrary pixel dimensions.
  2. `NO_FALSY_LEAKAGE`: Bắt lỗi conditional rendering gây in ký tự `0` ra giao diện.
  3. `FILE_SIZE_LIMIT`: Bắt lỗi file `.tsx` vượt quá 250 dòng vật lý.
- **Tầng 2 - Quy Chuẩn Kiến Trúc & Review Mã Nguồn (Đưa vào `03-coding-standards.md`):**
  1. **JSX Nesting Depth:** Độ sâu lồng tối đa **4 levels**. Tránh hiện tượng kim tự tháp JSX.
  2. **Prop Drilling:** Tối đa **2 cấp độ**. Vượt quá 2 cấp độ bắt buộc sử dụng Zustand Store hoặc Compound Component Context.
  3. **Naming Symmetry & Strict Props:** Quy tắc đối xứng `onEvent` / `handleEvent` và boolean dạng khẳng định.
  4. **ARIA & Keyboard Navigation:** Tiêu chuẩn tương tác phím cho custom widgets.

#### 2.2. Đặc Tả Chi Tiết 3 Rules Mới Trong Script Kiểm Toán
1. **Rule `NO_MAGIC_DIMENSIONS` (Cấp độ WARNING):**
   - **Mục tiêu:** Loại bỏ việc tùy tiện hardcode pixel trong Tailwind arbitrary classes.
   - **Mẫu Regex kiểm tra:**
     ```javascript
     /(?:^|\s)(?:-)?(?:w|h|min-w|min-h|max-w|max-h|p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|top|bottom|left|right)-\[\d+px\]/
     ```
   - **Ngoại lệ hợp lệ:**
     - Cho phép đơn vị tương đối: `w-[50%]`, `max-w-[80vw]`, `h-[100dvh]`.
     - Cho phép CSS variables: `w-[var(--sidebar-width)]`, `top-[var(--header-height)]`.
     - Primitives trong `src/components/ui/` hoặc charts có comment ngoại lệ: `{/* rogym-convention-exempt: NO_MAGIC_DIMENSIONS [Lý do] */}`.
2. **Rule `NO_FALSY_LEAKAGE` (Cấp độ WARNING):**
   - **Mục tiêu:** Ngăn chặn lỗi hiển thị số `0` khi biến length có giá trị 0 trong React JSX.
   - **Mẫu Regex kiểm tra:**
     ```javascript
     /(?<![><!=])\b\w+\.length\s*&&(?!&)/
     ```
   - **Cách viết chuẩn hóa:**
     ```tsx
     // ❌ Vi phạm
     {items.length && <List items={items} />}

     // ✅ Chuẩn mực RoGym
     {items.length > 0 ? <List items={items} /> : null}
     // hoặc
     {Boolean(items.length) && <List items={items} />}
     ```
3. **Rule `FILE_SIZE_LIMIT` (Cấp độ WARNING):**
   - **Mục tiêu:** Cảnh báo các component phình to, vi phạm Single Responsibility Principle.
   - **Tiêu chí:** Tổng số dòng vật lý của file `.tsx` (`lines.length > 250`).
   - **Bộ lọc:** Chỉ áp dụng cho `.tsx`, tự động bỏ qua các file test (`*.test.tsx`, `*.spec.tsx`).
   - **Quản lý qua Baseline:** Ghi nhận vào `audit-baseline.json` để thống kê và định hướng tái cấu trúc từng bước mà không làm gãy pipeline.

---

### TRỤ CỘT 3: CLEAN ARCHITECTURE, SEPARATION OF CONCERNS & MAINTAINABILITY

#### 3.1. Nguyên Tắc Pure Render & Immutability
- Thân hàm component (body function) phải là Pure Function: cùng props và state phải trả về cùng kết quả JSX.
- Cấm side-effects trực tiếp trong thân hàm render: không gọi API, không mutate DOM, không ghi analytics ngoài `useEffect` hoặc event handlers.
- Tuyệt đối không mutate state trực tiếp (`list.push()`, `items.sort()`). Bắt buộc dùng cú pháp immutable (`[...list, item]`, `[...items].sort()`).

#### 3.2. Trừu Tượng Hóa Toàn Diện Service Layer
- Cấm gọi trực tiếp `fetch()` hoặc `axios.get()` trong components hoặc custom hooks UI.
- 100% network calls phải nằm trong `src/services/*.service.ts`.
- Được giám sát chặt chẽ bởi Rule 14 `NO_HARDCODED_API_URL` và Rule 15 `NO_EFFECT_FETCH`.

#### 3.3. Centralized TanStack Query Key Factory Pattern (10 Domains Cốt Lõi)
Mở rộng [client/src/lib/query-keys.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/lib/query-keys.ts) trở thành Nguồn Chân Lý Duy Nhất quản lý khóa truy vấn:
```typescript
// src/lib/query-keys.ts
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
} as const
```

#### 3.4. Co-location: Error Boundaries & Skeleton Loading
Mỗi feature page hoặc widget phức tạp phải đi kèm:
- Skeleton tương ứng (`<FeatureSkeleton />`) tái tạo khung hình chính xác để giảm thiểu Cumulative Layout Shift (CLS).
- Fallback UI với khả năng retry khi query thất bại.

---

### TRỤ CỘT 4: ENTERPRISE TOOLING, BASELINE SNAPSHOT & EXEMPTION GOVERNANCE

#### 4.1. Bộ Lọc Ngữ Cảnh Bảo Toàn Số Dòng (Line-preserving Masking)
Để đạt hiệu năng quét <200ms trên 360+ files mà không phụ thuộc thư viện AST bên ngoài:
1. **Masking Block Comments:** Trước khi phân tích, thay thế toàn bộ ký tự bên trong các khối `/* ... */` và `{/* ... */}` bằng khoảng trắng, nhưng **giữ nguyên toàn bộ ký tự xuống dòng `\n`**. Kỹ thuật này đảm bảo 100% số thứ tự dòng (line numbers) khớp hoàn toàn với mã nguồn thực tế.
2. **Loại Trừ Comment Dòng Đơn:** Bỏ qua nội dung sau `//` trên từng dòng code TypeScript/JavaScript.
3. **Phân Tách Thuộc Tính Thẻ JSX vs Text Children:** Đối với rule quét màu (`NO_RAW_COLORS_IN_JSX`), script chỉ quét nội dung bên trong tag opening attributes (`<Tag attribute="...">`), hoàn toàn bỏ qua các chuỗi văn bản thuần nằm giữa cặp thẻ đóng mở (`<p>Văn bản chứa #fff</p>`).

#### 4.2. Cơ Chế Baseline Snapshot & Boy Scout Rule (Per-Rule, Per-File)
- **Cấu Trúc File Snapshot (`client/scripts/audit-baseline.json`):**
  Lưu trữ số lỗi chi tiết cho từng file và từng rule ID:
  ```json
  {
    "src/pages/member/workout/MyPlanPage.tsx": {
      "NO_RAW_COLORS_IN_JSX": 4,
      "NO_RAW_INTERACTIVE_ELEMENTS": 2
    },
    "src/layouts/DashboardLayout.tsx": {
      "NO_RAW_COLORS_IN_JSX": 2
    }
  }
  ```
- **Thuật Toán Kiểm Tra Khi Chạy `audit:strict`:**
  - **File mới (không có trong baseline):** Bắt buộc số lượng vi phạm cấp ERROR bằng **0**. Nếu phát hiện bất kỳ lỗi ERROR nào -> Báo cáo chi tiết và thoát với Exit Code 1.
  - **File cũ trong baseline (Boy Scout Rule Chặt Chẽ):** Đối với từng Rule ID:
    $$\text{current}[file][rule] \le \text{baseline}[file][rule]$$
    Nếu có bất kỳ Rule nào có số lỗi tăng lên, hoặc xuất hiện Rule ERROR mới chưa từng có trong file đó -> Báo cáo chi tiết độ lệch và thoát với Exit Code 1.
  - **Cấp độ WARNING:** Được ghi nhận vào baseline để theo dõi thống kê tăng/giảm trong summary report mà không chặn build.
  - **Xử lý thiếu file baseline:** Nếu chạy `--strict` mà file `audit-baseline.json` không tồn tại, script sẽ dừng lại với thông báo hướng dẫn rõ ràng: `Chạy lệnh npm run audit:baseline để khởi tạo file snapshot`.
- **Hỗ Trợ CLI Commands:**
  - `node scripts/audit-conventions.mjs --generate-baseline`: Quét toàn codebase và sinh mới file snapshot.
  - `node scripts/audit-conventions.mjs --update-baseline`: Cập nhật lại snapshot sau khi hoàn tất refactor giảm nợ kỹ thuật.

#### 4.3. Quản Trị Ngoại Lệ Chuẩn Doanh Nghiệp (Structured Exemption Governance)
- **Cú Pháp Bắt Buộc:**
  - Trong JSX/TSX: `{/* rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể] */}`
  - Trong TS/JS/CSS: `// rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể]`
  - Hỗ trợ nhiều rules cách nhau bởi dấu phẩy: `{/* rogym-convention-exempt: NO_RAW_INTERACTIVE_ELEMENTS, NO_NONSEMANTIC_TAGS [Custom wrapper] */}`
  - **Bắt buộc phải có lý do kỹ thuật trong ngoặc vuông `[...]`**.
- **Phạm Vi Áp Dụng:** Comment ngoại lệ có hiệu lực cho dòng hiện tại hoặc 1 dòng ngay tiếp theo.
- **Khớp Chính Xác Rule ID:** Chỉ miễn trừ duy nhất rule được chỉ định; các vi phạm khác trên cùng một dòng vẫn bị bắt bình thường.
- **Đồng Bộ Hóa Toàn Diện Công Cụ:** Cập nhật script `audit-conventions.mjs`, `verify-batch-2.mjs`, `verify-batch-3.mjs` và các file `docs/*.md` để chấp nhận cú pháp mới, đảm bảo toàn bộ hệ thống kiểm tra đều PASS 100%.

#### 4.4. Định Hướng Dài Hạn (RFC: Internal ESLint Plugin Roadmap)
Lập kế hoạch chuyển giao các quy chuẩn phân tích AST sâu (JSX Depth, Prop Drilling, Pure Render, Naming Symmetry) vào cấu hình `@typescript-eslint` có sẵn trong dự án ở các giai đoạn sau.

---

## 3. LỘ TRÌNH TRIỂN KHAI 4 PHASES ĐÃ TỐI ƯU HÓA

```mermaid
gantt
    title Lộ trình Triển khai Chuẩn Hóa Conventions RoGym (V1.2.0)
    dateFormat  YYYY-MM-DD
    section Phase A: Tokens JS & Foundation
    Mở rộng src/styles/token-values.ts & helpers        :a1, 2026-10-12, 1d
    Đóng gói Icon Primitive src/components/ui/Icon      :a2, after a1, 1d
    Mở rộng src/lib/query-keys.ts (10 Domains)          :a3, after a2, 1d
    Unit tests cho token-values, Icon & query-keys      :a4, after a3, 1d
    section Phase C: Tooling & Baseline
    Nâng cấp audit-conventions.mjs & Line-masking Filter:c1, after a4, 1d
    Bổ sung 3 rules mới: FILE_SIZE, DIMENSIONS, FALSY   :c2, after c1, 1d
    Cơ chế Baseline Snapshot Per-Rule Per-File          :c3, after c2, 1d
    Cấu trúc rogym-convention-exempt & đồng bộ verify 2/3:c4, after c3, 1d
    Sinh file audit-baseline.json & test audit:strict   :c5, after c4, 1d
    section Phase B: Hệ Thống Tài Liệu
    Cập nhật docs/03, docs/06 với 4 trụ cột             :b1, after c5, 1d
    Đồng bộ FRONTEND_CONVENTIONS, AGENTS, SKILL         :b2, after b1, 1d
    section Phase D: Kiểm Thử & Nghiệm Thu
    Chạy 93 test suites (>= 471 tests) & type-check     :d1, after b2, 1d
    Chạy verify:batch-1 và verify:batch-3               :d2, after d1, 1d
    Chạy audit:strict xác nhận 100% PASS                :d3, after d2, 1d
    Nghiệm thu toàn diện trước khi mở Batch 4           :d4, after d3, 1d
```

### Chi Tiết Từng Phase:

#### Phase A: Xây Dựng Nền Tảng Tokens JS, Icon Primitive & Query Keys
- **Công việc A.1:** Mở rộng [client/src/styles/token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts), đồng bộ 100% bảng màu từ [tokens.css](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/tokens.css), export `TOKEN_COLORS`, `ROGYM_THEME_TOKENS` và hàm `getTokenColor()`.
- **Công việc A.2:** Xây dựng component tiện ích `client/src/components/ui/Icon.tsx` (chuẩn type-safe, tree-shakeable, hỗ trợ size/tone, ARIA accessibility).
- **Công việc A.3:** Mở rộng [client/src/lib/query-keys.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/lib/query-keys.ts) bao phủ 10 domains cốt lõi.
- **Công việc A.4:** Bổ sung unit tests cho `token-values.ts` (test đối chiếu trực tiếp với `tokens.css` để chống drift) và `Icon.tsx`.

#### Phase C: Nâng Cấp Bộ Máy Kiểm Toán Tĩnh, Baseline Engine & Di Chuyển Ngoại Lệ
*(Thực hiện trước Phase B để có công cụ đo đạc thực tế ngay lập tức)*
- **Công việc C.1:** Nâng cấp [client/scripts/audit-conventions.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/audit-conventions.mjs): tích hợp Context-Aware Filter với cơ chế Line-preserving Masking (bảo toàn số dòng, loại bỏ text children trong JSX).
- **Công việc C.2:** Bổ sung 3 rules mới cấp độ **WARNING**: `NO_MAGIC_DIMENSIONS`, `NO_FALSY_LEAKAGE`, `FILE_SIZE_LIMIT`.
- **Công việc C.3:** Tích hợp cơ chế ghi chú ngoại lệ có cấu trúc `rogym-convention-exempt: RULE_ID [Lý do]`; hỗ trợ danh sách rule phân tách bằng dấu phẩy; kiểm tra khớp chính xác Rule ID.
- **Công việc C.4:** Cập nhật script `client/scripts/verify-batch-2.mjs` và `client/scripts/verify-batch-3.mjs` hỗ trợ song song cú pháp ngoại lệ mới để đảm bảo các verify script hiện hữu không bị gãy.
- **Công việc C.5:** Tích hợp tính năng Baseline Snapshot Per-Rule Per-File (`--generate-baseline`, `--update-baseline` và tự động đọc `audit-baseline.json` khi chạy `--strict`). Sinh file snapshot lưu nợ kỹ thuật hiện hữu (345 ERRORS).
- **Công việc C.6:** Cập nhật lệnh npm `"audit:baseline": "node scripts/audit-conventions.mjs --generate-baseline"` trong `client/package.json`.

#### Phase B: Đồng Bộ & Nâng Cấp Hệ Thống Tài Liệu Chuyên Sâu
- **Công việc B.1:** Cập nhật [client/docs/03-coding-standards.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/03-coding-standards.md) tích hợp đầy đủ các chỉ số định lượng: file size <= 250 dòng, depth <= 4, prop drilling <= 2, pure render, naming symmetry, ARIA keyboard navigation, và bảng 19 rules kiểm toán.
- **Công việc B.2:** Cập nhật [client/docs/06-styling-and-design-tokens.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/06-styling-and-design-tokens.md) bổ sung hướng dẫn chi tiết cách dùng `token-values.ts` cho biểu đồ, bảng 5 tầng z-index và cách dùng component `<Icon>`.
- **Công việc B.3:** Đồng bộ hóa vào [client/FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md), [client/AGENTS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/AGENTS.md) và [.agents/skills/rogym-frontend-conventions/SKILL.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.agents/skills/rogym-frontend-conventions/SKILL.md).

#### Phase D: Kiểm Thử Toàn Diện & Nghiệm Thu Sẵn Sàng cho Batch 4
- **Công việc D.1:** Chạy toàn bộ 93 test suites (`npm --prefix client test`) đảm bảo tối thiểu 471 unit tests đều vượt qua thành công, không có bất kỳ regression nào.
- **Công việc D.2:** Chạy `npm --prefix client run type-check` đảm bảo 0 lỗi TypeScript.
- **Công việc D.3:** Chạy `npm --prefix client run audit:strict` xác nhận đạt 100% PASS dựa trên baseline snapshot.
- **Công việc D.4:** Chạy `npm --prefix client run verify:batch-1` và `npm --prefix client run verify:batch-3` xác nhận 100% PASS.
- **Công việc D.5:** Trình duyệt báo cáo nghiệm thu hoàn tất nâng cấp convention với User. Sau khi User phê duyệt, chính thức mở cổng chuyển sang **Batch 4** (Đồng bộ 6 tài liệu hiện hữu).

---

## 4. TIÊU CHÍ NGHIỆM THU CHI TIẾT (DEFINITION OF DONE - DOD)

Một bước công việc chỉ được xem là hoàn tất khi thỏa mãn đầy đủ **8 Tiêu Chí Nghiệm Thu Khắt Khe**:
1. **Tính Nhất Quán Về Mã Màu:** 100% mã màu trong CSS là HEX; 100% mã màu trong React JSX/TSX sử dụng semantic tokens hoặc qua `token-values.ts` (đối với chart/canvas); unit test đối chiếu `token-values.ts` và `tokens.css` đạt PASS 100%.
2. **Không False Positive Nhờ Line-preserving Masking:** Script audit không bắt nhầm các đoạn comment hoặc text hiển thị bình thường của người dùng, bảo toàn 100% chỉ số dòng vật lý khi báo cáo vi phạm.
3. **Cơ Chế Baseline Hoạt Động Hoàn Hảo (Per-Rule, Per-File):** Lệnh `npm --prefix client run audit:strict` vượt qua thành công (Exit Code 0). Bất kỳ file mới nào chứa lỗi cấp ERROR đều bị chặn ngay lập tức. Bất kỳ file cũ nào có số lỗi ERROR của một rule cụ thể tăng lên đều bị chặn với thông báo rõ ràng.
4. **Ngoại Lệ Chuẩn Hóa Có Cấu Trúc:** Toàn bộ các comment ngoại lệ trong codebase đều tuân thủ cấu trúc `{/* rogym-convention-exempt: RULE_ID [Lý do] */}` với lý do kỹ thuật rõ ràng; khớp chính xác Rule ID.
5. **Bảo Vệ Tính Ổn Định Tuyệt Đối:** Không làm thay đổi hay gây lỗi logic cho các trang nghiệp vụ hiện hữu (`Gate 6`).
6. **Hệ Thống Kiểm Thử & Type Hoàn Hảo:** 100% Unit Tests (tối thiểu 471 tests) vượt qua thành công; TypeScript biên dịch không có lỗi (`tsc --noEmit` -> 0 errors).
7. **Toàn Bộ Bộ Script Xác Minh Đều PASS:** Cả `npm --prefix client run verify:batch-1` và `npm --prefix client run verify:batch-3` đều đạt kết quả PASS (0 lỗi vi phạm).
8. **Tài Liệu Liền Mạch & Đồng Bộ:** Mọi liên kết chéo (relative links) trong tài liệu đều hợp lệ, trỏ đúng địa chỉ thực tế và hướng dẫn chi tiết theo đúng mô hình Progressive Disclosure.
