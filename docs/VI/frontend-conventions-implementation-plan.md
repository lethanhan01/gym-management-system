# Kế Hoạch Triển Khai: Bộ Quy Chuẩn Lập Trình Frontend Doanh Nghiệp (RoGym Frontend Conventions Suite)

> **Dự án:** RoGym Management System  
> **Phạm vi kỹ thuật:** Frontend `client/` (React 18.3, TypeScript 5.4, Vite 5.2, Tailwind CSS 3.4, TanStack Query 5.35, Zustand 4.5, Radix UI, Vitest 2.1)  
> **Phiên bản tài liệu:** 5.1 — Bộ 16 Tiêu Chuẩn Doanh Nghiệp Chuẩn Hóa Theo OWASP, TkDodo, React.dev & Bulletproof React (Airtight Industry-Standard Specification)  
> **Ngày cập nhật:** 10/10/2026  
> **Trạng thái:** Đã qua kiểm chứng thực tế và đối chiếu tiêu chuẩn quốc tế (/grill-me) — Sẵn sàng thực thi

---

## MỤC LỤC
1. [Tổng quan, Bối cảnh & Phạm vi Dự án](#1-tổng-quan-bối-cảnh--phạm-vi-dự-án)
2. [Kiến trúc Bộ Tài liệu Quy chuẩn (Hub & Spoke Model)](#2-kiến-trúc-bộ-tài-liệu-quy-chuẩn-hub--spoke-model)
3. [Lộ trình Triển khai Chi tiết theo 6 Phase (Kèm Dàn ý & Code mẫu)](#3-lộ-trình-triển-khai-chi-tiết-theo-6-phase)
   - [Phase 1: Thiết lập Cấu trúc Thư mục & Master Portals](#phase-1-thiết-lập-cấu-trúc-thư-mục--master-portals)
   - [Phase 2: Chuyên đề Nền tảng — Kiến trúc Thư mục & Phân tầng State](#phase-2-chuyên-đề-nền-tảng--kiến-trúc-thư-mục--phân-tầng-state)
   - [Phase 3: Chuyên đề Trọng tâm — 16 Tiêu chuẩn Coding Standards Chuyên sâu](#phase-3-chuyên-đề-trọng-tâm--16-tiêu-chuẩn-coding-standards-chuyên-sâu)
   - [Phase 4: Chuyên đề Nâng cao — Design Patterns & Kiến trúc Form State](#phase-4-chuyên-đề-nâng-cao--design-patterns--kiến-trúc-form-state)
   - [Phase 5: Chuyên đề Giao diện, Đảm bảo Chất lượng & Script Kiểm tra Mã nguồn](#phase-5-chuyên-đề-giao-diện-đảm-bảo-chất-lượng--script-kiểm-tra-mã-nguồn)
   - [Phase 6: Đồng bộ Toàn diện Hệ thống Tài liệu Hiện hữu & Nghiệm thu Chéo](#phase-6-đồng-bộ-toàn-diện-hệ-thống-tài-liệu-hiện-hữu--nghiệm-thu-chéo)
4. [Kịch bản Thực thi Chia 3 Batches Độc lập (Execution Playbook)](#4-kịch-bản-thực-thi-chia-3-batches-độc-lập-execution-playbook)
5. [Ma trận Sản phẩm Đầu ra (Deliverables Matrix)](#5-ma-trận-sản-phẩm-đầu-ra-deliverables-matrix)
6. [Quy chuẩn Nghiệm thu Toàn diện (Final Acceptance Gates)](#6-quy-chuẩn-nghiệm-thu-toàn-diện-final-acceptance-gates)
7. [Chiến lược Quản trị Rủi ro & Chuyển giao Kỹ thuật](#7-chiến-lược-quản-trị-rủi-ro--chuyển-giao-kỹ-thuật)

---

## 1. TỔNG QUAN, BỐI CẢNH & PHẠM VI DỰ ÁN

### 1.1. Bối cảnh kỹ thuật hiện tại
Hệ thống Frontend `client/` của RoGym là một SPA quy mô lớn phục vụ 5 nhóm đối tượng (Admin, Owner, Staff, Trainer, Member) với:
- Hơn **30 màn hình nghiệp vụ** phân chia theo vai trò.
- Thư viện UI phong phú: **hơn 40 core components** (`src/components/ui/`, bao gồm cả bộ unit test tương ứng `*.test.tsx`), 10 shell/guard components (`src/components/shared/`), và 4 facade module (`*UI.tsx`).
- Hệ thống Design Token và CSS 3 lớp cấu trúc tại `src/styles/` với 13 stylesheet component chuyên biệt.
- Quản trị State hỗn hợp: Zustand (Auth, Session, Subscription), TanStack Query v5 (Data fetching & Caching), và React State nội bộ.
- Kiểm thử: Đã cấu hình runner Vitest 2.1 + React Testing Library trong `client/` và tích hợp CI GitHub Actions + SonarQube Cloud scan.

### 1.2. Vấn đề cần giải quyết & Đối chiếu Chuẩn mực Quốc tế
Đối chiếu với các tiêu chuẩn công nghiệp hiện đại (**React.dev**, **OWASP Frontend Security Cheat Sheet**, **TkDodo TanStack Query Guidelines**, và **Bulletproof React Architecture**), dự án cần chuẩn hóa các vấn đề sau:
- **Thiếu tài liệu quy chuẩn tập trung**: Lập trình viên mới dễ mắc các lỗi kinh điển: Lạm dụng `useEffect` thay vì event handlers/TanStack Query, desync state do nhân bản server state vào local state, dùng `index` làm JSX key, ép kiểu `as any`, lạm dụng premature memoization (`useCallback`/`useMemo` bừa bãi), hoặc vi phạm tính bất biến (immutability).
- **Lỗ hổng bảo mật Frontend (OWASP)**: Chưa có quy chuẩn cấm/kiểm soát `dangerouslySetInnerHTML`, nguy cơ bị chèn script qua `javascript:` URI trong các thuộc tính dynamic `href`/`src`, hoặc mở tab ngoài `target="_blank"` thiếu `rel="noopener noreferrer"`.
- **Thực hành Server State chưa tối ưu (TkDodo v5)**: Chưa áp dụng Query Key Factories tập trung; dễ nhầm lẫn giữa `isPending` và `isFetching`; chưa tận dụng tính năng chuyển đổi dữ liệu thông minh qua option `select`.
- **Xử lý lỗi thiếu đàn hồi (Error Resilience - Bulletproof React)**: Chưa quy định phân tầng Error Boundaries (Widget-level vs Route-level) dẫn đến nguy cơ một lỗi render nhỏ ở component con làm sập trắng toàn bộ màn hình dashboard (White Screen of Death).
- **Tài liệu hiện hữu có liên kết hỏng và thông tin lỗi thời**:
  - `client/design.md` trỏ tới `reusable-ui.md` và `COMPONENT_CONVENTIONS.md` (cả hai file đều không tồn tại).
  - `CLAUDE.md` chứa thông tin lỗi thời ("No test framework is configured in either project" dù client đã cấu hình Vitest).
  - `client/src/styles/CONVENTIONS.md` đứng độc lập, chưa liên kết với hệ thống tài liệu chung.
- **Trợ lý AI chưa có bộ quy tắc chi tiết**: File `.claude/rules/ui.md` hiện tại chỉ có 2 dòng tiêu đề, chưa có luật cụ thể để enforce chuẩn code khi sinh mã.
- **Thiếu công cụ kiểm tra tĩnh tự động**: Chưa có script quét nhanh mã nguồn TS/TSX để phát hiện các đoạn code vi phạm quy chuẩn.

### 1.3. Phạm vi triển khai giai đoạn này (Scope Boundary)
> [!IMPORTANT]
> - **Tài liệu quy chuẩn (Documentation Core)**: Biên soạn Master Portal [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và 7 chuyên đề chuyên sâu trong thư mục [`client/docs/`](../../client/docs/) chuẩn hóa toàn diện **Bộ 16 Tiêu Chuẩn Lập Trình Frontend Doanh Nghiệp**.
> - **Đồng bộ hóa 6 tài liệu hiện hữu**: Cập nhật [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md), sửa 2 link hỏng trong [`client/design.md`](../../client/design.md), cập nhật [`client/QUICK_START.md`](../../client/QUICK_START.md), sửa đính chính [`CLAUDE.md`](../../CLAUDE.md), đồng bộ [`.claude/rules/ui.md`](../../.claude/rules/ui.md), và liên kết [`client/src/styles/CONVENTIONS.md`](../../client/src/styles/CONVENTIONS.md).
> - **Công cụ kiểm tra tuân thủ mã nguồn (Compliance Tooling)**: Xây dựng script kiểm tra tĩnh [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) bằng Node.js thuần (quét phát hiện inline styles, key index, as any, div onClick, hex hardcode, forwardRef thiếu displayName, dangerouslySetInnerHTML, unsafe target="_blank"...).
> - **Đóng băng mã nguồn ứng dụng sản xuất (Zero Production Code Impact)**: Tuyệt đối không can thiệp, sửa đổi mã nguồn nghiệp vụ trong `client/src/` và không tự ý thêm dependency vào `client/package.json`. Việc refactor mã nguồn theo quy chuẩn sẽ được thực hiện tại các phiên làm việc kế tiếp dựa trên báo cáo từ audit script.

---

## 2. KIẾN TRÚC BỘ TÀI LIỆU QUY CHUẨN (HUB & SPOKE MODEL)

Hệ thống tài liệu và công cụ được cấu trúc theo mô hình **Hub & Spoke**:

```
client/
├── FRONTEND_CONVENTIONS.md                 ← [HUB] Cổng vào chính & Ma trận 16 Tiêu chuẩn Doanh nghiệp
├── docs/                                   ← [SPOKES] Thư mục chuyên đề sâu chuyên sâu
│   ├── README.md                           ← Sitemaps, Mục lục & 3 Lộ trình đọc theo vai trò
│   ├── 01-architecture-and-structure.md    ← Chuyên đề 1: Kiến trúc thư mục, Co-location & Component Anatomy
│   ├── 02-state-management.md              ← Chuyên đề 2: Phân tầng State 4 lớp (Server, Global, URL, Local)
│   ├── 03-coding-standards.md              ← Chuyên đề 3: Chi tiết 16 Tiêu chuẩn Lập trình Cốt lõi (Khung 4 phần Do / Don't)
│   ├── 04-component-patterns.md            ← Chuyên đề 4: Các Mẫu Thiết Kế Component React Nâng Cao
│   ├── 05-forms-and-validation.md          ← Chuyên đề 5: Xử lý Form Tầng 1 (Bắt buộc hiện tại) & Tầng 2 (Định hướng RFC)
│   ├── 06-styling-and-design-tokens.md     ← Chuyên đề 6: Styling, Tokens --rogym-*, BEM & Mobile-First
│   └── 07-testing-and-quality-assurance.md ← Chuyên đề 7: Kiểm thử Vitest, Code Review & Definition of Done
└── scripts/
    └── audit-conventions.mjs               ← [TOOL] Script kiểm tra tĩnh tuân thủ quy chuẩn trên toàn bộ client/src/
```

---

## 3. LỘ TRÌNH TRIỂN KHAI CHI TIẾT THEO 6 PHASE

```mermaid
flowchart TD
    subgraph Batch1 ["BATCH 1: Core Foundations (Phases 1-3)"]
        P1["Phase 1: Setup & Master Portals<br>(FRONTEND_CONVENTIONS.md & docs/README.md)"]
        P2["Phase 2: Core Foundations<br>(01-Architecture & 02-State Management)"]
        P3["Phase 3: Core Coding Standards<br>(03-Coding Standards: 16 Enterprise Principles)"]
        P1 --> P2 --> P3
    end

    subgraph Batch2 ["BATCH 2: Advanced, Forms & QA Tooling (Phases 4-5)"]
        P4["Phase 4: Advanced Patterns & Forms<br>(04-Component Patterns & 05-Forms Validation)"]
        P5["Phase 5: Styling, QA & Compliance Script<br>(06-Styling, 07-Testing QA & audit-conventions.mjs)"]
        P4 --> P5
    end

    subgraph Batch3 ["BATCH 3: System Sync & Verification (Phase 6)"]
        P6["Phase 6: System Sync & Verification<br>(UI_COMPONENTS, design, QUICK_START, CLAUDE, rules, styles)"]
    end

    Batch1 --> Batch2 --> Batch3
```

---

### PHASE 1: THIẾT LẬP CẤU TRÚC THƯ MỤC & MASTER PORTALS

#### 1. 🎯 Mục tiêu Phase
Khởi tạo cấu trúc thư mục trung tâm `client/docs/`, xây dựng cổng thông tin điều hướng chính [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và file mục lục `client/docs/README.md`. Thiết lập khung triết lý và hệ thống liên kết sitemap làm nền tảng cho toàn bộ các chuyên đề con.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 1.1: Khởi tạo thư mục & Cổng vào `client/FRONTEND_CONVENTIONS.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Tuyên ngôn & Triết lý Kỹ thuật RoGym**: 4 trụ cột Clean Frontend (Predictability, Modularity, Accessibility, Testability).
    2. **Bảng Ma Trận 16 Nguyên Tắc Coding Standards**: Bảng tổng hợp số hiệu, tên nguyên tắc, tóm tắt, chuẩn mực tham chiếu quốc tế (OWASP, TkDodo, React.dev, Bulletproof) và mức độ bắt buộc.
    3. **Quick Checklist 10 Điều Ghi Nhớ**: Checklist rút gọn dùng trước khi bắt đầu code một tính năng mới.
    4. **Sơ đồ Điều Hướng Hub & Spoke**: Liên kết trực tiếp sang 7 tài liệu chuyên đề chi tiết trong `client/docs/`.
- **Task 1.2: Biên soạn `client/docs/README.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Giới thiệu Thư mục `client/docs/`**: Vai trò là Single Source of Truth cho lập trình Frontend.
    2. **3 Lộ trình Đọc Tài liệu theo Vai trò**:
       - *Lộ trình Onboarding (Dev mới)*: 01-Architecture ➔ 03-Coding-Standards ➔ 06-Styling.
       - *Lộ trình Phát triển Tính năng (Feature Dev)*: 02-State ➔ 04-Patterns ➔ 05-Forms.
       - *Lộ trình Review & QA (Reviewer / Lead)*: 03-Coding-Standards ➔ 07-Testing ➔ Scripts Audit.
    3. **Bảng Tra cứu Chéo theo Chủ đề**: Ma trận tìm kiếm nhanh tài liệu theo keyword (State, a11y, Form, Vitest, Token, Security, TkDodo, Tooling).

#### 3. 💻 Code Snippets Mẫu Dự kiến Đưa vào Tài liệu
```markdown
<!-- Trích đoạn Ma trận 16 Nguyên tắc trong FRONTEND_CONVENTIONS.md -->
| # | Nguyên Tắc | Chuẩn Quốc Tế | Trọng Tâm Yêu Cầu | Tài Liệu Chuyên Đề |
|---|---|---|---|---|
| 1 | **Semantic HTML** | W3C HTML5 | Dùng thẻ native (<button>, <a>, <form>). Cấm <div onClick>. | [03-coding-standards.md](./docs/03-coding-standards.md#1-semantic-html) |
| 2 | **Accessibility (a11y)** | WCAG 2.1 AA | aria-label, heading hierarchy, keyboard focus, touch target >= 44px. | [03-coding-standards.md](./docs/03-coding-standards.md#2-accessibility-a11y) |
...
| 8 | **Server State & Data Fetching** | TkDodo v5 | Query Key Factory, isPending vs isFetching, select transformer, no state mirroring. | [03-coding-standards.md](./docs/03-coding-standards.md#8-server-state-data-fetching) |
...
| 14 | **Frontend Security & XSS** | OWASP Frontend | Cấm dangerouslySetInnerHTML, chặn javascript: URI, rel=noopener. | [03-coding-standards.md](./docs/03-coding-standards.md#14-frontend-security-xss) |
```

#### 4. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) (File mới, ~200-250 dòng).
- [`client/docs/README.md`](../../client/docs/README.md) (File mới, ~120-150 dòng).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Cổng vào trung tâm phản ánh đầy đủ 16 nguyên tắc và có liên kết markdown hợp lệ sang toàn bộ 7 file chuyên đề.
- [ ] `docs/README.md` cung cấp 3 lộ trình đọc rõ ràng, văn phong Tiếng Việt chuyên nghiệp, chuẩn mực.

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Kiểm tra tính hợp lệ của tất cả các đường dẫn tương đối từ `client/` vào `client/docs/`.

---

### PHASE 2: CHUYÊN ĐỀ NỀN TẢNG — KIẾN TRÚC THƯ MỤC & PHÂN TẦNG STATE

#### 1. 🎯 Mục tiêu Phase
Xây dựng nền móng kiến trúc vững chắc cho ứng dụng: Chuẩn hóa cấu trúc thư mục, quy tắc đặt code cục bộ (Co-location theo Bulletproof React), giải phẫu chuẩn của một file component (Component Anatomy), và thiết lập mô hình 4 tầng State phân định rạch ròi nguồn sự thật (Single Source of Truth).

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
       - *Lớp 1: Server State* — TanStack Query v5 (`useQuery`, `useMutation`, `queryKeys` factory). Cấm triệt để State Mirroring.
       - *Lớp 2: Global Client State* — Zustand (`authStore`, `subscriptionStore`). Selective selectors để tối ưu re-render.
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

### PHASE 3: CHUYÊN ĐỀ TRỌNG TÂM — 16 TIÊU CHUẨN CODING STANDARDS CHUYÊN SÂU

#### 1. 🎯 Mục tiêu Phase
Soạn thảo tài liệu trung tâm quan trọng nhất: [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md). Phân tích chi tiết và sâu sắc toàn bộ 16 nguyên tắc Coding Standards theo chuẩn mực doanh nghiệp quốc tế. **Tất cả 16 nguyên tắc đều phải tuân thủ khung chuẩn hóa 4 phần bắt buộc**:
1. **Mục tiêu & Rationale**: Tại sao nguyên tắc này quan trọng với RoGym (dẫn chiếu chuẩn OWASP, TkDodo, React.dev, Bulletproof)?
2. **❌ Don't**: Đoạn code phản mẫu (Anti-pattern) thực tế trong dự án.
3. **✅ Do**: Đoạn code chuẩn mực viết bằng 100% domain thực tế của RoGym và dùng đúng các UI components có sẵn.
4. **🔍 Checklist kiểm tra**: 3-5 tiêu chí cụ thể để reviewer kiểm tra nhanh.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung (16 Nguyên Tắc)
- **1. Semantic HTML & Clean Markup**: Dùng thẻ native (`<button>`, `<a>`, `<form>`), cấm `<div onClick>`. Đúng ngữ nghĩa bảng dữ liệu và form controls.
- **2. Accessibility (a11y) WCAG 2.1 AA**: `aria-label` cho icon-only button, heading hierarchy (`h1 -> h2 -> h3`), keyboard focus outline rõ ràng, touch target >= 44px (`min-h-[44px]`).
- **3. Single Responsibility & Co-location**: Tách Container (quản lý data/URL) vs Presentational (UI thuần), giới hạn file < 250 dòng, tổ chức file cục bộ theo feature.
- **4. Component Render Purity & Memoization Discipline (React.dev)**: Pure render function, immutability, functional setters `setCount(c => c + 1)`. **Kỷ luật Memoization**: Không lạm dụng premature memoization; chỉ dùng `useMemo` cho tính toán thực sự nặng hoặc làm dependency cho hook khác/memoized child; chỉ dùng `useCallback` khi truyền xuống component bọc `React.memo`; ưu tiên tối ưu re-render bằng **Children Prop Pattern**.
- **5. Derived State ("Compute, Don't Duplicate")**: Tính toán trực tiếp từ props/state, triệt tiêu lỗi desynchronization state, cấm dùng `useEffect` để đồng bộ state phụ.
- **6. Appropriate useEffect & State Resetting via Keys (React.dev)**: Chỉ dùng `useEffect` để đồng bộ hệ thống ngoại vi (WebSocket, Timer, Native Event Listener) và luôn có cleanup function. Cấm dùng `useEffect` cho data fetching, user interactions hoặc sync state. **Bắt buộc dùng `key={id}` prop** để reset form/component khi ID thay đổi thay vì dùng effect.
- **7. Stable JSX Keys**: Dùng ID bất biến của domain (`member.id`, `package.id`), cấm array index cho dynamic list, dùng `<Fragment key={...}>` khi render danh sách nhiều phần tử con.
- **8. Server State & Data Fetching (TanStack Query v5 / TkDodo)**:
  - Bắt buộc dùng **Query Key Factories** tập trung (`studentKeys.list(filters)`).
  - Phân biệt chuẩn **`isPending`** (lần đầu chưa có cache) vs **`isFetching`** (refresh ngầm).
  - Tách và biến đổi dữ liệu thông qua option **`select: (data) => transform(data)`** để tránh re-render thừa.
  - Đóng gói queries và mutations vào custom hooks chuyên trách kèm tự động query invalidation trong `onSuccess`.
  - Cấm triệt để State Mirroring (sao chép data từ query vào `useState`).
- **9. Naming Conventions & Code Expressiveness**: PascalCase cho Component/Types, camelCase cho variables/hooks, `handle*` cho hàm nội bộ vs `on*` cho callback props, `is*`/`has*`/`should*` cho boolean flags, SCREAMING_SNAKE_CASE cho hằng số.
- **10. Separation of Concerns & Clean JSX**: Cấm nested ternary operators (`? : ? :`), áp dụng early returns cho các điều kiện guard, trích xuất nhánh điều kiện phức tạp ra helper component.
- **11. DRY vs Premature Abstraction**: Áp dụng Rule of Three trước khi trừu tượng hóa, Component Composition over over-parameterization props.
- **12. Strict TypeScript & Type Safety**: `strict: true`, cấm `any`, cấm `as any`, dùng `unknown` kèm Type Narrowing/Type Guards, Discriminated Unions cho các trạng thái nghiệp vụ.
- **13. Comprehensive UI State Machine & Error Resilience (Bulletproof React)**:
  - Xử lý đủ 5 trạng thái UI: Idle, Loading (`PageSkeleton`/`Skeleton`), Success, Empty (`EmptyState`), Error (`Alert` kèm Retry).
  - **Error Boundaries Đa Tầng**: Bọc ErrorBoundary ở cấp độ Widget/Card để lỗi cục bộ không làm sập toàn bộ dashboard; kết hợp Route-level ErrorBoundary.
  - Phân định rõ Render Error (bắt bằng Error Boundary) vs API/Form Error (bắt bằng Query error & FormField message).
- **14. Frontend Security & XSS Defense (OWASP Standard)**:
  - Cấm tuyệt đối `dangerouslySetInnerHTML` trong các component thông thường (nếu bắt buộc render HTML phong phú phải sanitize qua `DOMPurify`).
  - Kiểm tra và chặn giao thức `javascript:` trong các thuộc tính dynamic `href` và `src`.
  - Mọi liên kết ngoài `target="_blank"` bắt buộc phải có `rel="noopener noreferrer"`.
  - Tuyệt đối không lưu trữ sensitive secrets hoặc mật khẩu thô trong client state/localStorage.
- **15. Consistent CSS, Design Tokens & BEM Architecture**: 100% token `--rogym-*`, class `.rogym-*`, BEM + `.is-*` state, cấm arbitrary hex (`bg-[#06c384]`) hoặc inline style `style={{}}`, hover bọc trong `@media (hover: hover) and (pointer: fine)`.
- **16. Pre-Merge Quality Gates & Tooling Automation**: 4 cổng kiểm soát bắt buộc: Type-check (`tsc --noEmit`), Lint (`npm run lint`), Unit Test (`vitest run`), và Kiểm tra quy chuẩn tĩnh (`node client/scripts/audit-conventions.mjs`).

#### 3. 💻 Code Snippets Mẫu Dự kiến Đưa vào Tài liệu
```tsx
// Ví dụ minh họa Nguyên tắc 8 (Server State theo TkDodo v5) trong 03-coding-standards.md
// ✅ DO: Quản lý Query Key qua Factory & Dùng select để biến đổi dữ liệu
export const studentKeys = {
  all: ['students'] as const,
  lists: () => [...studentKeys.all, 'list'] as const,
  list: (filter: StudentFilter) => [...studentKeys.lists(), filter] as const,
  details: () => [...studentKeys.all, 'detail'] as const,
  detail: (id: string) => [...studentKeys.details(), id] as const,
}

export function useActiveStudentsQuery(filter: StudentFilter) {
  return useQuery({
    queryKey: studentKeys.list(filter),
    queryFn: () => fetchStudentsApi(filter),
    select: (data) => data.filter(s => s.status === 'active'), // Memoized by TanStack Query
    staleTime: 5 * 60 * 1000,
  })
}
```

#### 4. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) (File mới, ~700-900 dòng, tài liệu cốt lõi chi tiết nhất).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Tất cả 16 nguyên tắc đều có đầy đủ 4 phần: Rationale, ❌ Don't code, ✅ Do code, và 🔍 Checklist.
- [ ] 100% các đoạn code ví dụ ✅ Do được viết bằng đúng stack và components thực tế của RoGym (`Button`, `FormField`, `ResponsiveTable`, `EmptyState`, `Alert`, `Skeleton`, `useAuthStore`).
- [ ] Bổ sung bảng tra cứu nhanh 16 nguyên tắc ở đầu file.

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Rà soát cú pháp TypeScript và JSX của toàn bộ các đoạn code minh họa trong file để đảm bảo không có lỗi cú pháp.

---

### PHASE 4: CHUYÊN ĐỀ NÂNG CAO — DESIGN PATTERNS & KIẾN TRÚC FORM STATE

#### 1. 🎯 Mục tiêu Phase
Nâng cao năng lực kỹ thuật và giải quyết các bài toán phức tạp trong dự án: Chuẩn hóa các React Design Patterns hiện đại (Compound Components, Container/Presentational, Custom Hooks, Error Boundaries) và quy chuẩn hóa kiến trúc xử lý Form & Xác thực dữ liệu.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 4.1: Biên soạn `client/docs/04-component-patterns.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Compound Components Pattern**: Phân tích `Card` suite (`Card`, `CardHeader`, `CardTitle`, `CardContent`) và `Tabs` suite trong `src/components/ui/`. Quản lý state ngầm bằng React Context.
    2. **Container / Presentational Pattern**: Smart Page Containers (gọi API, quản lý URL state) vs Dumb Presentational Components (UI thuần túy, nhận props).
    3. **Custom Hook Extraction**: Cách trích xuất business logic phức tạp ra hook chuyên trách (`useStudentFilter`, `useSubscriptionExpiry`).
    4. **Polymorphic Component Pattern**: Thuộc tính `as` chuẩn Semantic HTML (`as="div" | "article" | "section" | "a" | "Link"`).
    5. **Multi-level Error Boundaries Pattern**: Chiến lược bọc `ErrorBoundary` đa tầng (Widget-level fallback kèm Retry action và App-level boundary) chống sập trắng giao diện.
- **Task 4.2: Biên soạn `client/docs/05-forms-and-validation.md`**:
  - *Dàn ý cấu trúc file*:
    1. **Kiến trúc Form Tầng 1 (Chuẩn bắt buộc hiện tại — Current Mandatory Standard)**:
       - Quản lý form state bằng React thuần: `values`, `errors`, `touched`, `isSubmitting`.
       - Dùng `FormField` chuẩn của RoGym: Label, dấu `*` bắt buộc, hint text, error message, tự động gán `htmlFor` và `aria-describedby`.
       - Validator function thuần túy: `validateForm<T>(data: T): Partial<Record<keyof T, string>>`.
       - Xử lý trạng thái Submit: Vô hiệu hóa nút, loading spinner (`SubmitButton` hoặc `Button loading`), auto-focus vào ô lỗi đầu tiên.
       - Validate upload file: Dung lượng <= 5MB, định dạng MIME ảnh (`image/jpeg, image/png, image/webp`) hoặc hợp đồng PDF.
    2. **Kiến trúc Form Tầng 2 (Định hướng tương lai — Future Evolution / RFC)**:
       - *Disclaimer nổi bật*: Cảnh báo rõ ràng `react-hook-form` và `zod` chưa được cài đặt trong `package.json` hiện tại; đây là tài liệu định hướng kiến trúc.
       - Hướng dẫn Migration Path: Cách chuyển đổi dần từ Form Tầng 1 sang React Hook Form + Zod Schema Validation khi dự án quyết định cài đặt package cho các luồng nghiệp vụ phức tạp.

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
- [ ] Chuyên đề 5 phân định rõ ràng giữa Tầng 1 (áp dụng ngay) và Tầng 2 (định hướng tương lai kèm cảnh báo disclaimer rõ ràng).

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Đối chiếu các ví dụ form với các component thực tế trong `src/components/ui/` (`FormField.tsx`, `Input.tsx`, `Select.tsx`) để bảo đảm tính tương thích.

---

### PHASE 5: CHUYÊN ĐỀ GIAO DIỆN, ĐẢM BẢO CHẤT LƯỢNG & SCRIPT KIỂM TRA MÃ NGUỒN

#### 1. 🎯 Mục tiêu Phase
Hoàn thiện 2 chuyên đề bảo vệ tính thẩm mỹ và chất lượng mã nguồn (Styling & Design Tokens, Vitest & QA); đồng thời xây dựng công cụ kiểm tra tĩnh [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) để tự động quét kiểm tra sự tuân thủ các quy chuẩn (bao gồm cả các luật bảo mật OWASP) trên toàn bộ mã nguồn TS/TSX.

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
    1. **Chiến lược Kim tự tháp Kiểm thử**: Unit test utils ➔ Store integration (`authStore.test.ts`) ➔ Query hooks integration ➔ Component interaction tests (`*.test.tsx`).
    2. **Nguyên tắc Viết Test Chuẩn (AAA Pattern)**: Arrange - Act - Assert.
    3. **Accessibility-Driven Queries**: Ưu tiên `getByRole`, `getByLabelText`. Cấm dùng `querySelector`.
    4. **Chiến lược Mocking**: `vi.spyOn`, `vi.mock`, test asynchronous flows với `waitFor`.
    5. **Self-Review Checklist**: 10 câu hỏi tự rà soát của developer trước khi commit.
    6. **PR Definition of Done (DoD)**: 4 tiêu chí bắt buộc trước khi merge.
- **Task 5.3: Xây dựng Script Kiểm tra Tĩnh `client/scripts/audit-conventions.mjs`**:
  - *Mục tiêu*: Viết script Node.js thuần (không cần cài thêm dependency npm) quét toàn bộ thư mục `client/src/**/*.{ts,tsx}` để phát hiện nhanh các vi phạm quy chuẩn.
  - *Các quy tắc kiểm tra (10 Rules)*:
    1. `NO_INLINE_STYLE`: Phát hiện `style={{...}}` trong TSX.
    2. `NO_UNSTABLE_KEY`: Phát hiện `key={index}`, `key={i}`, `key={idx}` trong vòng lặp JSX.
    3. `SEMANTIC_CLICK`: Phát hiện `<div onClick` hoặc `<span onClick` không có role phù hợp.
    4. `NO_TS_ANY`: Phát hiện `: any`, `as any`, `<any>`.
    5. `NO_HARDCODED_HEX`: Phát hiện mã màu hex tùy ý (ví dụ `#06c384` hoặc class Tailwind `bg-[#...]`, `text-[#...]`) thay vì dùng token `--rogym-*`.
    6. `NO_EFFECT_FETCH`: Phát hiện gọi API trực tiếp (`fetch(`, `axios.`) bên trong `useEffect`.
    7. `FORWARD_REF_NAME`: Phát hiện `forwardRef` thiếu thuộc tính `displayName`.
    8. `NO_CONSOLE_LOG`: Phát hiện `console.log` còn sót lại trong mã nguồn.
    9. `NO_DANGEROUS_HTML`: Phát hiện `dangerouslySetInnerHTML` trong các component thông thường (chuẩn OWASP).
    10. `NO_UNSAFE_TARGET_BLANK`: Phát hiện `target="_blank"` thiếu `rel="noopener noreferrer"` (chuẩn OWASP).
  - *Cơ chế báo cáo & Exit code*:
    - In báo cáo chi tiết theo từng file: Tên file, số dòng, mã vi phạm và hướng dẫn khắc phục.
    - In bảng tổng kết thống kê số lượng vi phạm theo từng quy tắc.
    - Mặc định chạy ở chế độ kiểm toán cảnh báo (Exit code 0).
    - Hỗ trợ tham số `--strict`: Trả về Exit code 1 nếu có bất kỳ vi phạm nào, sẵn sàng tích hợp vào CI/CD hoặc pre-commit hook khi hoàn tất refactor.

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
- [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) (File script mới, ~200-280 dòng Node.js thuần).

#### 5. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Chuyên đề 6 tích hợp đầy đủ các quy tắc từ `src/styles/CONVENTIONS.md` và `client/design.md`.
- [ ] Chuyên đề 7 có ví dụ test component cụ thể sử dụng `render`, `screen.getByRole`, và `userEvent.click` trên đúng stack Vitest của dự án.
- [ ] Script `audit-conventions.mjs` chạy thành công bằng lệnh `node client/scripts/audit-conventions.mjs`, quét kiểm tra toàn bộ `client/src` và in bảng tổng kết rõ ràng.

#### 6. 🔍 Kiểm tra xác thực (Verification Gate)
- Chạy thử nghiệm thực tế script `node client/scripts/audit-conventions.mjs` và kiểm tra tính chính xác của output.

---

### PHASE 6: ĐỒNG BỘ TOÀN DIỆN HỆ THỐNG TÀI LIỆU HIỆN HỮU & NGHIỆM THU CHÉO

#### 1. 🎯 Mục tiêu Phase
Đồng bộ hóa toàn bộ 6 tài liệu hiện hữu trong repository để tạo ra một hệ thống tri thức nhất quán, liền mạch: Sửa toàn bộ các broken links, đính chính thông tin kiểm thử, cập nhật quy tắc cho AI theo Bộ 16 Tiêu chuẩn, và liên kết chéo stylesheet conventions.

#### 2. 📋 Chi tiết các Task & Dàn ý Nội dung
- **Task 6.1: Cập nhật `client/UI_COMPONENTS.md`**:
  - Bổ sung **Mục VI. Tiêu Chuẩn Lập Trình Frontend (Frontend Coding Standards)** vào cuối tài liệu.
  - Bảng tra cứu tóm tắt 16 nguyên tắc kèm liên kết sang `client/FRONTEND_CONVENTIONS.md`.
  - Banner dẫn link nổi bật sang thư mục chuyên đề `client/docs/`.
- **Task 6.2: Cập nhật `client/design.md`**:
  - Sửa đổi dòng 8-9: Thay thế đường dẫn hỏng `reusable-ui.md` bằng liên kết chính xác tới [`UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md).
  - Sửa đổi dòng 10-11: Thay thế đường dẫn chưa tồn tại `COMPONENT_CONVENTIONS.md` bằng liên kết chính xác tới [`FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) và [`docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md).
- **Task 6.3: Cập nhật `client/QUICK_START.md`**:
  - Bổ sung ghi chú và đường dẫn tham chiếu bộ quy chuẩn tại phần mở đầu và trong checklist hoàn thành trang mới.
- **Task 6.4: Cập nhật `CLAUDE.md` (Root)**:
  - Đính chính dòng 37: Ghi nhận sự tồn tại của Vitest 2.1 và React Testing Library trong `client/` (thay vì "No test framework is configured in either project").
  - Cập nhật phần Conventions: Bổ sung liên kết tham chiếu tới `client/FRONTEND_CONVENTIONS.md`.
- **Task 6.5: Cập nhật `.claude/rules/ui.md`**:
  - Thay thế nội dung sơ sài hiện tại bằng bản cô đọng toàn diện của 16 nguyên tắc Coding Standards và mô hình phân tầng State 4 lớp để các AI Assistant tự động tuân thủ khi viết mã trong repo.
- **Task 6.6: Cập nhật `client/src/styles/CONVENTIONS.md`**:
  - Bổ sung banner liên kết chéo dẫn tới [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) để đồng nhất nguồn sự thật.
- **Task 6.7: Kiểm toán Toàn bộ Liên kết Markdown & Nghiệm thu Tổng thể**:
  - Rà soát 100% các markdown links tương đối giữa các file để đảm bảo không có link nào bị gãy hoặc trỏ sai đường dẫn.

#### 3. 📦 Sản phẩm đầu ra (Deliverables)
- [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md) (Cập nhật Mục VI).
- [`client/design.md`](../../client/design.md) (Sửa 2 link hỏng).
- [`client/QUICK_START.md`](../../client/QUICK_START.md) (Cập nhật link tham chiếu).
- [`CLAUDE.md`](../../CLAUDE.md) (Đính chính thông tin Vitest & tham chiếu quy chuẩn).
- [`.claude/rules/ui.md`](../../.claude/rules/ui.md) (Đồng bộ toàn bộ 16 quy tắc cho AI).
- [`client/src/styles/CONVENTIONS.md`](../../client/src/styles/CONVENTIONS.md) (Bổ sung banner trỏ về docs 06).

#### 4. ✅ Tiêu chí nghiệm thu (Phase Acceptance Criteria)
- [ ] Toàn bộ 6 tài liệu hiện có được cập nhật chuẩn xác, không làm xáo trộn các nội dung cũ hợp lệ.
- [ ] 100% các liên kết chéo hoạt động chính xác.

#### 5. 🔍 Kiểm tra xác thực (Verification Gate)
- Rà soát tính tồn tại của tất cả các file được liên kết trong 6 file trên.

---

## 4. KỊCH BẢN THỰC THI CHIA 3 BATCHES ĐỘC LẬP (EXECUTION PLAYBOOK)

Để đảm bảo chất lượng tài liệu đạt độ sâu tối đa, tránh rủi ro cạn context window và cho phép kiểm soát chất lượng ở từng chặng, quy trình thực thi được cấu trúc thành **3 Batches độc lập kèm Checkpoint Gates**:

```
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 1: CORE FOUNDATIONS (PHASES 1, 2, 3)                             │
│ 1. Khởi tạo thư mục client/docs/                                       │
│ 2. Viết client/FRONTEND_CONVENTIONS.md (Ma trận 16 Tiêu chuẩn)         │
│ 3. Viết client/docs/README.md                                          │
│ 4. Viết client/docs/01-architecture-and-structure.md                   │
│ 5. Viết client/docs/02-state-management.md                             │
│ 6. Viết client/docs/03-coding-standards.md (16 nguyên tắc, 4 phần)     │
│ ➔ CHECKPOINT GATE 1: Đếm đủ 16 nguyên tắc, kiểm tra cú pháp ví dụ code  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 2: ADVANCED PATTERNS, FORMS & QA TOOLING (PHASES 4, 5)           │
│ 1. Viết client/docs/04-component-patterns.md (Multi-level ErrorBoundary│
│ 2. Viết client/docs/05-forms-and-validation.md (Tầng 1 + RFC Tầng 2)   │
│ 3. Viết client/docs/06-styling-and-design-tokens.md                    │
│ 4. Viết client/docs/07-testing-and-quality-assurance.md                │
│ 5. Tạo script client/scripts/audit-conventions.mjs (10 Rules)          │
│ ➔ CHECKPOINT GATE 2: Chạy node client/scripts/audit-conventions.mjs   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ BATCH 3: SYSTEM SYNC & FINAL ACCEPTANCE (PHASE 6)                      │
│ 1. Cập nhật client/UI_COMPONENTS.md (Mục VI)                           │
│ 2. Sửa 2 link hỏng trong client/design.md                              │
│ 3. Cập nhật client/QUICK_START.md                                      │
│ 4. Cập nhật CLAUDE.md (đính chính Vitest)                              │
│ 5. Cập nhật .claude/rules/ui.md (16 nguyên tắc cho AI)                 │
│ 6. Cập nhật client/src/styles/CONVENTIONS.md                           │
│ ➔ CHECKPOINT GATE 3: Xác thực 100% relative links & nghiệm thu đóng gói│
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. MA TRẬN SẢN PHẨM ĐẦU RA (DELIVERABLES MATRIX)

| STT | Tác vụ | Đường dẫn File (Tương đối) | Loại tài liệu / Công cụ | Batch | Mô tả sản phẩm |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **1** | **[NEW]** | [`docs/VI/frontend-conventions-implementation-plan.md`](./frontend-conventions-implementation-plan.md) | Quản trị dự án | - | Bản kế hoạch tổng thể đã qua rà soát đa chiều v5.1 |
| **2** | **[NEW]** | [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) | Master Portal | **Batch 1** | Cổng vào chính & Ma trận 16 nguyên tắc cốt lõi |
| **3** | **[NEW]** | [`client/docs/README.md`](../../client/docs/README.md) | Điều hướng | **Batch 1** | Sitemaps & 3 Lộ trình đọc theo vai trò |
| **4** | **[NEW]** | [`client/docs/01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md) | Chuyên đề 1 | **Batch 1** | Kiến trúc thư mục, Co-location & Component Anatomy |
| **5** | **[NEW]** | [`client/docs/02-state-management.md`](../../client/docs/02-state-management.md) | Chuyên đề 2 | **Batch 1** | Phân tầng State 4 lớp & Derived State |
| **6** | **[NEW]** | [`client/docs/03-coding-standards.md`](../../client/docs/03-coding-standards.md) | Chuyên đề 3 | **Batch 1** | Chi tiết 16 Nguyên tắc Coding Standards (Khung 4 phần) |
| **7** | **[NEW]** | [`client/docs/04-component-patterns.md`](../../client/docs/04-component-patterns.md) | Chuyên đề 4 | **Batch 2** | React Design Patterns nâng cao (Error Boundary) |
| **8** | **[NEW]** | [`client/docs/05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md) | Chuyên đề 5 | **Batch 2** | Xử lý Form Tầng 1 (Bắt buộc) & Tầng 2 (Định hướng RFC) |
| **9** | **[NEW]** | [`client/docs/06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md) | Chuyên đề 6 | **Batch 2** | Styling, Tokens `--rogym-*`, BEM & Mobile-first |
| **10** | **[NEW]** | [`client/docs/07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md) | Chuyên đề 7 | **Batch 2** | Kiểm thử Vitest, Code Review & Definition of Done |
| **11** | **[NEW]** | [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) | Tooling Script | **Batch 2** | Script Node.js kiểm tra tĩnh vi phạm quy chuẩn (10 Rules) |
| **12** | **[MODIFY]** | [`client/UI_COMPONENTS.md`](../../client/UI_COMPONENTS.md) | Tài liệu UI | **Batch 3** | Bổ sung Mục VI tóm lược & Link liên kết |
| **13** | **[MODIFY]** | [`client/design.md`](../../client/design.md) | Tài liệu Design | **Batch 3** | Sửa 2 link hỏng (`reusable-ui.md` & `COMPONENT_CONVENTIONS.md`) |
| **14** | **[MODIFY]** | [`client/QUICK_START.md`](../../client/QUICK_START.md) | Onboarding | **Batch 3** | Thêm tham chiếu bộ quy chuẩn cho dev mới |
| **15** | **[MODIFY]** | [`CLAUDE.md`](../../CLAUDE.md) | Hướng dẫn AI Root | **Batch 3** | Đính chính Vitest cho client & tham chiếu quy chuẩn |
| **16** | **[MODIFY]** | [`.claude/rules/ui.md`](../../.claude/rules/ui.md) | Quy tắc AI | **Batch 3** | Bổ sung 16 nguyên tắc cô đọng cho AI assistant |
| **17** | **[MODIFY]** | [`client/src/styles/CONVENTIONS.md`](../../client/src/styles/CONVENTIONS.md) | Styling Docs | **Batch 3** | Bổ sung banner liên kết sang docs 06 |

---

## 6. QUY CHUẨN NGHIỆM THU TOÀN DIỆN (FINAL ACCEPTANCE GATES)

Hệ thống tài liệu và công cụ phải vượt qua 5 cổng nghiệm thu:

- **Gate 1: Tính Đầy Đủ & Khung Chuẩn Hóa (Completeness & Framework)**:
  - Toàn bộ 16 nguyên tắc Coding Standards được phân tích đầy đủ không bỏ sót bất kỳ nguyên tắc nào.
  - Mỗi nguyên tắc đều có đầy đủ 4 phần: Rationale (dẫn chiếu chuẩn OWASP, TkDodo, React.dev, Bulletproof), ❌ Don't code, ✅ Do code (100% domain gym RoGym), và 🔍 Checklist kiểm tra.
- **Gate 2: Tính Chính Xác Kỹ Thuật (Technical Accuracy)**:
  - Tất cả ví dụ code minh họa phải phản ánh đúng API hiện tại của dự án (React 18 hooks, TanStack Query v5 syntax, Zustand 4 selective selectors, Tailwind CSS, RoGym UI components).
  - Không có syntax error hoặc type error trong các đoạn code minh họa.
  - Phân định rõ ràng Form Tầng 1 (áp dụng ngay) và Form Tầng 2 (định hướng tương lai kèm cảnh báo disclaimer rõ ràng).
- **Gate 3: Tính Khả Thi Của Công Cụ Kiểm Tra (Tooling Feasibility)**:
  - Script `client/scripts/audit-conventions.mjs` chạy độc lập bằng Node.js thuần thành công, quét được toàn bộ `client/src/`, kiểm tra đầy đủ 10 rules (bao gồm cả OWASP security rules), in báo cáo chi tiết và bảng thống kê tổng hợp.
- **Gate 4: Tính Toàn Vẹn Liên Kết Hệ Thống (Link Integrity)**:
  - 100% markdown relative links giữa các tài liệu hoạt động chính xác.
  - Đã khắc phục triệt để các link hỏng trong `client/design.md` và đồng bộ `CLAUDE.md`, `.claude/rules/ui.md`, `CONVENTIONS.md`.
- **Gate 5: An Toàn Mã Nguồn Sản Xuất (Zero Production Code Impact)**:
  - Không có bất kỳ dòng code logic nào trong `client/src/` hoặc `client/package.json` bị chỉnh sửa trong đợt triển khai này.

---

## 7. CHIẾN LƯỢC QUẢN TRỊ RỦI RO & CHUYỂN GIAO KỸ THUẬT

| Rủi ro tiềm ẩn | Mức độ | Biện pháp phòng ngừa & Giảm thiểu |
| :--- | :---: | :--- |
| **Tài liệu quá lý thuyết, xa rời codebase thực tế** | Cao | Toàn bộ ví dụ Do/Don't được trích xuất trực tiếp từ các entity thực tế trong `client/src/` (`PaymentPage`, `TrainerStudentsPage`, `authStore`, `Button.tsx`). |
| **Nhầm lẫn sử dụng thư viện chưa cài đặt (Zod, React Hook Form)** | Trung bình | Gắn disclaimer cảnh báo nổi bật ở đầu Mục Form Tầng 2, quy định rõ Form Tầng 1 là chuẩn bắt buộc duy nhất cho codebase hiện tại. |
| **Bỏ sót lỗ hổng bảo mật Frontend** | Cao | Đưa tiêu chuẩn Frontend Security (OWASP) thành Tiêu chuẩn 14 độc lập, kèm quy tắc quét `dangerouslySetInnerHTML` và `target="_blank"` trong script audit. |
| **Lạm dụng premature memoization gây hại hiệu năng** | Trung bình | Quy định rõ ranh giới khi nào dùng/cấm dùng `useMemo`/`useCallback` theo chỉ dẫn chính thức từ react.dev trong Tiêu chuẩn 4. |
| **Phân mảnh tài liệu và đứt gãy liên kết cũ** | Trung bình | Kiểm toán toàn diện 6 tài liệu hiện hữu, sửa sạch 2 link hỏng trong `design.md` và đính chính thông tin Vitest trong `CLAUDE.md`. |
| **Quá tải context window khi thực thi** | Trung bình | Cơ cấu kịch bản thực thi thành 3 Batches độc lập có Checkpoint Gates rõ ràng, cho phép dừng/nghỉ hoặc bàn giao mượt mà giữa các phiên làm việc. |
| **Quy chuẩn ban hành nhưng không ai kiểm tra** | Trung bình | Cung cấp sẵn script kiểm tra tĩnh `client/scripts/audit-conventions.mjs` để dev và reviewer chạy kiểm tra mã nguồn tự động ngay lập tức. |
