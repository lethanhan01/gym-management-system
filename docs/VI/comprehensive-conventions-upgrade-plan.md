# KẾ HOẠCH NÂNG CẤP TOÀN DIỆN QUY CHUẨN FRONTEND (COMPREHENSIVE CONVENTIONS UPGRADE PLAN)

> **Mã kế hoạch:** `ROGYM-PLAN-CONV-2026-V1`  
> **Phiên bản:** `1.1.0-ENTERPRISE-REVIEWED` (Đã chuẩn hóa qua đợt phản biện kiến trúc /grill-me)  
> **Người khởi tạo:** RoGym Core Architecture & Pair Programming Agent  
> **Mục tiêu chiến lược:** Nâng cấp toàn diện các quy chuẩn frontend RoGym (cấm triệt để mã màu thô JSX, loại bỏ magic values, nâng cao tính dễ đọc, khả năng bảo trì và hệ thống công cụ kiểm toán tĩnh) trước khi nghiệm thu hoàn tất hệ thống.  
> **Tài liệu nền tảng:** [docs/VI/frontend-conventions-implementation-plan.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/frontend-conventions-implementation-plan.md)  
> **Trạng thái codebase hiện tại:** Commit `6a612d8` (Giữ nguyên toàn bộ mã nguồn hiện tại, không revert).  

---

## 1. BỐI CẢNH, TỰ ĐÁNH GIÁ & ĐỘNG LỰC NÂNG CẤP

### 1.1. Hiện trạng sau đợt cập nhật nhanh (Self-Assessment)
Trong các bước vừa qua, chúng ta đã bổ sung nguyên tắc cấm mã màu thô trong JSX và đưa vào 4 nguyên tắc clean code cùng script audit 16 rules. Tuy nhiên, việc rà soát kiến trúc cho thấy các điểm cần chuẩn hóa sâu sắc:
1. **Định hình Nguồn Chân Lý Token JS:** Hiện codebase đã có [client/src/styles/tokens.css](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/tokens.css) và bước đầu có [client/src/styles/token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts) (`TOKEN_COLORS`) cho Recharts. Cần hoàn thiện mở rộng file này thành Nguồn Chân Lý duy nhất (Single Source of Truth) đồng bộ 100% với CSS tokens, tránh tạo file trùng lặp hoặc xung đột mã màu.
2. **Kiểm tra dựa trên Regex cần Context-Aware Filter & Baseline:** Script audit regex cần bộ lọc loại trừ comment/văn bản thuần để triệt tiêu false positives, đồng thời cần cơ chế **Baseline Snapshot** và **Boy Scout Rule** theo từng file để kiểm soát 345 lỗi kỹ thuật tồn đọng trong `pages/` mà không làm nghẽn tiến độ.
3. **Phân định rõ 2 tầng thực thi (Tool-Enforced Rules vs Documented Standards):** Cần tách bạch rõ ràng giữa các quy chuẩn có thể kiểm tra tĩnh tự động (Static Audit Script) với các quy chuẩn kiến trúc chuyên sâu (JSX depth, prop drilling, pure render) được đưa vào tài liệu hướng dẫn và Roadmap ESLint AST Plugin.
4. **Chuẩn hóa Ngoại lệ Doanh nghiệp:** Chuyển đổi toàn bộ các comment ngoại lệ legacy dạng chuỗi lỏng lẻo (`exception-*`) sang định dạng có cấu trúc chặt chẽ `rogym-convention-exempt: RULE_ID [Lý do]`.

### 1.2. Mục tiêu cốt lõi của Kế hoạch này
- Xây dựng một bản thiết kế chuẩn mực bao gồm **4 Trụ Cột Doanh Nghiệp**:
  1. **Anti-Magic Values & Design System Hardening** (Đồng bộ token JS, cấm magic dimensions, 5 tầng z-index, transitions & shadows).
  2. **JSX Readability & Component Craftsmanship** (File size <= 250 dòng, chống falsy leakage, naming symmetry, ARIA/Keyboard).
  3. **Clean Architecture, Separation of Concerns & Maintainability** (Pure render, 100% API qua Service Layer, Query Key Factory tập trung tại `src/lib/query-keys.ts`, error & skeleton boundaries).
  4. **Enterprise Tooling, Baseline Snapshot & Exemption Governance** (Context-aware filter, baseline snapshot từng file, di chuyển hoàn toàn sang cấu trúc exemption mới, định hướng ESLint RFC).
- Cung cấp lộ trình hành động tuần tự (Phases A -> D) cho session kế tiếp với các tiêu chí nghiệm thu (DoD) khắt khe.

---

## 2. KHUNG 4 TRỤ CỘT QUY CHUẨN TOÀN DIỆN (THE 4 PILLARS)

```mermaid
flowchart TD
    subgraph P1 ["Trụ Cột 1: Anti-Magic Values"]
        M1["Nguồn chân lý JS: token-values.ts khớp 100% tokens.css"]
        M2["NO_MAGIC_DIMENSIONS: Cấm w-[327px]... (Audit Rule)"]
        M3["Chuẩn hóa 5 Tầng Z-Index (z-0, z-10, z-20, z-50, z-100)"]
        M4["Chuẩn hóa Transitions & Shadows (Design Scale)"]
    end

    subgraph P2 ["Trụ Cột 2: Readability & Craftsmanship"]
        R1["FILE_SIZE_LIMIT: File .tsx <= 250 dòng (Audit Rule)"]
        R2["NO_FALSY_LEAKAGE: Cấm length && (Audit Rule)"]
        R3["Độ sâu JSX <= 4, Prop drilling <= 2 (Tài liệu + ESLint RFC)"]
        R4["Naming Symmetry, Strict Props & ARIA Keyboard (Tài liệu)"]
    end

    subgraph P3 ["Trụ Cột 3: Clean Architecture & Maintainability"]
        A1["Pure Render & Immutability (Cấm side-effects khi render)"]
        A2["100% API qua Service Layer (Rules 14, 15 hiện có)"]
        A3["TanStack Query Key Factory tại src/lib/query-keys.ts"]
        A4["Error & Skeleton Boundaries Co-location"]
    end

    subgraph P4 ["Trụ Cột 4: Tooling & Governance"]
        T1["Audit Engine với Context-Aware Filter (Bỏ comment/text)"]
        T2["Baseline Snapshot theo file + Boy Scout Rule"]
        T3["Chuyển đổi 100% sang rogym-convention-exempt có cấu trúc"]
        T4["RFC: Internal ESLint Plugin Roadmap"]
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
    bgCard: '#0f1c16',          // --rogym-bg-card
    bgCardHover: '#132218',     // --rogym-bg-card-hover
    bgElevated: '#1a2520',      // --rogym-bg-elevated
    bgElevatedGreen: '#1a3326', // --rogym-bg-elevated-green
    bgGlass: '#0c1611d1',       // --rogym-bg-glass

    // Text
    textPrimary: '#ffffff',     // --rogym-text-primary
    textSecondary: '#bbcabf',   // --rogym-text-secondary
    textMuted: '#8ab89c',       // --rogym-text-muted
    textDim: '#ffffff73',       // --rogym-text-dim
    error: '#ff6b6b',           // --rogym-error

    // Borders
    borderSubtle: '#ffffff12',  // --rogym-border-subtle
    borderTealDim: '#42e09e1a', // --rogym-border-teal-dim
    borderTealHover: '#42e09e66'// --rogym-border-teal-hover
  } as const

  // Alias tương thích chuẩn doanh nghiệp
  export const ROGYM_THEME_TOKENS = TOKEN_COLORS
  export type TokenColorKey = keyof typeof TOKEN_COLORS

  export function getTokenColor(key: TokenColorKey): string {
    return TOKEN_COLORS[key]
  }
  ```
- **Cách dùng chuẩn trong Chart:**
  ```tsx
  import { TOKEN_COLORS } from '@/styles/token-values'
  <Bar dataKey="workouts" fill={TOKEN_COLORS.teal} />
  ```

#### 1.2. Cấm Magic Dimensions & Spacing (Audit Rule mới: NO_MAGIC_DIMENSIONS)
- **Ràng buộc:** Cấm tùy tiện hardcode pixel trong Tailwind arbitrary: `w-[342px]`, `h-[77px]`, `p-[13px]`, `gap-[18px]` trên các file `.tsx` ngoài thư mục primitives (`ui/`) và charts.
- **Quy chuẩn thay thế:** Bắt buộc dùng Design Scale của Tailwind (`w-8`, `max-w-md`, `p-4`, `gap-3`) hoặc bố cục co giãn tự nhiên (`flex-1`, `w-full`, `grid-cols-2`).
- **Thực thi:** Đưa vào Rule kiểm tra tự động `NO_MAGIC_DIMENSIONS` (Cấp độ **WARNING**).

#### 1.3. Chuẩn Hóa 5 Tầng Z-Index Hệ Thống
Loại bỏ hoàn toàn z-index tự do (`z-[99]`, `z-[999]`, `z-[1000]`), tuân thủ nghiêm ngặt 5 tầng:
1. `z-0`: Layer nền tảng cơ bản (Mặc định).
2. `z-10`: Sticky headers, floating action bars, sub-navigations.
3. `z-20`: Dropdown menus, popovers, autocomplete overlays, datepicker.
4. `z-50`: Modals, dialogs, drawers, bottom sheets, full-screen backdrops.
5. `z-100`: Global toasts, instant notifications, top-level tooltips.

#### 1.4. Chuẩn Hóa Transitions & Elevation Shadows
- Cấm custom duration `duration-[350ms]`: Bắt buộc dùng `duration-150` (micro), `duration-200` (standard), `duration-300` (large modal).
- Cấm arbitrary box-shadow: Sử dụng `shadow-sm`, `shadow-md`, `shadow-lg` hoặc utility tokens RoGym.

---

### TRỤ CỘT 2: JSX READABILITY & COMPONENT CRAFTSMANSHIP

#### 2.1. Phân Định 2 Tầng Thực Thi: Script Tĩnh vs Tài Liệu & ESLint RFC
Để đảm bảo script audit thực thi tin cậy, không false positives và không phụ thuộc thư viện AST cồng kềnh, quy chuẩn được phân tách minh bạch:
- **Tầng 1 - Script Tự Động (`audit-conventions.mjs`):**
  - `FILE_SIZE_LIMIT`: Cảnh báo file `.tsx` vượt quá **250 dòng** (Cấp độ **WARNING**).
  - `NO_FALSY_LEAKAGE`: Bắt lỗi falsy conditional rendering trong JSX (Cấp độ **WARNING**).
  - `NO_MAGIC_DIMENSIONS`: Bắt lỗi Tailwind arbitrary pixel dimensions (Cấp độ **WARNING**).
- **Tầng 2 - Quy chuẩn Kiến trúc & Code Review (Đưa vào `03-coding-standards.md` & ESLint AST Roadmap):**
  - **JSX Nesting Depth:** Độ sâu lồng tối đa **4 levels**. Tránh "Kim tự tháp JSX".
  - **Prop Drilling:** Tối đa **2 cấp độ**. Vượt quá 2 cấp độ bắt buộc dùng Zustand Store hoặc Compound Component Context.
  - **Naming Symmetry & Strict Props:** Quy tắc đối xứng đặt tên và boolean khẳng định.
  - **ARIA & Keyboard Navigation:** Tiêu chuẩn trợ năng cho custom widgets.

#### 2.2. Cấm Falsy Leakage trong Conditional Rendering (Audit Rule: NO_FALSY_LEAKAGE)
- **Lỗi phổ biến:** `{items.length && <List items={items} />}` -> Khi `items.length === 0`, React sẽ in ký tự `0` ra giao diện người dùng.
- **Chuẩn hóa bắt buộc:** Sử dụng toán tử 3 ngôi tường minh hoặc ép kiểu boolean rõ ràng:
  ```tsx
  // ❌ DON'T
  {items.length && <List items={items} />}

  // ✅ DO
  {items.length > 0 ? <List items={items} /> : null}
  // hoặc
  {Boolean(items.length) && <List items={items} />}
  ```

#### 2.3. Quy Chuẩn Naming Symmetry & Strict Props (Documented Standard)
- **Event Props vs Handlers:**
  - Props truyền vào component con: Luôn bắt đầu bằng `on` (`onSelect`, `onSubmit`, `onClose`).
  - Hàm xử lý nội bộ trong component: Luôn bắt đầu bằng `handle` (`handleSelect`, `handleSubmit`, `handleClose`).
- **Boolean Props:**
  - Luôn ở thể khẳng định: `isLoading`, `isEnabled`, `isOpen` (Cấm `isNotActive`, `disableAutoSubmit={false}`).
  - Hỗ trợ cú pháp shorthand: `<Button loading />` thay vì `<Button loading={true} />`.

#### 2.4. Tiêu Chuẩn Bắt Buộc: ARIA & Keyboard Navigation cho Custom Widgets
Mọi tương tác tùy biến (không dùng thẻ native có sẵn) bắt buộc phải:
- Hỗ trợ đầy đủ `onKeyDown` (tối thiểu phím `Enter` và `Space`).
- Khai báo rõ ràng ARIA roles & states: `role="button"`, `tabIndex={0}`, `aria-expanded`, `aria-haspopup`, `aria-controls`.

---

### TRỤ CỘT 3: CLEAN ARCHITECTURE, SEPARATION OF CONCERNS & MAINTAINABILITY

#### 3.1. Nguyên Tắc Pure Render & Immutability (Documented Standard)
- Thân hàm component (body function) phải là Pure Function đối với cùng một bộ props & state.
- Cấm tuyệt đối:
  - Khởi tạo side-effects (gọi API, ghi log analytics, thay đổi DOM trực tiếp) ngoài `useEffect` hoặc event handlers.
  - Mutate trực tiếp biến state hoặc mảng dữ liệu (`data.sort()`, `list.push()`). Bắt buộc dùng immutable patterns (`[...list, item]`, `[...data].sort()`).

#### 3.2. Trừu Tượng Hóa Toàn Diện Service Layer
- Cấm tuyệt đối viết `fetch(...)` hoặc `axios.get(...)` trong các component hoặc custom hooks.
- 100% network calls phải được định nghĩa trong `src/services/*.service.ts`.
- Mọi endpoint URL phải được gọi qua tầng services (đã được giám sát bởi Rule 14 `NO_HARDCODED_API_URL` và Rule 15 `NO_EFFECT_FETCH`).

#### 3.3. Centralized TanStack Query Key Factory Pattern
- Tập trung quản lý toàn bộ khóa truy vấn tại Nguồn Chân Lý duy nhất: [client/src/lib/query-keys.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/lib/query-keys.ts).
- Cấm định nghĩa khóa truy vấn tùy tiện, ad-hoc trong các hooks/pages để loại bỏ nguy cơ typo hoặc invalidation sai lệch:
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
    },
    subscription: {
      all: ['subscription'] as const,
      member: (memberId?: string) => ['subscription', 'member', memberId] as const,
    },
    // Sẽ được mở rộng cho các thực thể còn lại: members, feedback, facility...
  } as const
  ```

#### 3.4. Co-location: Error Boundaries & Skeleton Loading
- Mỗi feature view hoặc dynamic widget phức tạp phải cung cấp kèm theo:
  - Component Skeleton trạng thái chờ tải (`<MemberProfileSkeleton />`).
  - Fallback UI khi gặp lỗi mạng/dữ liệu với nút bấm thử lại (`RetryButton`).

---

### TRỤ CỘT 4: ENTERPRISE TOOLING, BASELINE SNAPSHOT & EXEMPTION GOVERNANCE

#### 4.1. Tối Ưu Script Kiểm Toán Tĩnh (Context-Aware Filter)
Nâng cấp [client/scripts/audit-conventions.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/audit-conventions.mjs):
- **Bộ lọc loại bỏ bình luận & text tĩnh:** Tự động strip các khối comment nhiều dòng (`/* ... */`, `{/* ... */}`), comment một dòng (`// ...`), và text thuần túy trước khi quét regex, đảm bảo 0% false positives.
- Giữ nguyên kiến trúc **Node.js thuần (0 external dependencies)** để tốc độ thực thi duy trì dưới 200ms trên toàn bộ hơn 360 files.

#### 4.2. Cơ Chế Baseline Snapshot & Boy Scout Rule
- **Cấu trúc Dữ liệu Baseline File (`client/scripts/audit-baseline.json`):**
  Lưu trữ số lượng vi phạm chi tiết theo từng file và từng rule ID:
  ```json
  {
    "src/pages/member/workout/MyPlanPage.tsx": {
      "NO_RAW_COLORS_IN_JSX": 4,
      "NO_RAW_INTERACTIVE_ELEMENTS": 2
    }
  }
  ```
- **Thuật toán Kiểm tra trong `--strict`:**
  - **File mới xuất hiện:** Bắt buộc số lượng vi phạm mới bằng **0** (Nếu có lỗi cấp ERROR: Thoát với Exit Code 1).
  - **File cũ trong baseline:** Áp dụng **Boy Scout Rule** — số lượng vi phạm cấp ERROR chỉ được phép giảm đi hoặc giữ nguyên. Nếu số lỗi cấp ERROR tăng lên: Báo cáo chi tiết độ lệch và thoát với Exit Code 1.
  - **Cấp độ WARNING trong baseline:** Lưu vết và hiển thị thống kê tăng/giảm mà không chặn build (trừ khi có cờ cấu hình riêng).
- **Hỗ trợ Cờ CLI:**
  - `node scripts/audit-conventions.mjs --generate-baseline`: Quét toàn bộ codebase và sinh mới file snapshot.
  - `node scripts/audit-conventions.mjs --update-baseline`: Cập nhật lại snapshot sau khi refactor giảm nợ kỹ thuật.

#### 4.3. Chuyển Đổi Hoàn Toàn Sang Cú Pháp Ngoại Lệ Chuẩn Doanh Nghiệp (Full Migration)
- **Cú pháp Bắt buộc:**
  - Trong JSX/TSX: `{/* rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể] */}`
  - Trong TS/JS/CSS: `// rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể]` hoặc `/* rogym-convention-exempt: RULE_ID [...] */`
- **Quy tắc Phạm vi Áp dụng:** Comment ngoại lệ có hiệu lực cho dòng hiện tại hoặc 1 dòng ngay tiếp theo.
- **Kế hoạch Chuyển đổi Hoàn toàn (Full Migration):**
  Trong Phase C, thực hiện di chuyển 100% các comment cũ (`exception-nonsemantic`, `exception-color`, `exception-style`, `exception-svg`) sang cú pháp chuẩn `rogym-convention-exempt`. Loại bỏ hoàn toàn cơ chế nhận diện chuỗi lỏng lẻo cũ trong script audit.

#### 4.4. Định Hướng Dài Hạn (RFC: Internal ESLint Plugin)
Lập kế hoạch chuyển giao các quy chuẩn ngữ cảnh sâu (JSX Depth, Prop Drilling, Pure Render, Naming Symmetry) sang AST-based linter nội bộ bằng cấu hình `@typescript-eslint` có sẵn trong dự án.

---

## 3. LỘ TRÌNH TRIỂN KHAI THEO 4 PHASES (EXECUTION ROADMAP)

```mermaid
gantt
    title Lộ trình Triển khai Toàn diện Conventions RoGym
    dateFormat  YYYY-MM-DD
    section Phase A: Tokens JS & Foundation
    Mở rộng src/styles/token-values.ts & helpers   :a1, 2026-10-12, 1d
    Đóng gói Icon Primitive src/components/ui/Icon  :a2, after a1, 1d
    Unit tests cho token-values & Icon              :a3, after a2, 1d
    section Phase B: Hệ Thống Tài Liệu
    Cập nhật docs/03, docs/06 với 4 trụ cột         :b1, after a3, 1d
    Đồng bộ FRONTEND_CONVENTIONS, AGENTS, SKILL     :b2, after b1, 1d
    section Phase C: Nâng Cấp Tooling & Baseline
    Nâng cấp audit-conventions.mjs & Context Filter :c1, after b2, 1d
    Bổ sung 3 rules mới: FILE_SIZE, DIMENSIONS, FALSY:c2, after c1, 1d
    Migrate 100% comment exception sang exempt chuẩn:c3, after c2, 1d
    Sinh file audit-baseline.json & cập nhật scripts:c4, after c3, 1d
    section Phase D: Kiểm Thử & Nghiệm Thu
    Chạy 93 test suites (471 tests) & type-check    :d1, after c4, 1d
    Chạy audit:strict xác nhận 0 regression         :d2, after d1, 1d
    Nghiệm thu toàn diện trước khi mở Batch 4        :d3, after d2, 1d
```

### Chi Tiết Từng Phase:

#### Phase A: Xây dựng Nền tảng Tokens JS & Helper Utilities
- **Công việc A.1:** Mở rộng [client/src/styles/token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts), đồng bộ 100% bảng màu từ [tokens.css](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/tokens.css), export `TOKEN_COLORS`, `ROGYM_THEME_TOKENS` và hàm `getTokenColor()`.
- **Công việc A.2:** Xây dựng component tiện ích `client/src/components/ui/Icon.tsx` (hỗ trợ size/tone chuẩn, render icon dynamic). Tài liệu hóa rõ: tiếp tục cho phép import icon component trực tiếp từ `lucide-react` trên pages, chỉ cấm thẻ `<svg>` HTML trần.
- **Công việc A.3:** Bổ sung unit tests cho `token-values.ts` và `Icon.tsx` đảm bảo độ phủ 100%.

#### Phase B: Đồng Bộ & Nâng Cấp Hệ Thống Tài Liệu Chuyên Sâu
- **Công việc B.1:** Cập nhật [client/docs/03-coding-standards.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/03-coding-standards.md) tích hợp đầy đủ các chỉ số định lượng (File size <= 250 dòng, depth <= 4, pure render, naming symmetry, ARIA/Keyboard).
- **Công việc B.2:** Cập nhật [client/docs/06-styling-and-design-tokens.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/06-styling-and-design-tokens.md) bổ sung hướng dẫn chi tiết cách dùng `token-values.ts` cho biểu đồ và bảng 5 tầng z-index.
- **Công việc B.3:** Đồng bộ hóa vào [client/FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md), [client/AGENTS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/AGENTS.md) và [.agents/skills/rogym-frontend-conventions/SKILL.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.agents/skills/rogym-frontend-conventions/SKILL.md).

#### Phase C: Nâng Cấp Bộ Máy Kiểm Toán Tĩnh, Baseline Engine & Di Chuyển Ngoại Lệ
- **Công việc C.1:** Nâng cấp [client/scripts/audit-conventions.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/audit-conventions.mjs): bổ sung bộ lọc Context-Aware Filter để loại bỏ triệt để comment/text thuần túy.
- **Công việc C.2:** Bổ sung 3 rules mới cấp độ **WARNING**:
  - `FILE_SIZE_LIMIT`: File `.tsx` <= 250 dòng.
  - `NO_MAGIC_DIMENSIONS`: Cấm arbitrary pixel dimensions (`w-[327px]`, `p-[19px]`).
  - `NO_FALSY_LEAKAGE`: Cấm conditional rendering `{length && <Component />}`.
- **Công việc C.3:** Hỗ trợ cú pháp ghi chú ngoại lệ có cấu trúc `rogym-convention-exempt: RULE_ID [Lý do]`. Thực hiện quét và migrate toàn bộ các comment legacy `exception-*` cũ trong toàn bộ codebase sang cú pháp mới; gỡ bỏ matcher cũ trong audit script.
- **Công việc C.4:** Tích hợp tính năng Baseline Snapshot (`--generate-baseline`, `--update-baseline` và tự động đọc `scripts/audit-baseline.json` khi chạy `--strict`). Sinh file snapshot lưu nợ kỹ thuật hiện hữu.
- **Công việc C.5:** Cập nhật lệnh npm `"audit:strict"` trong `client/package.json` kích hoạt chế độ so khớp với baseline.

#### Phase D: Kiểm Thử Toàn Diện & Nghiệm Thu Sẵn Sàng cho Batch 4
- **Công việc D.1:** Chạy toàn bộ 93 test suites (`npm --prefix client test`) đảm bảo tối thiểu 471 unit tests đều vượt qua thành công, không có bất kỳ regression nào.
- **Công việc D.2:** Chạy `npm --prefix client run type-check` (hoặc `npm --prefix client run build`) đảm bảo 0 lỗi TypeScript.
- **Công việc D.3:** Chạy `npm --prefix client run audit:strict` xác nhận đạt 100% PASS dựa trên baseline snapshot.
- **Công việc D.4:** Trình duyệt báo cáo nghiệm thu hoàn tất nâng cấp convention với User. Sau khi User phê duyệt, chính thức mở cổng chuyển sang **Batch 4** (Đồng bộ 6 tài liệu hiện hữu).

---

## 4. TIÊU CHÍ NGHIỆM THU CHI TIẾT (DEFINITION OF DONE - DOD)

Một bước công việc chỉ được xem là hoàn tất khi thỏa mãn đầy đủ các điều kiện sau:
1. **Tính Nhất Quán Về Mã Màu:** 100% mã màu trong CSS là HEX; 100% mã màu trong React JSX/TSX sử dụng semantic tokens hoặc qua `token-values.ts` (đối với chart/canvas); không còn bất kỳ mã màu thô hardcode nào trong mã mới.
2. **Không False Positive:** Script audit không bắt nhầm các đoạn comment hoặc text hiển thị bình thường của người dùng nhờ Context-Aware Filter.
3. **Cơ Chế Baseline Hoạt Động Hoàn Hảo:** Lệnh `npm --prefix client run audit:strict` vượt qua thành công (Exit Code 0). Bất kỳ file mới nào chứa lỗi cấp ERROR đều bị chặn ngay lập tức.
4. **Ngoại Lệ Chuẩn Hóa 100%:** Toàn bộ các comment ngoại lệ trong codebase đều tuân thủ cấu trúc `{/* rogym-convention-exempt: RULE_ID [Lý do] */}`.
5. **Bảo Vệ Tính Ổn Định Tuyệt Đối:** Không làm thay đổi hay gây lỗi logic cho các trang nghiệp vụ hiện hữu (`Gate 6`).
6. **Hệ Thống Kiểm Thử & Type Hoàn Hảo:** 100% Unit Tests (tối thiểu 471 tests) vượt qua thành công; TypeScript biên dịch không có lỗi (`0 errors`).
7. **Tài Liệu Liền Mạch:** Mọi liên kết chéo (relative links) trong tài liệu đều hợp lệ, trỏ đúng địa chỉ thực tế và hướng dẫn chi tiết theo đúng mô hình Progressive Disclosure.
