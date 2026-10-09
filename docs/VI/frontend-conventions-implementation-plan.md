# Kế Hoạch Triển Khai: Bộ Quy Chuẩn Lập Trình Frontend Doanh Nghiệp (RoGym Frontend Conventions Suite)

> **Dự án:** RoGym Management System  
> **Phạm vi kỹ thuật:** Frontend `client/` (React 18.3, TypeScript 5.4, Vite 5.2, Tailwind CSS 3.4, TanStack Query 5.35, Zustand 4.5, Radix UI, Vitest 2.1)  
> **Phiên bản tài liệu:** 4.0 — Bản Đặc Tả Toàn Diện Kèm Dàn Ý Chi Tiết & Kịch Bản Thực Thi (Full Specification & Execution Playbook)  
> **Ngày cập nhật:** 10/10/2026  
> **Trạng thái:** Sẵn sàng triển khai ngay tại session tiếp theo (Ready for Execution)

---

## MỤC LỤC
1. [Tổng quan, Bối cảnh & Phạm vi Dự án](#1-tổng-quan-bối-cảnh--phạm-vi-dự-án)
2. [Kiến trúc Bộ Tài liệu Quy chuẩn (Hub & Spoke Model)](#2-kiến-trúc-bộ-tài-liệu-quy-chuẩn-hub--spoke-model)
3. [Lộ trình Triển khai Chi tiết theo 6 Phase (Kèm Dàn ý & Code mẫu)](#3-lộ-trình-triển-khai-chi-tiết-theo-6-phase)
   - [Phase 1: Thiết lập Cấu trúc Thư mục & Master Portals](#phase-1-thiết-lập-cấu-trúc-thư-mục--master-portals)
   - [Phase 2: Chuyên đề Nền tảng — Kiến trúc Thư mục & Phân tầng State](#phase-2-chuyên-đề-nền-tảng--kiến-trúc-thư-mục--phân-tầng-state)
   - [Phase 3: Chuyên đề Trọng tâm — 14 Tiêu chuẩn Coding Standards Chuyên sâu](#phase-3-chuyên-đề-trọng-tâm--14-tiêu-chuẩn-coding-standards-chuyên-sâu)
   - [Phase 4: Chuyên đề Nâng cao — Design Patterns & Kiến trúc Form State](#phase-4-chuyên-đề-nâng-cao--design-patterns--kiến-trúc-form-state)
   - [Phase 5: Chuyên đề Giao diện & Đảm bảo Chất lượng (Styling, Tokens & QA)](#phase-5-chuyên-đề-giao-diện--đảm-bảo-chất-lượng-styling-tokens--qa)
   - [Phase 6: Đồng bộ Toàn diện Hệ thống Tài liệu & Nghiệm thu Chéo](#phase-6-đồng-bộ-toàn-diện-hệ-thống-tài-liệu--nghiệm-thu-chéo)
4. [Kịch bản Thực thi Từng bước Cho Session Sau (Execution Playbook)](#4-kịch-bản-thực-thi-từng-bước-cho-session-sau-execution-playbook)
5. [Ma trận Sản phẩm Đầu ra (Deliverables Matrix)](#5-ma-trận-sản-phẩm-đầu-ra-deliverables-matrix)
6. [Quy chuẩn Nghiệm thu Toàn diện (Final Acceptance Gates)](#6-quy-chuẩn-nghiệm-thu-toàn-diện-final-acceptance-gates)
7. [Chiến lược Quản trị Rủi ro & Chuyển giao Kỹ thuật](#7-chiến-lược-quản-trị-rủi-ro--chuyển-giao-kỹ-thuật)

---

## 1. TỔNG QUAN, BỐI CẢNH & PHẠM VI DỰ ÁN

### 1.1. Bối cảnh kỹ thuật hiện tại
Hệ thống Frontend `client/` của RoGym là một SPA quy mô lớn phục vụ 5 nhóm đối tượng (Admin, Owner, Staff, Trainer, Member) với:
- Hơn **30 màn hình nghiệp vụ** phân chia theo vai trò.
- Thư viện UI dùng chung phong phú: 21 core components (`src/components/ui/`), 10 shell/guard components (`src/components/shared/`), và 4 facade module (`*UI.tsx`).
- Hệ thống Design Token và CSS 3 lớp (`src/styles/`).
- Quản trị State hỗn hợp: Zustand (Auth, Session, Subscription), TanStack Query v5 (Data fetching & Caching), và React State nội bộ.

### 1.2. Vấn đề cần giải quyết
Hiện tại, dự án chưa có một bộ quy chuẩn chính thức và toàn diện được văn bản hóa về phong cách lập trình Frontend:
- Lập trình viên mới mất nhiều thời gian onboarding và dễ mắc các lỗi kinh điển: Lạm dụng `useEffect` thay vì event handlers/TanStack Query, desync state do nhân bản dữ liệu có thể tính toán được (derived state), dùng `index` làm JSX key, hoặc vi phạm tính bất biến (immutability).
- Mã nguồn giao diện có nguy cơ thiếu nhất quán: Hardcode màu hex tùy ý thay vì dùng token `--rogym-*`, bỏ quên accessibility (a11y) và các trạng thái loading/empty/error.
- Các AI coding assistant (Claude, Gemini, Cursor...) chưa có bộ luật chuẩn hóa (System Rules) để sinh mã đồng nhất với phong cách dự án.

### 1.3. Phạm vi triển khai giai đoạn này (Scope Boundary)
> [!IMPORTANT]
> - **100% Documentation Scope**: Tập trung biên soạn hoàn chỉnh, chuyên sâu bộ tài liệu quy chuẩn chuẩn doanh nghiệp gồm Master Portal [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và 8 tài liệu chuyên đề trong thư mục [`client/docs/`](../../client/docs).
> - **Đồng bộ hóa hệ thống tài liệu**: Cập nhật các tài liệu hiện có ([`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md), [`client/design.md`](../../client/design.md), [`client/QUICK_START.md`](../../client/QUICK_START.md), [`.claude/rules/ui.md`](../../.claude/rules/ui.md)).
> - **Đóng băng mã nguồn ứng dụng (Zero Code Changes)**: Hoàn toàn không sửa đổi mã nguồn TypeScript/TSX hoặc `package.json` trong giai đoạn này. Việc refactor code và cài đặt thêm tooling kiểm tra sẽ thực hiện ở các phiên làm việc kế tiếp.

---

## 2. KIẾN TRÚC BỘ TÀI LIỆU QUY CHUẨN (HUB & SPOKE MODEL)

Toàn bộ hệ thống tài liệu được thiết kế theo mô hình **Hub & Spoke (Cổng vào trung tâm & Các chuyên đề sâu)**:

```
client/
├── FRONTEND_CONVENTIONS.md                 ← [HUB] Cổng vào chính & Executive Summary
└── docs/                                   ← [SPOKES] Thư mục chuyên đề sâu chuyên sâu
    ├── README.md                           ← Sitemaps, Mục lục & Lộ trình đọc theo vai trò
    ├── 01-architecture-and-structure.md    ← Chuyên đề 1: Kiến trúc thư mục, Co-location & Component Anatomy
    ├── 02-state-management.md              ← Chuyên đề 2: Phân tầng State 4 lớp (Server, Global, URL, Local)
    ├── 03-coding-standards.md              ← Chuyên đề 3: Chi tiết 14 Tiêu chuẩn Lập trình Cốt lõi (Do / Don't)
    ├── 04-component-patterns.md            ← Chuyên đề 4: Các Mẫu Thiết Kế Component React Nâng Cao
    ├── 05-forms-and-validation.md          ← Chuyên đề 5: Xử lý Form & Xác thực Dữ liệu 2 Tầng
    ├── 06-styling-and-design-tokens.md     ← Chuyên đề 6: Styling, Design Tokens --rogym-*, BEM & Mobile-First
    └── 07-testing-and-quality-assurance.md ← Chuyên đề 7: Kiểm thử Vitest, Code Review & Definition of Done
```

---

## 3. LỘ TRÌNH TRIỂN KHAI CHI TIẾT THEO 6 PHASE

```mermaid
flowchart TD
    P1["Phase 1: Setup & Master Portals<br>(FRONTEND_CONVENTIONS.md & docs/README.md)"] --> P2["Phase 2: Core Foundations<br>(01-Architecture & 02-State Management)"]
    P2 --> P3["Phase 3: Core Coding Standards<br>(03-Coding Standards: 14 Principles)"]
    P3 --> P4["Phase 4: Advanced Patterns & Forms<br>(04-Component Patterns & 05-Forms Validation)"]
    P4 --> P5["Phase 5: Styling, Tokens & QA<br>(06-Styling Tokens & 07-Testing QA)"]
    P5 --> P6["Phase 6: System Sync & Verification<br>(UI_COMPONENTS, design, QUICK_START, rules)"]
```

---

### PHASE 1: THIẾT LẬP CẤU TRÚC THƯ MỤC & MASTER PORTALS

#### 1. 🎯 Mục tiêu Phase
Khởi tạo cấu trúc thư mục trung tâm `client/docs/`, xây dựng cổng thông tin điều hướng chính [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và file mục lục `client/docs/README.md`. Thiết lập khung triết lý và hệ thống liên kết sitemap làm nền tảng cho toàn bộ các chuyên đề con.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 1.1: Khởi tạo thư mục & Cổng vào `client/FRONTEND_CONVENTIONS.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Tuyên ngôn & Triết lý Kỹ thuật RoGym**: 4 trụ cột Clean Frontend (Predictability, Modularity, Accessibility, Testability).
    2. **Bảng Ma Trận 14 Nguyên Tắc Coding Standards**: Bảng tổng hợp số hiệu, tên nguyên tắc, tóm tắt và mức độ bắt buộc.
    3. **Quick Checklist 10 Điều Ghi Nhớ**: Checklist rút gọn dùng trước khi bắt đầu code một tính năng mới.
    4. **Sơ đồ Điều Hướng Hub & Spoke**: Liên kết trực tiếp sang 7 tài liệu chuyên đề chi tiết trong `client/docs/`.
- **Task 1.2: Biên soạn `client/docs/README.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Giới thiệu Thư mục `client/docs/`**: Vai trò là Single Source of Truth cho lập trình Frontend.
    2. **3 Lộ trình Đọc Tài liệu theo Vai trò**:
       - *Lộ trình Onboarding (Dev mới)*: 01-Architecture ➔ 03-Coding-Standards ➔ 06-Styling.
       - *Lộ trình Phát triển Tính năng (Feature Dev)*: 02-State ➔ 04-Patterns ➔ 05-Forms.
       - *Lộ trình Review & QA (Reviewer / Lead)*: 03-Coding-Standards ➔ 07-Testing.
    3. **Bảng Tra cứu Chéo theo Chủ đề**: Ma trận tìm kiếm nhanh tài liệu theo keyword (State, a11y, Form, Vitest, Token).

#### 3. 💻 Code Snippets Mẫu Dự kiến Đưa vào Tài liệu
```markdown
<!-- Trích đoạn Ma trận 14 Nguyên tắc trong FRONTEND_CONVENTIONS.md -->
| # | Nguyên Tắc | Trọng Tâm Yêu Cầu | Tài Liệu Chuyên Đề |
|---|---|---|---|
| 1 | **Semantic HTML** | Dùng thẻ native (<button>, <a>, <form>). Cấm <div onClick>. | [03-coding-standards.md](./docs/03-coding-standards.md#1-semantic-html) |
| 2 | **Accessibility (a11y)** | WCAG 2.1 AA, aria-label, heading hierarchy, keyboard focus. | [03-coding-standards.md](./docs/03-coding-standards.md#2-accessibility-a11y) |
...
```

#### 4. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) (File mới, ~180-220 dòng).
- [`client/docs/README.md`](../../client/docs/README.md) (File mới, ~120-150 dòng).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Cổng vào trung tâm phản ánh đầy đủ 14 nguyên tắc và có liên kết markdown hợp lệ sang toàn bộ 7 file chuyên đề.
- [ ] `docs/README.md` cung cấp 3 lộ trình đọc rõ ràng, văn phong Tiếng Việt chuyên nghiệp, chuẩn mực.

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Kiểm tra tính hợp lệ của tất cả các đường dẫn tương đối từ `client/` vào `client/docs/`.

---

### PHASE 2: CHUYÊN ĐỀ NỀN TẢNG — KIẾN TRÚC THƯ MỤC & PHÂN TẦNG STATE

#### 1. 🎯 Mục tiêu Phase
Xây dựng nền móng kiến trúc vững chắc cho ứng dụng: Chuẩn hóa cấu trúc thư mục, quy tắc đặt code cục bộ (Co-location), giải phẫu chuẩn của một file component (Component Anatomy), và thiết lập mô hình 4 tầng State phân định rạch ròi nguồn sự thật (Single Source of Truth).

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 2.1: Biên soạn `client/docs/01-architecture-and-structure.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Bản đồ Thư mục `client/src/`**: Nhiệm vụ & quy tắc của từng thư mục.
    2. **Quy tắc Co-location**: Hướng dẫn tổ chức thư mục trang:
       ```
       pages/trainer/students/
       ├── components/          ← Component cục bộ của trang
       │   ├── StudentCard.tsx
       │   └── StudentFilterModal.tsx
       ├── hooks/               ← Hook cục bộ
       │   └── useStudentFilter.ts
       ├── types.ts             ← Interface cục bộ
       └── TrainerStudentsPage.tsx
       ```
    3. **Quy tắc Thăng cấp (Rule of Three)**: Khi nào chuyển code từ trang ra `components/ui/` hoặc `components/shared/`.
    4. **Component Anatomy Chuẩn Mực**: Thứ tự Imports ➔ Types ➔ Helpers ➔ Hook declarations ➔ Derived State ➔ Handlers ➔ Guard Clauses ➔ JSX.
- **Task 2.2: Biên soạn `client/docs/02-state-management.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Mô hình Phân tầng State 4 Lớp**:
       - *Lớp 1: Server State* — TanStack Query v5 (`useQuery`, `useMutation`, `queryKeys` factory). Cấm State Mirroring.
       - *Lớp 2: Global Client State* — Zustand (`authStore`, `subscriptionStore`). Selective selectors.
       - *Lớp 3: URL State* — `useSearchParams` (pagination, filter, query search, active tabs).
       - *Lớp 4: Local UI State* — `useState`/`useReducer` (modal toggle, dropdown, draft inputs).
    2. **Derived State ("Compute, Don't Duplicate")**: Kỹ thuật suy diễn dữ liệu từ props/state, loại bỏ `useEffect` thừa.

#### 3. 💻 Code Snippets Mẫu Dự kiến Đưa vào Tài liệu
```tsx
// Ví dụ Component Anatomy chuẩn mực trong 01-architecture-and-structure.md
import { forwardRef, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, FormField, Input } from '@/components/ui'
import { useStudentsQuery } from './hooks/useStudentsQuery'
import type { StudentCardProps } from './types'

// Pure helper function nằm ngoài component
function formatStudentCode(code: string) {
  return code.toUpperCase().trim()
}

export const StudentCard = forwardRef<HTMLDivElement, StudentCardProps>(
  ({ student, onSelect, className }, ref) => {
    // 1. Hooks
    const [isExpanded, setIsExpanded] = useState(false)
    // 2. Derived state
    const formattedCode = useMemo(() => formatStudentCode(student.code), [student.code])
    // 3. Handlers
    const handleToggle = () => setIsExpanded(prev => !prev)

    // 4. JSX Return
    return (
      <div ref={ref} className={className}>
        <h3>{student.name} ({formattedCode})</h3>
        <Button size="compact" onClick={handleToggle}>Chi tiết</Button>
      </div>
    )
  }
)
StudentCard.displayName = 'StudentCard'
```

#### 4. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/docs/01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md) (File mới, ~350-450 dòng kèm code mẫu).
- [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) (File mới, ~350-450 dòng kèm code mẫu).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Chuyên đề 1 định nghĩa rõ ràng cấu trúc co-location với ví dụ thực tế từ domain RoGym (`TrainerStudentsPage`, `PaymentPage`).
- [ ] Chuyên đề 2 có bảng so sánh 4 lớp state, giải thích chi tiết cơ chế cache TanStack Query và cấm triệt để state mirroring.

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Rà soát các ví dụ code trong tài liệu bảo đảm khớp 100% với các store và query thực tế (`authStore`, `subscriptionStore`, `useActivePackagesQuery`).

---

### PHASE 3: CHUYÊN ĐỀ TRỌNG TÂM — 14 TIÊU CHUẨN CODING STANDARDS CHUYÊN SÂU

#### 1. 🎯 Mục tiêu Phase
Soạn thảo tài liệu trung tâm quan trọng nhất: [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md). Phân tích chi tiết và sâu sắc toàn bộ 14 nguyên tắc Coding Standards theo chuẩn mực doanh nghiệp với đầy đủ 4 khối: **Mục tiêu & Rationale**, **❌ Don't**, **✅ Do trên stack RoGym**, và **🔍 Checklist kiểm tra**.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung (14 Nguyên Tắc)
- **1. Semantic HTML**: Native buttons vs links, form wrapping, header/nav/main/aside.
- **2. Accessibility (a11y) WCAG 2.1 AA**: aria-label, heading hierarchy, keyboard focus, 44px touch target.
- **3. Single Responsibility**: Tách Container vs Presentational, tránh God component và over-engineering.
- **4. Component Render Purity**: Pure render function, immutability, spread updates, functional setters.
- **5. Derived State**: Tính toán từ props/state, dùng `useMemo`, xóa bỏ state phụ và effect thừa.
- **6. Appropriate useEffect**: Chỉ đồng bộ hệ thống ngoại vi (WS, Timer, Event listener), luôn có cleanup.
- **7. Stable JSX Keys**: ID bất biến, cấm array index cho dynamic list, `<Fragment key={...}>`.
- **8. Naming Conventions**: PascalCase, camelCase, `handle*` vs `on*`, `is*`/`has*`, SCREAMING_SNAKE_CASE.
- **9. Separation of Concerns & Clean JSX**: Tránh ternary lồng nhau, declarative JSX, early returns.
- **10. DRY vs Premature Abstraction**: Rule of Three, Component Composition over over-parameterization.
- **11. Strict TypeScript & Validation**: `strict: true`, cấm `any`, `unknown` + narrowing, Discriminated Unions.
- **12. Comprehensive UI State Machine**: 5 trạng thái (Idle, Loading, Success, Empty, Error) và form states.
- **13. Consistent CSS & Design Tokens**: 100% token `--rogym-*`, class `.rogym-*`, BEM + `.is-*`, cấm arbitrary hex.
- **14. Pre-Merge Quality Gates**: Type-check, Lint, Format, Unit/Component Tests trước khi merge.

#### 3. 💻 Code Snippets Mẫu Dự kiến Đưa vào Tài liệu
```tsx
// Ví dụ minh họa Nguyên tắc 5 & 6 trong 03-coding-standards.md
// ❌ DON'T: Tạo state phụ và dùng useEffect để đồng bộ (Anti-pattern)
const [filter, setFilter] = useState('')
const [filteredItems, setFilteredItems] = useState(items)
useEffect(() => {
  setFilteredItems(items.filter(i => i.name.includes(filter)))
}, [items, filter])

// ✅ DO: Tính toán trực tiếp (Derived State) — Không cần state phụ, không cần useEffect
const [filter, setFilter] = useState('')
const filteredItems = useMemo(() => {
  return items.filter(i => i.name.toLowerCase().includes(filter.toLowerCase()))
}, [items, filter])
```

#### 4. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (File mới, ~600-800 dòng, tài liệu cốt lõi chi tiết nhất).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Tất cả 14 nguyên tắc đều có đầy đủ 4 phần: Rationale, ❌ Don't code, ✅ Do code, và 🔍 Checklist.
- [ ] 100% các đoạn code ví dụ ✅ Do được viết bằng đúng stack và components thực tế của RoGym (`Button`, `FormField`, `ResponsiveTable`, `PageEmptyState`, `PageErrorState`, `PageSkeleton`, `useAuthStore`).

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Rà soát cú pháp TypeScript và JSX của toàn bộ các đoạn code minh họa trong file để đảm bảo không có lỗi cú pháp giả định.

---

### PHASE 4: CHUYÊN ĐỀ NÂNG CAO — DESIGN PATTERNS & KIẾN TRÚC FORM STATE

#### 1. 🎯 Mục tiêu Phase
Nâng cao năng lực kỹ thuật và giải quyết các bài toán phức tạp trong dự án: Chuẩn hóa các React Design Patterns hiện đại (Compound Components, Container/Presentational, Custom Hooks, Error Boundaries) và quy chuẩn hóa kiến trúc xử lý Form & Xác thực dữ liệu 2 tầng.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 4.1: Biên soạn `client/docs/04-component-patterns.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Compound Components Pattern**: Phân tích `Card` suite và `Tabs` suite trong `src/components/ui/`. Quản lý state ngầm bằng React Context.
    2. **Container / Presentational Pattern**: Smart Page Containers (gọi API, quản lý URL state) vs Dumb Presentational Components (UI thuần túy).
    3. **Custom Hook Extraction**: Cách trích xuất business logic phức tạp ra hook chuyên trách (`useStudentFilter`, `useSubscriptionExpiry`).
    4. **Polymorphic Component Pattern**: Thuộc tính `as` chuẩn Semantic HTML (`as="div" | "article" | "section" | "a" | "Link"`).
    5. **Error Boundaries Pattern**: Chiến lược bọc `ErrorBoundary` đa tầng chống sập trắng toàn ứng dụng khi lỗi render.
- **Task 4.2: Biên soạn `client/docs/05-forms-and-validation.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Kiến trúc Form Tầng 1 (Vanilla Controlled React)**:
       - Quản lý form state: `formData`, `errors`, `touched`, `isSubmitting`.
       - Dùng `FormField` chuẩn: Label, dấu `*` bắt buộc, hint, error message, `htmlFor`.
       - Validator function thuần túy: `validateForm<T>(data: T): Partial<Record<keyof T, string>>`.
       - Xử lý trạng thái Submit: Vô hiệu hóa nút, loading spinner, auto-focus vào ô lỗi đầu tiên.
       - Validate upload file: Dung lượng <= 5MB, MIME type ảnh/hợp đồng.
    2. **Định hướng Form Tầng 2 (Enterprise Scalability)**:
       - Khuyến nghị tích hợp React Hook Form + Zod Schema Validation khi nâng cấp các form nhiều bước phức tạp.

#### 3. 💻 Code Snippets Mẫu Dự kiến Đưa vào Tài liệu
```tsx
// Ví dụ Form Architecture Tầng 1 chuẩn trong 05-forms-and-validation.md
interface MemberFormValues {
  fullName: string
  phone: string
  birthDate: string
}

function validateMemberForm(values: MemberFormValues) {
  const errors: Partial<Record<keyof MemberFormValues, string>> = {}
  if (!values.fullName.trim()) errors.fullName = 'Vui lòng nhập họ và tên'
  if (!/^0\d{9}$/.test(values.phone)) errors.phone = 'Số điện thoại không hợp lệ'
  return errors
}
```

#### 4. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/docs/04-component-patterns.md`](../../client/docs/04-component-patterns.md) (File mới, ~350-450 dòng kèm code mẫu).
- [`client/docs/05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md) (File mới, ~350-450 dòng kèm code mẫu).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Chuyên đề 4 làm rõ cách vận hành của Compound Components trên chính mã nguồn `Card.tsx` và `Tabs.tsx`.
- [ ] Chuyên đề 5 cung cấp code mẫu hoàn chỉnh cho một form nghiệp vụ thực tế (ví dụ: Tạo gói tập hoặc Cập nhật hồ sơ hội viên) với đầy đủ validation và xử lý loading.

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Đối chiếu các ví dụ form với các component trong `src/components/ui/` (`FormField.tsx`, `Input.tsx`, `Select.tsx`) để bảo đảm tính tương thích.

---

### PHASE 5: CHUYÊN ĐỀ GIAO DIỆN & ĐẢM BẢO CHẤT LƯỢNG (STYLING, TOKENS & QA)

#### 1. 🎯 Mục tiêu Phase
Hoàn thiện 2 chuyên đề bảo vệ tính thẩm mỹ và chất lượng mã nguồn: Chuẩn hóa hệ thống Styling, Design Tokens Dark Cyber-Gym và Mobile-first; đồng thời thiết lập quy chuẩn kiểm thử Vitest, quy trình Code Review và Definition of Done (DoD) nghiêm ngặt cho Pull Request.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 5.1: Biên soạn `client/docs/06-styling-and-design-tokens.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Design Tokens RoGym Dark Cyber-Gym**: `--rogym-bg-base` (`#080e0b`), `--rogym-bg-card` (`#0f1c16`), `--rogym-primary` (`#06c384`), `--rogym-teal` (`#42e09e`).
    2. **Kiến trúc CSS 3 Tầng**: `@layer base` ➔ `@layer components` ➔ `@layer utilities`.
    3. **Quy chuẩn BEM & State Modifiers**:
       - Cấu trúc: `.rogym-{block}__{element}--{modifier}`.
       - JS dynamic state: `.is-active`, `.is-open`, `.is-expanded`.
       - Domain data state: `[data-tone="success"]`, `[data-status="active"]`.
       - Radix state: `[data-state="open"]`.
    4. **Mobile-First & Touch Target**: Diện tích chạm >= 44px (`min-h-[44px]`), padding responsive, hover bọc trong `@media (hover: hover) and (pointer: fine)`.
- **Task 5.2: Biên soạn `client/docs/07-testing-and-quality-assurance.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Chiến lược Kim tự tháp Kiểm thử**: Unit test utils ➔ Store integration ➔ Query hooks integration ➔ Component interaction tests.
    2. **Nguyên tắc Viết Test Chuẩn (AAA Pattern)**: Arrange - Act - Assert.
    3. **Accessibility-Driven Queries**: Ưu tiên `getByRole`, `getByLabelText`. Cấm dùng `querySelector`.
    4. **Chiến lược Mocking**: `vi.spyOn`, `vi.mock`, test asynchronous flows với `waitFor`.
    5. **Self-Review Checklist**: 10 câu hỏi tự rà soát của developer trước khi commit.
    6. **PR Definition of Done (DoD)**: 4 tiêu chí bắt buộc trước khi merge.

#### 3. 💻 Code Snippets Mẫu Dự kiến Đưa vào Tài liệu
```tsx
// Ví dụ Component Interaction Test chuẩn Vitest trong 07-testing-and-quality-assurance.md
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Button } from '@/components/ui'

describe('Button Component', () => {
  it('kích hoạt onClick khi người dùng bấm chuột', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Lưu thông tin</Button>)

    const button = screen.getByRole('button', { name: /lưu thông tin/i })
    await user.click(button)

    expect(handleClick).toHaveBeenCalledTimes(1)
  })
})
```

#### 4. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) (File mới, ~350-450 dòng kèm bảng tokens).
- [`client/docs/07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md) (File mới, ~350-450 dòng kèm code mẫu test).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Chuyên đề 6 tích hợp đầy đủ các quy tắc từ `src/styles/CONVENTIONS.md` và `client/design.md`.
- [ ] Chuyên đề 7 có ví dụ test component cụ thể sử dụng `render`, `screen.getByRole`, và `userEvent.click` trên chính stack Vitest của dự án.

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- So sánh các câu lệnh test được mô tả với cấu hình thực tế trong `client/vitest.config.ts` và `client/src/test/setup.ts`.

---

### PHASE 6: ĐỒNG BỘ TOÀN DIỆN HỆ THỐNG TÀI LIỆU & NGHIỆM THU CHÉO

#### 1. 🎯 Mục tiêu Phase
Đồng bộ hóa các tài liệu hiện hữu trong repository để tạo ra một hệ thống tri thức nhất quán, liền mạch: Bổ sung mục VI vào [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md), sửa đổi liên kết tham chiếu trong [`client/design.md`](../../client/design.md) & [`client/QUICK_START.md`](../../client/QUICK_START.md), cập nhật [`.claude/rules/ui.md`](../../.claude/rules/ui.md), và thực hiện nghiệm thu toàn diện.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 6.1: Cập nhật `client/UI_COMPONENTS.md`**:
  - Bổ sung **Mục VI. Tiêu Chuẩn Lập Trình Frontend (Frontend Coding Standards)** vào cuối tài liệu.
  - Bảng tra cứu tóm tắt 14 nguyên tắc.
  - Banner dẫn link nổi bật sang `FRONTEND_CONVENTIONS.md` và `docs/`.
- **Task 6.2: Cập nhật `client/design.md`**:
  - Sửa đổi dòng 10-11: Thay thế đường dẫn tham chiếu chưa tồn tại `COMPONENT_CONVENTIONS.md` bằng liên kết chính xác tới [`FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và [`docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md).
- **Task 6.3: Cập nhật `client/QUICK_START.md`**:
  - Bổ sung ghi chú và đường dẫn tham chiếu bộ quy chuẩn tại phần mở đầu và trong checklist hoàn thành trang mới.
- **Task 6.4: Cập nhật `.claude/rules/ui.md`**:
  - Bổ sung toàn bộ 14 nguyên tắc Coding Standards và mô hình phân tầng State vào file rule để các AI Assistant tự động tuân thủ khi viết mã trong repo.
- **Task 6.5: Kiểm toán Liên kết Chéo & Nghiệm thu Tổng thể**:
  - Rà soát 100% các markdown links tương đối giữa các file để đảm bảo không có link nào bị gãy hoặc trỏ sai đường dẫn.
  - Đảm bảo tính nhất quán về văn phong Tiếng Việt và các thuật ngữ kỹ thuật.

#### 3. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md) (Cập nhật Mục VI).
- [`client/design.md`](../../client/design.md) (Cập nhật link tham chiếu).
- [`client/QUICK_START.md`](../../client/QUICK_START.md) (Cập nhật link tham chiếu).
- [`.claude/rules/ui.md`](../../.claude/rules/ui.md) (Cập nhật quy tắc AI).

#### 4. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Toàn bộ 4 tài liệu hiện có được cập nhật chuẩn xác, không làm ảnh hưởng đến nội dung cũ.
- [ ] Mọi liên kết chéo giữa `UI_COMPONENTS.md`, `design.md`, `QUICK_START.md`, `.claude/rules/ui.md` và `client/docs/` hoạt động hoàn hảo.

#### 5. 🔍 Kiểm tra xác thực (Verification Gate)
- Chạy script kiểm tra cú pháp markdown và xác thực tính tồn tại của tất cả các file được liên kết.

---

## 4. KỊCH BẢN THỰC THI TỪNG BƯỚC CHO SESSION SAU (EXECUTION PLAYBOOK)

Khi mở session làm việc tiếp theo để bắt đầu triển khai, lập trình viên hoặc AI assistant thực hiện tuần tự theo các bước chuẩn mực sau:

### Bước 1: Khởi tạo Phase 1 (Setup & Portals)
- **Hành động**: Tạo thư mục `client/docs/`.
- **Tạo File 1**: Viết [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) theo đúng dàn ý Task 1.1.
- **Tạo File 2**: Viết [`client/docs/README.md`](../../client/docs/README.md) theo đúng dàn ý Task 1.2.
- **Kiểm tra Gate 1**: Thử bấm mở link từ `FRONTEND_CONVENTIONS.md` vào `docs/README.md`.

### Bước 2: Khởi tạo Phase 2 (Kiến trúc & State)
- **Tạo File 3**: Viết [`client/docs/01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md) (Bản đồ thư mục, Co-location, Anatomy).
- **Tạo File 4**: Viết [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) (4 lớp State, Derived State).
- **Kiểm tra Gate 2**: Đảm bảo code snippets anatomy và selective selectors khớp với codebase `client/src`.

### Bước 3: Khởi tạo Phase 3 (14 Coding Standards cốt lõi)
- **Tạo File 5**: Viết [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (Chi tiết 14 nguyên tắc, mỗi mục đủ 4 khối Rationale - Don't - Do - Checklist).
- **Kiểm tra Gate 3**: Đếm đủ 14 tiêu chuẩn, không bỏ sót tiêu chuẩn nào.

### Bước 4: Khởi tạo Phase 4 (Patterns & Forms)
- **Tạo File 6**: Viết [`client/docs/04-component-patterns.md`](../../client/docs/04-component-patterns.md) (Compound, Container/Presentational, Hooks, Polymorphic, Error Boundary).
- **Tạo File 7**: Viết [`client/docs/05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md) (Form Architecture Tầng 1 & Tầng 2).
- **Kiểm tra Gate 4**: Đối chiếu các component form với `FormField.tsx`, `Input.tsx`.

### Bước 5: Khởi tạo Phase 5 (Styling & QA)
- **Tạo File 8**: Viết [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) (Tokens, CSS 3 tầng, BEM, Touch target 44px).
- **Tạo File 9**: Viết [`client/docs/07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md) (Vitest, AAA, a11y queries, PR DoD).
- **Kiểm tra Gate 5**: Đối chiếu lệnh test với `vitest.config.ts`.

### Bước 6: Khởi tạo Phase 6 (Đồng bộ tài liệu hệ thống & Hoàn tất)
- **Cập nhật 4 Files**:
  1. Thêm Mục VI vào [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md).
  2. Sửa link dòng 10-11 trong [`client/design.md`](../../client/design.md).
  3. Thêm link vào [`client/QUICK_START.md`](../../client/QUICK_START.md).
  4. Cập nhật quy tắc vào [`.claude/rules/ui.md`](../../.claude/rules/ui.md).
- **Kiểm tra Tổng thể**: Chạy lệnh kiểm tra tính toàn vẹn của tất cả các file markdown mới tạo.

---

## 5. MA TRẬN SẢN PHẨM ĐẦU RA (DELIVERABLES MATRIX)

| STT | Tác vụ | Đường dẫn File | Loại tài liệu | Trách nhiệm chính |
| :---: | :---: | :--- | :--- | :--- |
| **1** | **[NEW]** | [`docs/VI/frontend-conventions-implementation-plan.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/frontend-conventions-implementation-plan.md) | Quản trị dự án | Bản kế hoạch tổng thể phân rã 6 Phase chi tiết |
| **2** | **[NEW]** | [`client/FRONTEND_CONVENTIONS.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md) | Master Portal | Cổng vào chính & Bản tóm lược 14 nguyên tắc |
| **3** | **[NEW]** | [`client/docs/README.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/README.md) | Điều hướng | Sitemaps & 3 Lộ trình đọc theo vai trò |
| **4** | **[NEW]** | [`client/docs/01-architecture-and-structure.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/01-architecture-and-structure.md) | Chuyên đề 1 | Kiến trúc thư mục, Co-location & Component Anatomy |
| **5** | **[NEW]** | [`client/docs/02-state-management.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/02-state-management.md) | Chuyên đề 2 | Phân tầng State 4 lớp & Derived State |
| **6** | **[NEW]** | [`client/docs/03-coding-standards.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/03-coding-standards.md) | Chuyên đề 3 | Chi tiết 14 Nguyên tắc Coding Standards (Do / Don't) |
| **7** | **[NEW]** | [`client/docs/04-component-patterns.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/04-component-patterns.md) | Chuyên đề 4 | React Design Patterns nâng cao |
| **8** | **[NEW]** | [`client/docs/05-forms-and-validation.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/05-forms-and-validation.md) | Chuyên đề 5 | Xử lý Form & Xác thực dữ liệu 2 tầng |
| **9** | **[NEW]** | [`client/docs/06-styling-and-design-tokens.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/06-styling-and-design-tokens.md) | Chuyên đề 6 | Styling, Tokens `--rogym-*`, BEM & Mobile-first |
| **10** | **[NEW]** | [`client/docs/07-testing-and-quality-assurance.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/07-testing-and-quality-assurance.md) | Chuyên đề 7 | Kiểm thử Vitest, Code Review & Definition of Done |
| **11** | **[MODIFY]** | [`client/UI_COMPONENTS.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/UI_COMPONENTS.md) | Tài liệu UI | Bổ sung Mục VI tóm lược & Link liên kết |
| **12** | **[MODIFY]** | [`client/design.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/design.md) | Tài liệu Design | Sửa liên kết tham chiếu quy chuẩn |
| **13** | **[MODIFY]** | [`client/QUICK_START.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/QUICK_START.md) | Hướng dẫn Onboarding | Thêm tham chiếu bộ quy chuẩn cho dev mới |
| **14** | **[MODIFY]** | [`.claude/rules/ui.md`](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.claude/rules/ui.md) | Quy tắc AI | Đồng bộ hóa tiêu chuẩn cho trợ lý AI |

---

## 6. QUY CHUẨN NGHIỆM THU TOÀN DIỆN (FINAL ACCEPTANCE GATES)

Để toàn bộ kế hoạch được coi là hoàn tất thành công, hệ thống tài liệu phải vượt qua 5 cổng nghiệm thu:

- **Gate 1: Tính Đầy Đủ & Bao Phủ (Completeness & Coverage)**:
  - Toàn bộ 14 nguyên tắc Coding Standards được phân tích đầy đủ không bỏ sót bất kỳ nguyên tắc nào.
  - Mỗi nguyên tắc có tối thiểu 1 ví dụ phản mẫu (❌ Don't) và 1 ví dụ chuẩn mực (✅ Do) viết bằng chính stack của RoGym.
- **Gate 2: Tính Chính Xác Kỹ Thuật (Technical Accuracy)**:
  - Tất cả các ví dụ code minh họa phải phản ánh đúng API hiện tại của dự án (React 18 hooks, TanStack Query v5 syntax, Zustand 4 selectors, Tailwind CSS classes, RoGym components).
  - Không có syntax error hoặc type error trong các đoạn code minh họa.
- **Gate 3: Tính Toàn Vẹn Liên Kết (Link Integrity)**:
  - 100% markdown relative links giữa các tài liệu hoạt động chính xác.
  - Không có broken links hoặc tham chiếu tới các file không tồn tại.
- **Gate 4: Tính Nhất Quán & Thẩm Mỹ Tài Liệu (Style & Aesthetics)**:
  - Tài liệu sử dụng ngôn ngữ Tiếng Việt kỹ thuật chuyên nghiệp, giữ nguyên các thuật ngữ quốc tế phổ biến.
  - Sử dụng định dạng bảng, callout GitHub alerts (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`) và code block syntax highlighting đồng nhất.
- **Gate 5: An Toàn Mã Nguồn (Zero Production Code Impact)**:
  - Không có bất kỳ dòng code logic nào trong `client/src/` hoặc cấu hình `client/package.json` bị chỉnh sửa trong đợt này.

---

## 7. CHIẾN LƯỢC QUẢN TRỊ RỦI RO & CHUYỂN GIAO KỸ THUẬT

| Rủi ro tiềm ẩn | Mức độ | Biện pháp phòng ngừa & Giảm thiểu |
| :--- | :---: | :--- |
| **Tài liệu quá lý thuyết, xa rời codebase thực tế** | Cao | Toàn bộ ví dụ Do/Don't được trích xuất trực tiếp từ các file thực tế trong `client/src/` (`PaymentPage`, `TrainerStudentsPage`, `authStore`, `Button.tsx`). |
| **Đứt gãy liên kết tài liệu cũ** | Trung bình | Kiểm toán toàn bộ file markdown cũ trong `client/` và root, cập nhật mọi chỗ nhắc tới `COMPONENT_CONVENTIONS.md` hoặc quy chuẩn frontend. |
| **AI Assistant sinh mã không tuân thủ quy chuẩn mới** | Trung bình | Đồng bộ ngay lập tức 14 nguyên tắc cốt lõi vào `.claude/rules/ui.md` để tự động kích hoạt rule enforcement cho AI. |
| **Xung đột phiên làm việc sau (Code refactoring)** | Thấp | Khóa chặt phạm vi chỉ thao tác trên file markdown trong giai đoạn này, tách bạch hoàn toàn với giai đoạn code refactor. |
