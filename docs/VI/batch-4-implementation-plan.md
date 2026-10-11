# KẾ HOẠCH TRIỂN KHAI BATCH 4: DỌN DẸP TÀI LIỆU & TRIỆT TIÊU 100% LỖI & CẢNH BÁO CODEBASE FRONTEND (ZERO-DEBT ENTERPRISE SUITE)

> **Mã kế hoạch:** `ROGYM-PLAN-BATCH-4-ZERO-DEBT-2026`  
> **Dự án:** RoGym Management System — Frontend `client/`  
> **Phiên bản:** `2.2.0-ENTERPRISE-ZERO-DEBT-EXPANDED` (Mở rộng kiểm soát toàn diện 8 phân vùng thư mục & phân rã mịn 11 Sub-Phases Tháp Ngữ Nghĩa qua `/grill-me`)  
> **Người khởi tạo:** RoGym Core Architecture & Pair Programming Agent  
> **Tài liệu nền tảng:** [docs/VI/frontend-conventions-implementation-plan.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/frontend-conventions-implementation-plan.md)  
> **Trạng thái xuất phát:** Batch 1, Batch 2, Batch 3 đã hoàn tất 100% đạt chuẩn Checkpoint Gates.  
> **Nguyên tắc thực thi tối thượng:** **Làm chắc chắn từng bước, không cần làm nhanh, tối đa hiệu quả và hạn chế tối đa rủi ro**. Sau khi hoàn thành từng phần nhỏ (Sub-Phase), tiến hành kiểm tra tự động và **đợi User xác nhận đạt yêu cầu** rồi mới chuyển sang Sub-Phase tiếp theo.  
> **Mục tiêu cuối cùng:**  
> 1. Dọn dẹp sạch sẽ toàn bộ tài liệu thừa bên ngoài, giữ nguyên nguồn chân lý tập trung duy nhất tại [client/docs/](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/) và [client/FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md); sửa triệt để broken links trong tài liệu.  
> 2. Triệt tiêu **100% vi phạm cấp ERROR (345 lỗi trên đúng 78 files thực tế)** -> Đạt mốc **0 ERRORS**.  
> 3. Triệt tiêu **100% vi phạm cấp WARNING (2,768 cảnh báo trên 276 files)** -> Đạt mốc **0 WARNINGS**.  
> 4. Mở rộng kiểm soát chất lượng toàn diện trên **cả 8 phân vùng thư mục** của `client/src/`: `pages`, `components`, `layouts`, `lib`, `hooks`, `services`, `stores`, `@types`.  
> 5. Toàn bộ test suites Vitest (`npm test` - 92 test suites, 475 unit tests sau khi dọn kit), TypeScript check (`npm run type-check`), ESLint (`npm run lint`) và Vite production build (`npm run build`) đạt 100% PASS.

---

## MỤC LỤC
1. [Bối cảnh kỹ thuật, Ma trận 8 Phân vùng & Quyết định cốt lõi (/grill-me)](#1-bối-cảnh-kỹ-thuật-ma-trận-8-phân-vùng--quyết-định-cốt-lõi-grill-me)
2. [Kiến trúc Chiến lược 2 Tầng Lũy Tiến (13 Phases & 11 Sub-Phases Architecture)](#2-kiến-trúc-chiến-lược-2-tầng-lũy-tiến-13-phases--11-sub-phases-architecture)
3. [TẦNG 1: Dọn Dẹp Tài Liệu & Triệt Tiêu 100% ERROR (345 Errors -> 0 Errors)](#3-tầng-1-dọn-dẹp-tài-liệu--triệt-tiêu-100-error-345-errors---0-errors)
   - [Phase 4.1: Dọn dẹp tài liệu thừa, sửa broken links & thiết lập verify-batch-4](#phase-41-dọn-dẹp-tài-liệu-thừa-sửa-broken-links--thiết-lập-verify-batch-4)
   - [Phase 4.2: Triệt tiêu ERROR tầng dùng chung (Core, Layouts, Lib - 12 files, 42 errors)](#phase-42-triệt-tiêu-error-tầng-dùng-chung-core-layouts-lib---12-files-42-errors)
   - [Phase 4.3: Triệt tiêu ERROR tầng Auth, Home, Public, Liff (8 files, 19 errors)](#phase-43-triệt-tiêu-error-tầng-auth-home-public-liff---8-files-19-errors)
   - [Phase 4.4: Triệt tiêu ERROR nhóm Dev Tools & Showcase (6 files, 91 errors)](#phase-44-triệt-tiêu-error-nhóm-dev-tools--showcase---6-files-91-errors)
   - [Phase 4.5: Triệt tiêu ERROR Module Member (20 files, 48 errors)](#phase-45-triệt-tiêu-error-module-member---20-files-48-errors)
   - [Phase 4.6: Triệt tiêu ERROR Module Staff & Trainer, khử XSS (22 files, 98 errors)](#phase-46-triệt-tiêu-error-module-staff--trainer-khử-xss---22-files-98-errors)
   - [Phase 4.7: Triệt tiêu ERROR Module Owner (10 files, 47 errors)](#phase-47-triệt-tiêu-error-module-owner---10-files-47-errors)
   - [Phase 4.8: Quét tổng thể Tầng 1, Đóng cổng 0 ERRORS Milestone](#phase-48-quét-tổng-thể-tầng-1-đóng-cổng-0-errors-milestone)
4. [TẦNG 2: Triệt Tiêu Toàn Diện 100% WARNING (2,768 Warnings -> 0 Warnings)](#4-tầng-2-triệt-tiêu-toàn-diện-100-warning-2768-warnings---0-warnings)
   - [Phase 4.9 (W1): Kiến trúc Dữ liệu & Type Safety (17 files, 24 vị trí: hooks, components, lib, pages)](#phase-49-w1-kiến-trúc-dữ-liệu--type-safety-17-files-24-vị-trí-hooks-components-lib-pages)
   - [Phase 4.10 (W2): Design System, Code Hygiene & Thang Z-Index (133 vị trí: components, layouts, pages)](#phase-410-w2-design-system-code-hygiene--thang-z-index-133-vị-trí-components-layouts-pages)
   - [Phase 4.11 (W3): Chuẩn hóa Tháp Ngữ Nghĩa Semantic Tags (NO_NONSEMANTIC_TAGS - 2,533 vị trí trên 11 Sub-Phases)](#phase-411-w3-chuẩn-hóa-tháp-ngữ-nghĩa-semantic-tags-no_nonsemantic_tags---2533-vị-trí-trên-11-sub-phases)
     - [Nhóm C1: Hạ tầng dùng chung, Công khai & Dev Tools (869 vị trí - 4 Sub-Phases)](#nhóm-c1-hạ-tầng-dùng-chung-công-khai--dev-tools-869-vị-trí---4-sub-phases)
     - [Nhóm C2: Module Member (716 vị trí - 3 Sub-Phases)](#nhóm-c2-module-member-716-vị-trí---3-sub-phases)
     - [Nhóm C3: Module Staff & Trainer (670 vị trí - 3 Sub-Phases)](#nhóm-c3-module-staff--trainer-670-vị-trí---3-sub-phases)
     - [Nhóm C4: Module Owner Quản trị (278 vị trí - 1 Sub-Phase)](#nhóm-c4-module-owner-quản-trị-278-vị-trí---1-sub-phase)
   - [Phase 4.12 (W4): Tái cấu trúc file vượt 250 dòng vật lý (FILE_SIZE_LIMIT - 78 files)](#phase-412-w4-tái-cấu-trúc-file-vượt-250-dòng-vật-lý-file_size_limit---78-files)
   - [Phase 4.13: Nghiệm thu Toàn diện Hệ thống, Nâng cấp Ratchet Engine & Chuẩn hóa Test Baseline (ZERO-DEBT FINAL ACCEPTANCE)](#phase-413-nghiệm-thu-toàn-diện-hệ-thống-nâng-cấp-ratchet-engine--chuẩn-hóa-test-baseline-zero-debt-final-acceptance)
5. [Chiến lược Quản trị Rủi ro & Phòng ngừa Lỗi](#5-chiến-lược-quản-trị-rủi-ro--phòng-ngừa-lỗi)
6. [Ma trận Sản phẩm Đầu ra Toàn diện (Deliverables Matrix)](#6-ma-trận-sản-phẩm-đầu-ra-toàn-diện-deliverables-matrix)
7. [Quy chuẩn Nghiệm thu 6 Cổng (Final Acceptance Gates)](#7-quy-chuẩn-nghiệm-thu-6-cổng-final-acceptance-gates)

---

## 1. BỐI CẢNH KỸ THUẬT, MA TRẬN 8 PHÂN VÙNG & QUYẾT ĐỊNH CỐT LÕI (/GRILL-ME)

### 1.1. Hiện trạng Codebase Toàn diện (Audit Summary)
Quét toàn diện `client/src/` bằng `node client/scripts/audit-conventions.mjs --summary`:
- **345 ERRORS trên đúng 78 files vật lý**:
  - `NO_RAW_INTERACTIVE_ELEMENTS`: 246 vị trí dùng thẻ `<button>`, `<a>`, `<form>` native trên trang thay vì UI Primitives.
  - `NO_RAW_COLORS_IN_JSX`: 98 vị trí còn chứa mã màu hardcode (`#...`, `rgba(...)`, arbitrary classes) trong JSX.
  - `NO_DANGEROUS_HTML`: 1 vị trí tiềm ẩn nguy cơ XSS (`dangerouslySetInnerHTML` trong `RenewalPage.tsx`).
- **2,768 WARNINGS trên 276 files**:
  - `NO_NONSEMANTIC_TAGS`: 2,533 vị trí thẻ `div`/`span` không có chú thích ngữ nghĩa.
  - `FILE_SIZE_LIMIT`: 78 files `.tsx` vượt quá 250 dòng vật lý.
  - `NO_MAGIC_DIMENSIONS`: 71 vị trí arbitrary pixel dimensions (`w-[327px]`, `min-h-[400px]`).
  - `NO_INLINE_STYLE`: 35 vị trí dùng `style={{ ... }}`.
  - `NO_EFFECT_FETCH`: 19 vị trí gọi API trực tiếp trong `useEffect` trên 14 files thực tế.
  - `NO_UNSTABLE_KEY`: 12 vị trí dùng `key={index}` trong JSX.
  - `SEMANTIC_CLICK`: 7 vị trí gán `onClick` lên non-interactive element mà thiếu keyboard/role.
  - `NO_RAW_SVG_IN_JSX`: 6 vị trí nhúng `<svg>` thô trên trang.
  - `NO_HARDCODED_API_URL`: 3 vị trí hardcode URL `/api/v1/...` trong component (`TrainerReviewsModal.tsx`).
  - `NO_TS_ANY`: 2 vị trí sử dụng `: any` (`Breadcrumb.tsx` và `toast.tsx`).
  - `NO_MAGIC_Z_INDEX`: 2 vị trí dùng z-index tùy ý ngoài thang 5 tầng (`ChatInput.tsx` và `Tooltip.tsx`).

### 1.2. Bảng Ma trận Kiểm soát 8 Phân vùng Thư mục (`client/src/`)

Dự án quy hoạch rõ ràng trách nhiệm triệt tiêu nợ kỹ thuật trên toàn bộ 8 phân vùng của codebase `client/src/`:

| Phân vùng thư mục | Tổng số files có nợ | Errors | Warnings | Chi tiết các vi phạm hiện hữu | Phase xử lý chính |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **`src/components/`** | 38 | 38 | 282 | 38 errors (31 raw interactive & 7 raw colors trong Chat, Staff, Trainer, Package, Workout); 207 nonsemantic tags, 41 magic dimensions, 7 inline styles, 4 unstable keys, 5 effect fetch, 2 magic z-index, 1 ts any, 15 file size limits. | Phase 4.2 (Errors), Phase 4.9 -> 4.11.1a, 4.12 (Warnings) |
| **`src/layouts/`** | 2 | 3 | 5 | 3 errors (1 raw interactive, 2 raw colors trong `DashboardLayout`); 4 nonsemantic tags (`DashboardLayout`: 3, `AuthLayout`: 1), 1 inline style (`DashboardLayout`). | Phase 4.2 (Errors), Phase 4.10 & 4.11.1a (Warnings) |
| **`src/lib/`** | 1 | 1 | 1 | 1 error raw button trong `toast.tsx`; 1 warning `NO_TS_ANY` trong `toast.tsx`. Các file lib khác (`query-keys`, `api-error`, `date`, `subscription`) đã sạch 100%. | Phase 4.2 (Error), Phase 4.9 (Warning) |
| **`src/hooks/`** | 2 | 0 | 2 | 2 warnings `NO_EFFECT_FETCH` (`useSubscriptionExpiry.ts` và `useTrainerPlans.ts`). Các custom hooks khác sạch 100%. | Phase 4.9 (W1) |
| **`src/pages/`** | 92 | 303 | 2,477 | 303 errors và 2,477 warnings trên Auth, Home, Liff, Dev, Member, Staff, Trainer, Owner. | Phase 4.3 -> 4.7 (Errors), Phase 4.9 -> 4.12 (Warnings) |
| **`src/` (Root)** | 1 | 0 | 1 | 1 warning `FILE_SIZE_LIMIT` trên `App.tsx` (Route definitions). | Phase 4.12 (W4 Exempt) |
| **`src/services/`** | 0 | 0 | 0 | 0 errors, 0 warnings trong audit engine; đạt chuẩn ESLint & Type-check. Giữ vai trò cung cấp API client an toàn khi refactor `useQuery`. | Phase 4.9 & 4.13 (Type Safety Audit) |
| **`src/stores/`** | 0 | 0 | 0 | 0 errors, 0 warnings trong audit engine; đạt chuẩn Zustand state stores. | Phase 4.9 & 4.13 (Contract Verification) |
| **`src/@types/`** | 0 | 0 | 0 | 0 errors, 0 warnings trong audit engine; chứa type definitions dùng chung. | Phase 4.9 & 4.13 (Strict Type Alignment) |

### 1.3. Các Quyết định Kỹ thuật Cốt lõi Đã Thống Nhất Qua `/grill-me`
1. **Kiểm soát toàn diện 8 phân vùng thư mục**: Bổ sung bảng ma trận 8 thư mục; quy định rõ ràng từng phase giải quyết nợ kỹ thuật của thư mục nào; thêm checklist kiểm toán Type Safety & Clean Code cho `services`, `stores`, `@types` tại các Checkpoint Gates.
2. **Đảo thứ tự ưu tiên: Chuẩn hóa Tháp Ngữ Nghĩa (Phase 4.11) TRƯỚC khi Tách file > 250 dòng (Phase 4.12)**:
   - Triệt tiêu 2,533 thẻ `div`/`span` trên cấu trúc file hiện tại để cố định tuyệt đối đường dẫn, vị trí kiểm toán và không xáo trộn context window.
   - Khi chuyển sang Phase 4.12 tách nhỏ các page lớn, các component con được cắt ra từ các khối ngữ nghĩa chuẩn mực (`<section>`, `<article>`, `<aside>`), đảm bảo 100% không tái sinh nợ ngữ nghĩa.
3. **Phân rã Tháp Ngữ Nghĩa thành 11 Sub-Phases siêu mịn & Bổ sung 14 files bị bỏ sót (Phase 4.11)**:
   - Bổ sung toàn diện 14 files vật lý bị bỏ sót (10 file Member, 1 file Trainer, 3 file Owner) và đính chính số lượng chi tiết từng file thực tế vào kế hoạch.
   - Mỗi sub-phase chỉ dao động từ **99 đến 340 vị trí** (trung bình ~230 vị trí) kèm checkpoint gate độc lập.
4. **Chiến lược kiểm soát 9 Shared Components trong `src/components/` vượt 250 dòng (Phase 4.12)**:
   - Tách sub-components/hooks cho các modal/picker/widget lớn (`SessionDetailModal`, `PackagePicker`, `NotificationBell`, `ChatWindow`, `FloatingChatWidget`, `StaffScheduleCalendar`, `ExerciseSearchPicker`).
   - Gắn miễn trừ kỹ thuật có cấu trúc `// rogym-convention-exempt: FILE_SIZE_LIMIT [Compound Core Layout Component]` cho 2 files kết dính cốt lõi: `Sidebar.tsx` và `ChatInput.tsx`.
5. **Đồng bộ toàn diện Thang 5 Tầng Z-Index (Phase 4.10)**:
   - Mở rộng cấu hình `zIndex: { 100: '100' }` trong `client/tailwind.config.js` để class `z-100` sinh CSS chuẩn cho Tầng 4 (Notification/Toast/Tooltip).
   - Đưa `Tooltip.tsx` về class `z-100` và `ChatInput.tsx` (Popover) về `z-20` (Tầng Dropdown/Popover).
6. **Nâng cấp Ratchet Engine trong `audit-conventions.mjs` bảo vệ Zero-Debt vĩnh viễn (Phase 4.13)**:
   - Cho phép chế độ `--strict` kiểm tra chống thoái lui trên toàn bộ 19 rules (cả ERROR lẫn WARNING) một khi baseline đã sạch `{}`.
   - Chuẩn hóa assertion trong `src/test/audit-conventions.test.ts` để khóa chặt 0 debt trên CI/CD.
7. **Kịch bản kiểm tra `verify-batch-4.mjs` đa tầng tối ưu**:
   - Kiểm tra nhanh chỉ số audit của step/sub-phase (< 1s); chạy test co-located tương ứng của module; chỉ chạy full 92 test files + full type-check tại các cổng lớn (Gate 4.1, Gate 4.8 0-ERRORS, và Gate 4.13 Zero-Debt).

---

## 2. KIẾN TRÚC CHIẾN LƯỢC 2 TẦNG LŨY TIẾN (13 PHASES & 11 SUB-PHASES ARCHITECTURE)

```mermaid
flowchart TD
    subgraph TIER1 ["TẦNG 1: DỌN DẸP TÀI LIỆU & TRIỆT TIÊU 100% ERROR (0 ERRORS MILESTONE)"]
        P1["Phase 4.1: Xóa tài liệu cũ, dọn kit, sửa link & tạo verify-batch-4"]
        P2["Phase 4.2: Khử 42 errors Core, Layouts & Lib (12 files) [Còn 303]"]
        P3["Phase 4.3: Khử 19 errors Auth, Home, Public, Liff (8 files) [Còn 284]"]
        P4["Phase 4.4: Khử 91 errors Dev Tools & Showcase (6 files, LineMockInbox: 82) [Còn 193]"]
        P5["Phase 4.5: Khử 48 errors Module Member (20 files) [Còn 145]"]
        P6["Phase 4.6: Khử 98 errors Staff & Trainer, khử XSS RenewalPage (22 files) [Còn 47]"]
        P7["Phase 4.7: Khử 47 errors Module Owner (10 files) [Đạt 0 ERRORS]"]
        P8["Phase 4.8: Quét tổng thể Tầng 1, Đóng cổng 0 ERRORS Milestone"]
        P1 --> P2 --> P3 --> P4 --> P5 --> P6 --> P7 --> P8
    end

    subgraph TIER2 ["TẦNG 2: TRIỆT TIÊU TOÀN DIỆN 100% WARNINGS (ZERO-DEBT MILESTONE)"]
        P9["Phase 4.9 (W1): Dữ liệu & Types (17 files, 24 vị trí: hooks, lib, components, pages)"]
        P10["Phase 4.10 (W2): Design System & Z-Index Scale (133 vị trí: components, layouts, pages)"]
        
        subgraph W3 ["Phase 4.11 (W3): Tháp Ngữ Nghĩa Semantic Tags (2,533 vị trí - 11 Sub-Phases)"]
            direction TB
            subgraph G1 ["Nhóm C1: Shared, Layouts, Public, Dev (869 vị trí)"]
                S1A["4.11.1a: Shared & Layouts (211)"]
                S1B["4.11.1b: Auth, Home, Liff (179)"]
                S1C["4.11.1c: Dev Showcase (286)"]
                S1D["4.11.1d: Dev Line Mock (193)"]
                S1A --> S1B --> S1C --> S1D
            end
            subgraph G2 ["Nhóm C2: Member (716 vị trí - 31 files)"]
                S2A["4.11.2a: Member Core & Account (277 vị trí - 11 files)"]
                S2B["4.11.2b: Member Gói tập & Đăng ký (99 vị trí - 9 files)"]
                S2C["4.11.2c: Member Workout & Book PT (340 vị trí - 12 files)"]
                S2A --> S2B --> S2C
            end
            subgraph G3 ["Nhóm C3: Staff & Trainer (670 vị trí - 24 files)"]
                S3A["4.11.3a: Staff Hội viên & Gia hạn (201 vị trí - 5 files)"]
                S3B["4.11.3b: Staff Vận hành & Thiết bị (181 vị trí - 7 files)"]
                S3C["4.11.3c: Trainer Huấn luyện & Học viên (288 vị trí - 12 files)"]
                S3A --> S3B --> S3C
            end
            subgraph G4 ["Nhóm C4: Owner (278 vị trí - 13 files)"]
                S4["4.11.4: Owner Quản trị & Báo cáo (278 vị trí - 13 files)"]
            end
            G1 --> G2 --> G3 --> G4
        end

        P12["Phase 4.12 (W4): Tái cấu trúc file vượt 250 dòng (FILE_SIZE_LIMIT - 78 files)"]
        P13["Phase 4.13: Nghiệm thu Toàn diện Hệ thống & Chuẩn hóa Test Baseline (ZERO-DEBT)"]
        P8 --> P9 --> P10 --> W3 --> P12 --> P13
    end
```

---

## 3. TẦNG 1: DỌN DẸP TÀI LIỆU & TRIỆT TIÊU 100% ERROR (345 ERRORS -> 0 ERRORS)

### Phase 4.1: Dọn dẹp tài liệu thừa, sửa broken links & thiết lập verify-batch-4

#### 1. 🎯 Mục tiêu:
Loại bỏ 100% các tài liệu thừa/cũ bên ngoài thư mục `client/docs/`, xóa bỏ thư mục kit cũ `client/design-system-kit/`, khắc phục triệt để các liên kết markdown cũ để không bị gãy link, thiết lập script kiểm tra tự động `verify-batch-4.mjs` và khởi tạo file tiến độ `batch-4-implementation-progress.md`.

#### 2. 📋 Danh sách công việc chi tiết:
1. **Xóa 6 tài liệu và thư mục cũ**:
   - `client/UI_COMPONENTS.md`
   - `client/QUICK_START.md`
   - `client/design.md`
   - `client/design-system-kit/` (Xóa toàn bộ thư mục, code components, utils và 5 test files).
   - `client/src/components/ui/DESIGN_SYSTEM.md`
   - `client/src/styles/CONVENTIONS.md`
2. **Sửa các broken links trong tài liệu hệ thống**:
   - Sửa dòng 251 của [client/docs/01-architecture-and-structure.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/01-architecture-and-structure.md): Thay link `../UI_COMPONENTS.md` thành `./04-component-patterns.md`.
   - Sửa dòng 918 của [client/docs/03-coding-standards.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/03-coding-standards.md): Thay link `../src/styles/CONVENTIONS.md` thành `./06-styling-and-design-tokens.md`.
   - Sửa [client/README.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/README.md):
     - Dòng 5: Xóa tham chiếu tới `design.md` và `reusable-ui.md`, trỏ tới [FRONTEND_CONVENTIONS.md](./FRONTEND_CONVENTIONS.md) và [docs/README.md](./docs/README.md).
     - Dòng 232: Thay `design.md` và `CONVENTIONS.md` thành `FRONTEND_CONVENTIONS.md` và `docs/06-styling-and-design-tokens.md`.
     - Dòng 239 - 241: Cập nhật danh sách liên kết tài liệu trỏ về `FRONTEND_CONVENTIONS.md` và `docs/README.md`.
3. **Cập nhật [CLAUDE.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/CLAUDE.md) (Root)**:
   - Cập nhật thông tin test runner Vitest 2.1 & React Testing Library trong `client/` (`npm run test`, `npm run test:watch`, `npm run test:coverage`), các lệnh audit (`npm run audit:summary`, `npm run audit:strict`), và liên kết tham chiếu tới `client/FRONTEND_CONVENTIONS.md`.
4. **Cập nhật [.claude/rules/ui.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.claude/rules/ui.md)**:
   - Bổ sung 19 quy tắc cô đọng từ [client/AGENTS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/AGENTS.md): Tháp Ngữ Nghĩa, 100% CSS HEX, cấm mã màu JSX thô, cú pháp comment ngoại lệ `{/* rogym-convention-exempt: RULE_ID [Lý do] */}`.
5. **Xây dựng `client/scripts/verify-batch-4.mjs`**:
   - Hỗ trợ cờ `--step=4.x` (từ 4.1 đến 4.13), chi tiết `--step=4.11.1a` -> `4.11.4`, cờ lọc `--scope=<folder>` và `--all`.
   - Tại Step 4.1: Xác nhận 6 tài liệu/kit đã bị xóa, chạy `verify-docs-integrity.mjs` đạt 0 lỗi liên kết, xác nhận số test suites hiện hữu là 92 test files.
   - Thêm npm script `"verify:batch-4": "node scripts/verify-batch-4.mjs --all"` vào [client/package.json](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/package.json).
6. **Khởi tạo [docs/VI/batch-4-implementation-progress.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/batch-4-implementation-progress.md)**:
   - Bảng theo dõi tiến độ chi tiết 13 Phase của Batch 4, nhật ký thực thi và khu vực phản hồi của User.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.1**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.1`
> - Chạy: `node client/scripts/verify-docs-integrity.mjs` (0 errors)
> - Chạy: `npm --prefix client test` (92 test files pass 100%, 475 unit tests)
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.2.

---

### Phase 4.2: Triệt tiêu ERROR tầng dùng chung (Core, Layouts, Lib - 12 files, 42 errors)

#### 1. 🎯 Mục tiêu:
Loại bỏ 42 lỗi vi phạm cấp ERROR (`NO_RAW_INTERACTIVE_ELEMENTS` và `NO_RAW_COLORS_IN_JSX`) trong 12 file thuộc `components/`, `layouts/`, `lib/`, giảm tổng lỗi codebase từ 345 xuống 303 errors.

#### 2. 📋 Danh sách 12 files xử lý & số lỗi chi tiết:
**Phân vùng `src/components/` (10 files, 38 errors):**
1. `src/components/PackagePicker.tsx` (7 errors: 1 raw color, 6 raw interactive)
2. `src/components/chat/ChatInput.tsx` (4 errors: 4 raw interactive)
3. `src/components/chat/ChatWindow.tsx` (2 errors: 2 raw interactive)
4. `src/components/chat/FloatingChatWidget.tsx` (2 errors: 2 raw interactive)
5. `src/components/shared/NotificationBell.tsx` (1 error: 1 raw color)
6. `src/components/shared/Sidebar.tsx` (2 errors: 2 raw color)
7. `src/components/staff/StaffScheduleCalendar.tsx` (5 errors: 2 raw color, 3 raw interactive)
8. `src/components/trainer/SessionDetailModal.tsx` (12 errors: 12 raw interactive)
9. `src/components/ui/ConfirmDialog.tsx` (1 error: 1 raw color)
10. `src/components/workout/ExerciseSearchPicker.tsx` (2 errors: 2 raw interactive)

**Phân vùng `src/layouts/` (1 file, 3 errors):**
11. `src/layouts/DashboardLayout.tsx` (3 errors: 1 raw interactive button, 2 raw color)

**Phân vùng `src/lib/` (1 file, 1 error):**
12. `src/lib/toast.tsx` (1 error: 1 raw interactive button)

#### 3. 🛠️ Quy chuẩn chuyển đổi:
- **Thẻ `<button>` trần**: Thay bằng `<Button variant="icon" size="compact" onClick={...}>` hoặc `<Button variant="primary">`.
- **Thẻ `<a>` trần**: Thay bằng `<ButtonLink to="...">` (nội bộ) hoặc `<ButtonAnchor href="..." target="_blank" rel="noopener noreferrer">` (ngoài).
- **Màu JSX thô (`bg-[#080e0b]`, `text-[rgba(...)]`)**: Thay bằng Tailwind semantic token (`bg-background`, `bg-card`, `text-primary`) hoặc CSS variables token.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.2**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.2`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 345 xuống **303 ERRORS** (-42 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.3.

---

### Phase 4.3: Triệt tiêu ERROR tầng Auth, Home, Public, Liff (8 files, 19 errors)

#### 1. 🎯 Mục tiêu:
Triệt tiêu 19 lỗi vi phạm cấp ERROR trong 8 files thuộc luồng xác thực, trang chủ công khai và entrypoint LINE LIFF, giảm tổng lỗi từ 303 xuống 284 errors.

#### 2. 📋 Danh sách 8 files xử lý & số lỗi chi tiết:
1. `src/pages/auth/ForgotPasswordPage.tsx` (2 errors: 2 raw interactive)
2. `src/pages/auth/LoginPage.tsx` (3 errors: 2 raw color, 1 raw interactive)
3. `src/pages/auth/NewPasswordPage.tsx` (2 errors: 2 raw interactive)
4. `src/pages/auth/ResetPasswordPage.tsx` (1 error: 1 raw interactive)
5. `src/pages/auth/_authui.tsx` (4 errors: 4 raw interactive)
6. `src/pages/home/ContactPage.tsx` (1 error: 1 raw interactive)
7. `src/pages/home/HomePage.tsx` (3 errors: 3 raw interactive)
8. `src/pages/liff/LiffEntryPage.tsx` (3 errors: 3 raw interactive)

#### 3. 🛠️ Quy chuẩn chuyển đổi:
- Thay thế toàn bộ `<form>` native trên các trang Auth bằng `<Form onSubmit={handleSubmit} noValidate>`.
- Thay thế các thẻ link chuyển trang native `<a href="...">` bằng `<ButtonLink to="...">`.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.3**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.3`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 303 xuống **284 ERRORS** (-19 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.4.

---

### Phase 4.4: Triệt tiêu ERROR nhóm Dev Tools & Showcase (6 files, 91 errors)

#### 1. 🎯 Mục tiêu:
Xử lý dứt điểm 91 lỗi vi phạm cấp ERROR trong 6 files công cụ phát triển và trang showcase, đặc biệt là tâm điểm `LineMockInboxPage.tsx` (82 lỗi), giảm tổng lỗi từ 284 xuống 193 errors.

#### 2. 📋 Danh sách 6 files xử lý & số lỗi chi tiết:
1. `src/pages/dev/LineMockInboxPage.tsx` (**82 errors**: 37 raw color, 45 raw interactive)
2. `src/pages/dev/DesignSystemShowcasePage.tsx` (1 error: 1 raw interactive)
3. `src/pages/dev/showcase/components/QuickComponentFinder.tsx` (4 errors: 4 raw interactive)
4. `src/pages/dev/showcase/sections/DataDisplayShowcase.tsx` (2 errors: 1 raw color, 1 raw interactive)
5. `src/pages/dev/showcase/sections/FormsShowcase.tsx` (1 error: 1 raw interactive)
6. `src/pages/dev/showcase/sections/GymDomainFlowsShowcase.tsx` (1 error: 1 raw interactive)

#### 3. 🛠️ Quy chuẩn chuyển đổi:
- Đối với `LineMockInboxPage.tsx`: Chuyển đổi toàn bộ các nút action click (nút gửi tin, nút chọn template, nút chuyển tab) thành UI primitive `<Button variant="outline" size="sm">` hoặc `<Button variant="icon">`. Thay thế mã màu HEX trần bằng CSS variable hoặc Tailwind tokens.
- Giữ nguyên toàn bộ hành vi mock tin nhắn socket và gửi tin LINE LIFF.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.4**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.4`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 284 xuống **193 ERRORS** (-91 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.5.

---

### Phase 4.5: Triệt tiêu ERROR Module Member (20 files, 48 errors)

#### 1. 🎯 Mục tiêu:
Loại bỏ 48 lỗi vi phạm cấp ERROR trong đúng 20 files nghiệp vụ thực tế của vai trò Member, giảm tổng lỗi từ 193 xuống 145 errors.

#### 2. 📋 Danh sách 20 files xử lý & số lỗi chi tiết:
1. `src/pages/member/DashboardPage.tsx` (1 error)
2. `src/pages/member/PaymentAccountsPage.tsx` (1 error)
3. `src/pages/member/ProfilePage.tsx` (4 errors)
4. `src/pages/member/chat/MemberChatPage.tsx` (5 errors)
5. `src/pages/member/check-in/CheckInPage.tsx` (2 errors)
6. `src/pages/member/feedback/MyFeedbackPage.tsx` (4 errors)
7. `src/pages/member/feedback/SendFeedbackPage.tsx` (5 errors)
8. `src/pages/member/progress/ProgressPage.tsx` (2 errors)
9. `src/pages/member/register/RegisterPage.tsx` (1 error)
10. `src/pages/member/register/RegisterSuccessPage.tsx` (1 error)
11. `src/pages/member/register/VerifyEmailPage.tsx` (1 error)
12. `src/pages/member/subscription/PaymentPage.tsx` (1 error)
13. `src/pages/member/subscription/SubscriptionCheckoutPage.tsx` (2 errors)
14. `src/pages/member/subscription/SubscriptionSetupPage.tsx` (1 error)
15. `src/pages/member/workout/BookPtSessionModal.tsx` (3 errors)
16. `src/pages/member/workout/PlanBuilderPage.tsx` (5 errors)
17. `src/pages/member/workout/WorkoutHistoryPage.tsx` (1 error)
18. `src/pages/member/workout/WorkoutSchedulePage.tsx` (5 errors)
19. `src/pages/member/workout/WorkoutSessionPage.tsx` (2 errors)
20. `src/pages/member/workout/create-session/WorkoutPlanList.tsx` (1 error)

> [!IMPORTANT]
> **CHECKPOINT GATE 4.5**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.5`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 193 xuống **145 ERRORS** (-48 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.6.

---

### Phase 4.6: Triệt tiêu ERROR Module Staff & Trainer, khử XSS (22 files, 98 errors)

#### 1. 🎯 Mục tiêu:
Triệt tiêu 98 lỗi vi phạm cấp ERROR trong 11 files Staff (67 errors) và 11 files Trainer (31 errors). Xử lý dứt điểm nguy cơ XSS duy nhất `NO_DANGEROUS_HTML` trong `RenewalPage.tsx`, giảm tổng lỗi từ 145 xuống 47 errors.

#### 2. 📋 Danh sách 22 files xử lý & số lỗi chi tiết:
**Nhóm Staff (11 files, 67 errors):**
1. `src/pages/staff/DashboardPage.tsx` (2 errors)
2. `src/pages/staff/ProfilePage.tsx` (7 errors)
3. `src/pages/staff/SchedulePage.tsx` (1 error)
4. `src/pages/staff/attendance/AttendancePage.tsx` (4 errors)
5. `src/pages/staff/check-in/CheckInPage.tsx` (4 errors)
6. `src/pages/staff/equipment/EquipmentPage.tsx` (2 errors)
7. `src/pages/staff/facility/FacilityPage.tsx` (2 errors)
8. `src/pages/staff/feedback/FeedbackPage.tsx` (11 errors)
9. `src/pages/staff/members/MemberRegisterPage.tsx` (3 errors)
10. `src/pages/staff/members/MembersPage.tsx` (1 error)
11. `src/pages/staff/renewal/RenewalPage.tsx` (**30 errors**: 20 interactive, 9 raw color, 1 dangerous HTML)

**Nhóm Trainer (11 files, 31 errors):**
1. `src/pages/trainer/DashboardPage.tsx` (3 errors)
2. `src/pages/trainer/ProfilePage.tsx` (4 errors)
3. `src/pages/trainer/chat/TrainerChatPage.tsx` (3 errors)
4. `src/pages/trainer/exercises/ExercisesPage.tsx` (1 error)
5. `src/pages/trainer/plans/PlanBuilderPage.tsx` (6 errors)
6. `src/pages/trainer/plans/WorkoutPlansPage.tsx` (2 errors)
7. `src/pages/trainer/sessions/CalendarPage.tsx` (4 errors)
8. `src/pages/trainer/sessions/CreateSessionPage.tsx` (2 errors)
9. `src/pages/trainer/students/AddProgressPage.tsx` (2 errors)
10. `src/pages/trainer/students/StudentDetailPage.tsx` (3 errors)
11. `src/pages/trainer/students/StudentsListPage.tsx` (1 error)

#### 3. 🛠️ Khắc phục nguy cơ XSS trong `RenewalPage.tsx`:
```tsx
// ❌ TRƯỚC (Dòng 493-500 RenewalPage.tsx):
<span
  dangerouslySetInnerHTML={{
    __html: t('renewal.packageInactiveWarning', {
      name: `<strong class="text-amber-200">${subscription.packageName}</strong>`,
    }),
  }}
/>

// ✅ SAU (Dùng Trans an toàn từ react-i18next):
import { Trans } from 'react-i18next'

<Trans
  i18nKey="renewal.packageInactiveWarning"
  values={{ name: subscription.packageName }}
  components={{ strong: <strong className="text-amber-200" /> }}
/>
```

> [!IMPORTANT]
> **CHECKPOINT GATE 4.6**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.6`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: `NO_DANGEROUS_HTML` đạt 0, tổng số ERROR giảm từ 145 xuống **47 ERRORS** (-98 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.7.

---

### Phase 4.7: Triệt tiêu ERROR Module Owner (10 files, 47 errors)

#### 1. 🎯 Mục tiêu:
Loại bỏ 47 lỗi vi phạm cấp ERROR trong đúng 10 files quản trị thực tế của vai trò Owner, đưa toàn bộ codebase về mốc **0 ERRORS**.

#### 2. 📋 Danh sách 10 files xử lý & số lỗi chi tiết:
1. `src/pages/owner/ProfilePage.tsx` (9 errors)
2. `src/pages/owner/equipment/EquipmentPage.tsx` (1 error)
3. `src/pages/owner/packages/PackagesPage.tsx` (1 error)
4. `src/pages/owner/rbac/GroupsPage.tsx` (14 errors)
5. `src/pages/owner/reports/EmployeePerformanceReportPage.tsx` (3 errors)
6. `src/pages/owner/reports/RevenuePage.tsx` (4 errors)
7. `src/pages/owner/reports/TransactionInvoicesPage.tsx` (5 errors)
8. `src/pages/owner/staff-management/SchedulePage.tsx` (7 errors)
9. `src/pages/owner/staff-management/UserDetailPage.tsx` (1 error)
10. `src/pages/owner/users/UsersOverviewPage.tsx` (2 errors)

> [!IMPORTANT]
> **CHECKPOINT GATE 4.7**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.7`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 47 về **0 ERRORS** (-47 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.8.

---

### Phase 4.8: Quét tổng thể Tầng 1, Đóng cổng 0 ERRORS Milestone

#### 1. 🎯 Mục tiêu:
Xác nhận codebase đạt **0 ERRORS** trên toàn bộ 19 rules, chạy audit strict thành công không có thoái lui, cập nhật baseline snapshot an toàn.

#### 2. 📋 Các bước thực hiện:
1. Chạy audit summary: `npm --prefix client run audit:summary` ➔ Xác nhận **0 ERRORS**.
2. Chạy audit strict: `npm --prefix client run audit:strict` ➔ PASS (0 lỗi vi phạm cấp ERROR).
3. Cập nhật Baseline Snapshot Tầng 1: `npm --prefix client run audit:update-baseline`.
4. Chạy kiểm thử toàn diện: `npm --prefix client test` và `npm --prefix client run type-check`.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.8 (0 ERRORS MILESTONE)**:
> - Toàn bộ 345 lỗi ERROR được triệt tiêu hoàn toàn.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN HOÀN THÀNH TẦNG 1** trước khi mở cổng sang Tầng 2.

---

## 4. TẦNG 2: TRIỆT TIÊU TOÀN DIỆN 100% WARNING (2,768 WARNINGS -> 0 WARNINGS)

### Phase 4.9 (W1): Kiến trúc Dữ liệu & Type Safety (17 files, 24 vị trí: hooks, components, lib, pages)

#### 1. 🎯 Mục tiêu:
Triệt tiêu triệt để 24 cảnh báo kiến trúc liên quan đến luồng dữ liệu (`NO_EFFECT_FETCH`), gọi API sai quy cách (`NO_HARDCODED_API_URL`) và vi phạm an toàn kiểu dữ liệu TypeScript (`NO_TS_ANY`), bao phủ cả `hooks/`, `components/`, `lib/` và `pages/`.

#### 2. 📋 Danh sách 17 files xử lý chi tiết theo phân vùng thư mục:
**Phân vùng `src/hooks/` (2 files, 2 vị trí):**
1. `src/hooks/useSubscriptionExpiry.ts` (1 vị trí `NO_EFFECT_FETCH`)
2. `src/hooks/useTrainerPlans.ts` (1 vị trí `NO_EFFECT_FETCH`)

**Phân vùng `src/components/` & `src/lib/` (3 files, 7 vị trí):**
3. `src/components/shared/NotificationBell.tsx` (2 vị trí `NO_EFFECT_FETCH`)
4. `src/components/workout/ExerciseSearchPicker.tsx` (3 vị trí `NO_EFFECT_FETCH`)
5. `src/components/ui/Breadcrumb.tsx` (1 vị trí `NO_TS_ANY`)
6. `src/lib/toast.tsx` (1 vị trí `NO_TS_ANY`)

**Phân vùng `src/pages/` (11 files, 15 vị trí):**
7. `src/pages/member/PaymentAccountsPage.tsx` (1 vị trí `NO_EFFECT_FETCH`)
8. `src/pages/member/subscription/CurrentPackagePage.tsx` (2 vị trí `NO_EFFECT_FETCH`)
9. `src/pages/member/subscription/PackageHistoryPage.tsx` (1 vị trí `NO_EFFECT_FETCH`)
10. `src/pages/member/components/TrainerReviewsModal.tsx` (3 vị trí `NO_HARDCODED_API_URL`)
11. `src/pages/owner/DashboardPage.tsx` (1 vị trí `NO_EFFECT_FETCH`)
12. `src/pages/staff/DashboardPage.tsx` (2 vị trí `NO_EFFECT_FETCH`)
13. `src/pages/staff/SchedulePage.tsx` (1 vị trí `NO_EFFECT_FETCH`)
14. `src/pages/staff/equipment/EquipmentPage.tsx` (1 vị trí `NO_EFFECT_FETCH`)
15. `src/pages/staff/members/MemberDetailPage.tsx` (1 vị trí `NO_EFFECT_FETCH`)
16. `src/pages/trainer/DashboardPage.tsx` (1 vị trí `NO_EFFECT_FETCH`)
17. `src/pages/trainer/sessions/CreateSessionPage.tsx` (1 vị trí `NO_EFFECT_FETCH`)

#### 3. 🛠️ Quy chuẩn chuyển đổi:
- **`NO_EFFECT_FETCH`**: Chuyển toàn bộ các lệnh gọi API trực tiếp trong `useEffect` sang TanStack Query v5 `useQuery`. Bắt buộc tái sử dụng hoặc mở rộng query keys trong [src/lib/query-keys.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/lib/query-keys.ts), cấm dùng chuỗi key mảng trần.
- **`NO_HARDCODED_API_URL`**: Đưa chuỗi endpoint API vào `fileService.getFileUrl(fileId)` hoặc hàm helper chuẩn trong `services/`.
- **`NO_TS_ANY`**: Khai báo interface/type TypeScript rõ ràng thay thế `: any` tại `Breadcrumb.tsx` và `toast.tsx`.
- **Checklist Quality Gate**: Kiểm toán chéo đảm bảo `src/services/` và `src/stores/` duy trì Type Contract chặt chẽ, không sinh ra lỗi biên dịch nào.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.9 (GATE W1)**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.9`
> - Quét: `node client/scripts/audit-conventions.mjs --rule=NO_EFFECT_FETCH` -> 0 warnings.
> - Quét: `node client/scripts/audit-conventions.mjs --rule=NO_HARDCODED_API_URL` -> 0 warnings.
> - Quét: `node client/scripts/audit-conventions.mjs --rule=NO_TS_ANY` -> 0 warnings.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi sang Phase 4.10.

---

### Phase 4.10 (W2): Design System, Code Hygiene & Thang Z-Index (133 vị trí: components, layouts, pages)

#### 1. 🎯 Mục tiêu:
Triệt tiêu triệt để 133 cảnh báo về vệ sinh mã nguồn, tính khả truy cập, kỷ luật design system trên 6 rules, bao phủ cả `components/`, `layouts/` và `pages/`, đồng thời mở rộng cấu hình Thang 5 Tầng Z-Index chuẩn trong `tailwind.config.js`.

#### 2. 📋 Danh sách công việc chi tiết theo 6 quy tắc:
1. **`NO_MAGIC_DIMENSIONS` (71 vị trí)**:
   - `src/components/`: 41 vị trí (Tabs: 9, FilterDropdown: 6, Combobox: 3, Stepper: 3, ChatInput: 3, TagInput: 2, ChatWindow: 2, ChatImageModal: 1, FloatingChatWidget: 1, LazyEmojiPicker: 1, ErrorBoundary: 1, NotificationBell: 1, ProfileInfoRow: 1, StaffScheduleCalendar: 1, Breadcrumb: 1, Checkbox: 1, PageUI: 1, Pagination: 1, Separator: 1, Switch: 1).
   - `src/pages/`: 30 vị trí trên Auth, Member, Staff, Trainer, Dev.
   - *Quy chuẩn*: Chuẩn hóa arbitrary pixel classes (`w-[327px]`, `min-h-[400px]`, `h-[340px]`, `w-[280px]`) về thang 8pt chuẩn của Tailwind (`w-80`, `min-h-96`) hoặc CSS variables token.
2. **`NO_INLINE_STYLE` (35 vị trí)**:
   - `src/components/`: 7 vị trí (FloatingChatWidget: 3, Spinner: 2, LazyEmojiPicker: 1, ProgressBar: 1).
   - `src/layouts/`: 1 vị trí (DashboardLayout: 1).
   - `src/pages/`: 27 vị trí trên Dev (7), Member (4), Owner (16).
   - *Quy chuẩn*: Xóa bỏ `style={{ ... }}` thay bằng class CSS chuyên dụng hoặc gán biến CSS hợp lệ `--rogym-tone`.
3. **`NO_UNSTABLE_KEY` (12 vị trí)**:
   - `src/components/`: 4 vị trí (Stepper: 2, FloatingChatWidget: 1, TimeSlotPicker: 1).
   - `src/pages/`: 8 vị trí (LineMockInboxPage: 1, AttendancePage: 1, DashboardPage: 1, BookPtSessionModal: 2, RevenuePage: 1, TrainerChatPage: 1, CreateSessionPage: 1).
   - *Quy chuẩn*: Thay `key={index}` bằng ID thực thể duy nhất (`key={item.id}`).
4. **`SEMANTIC_CLICK` (7 vị trí)**:
   - 7 vị trí tại `ForgotPasswordPage.tsx` (2), `NewPasswordPage.tsx` (2), `QuickComponentFinder.tsx` (1), `MyFeedbackPage.tsx` (1), `FeedbackPage.tsx` (1).
   - *Quy chuẩn*: Thay bằng `<Button>` hoặc bổ sung `role="button"` + `tabIndex={0}` + handler `onKeyDown`.
5. **`NO_RAW_SVG_IN_JSX` (6 vị trí)**:
   - 6 vị trí tại `ForgotPasswordPage.tsx` (1), `LoginPage.tsx` (1), `NewPasswordPage.tsx` (1), `src/pages/member/ProfilePage.tsx` (1), `RegisterSuccessPage.tsx` (2).
   - *Quy chuẩn*: Thay thẻ `<svg>` nhúng thô bằng icon từ `lucide-react` hoặc UI primitive `<Icon>`.
6. **`NO_MAGIC_Z_INDEX` (2 vị trí) & Chuẩn hóa Thang Z-Index**:
   - Mở rộng cấu hình `zIndex: { 100: '100' }` trong `client/tailwind.config.js` để class `z-100` được định nghĩa chính thức trong theme Tailwind phục vụ Tầng 4 (Notification/Toast/Tooltip).
   - `src/components/ui/Tooltip.tsx`: Chuyển `z-[100]` sang class `z-100` chuẩn (Tầng 4: System Tooltip & Notification).
   - `src/components/chat/ChatInput.tsx`: Chuyển `z-[100]` của `PopoverContent` về `z-20` (Tầng 2: Dropdown/Popover).

> [!IMPORTANT]
> **CHECKPOINT GATE 4.10 (GATE W2)**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.10`
> - Quét kiểm tra 6 rules trên: 0 warnings.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi sang Phase 4.11.

---

### Phase 4.11 (W3): Chuẩn hóa Tháp Ngữ Nghĩa Semantic Tags (NO_NONSEMANTIC_TAGS - 2,533 vị trí trên 11 Sub-Phases)

#### 1. 🎯 Mục tiêu:
Giải quyết triệt để 2,533 vị trí thẻ non-semantic `div`/`span` theo đúng Tháp Ngữ Nghĩa và Bảng Ánh Xạ 1-1 của RoGym qua **11 Sub-Phases độc lập siêu mịn** (mỗi sub-phase ~99-340 vị trí). Bổ sung đầy đủ 14 files bị bỏ sót và chuẩn hóa 100% số liệu per-file, đảm bảo việc triển khai an toàn tuyệt đối, không làm xáo trộn cấu trúc file trước khi tách nhỏ.

---

#### 2. 📋 Danh mục 11 Sub-Phases chi tiết:

### Nhóm C1: Hạ tầng dùng chung, Công khai & Dev Tools (869 vị trí - 4 Sub-Phases)

#### Sub-Phase 4.11.1a: Tầng Giao diện dùng chung & Layouts (211 vị trí)
- **Phạm vi**:
  - `src/components/` (207 vị trí): Chat (73), Workout components (37), Staff/Trainer/Profile/Home components (97).
  - `src/layouts/` (4 vị trí): `DashboardLayout.tsx` (3), `AuthLayout.tsx` (1).
- **Quy chuẩn chuyển đổi**: Thay container thành `<header>`, `<nav>`, `<aside>`, `<section>`, `<article>`, `<p>`. Đối với Popover/Dropdown/Modal slots cần bọc Radix: gắn comment ngoại lệ chuẩn.
- **Checkpoint Gate 4.11.1a**: `node client/scripts/verify-batch-4.mjs --step=4.11.1a` ➔ Báo cáo & chờ User duyệt.

#### Sub-Phase 4.11.1b: Trang Xác thực, Trang chủ & LINE LIFF (179 vị trí)
- **Phạm vi**:
  - `src/pages/auth/` (37 vị trí): `LoginPage` (7), `RegisterPage` (2), `ForgotPasswordPage` (5), `NewPasswordPage` (5), `ResetPasswordPage` (4), `_authui` (14).
  - `src/pages/home/` (136 vị trí): `HomePage` (124), `ContactPage` (12).
  - `src/pages/liff/` (6 vị trí): `LiffEntryPage` (6).
- **Quy chuẩn chuyển đổi**: Thay container thành `<Page>`, `<main>`, `<section>`, `<article>`, `<header>`, `<footer>`.
- **Checkpoint Gate 4.11.1b**: `node client/scripts/verify-batch-4.mjs --step=4.11.1b` ➔ Báo cáo & chờ User duyệt.

#### Sub-Phase 4.11.1c: Dev Design System Showcase (286 vị trí)
- **Phạm vi**:
  - `src/pages/dev/DesignSystemShowcasePage.tsx` (1 vị trí)
  - `src/pages/dev/showcase/` (285 vị trí): `QuickComponentFinder` (22), `DataDisplayShowcase` (56), `FormsShowcase` (47), `GymDomainFlowsShowcase` (38), `NavigationShowcase` (33), `OverlaysShowcase` (43), `FeedbackShowcase` (46).
- **Quy chuẩn chuyển đổi**: Chuẩn hóa container demo thành `<section>`, `<article>`, `<header>`.
- **Checkpoint Gate 4.11.1c**: `node client/scripts/verify-batch-4.mjs --step=4.11.1c` ➔ Báo cáo & chờ User duyệt.

#### Sub-Phase 4.11.1d: Dev LINE Mock Inbox Simulator (193 vị trí)
- **Phạm vi**:
  - `src/pages/dev/LineMockInboxPage.tsx` (193 vị trí).
- **Quy chuẩn chuyển đổi**: Chuẩn hóa cấu trúc khung chat giả lập, danh sách tin nhắn sang `<main>`, `<aside>`, `<section>`, `<ul>`, `<li>`. Gắn comment ngoại lệ có cấu trúc cho vùng canvas/visual rendering nếu cần.
- **Checkpoint Gate 4.11.1d**: `node client/scripts/verify-batch-4.mjs --step=4.11.1d` ➔ Báo cáo & chờ User duyệt.

---

### Nhóm C2: Module Member (716 vị trí - 3 Sub-Phases, 32 files)

#### Sub-Phase 4.11.2a: Member Core & Quản lý Tài khoản (277 vị trí - 11 files)
- **Phạm vi (11 files thực tế)**:
  - `src/pages/member/DashboardPage.tsx` (46)
  - `src/pages/member/chat/MemberChatPage.tsx` (36)
  - `src/pages/member/components/TrainerReviewsModal.tsx` (30) *(Bổ sung)*
  - `src/pages/member/feedback/SendFeedbackPage.tsx` (29)
  - `src/pages/member/feedback/MyFeedbackPage.tsx` (25)
  - `src/pages/member/attendance/AttendancePage.tsx` (24)
  - `src/pages/member/progress/ProgressPage.tsx` (23)
  - `src/pages/member/check-in/CheckInPage.tsx` (21)
  - `src/pages/member/ChooseTrainerPage.tsx` (20) *(Bổ sung)*
  - `src/pages/member/ProfilePage.tsx` (17)
  - `src/pages/member/PaymentAccountsPage.tsx` (6)
- **Checkpoint Gate 4.11.2a**: `node client/scripts/verify-batch-4.mjs --step=4.11.2a` ➔ Báo cáo & chờ User duyệt.

#### Sub-Phase 4.11.2b: Member Gói tập & Quy trình Đăng ký (99 vị trí - 9 files)
- **Phạm vi (9 files thực tế)**:
  - `src/pages/member/subscription/CurrentPackagePage.tsx` (41)
  - `src/pages/member/register/RegisterSuccessPage.tsx` (20)
  - `src/pages/member/subscription/PaymentPage.tsx` (12)
  - `src/pages/member/subscription/SubscriptionCheckoutPage.tsx` (9)
  - `src/pages/member/subscription/PackageHistoryPage.tsx` (8)
  - `src/pages/member/subscription/RenewPackagePage.tsx` (3) *(Bổ sung)*
  - `src/pages/member/subscription/SubscriptionSetupPage.tsx` (2)
  - `src/pages/member/register/RegisterPage.tsx` (2)
  - `src/pages/member/register/VerifyEmailPage.tsx` (2) *(Bổ sung)*
- **Checkpoint Gate 4.11.2b**: `node client/scripts/verify-batch-4.mjs --step=4.11.2b` ➔ Báo cáo & chờ User duyệt.

#### Sub-Phase 4.11.2c: Member Hệ thống Luyện tập & Đặt lịch PT (340 vị trí - 12 files)
- **Phạm vi (12 files thực tế)**:
  - `src/pages/member/workout/WorkoutSchedulePage.tsx` (77)
  - `src/pages/member/workout/PlanBuilderPage.tsx` (57)
  - `src/pages/member/workout/MyPlanPage.tsx` (53) *(Bổ sung)*
  - `src/pages/member/workout/BookPtSessionModal.tsx` (43)
  - `src/pages/member/workout/create-session/WorkoutFocusModal.tsx` (31) *(Bổ sung)*
  - `src/pages/member/workout/WorkoutHistoryPage.tsx` (23)
  - `src/pages/member/workout/create-session/WorkoutPlanList.tsx` (15)
  - `src/pages/member/workout/CreateWorkoutDaySessionPage.tsx` (13) *(Bổ sung)*
  - `src/pages/member/workout/WorkoutSessionPage.tsx` (12)
  - `src/pages/member/workout/CancelPtBookingModal.tsx` (6) *(Bổ sung)*
  - `src/pages/member/workout/create-session/SessionConfigModal.tsx` (5) *(Bổ sung)*
  - `src/pages/member/workout/ExercisesPage.tsx` (5) *(Bổ sung)*
- **Checkpoint Gate 4.11.2c**: `node client/scripts/verify-batch-4.mjs --step=4.11.2c` ➔ Báo cáo & chờ User duyệt.

---

### Nhóm C3: Module Staff & Trainer (670 vị trí - 3 Sub-Phases, 24 files)

#### Sub-Phase 4.11.3a: Staff Hội viên & Gia hạn Gói tập (201 vị trí - 5 files)
- **Phạm vi (5 files thực tế)**:
  - `src/pages/staff/renewal/RenewalPage.tsx` (103)
  - `src/pages/staff/check-in/CheckInPage.tsx` (39)
  - `src/pages/staff/members/MemberRegisterPage.tsx` (36)
  - `src/pages/staff/members/MembersPage.tsx` (16)
  - `src/pages/staff/members/MemberDetailPage.tsx` (7)
- **Checkpoint Gate 4.11.3a**: `node client/scripts/verify-batch-4.mjs --step=4.11.3a` ➔ Báo cáo & chờ User duyệt.

#### Sub-Phase 4.11.3b: Staff Vận hành Phòng tập & Thiết bị (181 vị trí - 7 files)
- **Phạm vi (7 files thực tế)**:
  - `src/pages/staff/feedback/FeedbackPage.tsx` (64)
  - `src/pages/staff/attendance/AttendancePage.tsx` (35)
  - `src/pages/staff/DashboardPage.tsx` (33)
  - `src/pages/staff/equipment/EquipmentPage.tsx` (27)
  - `src/pages/staff/ProfilePage.tsx` (10)
  - `src/pages/staff/facility/FacilityPage.tsx` (9)
  - `src/pages/staff/SchedulePage.tsx` (3)
- **Checkpoint Gate 4.11.3b**: `node client/scripts/verify-batch-4.mjs --step=4.11.3b` ➔ Báo cáo & chờ User duyệt.

#### Sub-Phase 4.11.3c: Trainer Huấn luyện, Lịch dạy & Học viên (288 vị trí - 12 files)
- **Phạm vi (12 files thực tế)**:
  - `src/pages/trainer/ProfilePage.tsx` (54)
  - `src/pages/trainer/students/StudentDetailPage.tsx` (44)
  - `src/pages/trainer/plans/PlanBuilderPage.tsx` (35)
  - `src/pages/trainer/sessions/CalendarPage.tsx` (25)
  - `src/pages/trainer/chat/TrainerChatPage.tsx` (22)
  - `src/pages/trainer/plans/WorkoutPlansPage.tsx` (22)
  - `src/pages/trainer/DashboardPage.tsx` (20)
  - `src/pages/trainer/sessions/CreateSessionPage.tsx` (20)
  - `src/pages/trainer/students/StudentsListPage.tsx` (15)
  - `src/pages/trainer/exercises/ExercisesPage.tsx` (13)
  - `src/pages/trainer/students/AddProgressPage.tsx` (11)
  - `src/pages/trainer/students/ProgressListPage.tsx` (7) *(Bổ sung)*
- **Checkpoint Gate 4.11.3c**: `node client/scripts/verify-batch-4.mjs --step=4.11.3c` ➔ Báo cáo & chờ User duyệt.

---

### Nhóm C4: Module Owner Quản trị (278 vị trí - 1 Sub-Phase, 13 files)

#### Sub-Phase 4.11.4: Module Owner Quản trị & Báo cáo Doanh thu (278 vị trí - 13 files)
- **Phạm vi (13 files thực tế)**:
  - `src/pages/owner/reports/RevenuePage.tsx` (52)
  - `src/pages/owner/rbac/GroupsPage.tsx` (38)
  - `src/pages/owner/reports/EmployeePerformanceReportPage.tsx` (32)
  - `src/pages/owner/DashboardPage.tsx` (30)
  - `src/pages/owner/users/UsersOverviewPage.tsx` (29)
  - `src/pages/owner/reports/TransactionInvoicesPage.tsx` (25)
  - `src/pages/owner/ProfilePage.tsx` (17)
  - `src/pages/owner/staff-management/UserDetailPage.tsx` (13) *(Bổ sung)*
  - `src/pages/owner/packages/PackagesPage.tsx` (10)
  - `src/pages/owner/rbac/PermissionsPage.tsx` (10) *(Bổ sung)*
  - `src/pages/owner/equipment/EquipmentPage.tsx` (9)
  - `src/pages/owner/staff-management/SchedulePage.tsx` (7)
  - `src/pages/owner/staff-management/UsersPage.tsx` (6) *(Bổ sung)*
- **Checkpoint Gate 4.11.4**: `node client/scripts/verify-batch-4.mjs --step=4.11.4` ➔ Báo cáo & chờ User duyệt.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.11 (GATE W3 HOÀN TẤT THÁP NGỮ NGHĨA)**:
> - Chạy: `node client/scripts/audit-conventions.mjs --rule=NO_NONSEMANTIC_TAGS` ➔ **0 WARNINGS**.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.12.

---

### Phase 4.12 (W4): Tái cấu trúc file vượt 250 dòng vật lý (FILE_SIZE_LIMIT - 78 files)

#### 1. 🎯 Mục tiêu:
Giải quyết triệt để 78 cảnh báo `FILE_SIZE_LIMIT` sau khi toàn bộ mã nguồn đã đạt chuẩn Tháp Ngữ Nghĩa HTML5. Áp dụng chiến lược kiểm soát 4 nhóm minh bạch đã thống nhất qua `/grill-me`, đảm bảo không làm phân mảnh logic và không gây lỗi giao diện.

#### 2. 📋 Tiêu chí phân loại & thực thi trên 4 nhóm:
- **Nhóm 1: Các UI Primitives nguyên tử & Route Configuration (7 files)**:
  - 6 primitives nguyên khối (`src/components/ui/Accordion.tsx`, `Button.tsx`, `Card.tsx`, `DateTimePickerInput.tsx`, `FileUpload.tsx`, `Tabs.tsx`) và file định tuyến `src/App.tsx`.
  - Gắn comment miễn trừ kỹ thuật chuẩn:
    ```tsx
    // rogym-convention-exempt: FILE_SIZE_LIMIT [Atomic Compound UI Primitive - Giữ nguyên vẹn tính toàn khối của component]
    ```
- **Nhóm 2: Các Dev Tools & Showcase Pages (6 files)**:
  - `src/pages/dev/LineMockInboxPage.tsx`, `DataDisplayShowcase.tsx`, `FormsShowcase.tsx`, `GymDomainFlowsShowcase.tsx`, `NavigationShowcase.tsx`, `OverlaysShowcase.tsx`.
  - Gắn comment miễn trừ kỹ thuật:
    ```tsx
    // rogym-convention-exempt: FILE_SIZE_LIMIT [Dev Environment Simulator - Phục vụ giả lập môi trường phát triển]
    ```
- **Nhóm 3: Các Shared Components trong `src/components/` (9 files)**:
  - **Tách sub-components / hooks co-located (7 files)**: `SessionDetailModal.tsx` (482 dòng), `FloatingChatWidget.tsx` (447 dòng), `ChatWindow.tsx` (448 dòng), `PackagePicker.tsx` (413 dòng), `NotificationBell.tsx` (382 dòng), `StaffScheduleCalendar.tsx` (269 dòng), `ExerciseSearchPicker.tsx` (254 dòng). Tách các sub-modals, filter rows, card list ra thư mục con cùng cấp.
  - **Miễn trừ có cấu trúc cho 2 components cốt lõi kết dính (2 files)**: `src/components/shared/Sidebar.tsx` và `src/components/chat/ChatInput.tsx`:
    ```tsx
    // rogym-convention-exempt: FILE_SIZE_LIMIT [Compound Core Layout Component - Kết dính chặt chẽ điều hướng/chat widget]
    ```
- **Nhóm 4: Các trang nghiệp vụ lớn trong `src/pages/` (56 files)**:
  - Tách các sub-components con (Modals, Forms, TableRows, FilterBars, StatCards) vào thư mục co-located `components/` cùng cấp.
  - Trích xuất logic state và mutation phức tạp thành custom hooks trong thư mục co-located `hooks/`.
  - Đảm bảo file page chính <= 250 dòng.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.12 (GATE W4 HOÀN TẤT)**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.12`
> - Chạy: `node client/scripts/audit-conventions.mjs --rule=FILE_SIZE_LIMIT` ➔ **0 WARNINGS**.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi sang Phase 4.13.

---

### Phase 4.13: Nghiệm thu Toàn diện Hệ thống, Nâng cấp Ratchet Engine & Chuẩn hóa Test Baseline (ZERO-DEBT FINAL ACCEPTANCE)

#### 1. 🎯 Mục tiêu:
Đóng toàn bộ dự án RoGym Conventions Suite với kết quả hoàn hảo: **0 ERRORS, 0 WARNINGS**, cập nhật snapshot baseline sạch sẽ (`{}`), nâng cấp Ratchet Engine trong `audit-conventions.mjs` để chốt chặn chống thoái lui cho cả 19 rules (cả ERROR và WARNING) một khi baseline đã sạch, chuẩn hóa assertion test trong `audit-conventions.test.ts`, kiểm toán chéo sạch sẽ 8 phân vùng thư mục và vượt qua 100% test suites/builds.

#### 2. 📋 Các bước nghiệm thu chi tiết:
1. **Nâng cấp Ratchet Engine trong `client/scripts/audit-conventions.mjs`**:
   - Khi `baselineContent` là `{}` (rỗng) hoặc chế độ `--strict` chạy sau khi đạt Zero-Debt, mở rộng kiểm tra chống thoái lui cho toàn bộ 19 rules (cả cấp ERROR và WARNING) thay vì chỉ kiểm tra ERROR.
2. **Chuẩn hóa test assertion trong `src/test/audit-conventions.test.ts`**:
   - Sửa dòng 15 từ `expect(Object.keys(content).length).toBeGreaterThan(0)` thành kiểm tra hợp lệ cho baseline sạch:
     ```typescript
     expect(typeof content).toBe('object')
     expect(content !== null).toBe(true)
     ```
   - Thêm test case khẳng định hệ thống đạt trạng thái Zero Technical Debt:
     ```typescript
     it('confirms zero technical debt in production baseline', () => {
       const content = JSON.parse(fs.readFileSync(baselinePath, 'utf-8'))
       expect(Object.keys(content).length).toBe(0)
     })
     ```
3. **Kiểm toán tĩnh 19 Rules trên toàn bộ 8 phân vùng**:
   ```bash
   npm --prefix client run audit:summary
   npm --prefix client run audit:strict
   ```
   *Yêu cầu*: Bảng tổng kết hiển thị **0 ERRORS | 0 WARNINGS** trên toàn bộ 276 files.
4. **Cập nhật Baseline Snapshot Sạch**:
   ```bash
   npm --prefix client run audit:update-baseline
   ```
   *Yêu cầu*: File `client/scripts/audit-baseline.json` hoàn toàn sạch sẽ (`{}`).
5. **Kiểm toán chất lượng toàn diện (ESLint, Type Check, Tests, Build)**:
   ```bash
   npm --prefix client run lint
   npm --prefix client run type-check
   npm --prefix client test
   npm --prefix client run build
   ```
   *Yêu cầu*: 92 test files pass 100% (475 unit tests), 0 lỗi ESLint, 0 lỗi TypeScript, bundle `dist/` đóng gói thành công.
6. **Báo cáo nghiệm thu cuối cùng**:
   - Cập nhật [docs/VI/batch-4-implementation-progress.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/batch-4-implementation-progress.md) thành 100% Hoàn thành.
   - Bàn giao kỹ thuật toàn diện cho User.

---

## 5. CHIẾN LƯỢC QUẢN TRỊ RỦI RO & PHÒNG NGỪA LỖI

| Rủi ro tiềm ẩn | Mức độ | Biện pháp phòng ngừa chặt chẽ |
| :--- | :---: | :--- |
| **Vỡ layout khi thay `<div>` bằng thẻ ngữ nghĩa (`<section>`, `<article>`)** | Cao | Thẻ ngữ nghĩa HTML5 là block-level elements có hành vi layout mặc định tương đương `<div>`. Giữ nguyên 100% Tailwind layout classes (`flex`, `grid`, `gap`, `p-*`, `m-*`). Chạy test giao diện trực quan và test suites sau mỗi sub-phase nhỏ (~200 vị trí). |
| **Gãy luồng dữ liệu khi refactor `useEffect` fetch sang `useQuery` (W1)** | Cao | Bắt buộc tái sử dụng hoặc mở rộng `queryKeys` từ `@/lib/query-keys`, tái sử dụng nguyên vẹn logic service layer đã có. Giữ nguyên data contract và props của component. |
| **Gãy imports hoặc props khi tách file > 250 dòng (W3)** | Trung bình | Co-locate sub-components ngay trong thư mục `components/` cùng cấp, export rõ ràng interface props, chạy `tsc --noEmit` ngay sau khi tách từng file. |
| **Dead links khi xóa 6 tài liệu cũ** | Cao | Đã sửa liên kết chéo trong `docs/01`, `docs/03`, `client/README.md` trước khi xóa và kiểm tra tự động bằng `verify-docs-integrity.mjs`. |
| **Gãy Vitest suite khi xóa `design-system-kit/`** | Trung bình | Đã xác nhận thư mục kit chứa 5 test files trùng lặp; chuẩn hóa chỉ số test suite còn 92 test files trước khi chạy gate verification. |
| **Gãy test `audit-conventions.test.ts` khi baseline rỗng `{}`** | Cao | Đã bổ sung cập nhật assertion trong `audit-conventions.test.ts` ở Phase 4.13 cho phép object rỗng `{}` khi đạt trạng thái Zero Debt. |
| **Sót lỗi hoặc nợ kỹ thuật tại các tầng ngoài `pages`** | Trung bình | Đã thiết lập Ma trận 8 Phân vùng Thư mục (`components`, `layouts`, `lib`, `hooks`, `services`, `stores`, `@types`) kèm cờ kiểm toán `--scope=<folder>`. |
| **Quá tải context window khi sửa thẻ ngữ nghĩa** | Cao | Phân rã thành 11 Sub-Phases siêu mịn (~99 - 340 vị trí mỗi sub-phase), **bắt buộc dừng lại đợi User xác nhận sau mỗi sub-phase**. |

---

## 6. MA TRẬN SẢN PHẨM ĐẦU RA TOÀN DIỆN (DELIVERABLES MATRIX)

| STT | Loại hành động | Đường dẫn file / Phân vùng | Phase | Mô tả sản phẩm đầu ra |
| :---: | :---: | :--- | :---: | :--- |
| **1** | **[DELETE]** | `client/UI_COMPONENTS.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **2** | **[DELETE]** | `client/QUICK_START.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **3** | **[DELETE]** | `client/design.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **4** | **[DELETE]** | `client/design-system-kit/` (Toàn bộ thư mục & test files) | **4.1** | Xóa thư mục kit cũ |
| **5** | **[DELETE]** | `client/src/components/ui/DESIGN_SYSTEM.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **6** | **[DELETE]** | `client/src/styles/CONVENTIONS.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **7** | **[MODIFY]** | `client/docs/01-architecture-and-structure.md` | **4.1** | Sửa link dòng 251 trỏ sang `04-component-patterns.md` |
| **8** | **[MODIFY]** | `client/docs/03-coding-standards.md` | **4.1** | Sửa link dòng 918 trỏ sang `06-styling-and-design-tokens.md` |
| **9** | **[MODIFY]** | `client/README.md` | **4.1** | Sửa các link trỏ sang `FRONTEND_CONVENTIONS.md` |
| **10** | **[MODIFY]** | `CLAUDE.md` (root) | **4.1** | Cập nhật Vitest 2.1 & test commands |
| **11** | **[MODIFY]** | `.claude/rules/ui.md` | **4.1** | Bổ sung 19 quy tắc cô đọng cho AI Assistant |
| **12** | **[NEW]** | `client/scripts/verify-batch-4.mjs` | **4.1** | Script kiểm tra tự động tại các Checkpoint Gates (hỗ trợ 11 sub-phases & scope) |
| **13** | **[NEW]** | `docs/VI/batch-4-implementation-progress.md` | **4.1** | Nhật ký tiến độ và phản hồi từ User |
| **14** | **[MODIFY]** | 12 files tại `src/components/`, `src/layouts/`, `src/lib/` | **4.2** | Khử 42 errors tầng dùng chung [Còn 303 errors] |
| **15** | **[MODIFY]** | 8 files tại `src/pages/auth/`, `home/`, `liff/` | **4.3** | Khử 19 errors nhóm Auth/Home/Liff [Còn 284 errors] |
| **16** | **[MODIFY]** | 6 files tại `src/pages/dev/` (LineMockInbox & Showcase) | **4.4** | Khử 91 errors nhóm Dev Tools [Còn 193 errors] |
| **17** | **[MODIFY]** | 20 files tại `src/pages/member/` | **4.5** | Khử 48 errors nhóm Member [Còn 145 errors] |
| **18** | **[MODIFY]** | 22 files tại `src/pages/staff/` & `src/pages/trainer/` | **4.6** | Khử 98 errors nhóm Staff & Trainer, khử XSS [Còn 47 errors] |
| **19** | **[MODIFY]** | 10 files tại `src/pages/owner/` | **4.7** | Khử 47 errors nhóm Owner [Đạt 0 ERRORS] |
| **20** | **[MODIFY]** | 17 files tại `hooks/`, `components/`, `lib/`, `pages/` | **4.9** | Khử 24 warnings W1 (Data flow & Types) |
| **21** | **[MODIFY]** | ~35 files tại `components/`, `layouts/`, `pages/` | **4.10** | Khử 133 warnings W2 (Design System & Arbitrary Dimensions) |
| **22** | **[MODIFY]** | `client/tailwind.config.js` | **4.10** | Khai báo `zIndex: { 100: '100' }` cho Tầng 4 Notification/Tooltip |
| **23** | **[MODIFY]** | `src/components/` (207) & `src/layouts/` (4) | **4.11.1a** | Khử 211 warnings non-semantic tags Shared & Layouts |
| **24** | **[MODIFY]** | `src/pages/auth/`, `home/`, `liff/` | **4.11.1b** | Khử 179 warnings non-semantic tags Auth, Home, Liff |
| **25** | **[MODIFY]** | `src/pages/dev/showcase/` | **4.11.1c** | Khử 286 warnings non-semantic tags Dev Showcase |
| **26** | **[MODIFY]** | `src/pages/dev/LineMockInboxPage.tsx` | **4.11.1d** | Khử 193 warnings non-semantic tags Dev Line Mock Inbox |
| **27** | **[MODIFY]** | `src/pages/member/` (Core & Account - 11 files) | **4.11.2a** | Khử 277 warnings non-semantic tags Member Core & Account |
| **28** | **[MODIFY]** | `src/pages/member/` (Subscription & Register - 9 files) | **4.11.2b** | Khử 99 warnings non-semantic tags Member Subscription & Register |
| **29** | **[MODIFY]** | `src/pages/member/workout/` (12 files) | **4.11.2c** | Khử 340 warnings non-semantic tags Member Workout & Book PT |
| **30** | **[MODIFY]** | `src/pages/staff/` (Members & Renewal - 5 files) | **4.11.3a** | Khử 201 warnings non-semantic tags Staff Member/Renewal |
| **31** | **[MODIFY]** | `src/pages/staff/` (Operations & Equipment - 7 files) | **4.11.3b** | Khử 181 warnings non-semantic tags Staff Operations & Equipment |
| **32** | **[MODIFY]** | `src/pages/trainer/` (12 files) | **4.11.3c** | Khử 288 warnings non-semantic tags Trainer Module |
| **33** | **[MODIFY]** | `src/pages/owner/` (13 files) | **4.11.4** | Khử 278 warnings non-semantic tags Owner Module |
| **34** | **[MODIFY/NEW]** | 78 files tại `components/`, `layouts/`, `pages/`, `src/App.tsx` | **4.12** | Khử 78 warnings W4 (Tái cấu trúc file > 250 dòng & gắn exemption) |
| **35** | **[MODIFY]** | `client/scripts/audit-conventions.mjs` | **4.13** | Nâng cấp Ratchet Engine kiểm tra cả ERROR và WARNING khi baseline rỗng |
| **36** | **[MODIFY]** | `src/test/audit-conventions.test.ts` | **4.13** | Cho phép snapshot rỗng `{}` và assert Zero-Debt trên CI/CD |
| **37** | **[AUDIT]** | `src/services/`, `src/stores/`, `src/@types/` | **4.13** | Kiểm toán chất lượng Zero Debt & Type Contracts |
| **38** | **[MODIFY]** | `client/scripts/audit-baseline.json` | **4.13** | Cập nhật snapshot sạch với 0 ERRORS và 0 WARNINGS |

---

## 7. QUY CHUẨN NGHIỆM THU 6 CỔNG (FINAL ACCEPTANCE GATES)

- **Gate 1 (Clean Documentation & Link Integrity)**: 100% tài liệu cũ trùng lặp được xóa dọn sạch sẽ; không có bất kỳ relative markdown link nào bị gãy qua `verify-docs-integrity.mjs`.
- **Gate 2 (Zero Errors Production Baseline)**: `audit-conventions.mjs` quét toàn bộ 8 phân vùng codebase cho ra **0 ERRORS** trên 19 rules.
- **Gate 3 (Zero Warnings Clean Codebase)**: `audit-conventions.mjs` quét toàn bộ 8 phân vùng codebase cho ra **0 WARNINGS** trên 19 rules.
- **Gate 4 (Test Suites Reliability)**: 100% test suites Vitest (`npm test` - 92 test files, 475 unit tests) chạy thành công không có lỗi.
- **Gate 5 (TypeScript, Lint & Production Build)**: `npm run lint`, `npm run type-check` và `npm run build` thành công, không có bất kỳ lỗi biên dịch nào trên cả 8 phân vùng.
- **Gate 6 (Step-by-Step User Sign-off)**: Đã nhận được sự phê duyệt chính thức của User qua từng Checkpoint Gate từ 4.1 đến 4.13 (bao gồm cả 11 Sub-Phases của Tháp Ngữ Nghĩa).
