# KẾ HOẠCH NÂNG CẤP TOÀN DIỆN QUY CHUẨN FRONTEND (COMPREHENSIVE CONVENTIONS UPGRADE PLAN)

> **Mã kế hoạch:** `ROGYM-PLAN-CONV-2026-V1`  
> **Phiên bản:** `1.0.0-ENTERPRISE`  
> **Người khởi tạo:** RoGym Core Architecture & Pair Programming Agent  
> **Mục tiêu chiến lược:** Nâng cấp toàn diện các quy chuẩn frontend RoGym (cấm triệt để mã màu thô JSX, loại bỏ magic values, nâng cao tính dễ đọc, khả năng bảo trì và hệ thống công cụ kiểm toán tĩnh) trước khi nghiệm thu hoàn tất hệ thống.  
> **Tài liệu nền tảng:** [docs/VI/frontend-conventions-implementation-plan.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/frontend-conventions-implementation-plan.md)  
> **Trạng thái codebase hiện tại:** Commit `6a612d8` (Giữ nguyên toàn bộ mã nguồn hiện tại, không revert).  

---

## 1. BỐI CẢNH, TỰ ĐÁNH GIÁ & ĐỘNG LỰC NÂNG CẤP

### 1.1. Hiện trạng sau đợt cập nhật nhanh (Self-Assessment)
Trong các bước vừa qua, chúng ta đã bổ sung nguyên tắc cấm mã màu thô trong JSX và đưa vào 4 nguyên tắc clean code cùng script audit 16 rules. Tuy nhiên, việc triển khai này mang tính giải pháp nhanh (quick patch) và bộc lộ các hạn chế kiến trúc:
1. **Thiếu giải pháp chuẩn cho Edge Cases:** Cấm mã màu trong JSX nhưng chưa có cơ chế token hóa cho các thư viện biểu đồ (Charts/Canvas như Recharts) vốn bắt buộc nhận mã màu chuỗi JS.
2. **Kiểm tra dựa trên Regex chưa tối ưu:** Script audit regex dễ gặp tình huống bắt nhầm (false positives) trong các khối comment hoặc văn bản thông thường, đồng thời chưa có cơ chế baseline để quản lý nợ kỹ thuật tồn đọng trong `pages/`.
3. **Quy tắc Clean Code chưa đủ tính định lượng:** Các nguyên tắc về kích thước file, độ sâu lồng JSX, thuần khiết trong render, đặt tên (naming symmetry), và xử lý ARIA/Keyboard navigation chưa được chuẩn hóa thành các chỉ số cụ thể để lập trình viên và AI Agent dễ dàng tuân thủ.
4. **Quy trình review chưa chặt chẽ:** Cần tách bạch rõ ràng giữa giai đoạn **Lập kế hoạch & Thống nhất thiết kế** với giai đoạn **Triển khai mã nguồn** để đảm bảo tính tối ưu và toàn diện.

### 1.2. Mục tiêu cốt lõi của Kế hoạch này
- Xây dựng một bản thiết kế chuẩn mực bao gồm **4 Trụ Cột Doanh Nghiệp**:
  1. **Anti-Magic Values & Design System Hardening** (Mã màu, kích thước, z-index, transitions, shadows).
  2. **JSX Readability & Component Craftsmanship** (Định lượng kích thước, độ sâu JSX, boolean rendering, ARIA/Keyboard).
  3. **Clean Architecture, Separation of Concerns & Maintainability** (Pure render, service layer, query key factory, custom hooks).
  4. **Enterprise Tooling, Baseline Snapshot & Exemption Governance** (Bộ lọc ngữ cảnh, baseline nợ cũ, boy scout rule, định hướng ESLint).
- Cung cấp lộ trình hành động tuần tự (Phases A -> D) cho session kế tiếp với các tiêu chí nghiệm thu (DoD) khắt khe.

---

## 2. KHUNG 4 TRỤ CỘT QUY CHUẨN TOÀN DIỆN (THE 4 PILLARS)

```mermaid
flowchart TD
    subgraph P1 ["Trụ Cột 1: Anti-Magic Values"]
        M1["Cấm màu thô JSX + theme-tokens.ts"]
        M2["Cấm Magic Dimensions & Spacing"]
        M3["Chuẩn hóa 5 Tầng Z-Index"]
        M4["Chuẩn hóa Transitions & Shadows"]
    end

    subgraph P2 ["Trụ Cột 2: Readability & Craftsmanship"]
        R1["Định lượng: File <= 250 dòng, Depth <= 4"]
        R2["Cấm Falsy Leakage trong JSX"]
        R3["Naming Symmetry & Strict Props"]
        R4["ARIA & Keyboard Navigation Bắt Buộc"]
    end

    subgraph P3 ["Trụ Cột 3: Clean Architecture & Maintainability"]
        A1["Pure Render (Cấm Side-Effects khi render)"]
        A2["100% API qua Service Layer (Cấm inline fetch)"]
        A3["TanStack Query Key Factory Pattern"]
        A4["Error & Skeleton Boundaries Co-location"]
    end

    subgraph P4 ["Trụ Cột 4: Tooling & Governance"]
        T1["Audit Engine với Context-Aware Filter"]
        T2["Baseline Snapshot cho Nợ Kỹ Thuật"]
        T3["Cú pháp Exemption có Cấu trúc"]
        T4["RFC: Internal ESLint Plugin Roadmap"]
    end

    P1 --- P2
    P2 --- P3
    P3 --- P4
```

---

### TRỤ CỘT 1: ANTI-MAGIC VALUES & DESIGN SYSTEM HARDENING

#### 1.1. Cấm Triệt Để Mã Màu Thô trong JSX & Giải Pháp Theme Tokens JS
- **Ràng buộc:** Cấm tuyệt đối `#RGB`, `#RRGGBB`, `#RRGGBBAA`, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `color-mix()` trong Tailwind classes, inline `style`, hoặc component props.
- **Giải pháp cho Charts/Canvas:**
  Tạo module tập trung [client/src/lib/theme-tokens.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/lib/theme-tokens.ts) xuất hằng số màu được đồng bộ 100% từ `tokens.css`:
  ```typescript
  // src/lib/theme-tokens.ts
  export const ROGYM_THEME_TOKENS = {
    colors: {
      primary: {
        500: '#42e09e',
        600: '#06c384',
        glow: '#42e09e2e',
      },
      surface: {
        card: '#16221c',
        subtle: '#0c1611d1',
        border: '#2a3c32',
      },
      text: {
        primary: '#ffffff',
        muted: '#ffffff73',
      },
      state: {
        danger: '#ff4d4f',
        warning: '#faad14',
        success: '#52c41a',
      }
    }
  } as const

  export function getThemeColor(path: keyof typeof ROGYM_THEME_TOKENS.colors): string { ... }
  ```
- **Cách dùng chuẩn trong Chart:**
  ```tsx
  import { ROGYM_THEME_TOKENS } from '@/lib/theme-tokens'
  <Bar dataKey="workouts" fill={ROGYM_THEME_TOKENS.colors.primary[500]} />
  ```

#### 1.2. Cấm Magic Dimensions & Spacing
- Cấm tùy tiện hardcode pixel trong Tailwind arbitrary: `w-[342px]`, `h-[77px]`, `p-[13px]`, `gap-[18px]`.
- Bắt buộc dùng Design Scale của Tailwind (`w-8`, `max-w-md`, `p-4`, `gap-3`) hoặc bố cục co giãn tự nhiên (`flex-1`, `w-full`, `grid-cols-2`).

#### 1.3. Chuẩn Hóa 5 Tầng Z-Index Hệ Thống
Loại bỏ hoàn toàn z-index tự do (`z-[99]`, `z-[999]`, `z-[1000]`), chuẩn hóa 5 tầng:
1. `z-0`: Layer nền tảng cơ bản (Mặc định).
2. `z-10`: Sticky headers, floating action bars, sub-navigations.
3. `z-20`: Dropdown menus, popovers, autocomplete overlays, datepicker.
4. `z-50`: Modals, dialogs, drawers, bottom sheets, full-screen backdrops.
5. `z-100`: Global toasts, instant notifications, top-level tooltips.

#### 1.4. Chuẩn Hóa Transitions & Elevation Shadows
- Cấm custom duration `duration-[350ms]`: Sử dụng `duration-150` (micro), `duration-200` (standard), `duration-300` (large modal).
- Cấm arbitrary box-shadow: Sử dụng `shadow-sm`, `shadow-md`, `shadow-lg` hoặc utility tokens RoGym.

---

### TRỤ CỘT 2: JSX READABILITY & COMPONENT CRAFTSMANSHIP

#### 2.1. Chỉ Số Định Lượng Codebase (Quantitative Metrics)
- **Component File Size:** Tối đa **250 dòng**. Nếu vượt quá, bắt buộc phân tách thành các presentational sub-components hoặc trích xuất custom hooks.
- **JSX Nesting Depth:** Độ sâu thụt lề JSX tối đa **4 levels**. Tránh hiện tượng "Kim tự tháp JSX".
- **Prop Drilling:** Tối đa **2 cấp độ**. Nếu dữ liệu truyền sâu hơn 2 cấp, sử dụng Zustand Store hoặc Compound Component Context.

#### 2.2. Cấm Falsy Leakage trong Conditional Rendering
- **Lỗi phổ biến:** `{count && <Badge>{count}</Badge>}` -> Khi `count === 0`, React sẽ in ký tự `0` ra giao diện người dùng.
- **Chuẩn hóa bắt buộc:** Sử dụng toán tử 3 ngôi tường minh hoặc ép kiểu boolean rõ ràng:
  ```tsx
  // ❌ DON'T
  {items.length && <List items={items} />}

  // ✅ DO
  {items.length > 0 ? <List items={items} /> : null}
  // hoặc
  {Boolean(items.length) && <List items={items} />}
  ```

#### 2.3. Quy Chuẩn Naming Symmetry & Strict Props
- **Event Props vs Handlers:**
  - Props truyền vào component con: Luôn bắt đầu bằng `on` (`onSelect`, `onSubmit`, `onClose`).
  - Hàm xử lý nội bộ trong component: Luôn bắt đầu bằng `handle` (`handleSelect`, `handleSubmit`, `handleClose`).
- **Boolean Props:**
  - Luôn ở thể khẳng định: `isLoading`, `isEnabled`, `isOpen` (Cấm `isNotActive`, `disableAutoSubmit={false}`).
  - Hỗ trợ cú pháp shorthand: `<Button loading />` thay vì `<Button loading={true} />`.

#### 2.4. Tiêu Chuẩn Bắt Buộc: ARIA & Keyboard Navigation cho Custom Widgets
Mọi tương tác tùy biến (không dùng thẻ form native) bắt buộc phải:
- Hỗ trợ đầy đủ `onKeyDown` (tối thiểu phím `Enter` và `Space`).
- Khai báo rõ ràng ARIA roles & states: `role="button"`, `tabIndex={0}`, `aria-expanded`, `aria-haspopup`, `aria-controls`.

---

### TRỤ CỘT 3: CLEAN ARCHITECTURE, SEPARATION OF CONCERNS & MAINTAINABILITY

#### 3.1. Nguyên Tắc Pure Render (Tính Thuần Khiết)
- Thân hàm component (body function) phải là Pure Function đối với cùng một bộ props & state.
- Cấm tuyệt đối:
  - Khởi tạo side-effects (gọi API, ghi log analytics, thay đổi DOM trực tiếp) ngoài `useEffect` hoặc event handlers.
  - Mutate trực tiếp biến state hoặc mảng dữ liệu (`data.sort()`, `list.push()`). Bắt buộc dùng immutable patterns (`[...list, item]`, `[...data].sort()`).

#### 3.2. Trừu Tượng Hóa Toàn Diện Service Layer
- Cấm tuyệt đối viết `fetch(...)` hoặc `axios.get(...)` trong các component hoặc custom hooks.
- 100% network calls phải được định nghĩa trong `src/services/*.service.ts`.
- Mọi endpoint URL phải được quản lý tập trung trong file constants hoặc service methods.

#### 3.3. Centralized Query Key Factory Pattern
- Quản lý toàn bộ khóa truy vấn của TanStack Query qua một đối tượng nhà máy tập trung, tránh rủi ro invalidation nhầm do typo:
  ```typescript
  // src/hooks/queries/queryKeys.ts
  export const queryKeys = {
    members: {
      all: ['members'] as const,
      lists: () => [...queryKeys.members.all, 'list'] as const,
      list: (filters: MemberFilters) => [...queryKeys.members.lists(), filters] as const,
      detail: (id: number) => [...queryKeys.members.all, 'detail', id] as const,
    },
    packages: { ... }
  }
  ```

#### 3.4. Co-location: Error Boundaries & Skeleton Loading
- Mỗi feature view hoặc dynamic widget phức tạp phải cung cấp kèm theo:
  - Component Skeleton trạng thái chờ tải (`<MemberProfileSkeleton />`).
  - Fallback UI khi gặp lỗi mạng/dữ liệu với nút bấm thử lại (`RetryButton`).

---

### TRỤ CỘT 4: ENTERPRISE TOOLING, BASELINE SNAPSHOT & EXEMPTION GOVERNANCE

#### 4.1. Tối Ưu Script Kiểm Toán Tĩnh (Context-Aware Filter)
Nâng cấp [client/scripts/audit-conventions.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/audit-conventions.mjs):
- Loại bỏ tự động các khối comment (`/* ... */`, `// ...`, `{/* ... */}`) và text thuần túy trước khi quét regex, giảm thiểu triệt để tình trạng false positive.
- Giữ nguyên kiến trúc **Node.js thuần (0 external dependencies)** để đảm bảo tốc độ thực thi siêu tốc (<150ms).

#### 4.2. Cơ Chế Baseline Snapshot & Boy Scout Rule
- **Baseline Snapshot File (`client/scripts/audit-baseline.json`):**
  Lưu trữ danh sách các vi phạm kỹ thuật tồn đọng của mã nguồn cũ (98 lỗi màu trong `pages/`, các thẻ native cũ).
- **Quy tắc Kiểm tra:**
  - **Code mới / File mới tạo:** Bắt buộc số lượng vi phạm mới bằng **0** (Exit code 1 nếu vi phạm).
  - **File cũ được sửa:** Áp dụng **Boy Scout Rule** — số lượng vi phạm chỉ được phép giảm đi hoặc giữ nguyên, không được phép tăng thêm.

#### 4.3. Cú Pháp Exemption Chuẩn Doanh Nghiệp Có Cấu Trúc
Để bỏ qua một vi phạm hợp lệ (ví dụ: bọc thẻ native trong thư viện UI primitive), lập trình viên phải ghi chú theo định dạng:
```tsx
{/* rogym-convention-exempt: NO_RAW_COLORS_IN_JSX [Lý do: Tích hợp với Canvas engine bên thứ ba] */}
```
Script audit sẽ phân tích cú pháp, ghi nhận lý do và bỏ qua vi phạm đó.

#### 4.4. Định Hướng Dài Hạn (RFC: Internal ESLint Plugin)
Lập kế hoạch dài hạn để chuyển đổi dần các rules quan trọng sang AST-based linter sử dụng cấu hình `@typescript-eslint` có sẵn trong dự án.

---

## 3. LỘ TRÌNH TRIỂN KHAI THEO 4 PHASES (EXECUTION ROADMAP CHO SESSION SAU)

```mermaid
gantt
    title Lộ trình Triển khai Toàn diện Conventions
    dateFormat  YYYY-MM-DD
    section Phase A: Tokens & JS Foundation
    Xây dựng module theme-tokens.ts & helpers       :a1, 2026-10-12, 1d
    Đóng gói Icon Primitive & Registry              :a2, after a1, 1d
    section Phase B: Hệ thống Tài liệu
    Cập nhật docs/01 đến docs/07 với 4 trụ cột      :b1, after a2, 2d
    Đồng bộ FRONTEND_CONVENTIONS, AGENTS, SKILL     :b2, after b1, 1d
    section Phase C: Nâng cấp Tooling
    Nâng cấp audit-conventions.mjs & Context Filter :c1, after b2, 1d
    Sinh file audit-baseline.json & Exemption Parser:c2, after c1, 1d
    section Phase D: Kiểm Thử & Nghiệm Thu
    Chạy bộ test suite & xác nhận 0 regression      :d1, after c2, 1d
    Nghiệm thu toàn diện trước khi mở Batch 4        :d2, after d1, 1d
```

### Chi Tiết Từng Phase:

#### Phase A: Xây dựng Nền tảng Tokens JS & Helper Utilities
- **Công việc A.1:** Tạo file `client/src/lib/theme-tokens.ts` chứa đầy đủ bảng màu từ `tokens.css` và hàm `getThemeColor()`.
- **Công việc A.2:** Bổ sung unit tests cho `theme-tokens.ts` trong `client/src/lib/theme-tokens.test.ts`.
- **Công việc A.3:** Chuẩn hóa primitive `Icon` và tài liệu hóa danh mục icons chuẩn từ `lucide-react`.

#### Phase B: Đồng Bộ & Nâng Cấp Hệ Thống Tài Liệu Chuyên Sâu
- **Công việc B.1:** Cập nhật [client/docs/03-coding-standards.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/03-coding-standards.md) tích hợp đầy đủ các chỉ số định lượng (File <= 250 dòng, depth <= 4, pure render, naming symmetry, ARIA).
- **Công việc B.2:** Cập nhật [client/docs/06-styling-and-design-tokens.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/06-styling-and-design-tokens.md) bổ sung hướng dẫn chi tiết cách dùng `theme-tokens.ts` cho biểu đồ và 5 tầng z-index.
- **Công việc B.3:** Đồng bộ hóa vào [client/FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md), [client/AGENTS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/AGENTS.md) và [.agents/skills/rogym-frontend-conventions/SKILL.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.agents/skills/rogym-frontend-conventions/SKILL.md).

#### Phase C: Nâng Cấp Bộ Máy Kiểm Toán Tĩnh & Baseline Engine
- **Công việc C.1:** Nâng cấp [client/scripts/audit-conventions.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/audit-conventions.mjs): bổ sung bộ lọc loại bỏ comment/plain text để triệt tiêu false positive.
- **Công việc C.2:** Thêm tính năng Baseline Snapshot (`--generate-baseline` và `--baseline=scripts/audit-baseline.json`).
- **Công việc C.3:** Hỗ trợ cú pháp ghi chú ngoại lệ có cấu trúc (`rogym-convention-exempt`).
- **Công việc C.4:** Thêm lệnh npm `"audit:strict"` áp dụng kiểm tra nghiêm ngặt với baseline trong CI.

#### Phase D: Kiểm Thử Toàn Diện & Nghiệm Thu Sẵn Sàng cho Batch 4
- **Công việc D.1:** Chạy toàn bộ 93 test suites (`npm test`) đảm bảo không phát sinh bất kỳ regression nào.
- **Công việc D.2:** Chạy `npm run build` đảm bảo không có lỗi TypeScript hay cú pháp đóng gói.
- **Công việc D.3:** Trình duyệt báo cáo nghiệm thu hoàn tất nâng cấp convention với User. Sau khi User phê duyệt, chính thức mở cổng chuyển sang **Batch 4** (Đồng bộ 6 tài liệu hiện hữu).

---

## 4. TIÊU CHÍ NGHIỆM THU CHI TIẾT (DEFINITION OF DONE - DOD)

Một bước công việc chỉ được xem là hoàn tất khi thỏa mãn đầy đủ các điều kiện sau:
1. **Tính Nhất Quán Về Mã Màu:** 100% mã màu trong CSS là HEX; 100% mã màu trong React JSX/TSX sử dụng semantic tokens hoặc qua `theme-tokens.ts` (đối với chart/canvas); không còn bất kỳ mã màu thô hardcode nào trong mã mới.
2. **Không False Positive:** Script audit không bắt nhầm các đoạn comment hoặc text hiển thị bình thường của người dùng.
3. **Bảo Vệ Tính Ổn Định Tuyệt Đối:** Không làm thay đổi hay gây lỗi logic cho các trang nghiệp vụ hiện hữu (`Gate 6`).
4. **Hệ Thống Kiểm Thử Hoàn Hảo:** 100% Unit Tests (tối thiểu 471 tests) vượt qua thành công; TypeScript biên dịch không có lỗi (`0 errors`).
5. **Tài Liệu Liền Mạch:** Mọi liên kết chéo (relative links) trong tài liệu đều hợp lệ, trỏ đúng địa chỉ thực tế và hướng dẫn chi tiết theo đúng mô hình Progressive Disclosure.
