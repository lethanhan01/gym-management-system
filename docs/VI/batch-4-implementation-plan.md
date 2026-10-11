# KẾ HOẠCH TRIỂN KHAI BATCH 4: DỌN DẸP TÀI LIỆU & TRIỆT TIÊU 100% LỖI & CẢNH BÁO CODEBASE FRONTEND (ZERO-DEBT ENTERPRISE SUITE)

> **Mã kế hoạch:** `ROGYM-PLAN-BATCH-4-ZERO-DEBT-2026`  
> **Dự án:** RoGym Management System — Frontend `client/`  
> **Phiên bản:** `2.0.0-ENTERPRISE-ZERO-DEBT` (Đã thống nhất 100% qua phỏng vấn kỹ thuật chuyên sâu `/grill-me`)  
> **Người khởi tạo:** RoGym Core Architecture & Pair Programming Agent  
> **Tài liệu nền tảng:** [docs/VI/frontend-conventions-implementation-plan.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/frontend-conventions-implementation-plan.md)  
> **Trạng thái xuất phát:** Batch 1, Batch 2, Batch 3 đã hoàn tất 100% đạt chuẩn Checkpoint Gates.  
> **Nguyên tắc thực thi tối thượng:** **Làm chắc chắn từng bước, không cần làm nhanh, tối đa hiệu quả và hạn chế tối đa rủi ro**. Sau khi hoàn thành từng phần nhỏ (Sub-Phase), tiến hành kiểm tra tự động và **đợi User xác nhận đạt yêu cầu** rồi mới chuyển sang Sub-Phase tiếp theo.  
> **Mục tiêu cuối cùng:**  
> 1. Dọn dẹp sạch sẽ toàn bộ tài liệu thừa bên ngoài, giữ nguyên nguồn chân lý tập trung duy nhất tại [client/docs/](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/) và [client/FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md).  
> 2. Triệt tiêu **100% vi phạm cấp ERROR (345 lỗi trên 78 files)** -> Đạt mốc **0 ERRORS**.  
> 3. Triệt tiêu **100% vi phạm cấp WARNING (2,768 cảnh báo trên 276 files)** -> Đạt mốc **0 WARNINGS**.  
> 4. Toàn bộ test suites Vitest (`npm test`), TypeScript check (`tsc --noEmit`), và Vite production build (`npm run build`) đạt 100% PASS.

---

## MỤC LỤC
1. [Bối cảnh kỹ thuật, Động lực & 4 Quyết định cốt lõi (/grill-me)](#1-bối-cảnh-kỹ-thuật-động-lực--4-quyết-định-cốt-lõi-grill-me)
2. [Kiến trúc Chiến lược 2 Tầng Lũy Tiến (Two-Tier Progressive Architecture)](#2-kiến-trúc-chiến-lược-2-tầng-lũy-tiến-two-tier-progressive-architecture)
3. [TẦNG 1: Dọn Dẹp Tài Liệu & Triệt Tiêu 100% ERROR (345 Errors -> 0 Errors)](#3-tầng-1-dọn-dẹp-tài-liệu--triệt-tiêu-100-error-345-errors---0-errors)
   - [Phase 4.1: Dọn dẹp tài liệu thừa, cập nhật liên kết & công cụ verify](#phase-41-dọn-dẹp-tài-liệu-thừa-cập-nhật-liên-kết--công-cụ-verify)
   - [Phase 4.2: Triệt tiêu ERROR tầng dùng chung (Core & Layouts - 12 files, 21 errors)](#phase-42-triệt-tiêu-error-tầng-dùng-chung-core--layouts---12-files-21-errors)
   - [Phase 4.3: Triệt tiêu ERROR tầng Auth, Home, Public, Dev, Liff (14 files, 45 errors)](#phase-43-triệt-tiêu-error-tầng-auth-home-public-dev-liff---14-files-45-errors)
   - [Phase 4.4: Triệt tiêu ERROR Module Member (20 files, 95 errors)](#phase-44-triệt-tiêu-error-module-member---20-files-95-errors)
   - [Phase 4.5: Triệt tiêu ERROR Module Staff & Trainer, khử XSS (22 files, 110 errors)](#phase-45-triệt-tiêu-error-module-staff--trainer-khử-xss---22-files-110-errors)
   - [Phase 4.6: Triệt tiêu ERROR Module Owner (10 files, 73 errors)](#phase-46-triệt-tiêu-error-module-owner---10-files-73-errors)
   - [Phase 4.7: Quét tổng thể Tầng 1, Đóng cổng 0 ERRORS Milestone](#phase-47-quét-tổng-thể-tầng-1-đóng-cổng-0-errors-milestone)
4. [TẦNG 2: Triệt Tiêu Toàn Diện 100% WARNING (2,768 Warnings -> 0 Warnings)](#4-tầng-2-triệt-tiêu-toàn-diện-100-warning-2768-warnings---0-warnings)
   - [Phase 4.8 (W1): Kiến trúc Dữ liệu & Type Safety (24 vị trí: fetch useEffect, API URL, any)](#phase-48-w1-kiến-trúc-dữ-liệu--type-safety-24-vị-trí-fetch-useeffect-api-url-any)
   - [Phase 4.9 (W2): Design System & Code Hygiene (133 vị trí: dimensions, inline styles, keys, clicks, svg, z-index)](#phase-49-w2-design-system--code-hygiene-133-vị-trí-dimensions-inline-styles-keys-clicks-svg-z-index)
   - [Phase 4.10 (W3): Tái cấu trúc file vượt 250 dòng vật lý (FILE_SIZE_LIMIT - 78 files)](#phase-410-w3-tái-cấu-trúc-file-vượt-250-dòng-vật-lý-file_size_limit---78-files)
   - [Phase 4.11 (W4): Chuẩn hóa Tháp Ngữ Nghĩa Semantic Tags (NO_NONSEMANTIC_TAGS - 2,533 vị trí)](#phase-411-w4-chuẩn-hóa-tháp-ngữ-nghĩa-semantic-tags-no_nonsemantic_tags---2533-vị-trí)
     - [Sub-Phase 4.11.1: Shared Components, Layouts, Public, Dev, Auth (~700 vị trí)](#sub-phase-4111-shared-components-layouts-public-dev-auth-700-vị-trí)
     - [Sub-Phase 4.11.2: Module Member (716 vị trí)](#sub-phase-4112-module-member-716-vị-trí)
     - [Sub-Phase 4.11.3: Module Staff & Trainer (670 vị trí)](#sub-phase-4113-module-staff--trainer-670-vị-trí)
     - [Sub-Phase 4.11.4: Module Owner (278 vị trí)](#sub-phase-4114-module-owner-278-vị-trí)
   - [Phase 4.12: Nghiệm thu Toàn diện Hệ thống (ZERO-DEBT FINAL ACCEPTANCE)](#phase-412-nghiệm-thu-toàn-diện-hệ-thống-zero-debt-final-acceptance)
5. [Chiến lược Quản trị Rủi ro & Phòng ngừa Lỗi](#5-chiến-lược-quản-trị-rủi-ro--phòng-ngừa-lỗi)
6. [Ma trận Sản phẩm Đầu ra Toàn diện (Deliverables Matrix)](#6-ma-trận-sản-phẩm-đầu-ra-toàn-diện-deliverables-matrix)
7. [Quy chuẩn Nghiệm thu 6 Cổng (Final Acceptance Gates)](#7-quy-chuẩn-nghiệm-thu-6-cổng-final-acceptance-gates)

---

## 1. BỐI CẢNH KỸ THUẬT, ĐỘNG LỰC & 4 QUYẾT ĐỊNH CỐT LÕI (/GRILL-ME)

### 1.1. Hiện trạng Codebase sau Batch 3
Sau khi hoàn thành Batch 3, nền tảng quy chuẩn của dự án RoGym đã đạt các mốc kỹ thuật vững chắc:
- Primitive component [Form.tsx](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/components/ui/Form.tsx) đã được tạo mới, hỗ trợ đầy đủ W3C APG role="form", `noValidate`, ref forwarding.
- 100% các file CSS tại `client/src/styles/` đã được chuẩn hóa sang mã màu HEX (6-digit và 8-digit HEX), không còn bất kỳ hàm `rgba()` hay `color-mix()` nào.
- Toàn bộ hệ thống tài liệu chuẩn mực gồm 8 chuyên đề chuyên sâu đã được lưu trữ tập trung tại [client/docs/](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/) kèm cổng vào [client/FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md).
- Script kiểm toán tĩnh [audit-conventions.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/audit-conventions.mjs) (19 Rules) có Baseline Snapshot Per-Rule Per-File đã hoạt động ổn định.

Tuy nhiên, việc quét toàn diện codebase hiện hữu (`node client/scripts/audit-conventions.mjs --summary`) phản ánh **nợ kỹ thuật thực tế rất lớn**:
1. **345 ERRORS trên 78 files**:
   - `NO_RAW_INTERACTIVE_ELEMENTS`: 246 vị trí dùng thẻ `<button>`, `<a>`, `<form>` native trên trang thay vì UI Primitives.
   - `NO_RAW_COLORS_IN_JSX`: 98 vị trí còn chứa mã màu hardcode (`#...`, `rgba(...)`, arbitrary classes) trong JSX.
   - `NO_DANGEROUS_HTML`: 1 vị trí tiềm ẩn nguy cơ XSS (`dangerouslySetInnerHTML` trong `RenewalPage.tsx`).
2. **2,768 WARNINGS trên 276 files**:
   - `NO_NONSEMANTIC_TAGS`: 2,533 vị trí thẻ `div`/`span` không có chú thích ngữ nghĩa.
   - `FILE_SIZE_LIMIT`: 78 files `.tsx` vượt quá 250 dòng vật lý.
   - `NO_MAGIC_DIMENSIONS`: 71 vị trí arbitrary pixel dimensions (`w-[327px]`, `min-h-[400px]`).
   - `NO_INLINE_STYLE`: 35 vị trí dùng `style={{ ... }}`.
   - `NO_EFFECT_FETCH`: 19 vị trí gọi API trực tiếp trong `useEffect`.
   - `NO_UNSTABLE_KEY`: 12 vị trí dùng `key={index}` trong JSX.
   - `SEMANTIC_CLICK`: 7 vị trí gán `onClick` lên non-interactive element mà thiếu keyboard/role.
   - `NO_RAW_SVG_IN_JSX`: 6 vị trí nhúng `<svg>` thô trên trang.
   - `NO_HARDCODED_API_URL`: 3 vị trí hardcode URL `/api/v1/...` trong component.
   - `NO_TS_ANY`: 2 vị trí sử dụng `: any`.
   - `NO_MAGIC_Z_INDEX`: 2 vị trí dùng z-index tùy ý ngoài thang 5 tầng.
3. **Tài liệu phân mảnh**: Có 6 tài liệu/thư mục cũ bên ngoài (`UI_COMPONENTS.md`, `QUICK_START.md`, `design.md`, thư mục `design-system-kit/`, `src/components/ui/DESIGN_SYSTEM.md`, `src/styles/CONVENTIONS.md`) đã lỗi thời và trùng lặp với `client/docs/`.

### 1.2. Bốn Quyết Định Thiết Kế Cốt Lõi Đã Thống Nhất Qua `/grill-me`
1. **Dọn dẹp triệt để tài liệu thừa**: Xóa 100% các file cũ bên ngoài; gom nguồn chân lý duy nhất về [FRONTEND_CONVENTIONS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/FRONTEND_CONVENTIONS.md) và [client/docs/](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/docs/). Sửa triệt để mọi relative link trong `client/README.md`, `CLAUDE.md`, `.claude/rules/ui.md`.
2. **Chiến lược 2 Tầng Lũy Tiến (Two-Tier Progressive Architecture)**:
   - **Tầng 1 (Phase 4.1 -> 4.7)**: Triệt tiêu 100% ERROR (345 lỗi) theo từng nhóm Module vật lý (Core -> Auth -> Member -> Staff & Trainer -> Owner). Đưa codebase về mốc **0 ERRORS** để mở khóa chế độ `audit:strict` CI/CD an toàn.
   - **Tầng 2 (Phase 4.8 -> 4.12)**: Triệt tiêu 100% WARNING (2,768 cảnh báo) theo 4 Phase chuyên biệt phân theo tính chất (Data Fetching/Logic -> Styling/Clean Code -> File Size Refactoring -> Tháp Ngữ Nghĩa Semantic Tags).
3. **Quy tắc Tái cấu trúc File > 250 dòng (Phase W3)**: Tách nhỏ thực sự các trang nghiệp vụ phức tạp thành sub-components trong `components/` và custom hooks trong `hooks/`. Cho phép sử dụng comment miễn trừ có lý do kỹ thuật rõ ràng đối với các compound UI primitives nguyên tử (`DataTable`, `Accordion`, `Modal`) hoặc `App.tsx` (route map) để tránh phân mảnh mã nguồn quá mức.
4. **Chia nhỏ Tháp Ngữ Nghĩa Semantic Tags (Phase W4 - 2,533 vị trí)**: Phân rã thành 4 Sub-Phases tuần tự theo module để kiểm tra và xác nhận giao diện an toàn ở từng bước.

---

## 2. KIẾN TRÚC CHIẾN LƯỢC 2 TẦNG LŨY TIẾN (TWO-TIER PROGRESSIVE ARCHITECTURE)

```mermaid
flowchart TD
    subgraph TIER1 ["TẦNG 1: DỌN DẸP TÀI LIỆU & TRIỆT TIÊU 100% ERROR (0 ERRORS MILESTONE)"]
        P1["Phase 4.1: Xóa 6 tài liệu cũ & thiết lập verify-batch-4"]
        P2["Phase 4.2: Khử 21 errors Core Components & Layouts"]
        P3["Phase 4.3: Khử 45 errors Auth, Home, Public, Dev, Liff"]
        P4["Phase 4.4: Khử 95 errors Module Member"]
        P5["Phase 4.5: Khử 110 errors Staff & Trainer, khử XSS RenewalPage"]
        P6["Phase 4.6: Khử 73 errors Module Owner"]
        P7["Phase 4.7: Quét tổng thể Tầng 1 -> 0 ERRORS MILESTONE"]
        P1 --> P2 --> P3 --> P4 --> P5 --> P6 --> P7
    end

    subgraph TIER2 ["TẦNG 2: TRIỆT TIÊU TOÀN DIỆN 100% WARNINGS (ZERO-DEBT MILESTONE)"]
        P8["Phase 4.8 (W1): Kiến trúc Dữ liệu & Type Safety (24 vị trí: fetch useEffect, API URL, any)"]
        P9["Phase 4.9 (W2): Design System & Code Hygiene (133 vị trí: dimensions, inline styles, keys, clicks, svg, z-index)"]
        P10["Phase 4.10 (W3): Tái cấu trúc file vượt 250 dòng vật lý (78 files)"]
        P11["Phase 4.11 (W4): Chuẩn hóa Tháp Ngữ Nghĩa Semantic Tags (2,533 vị trí div/span)"]
        P12["Phase 4.12: Nghiệm thu Toàn diện Hệ thống (ZERO-DEBT FINAL ACCEPTANCE)"]
        P7 --> P8 --> P9 --> P10 --> P11 --> P12
    end
```

---

## 3. TẦNG 1: DỌN DẸP TÀI LIỆU & TRIỆT TIÊU 100% ERROR (345 ERRORS -> 0 ERRORS)

### Phase 4.1: Dọn dẹp tài liệu thừa, cập nhật liên kết & công cụ verify

#### 1. 🎯 Mục tiêu:
Loại bỏ 100% các tài liệu thừa/cũ bên ngoài thư mục `client/docs/`, đồng bộ hóa các liên kết markdown tránh link gãy, thiết lập script kiểm tra tự động `verify-batch-4.mjs` và khởi tạo file tiến độ `batch-4-implementation-progress.md`.

#### 2. 📋 Danh sách công việc chi tiết:
1. **Xóa 6 tài liệu và thư mục cũ**:
   - `client/UI_COMPONENTS.md` (Xóa, nội dung đã có trong `docs/04-component-patterns.md`).
   - `client/QUICK_START.md` (Xóa, nội dung đã có trong `docs/README.md`).
   - `client/design.md` (Xóa, nội dung đã có trong `docs/06-styling-and-design-tokens.md`).
   - `client/design-system-kit/` (Xóa toàn bộ thư mục và 5 file con).
   - `client/src/components/ui/DESIGN_SYSTEM.md` (Xóa).
   - `client/src/styles/CONVENTIONS.md` (Xóa).
2. **Cập nhật [client/README.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/README.md)**:
   - Sửa dòng 5: Xóa bỏ tham chiếu tới `design.md` và `reusable-ui.md`.
   - Trỏ link trực tiếp tới [FRONTEND_CONVENTIONS.md](./FRONTEND_CONVENTIONS.md) và [docs/README.md](./docs/README.md).
3. **Cập nhật [CLAUDE.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/CLAUDE.md) (Root)**:
   - Đính chính dòng 37: Cập nhật thông tin runner Vitest 2.1 & React Testing Library trong `client/` (`npm run test`, `npm run test:watch`, `npm run test:coverage`), các lệnh audit (`npm run audit:summary`, `npm run audit:strict`), và liên kết tham chiếu tới `client/FRONTEND_CONVENTIONS.md`.
4. **Cập nhật [.claude/rules/ui.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.claude/rules/ui.md)**:
   - Bổ sung 19 quy tắc cô đọng từ [client/AGENTS.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/AGENTS.md): Tháp Ngữ Nghĩa (cấm raw interactive, cấm unannotated nonsemantic), 100% CSS HEX, cấm mã màu JSX thô, cú pháp comment ngoại lệ có cấu trúc `{/* rogym-convention-exempt: RULE_ID [Lý do] */}`.
5. **Cập nhật [client/scripts/verify-docs-integrity.mjs](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/scripts/verify-docs-integrity.mjs)**:
   - Đảm bảo script kiểm tra không báo lỗi về các file vừa xóa, xác thực 100% relative links hợp lệ.
6. **Xây dựng `client/scripts/verify-batch-4.mjs`**:
   - Kiểm tra xác nhận 6 tài liệu cũ đã xóa.
   - Kiểm tra nội dung cập nhật trong `client/README.md`, `CLAUDE.md`, `.claude/rules/ui.md`.
   - Thêm npm script `verify:batch-4` vào [client/package.json](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/package.json).
7. **Khởi tạo [docs/VI/batch-4-implementation-progress.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/batch-4-implementation-progress.md)**:
   - Bảng theo dõi tiến độ chi tiết từng Phase của Batch 4, nhật ký thực thi và khu vực phản hồi của User.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.1**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.1`
> - Chạy: `node client/scripts/verify-docs-integrity.mjs`
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.2.

---

### Phase 4.2: Triệt tiêu ERROR tầng dùng chung (Core & Layouts - 12 files, 21 errors)

#### 1. 🎯 Mục tiêu:
Loại bỏ 21 lỗi vi phạm cấp ERROR (`NO_RAW_INTERACTIVE_ELEMENTS` và `NO_RAW_COLORS_IN_JSX`) trong 12 file hạ tầng giao diện dùng chung, đảm bảo toàn bộ components dùng chung trở thành mẫu chuẩn mực.

#### 2. 📋 Danh sách 12 files xử lý:
1. `src/components/PackagePicker.tsx` (1 raw color, 6 raw interactive)
2. `src/components/chat/ChatInput.tsx` (4 raw interactive)
3. `src/components/chat/ChatWindow.tsx` (2 raw interactive)
4. `src/components/chat/FloatingChatWidget.tsx` (2 raw interactive)
5. `src/components/shared/NotificationBell.tsx` (1 raw color)
6. `src/components/shared/Sidebar.tsx` (2 raw color)
7. `src/components/staff/StaffScheduleCalendar.tsx` (2 raw color)
8. `src/components/trainer/SessionDetailModal.tsx` (1 raw interactive)
9. `src/components/ui/ConfirmDialog.tsx` (1 raw color)
10. `src/components/workout/ExerciseSearchPicker.tsx` (1 raw interactive)
11. `src/layouts/DashboardLayout.tsx` (2 raw color)
12. `src/lib/toast.tsx` (1 raw interactive)

#### 3. 🛠️ Quy chuẩn chuyển đổi:
- **Thẻ `<button>` trần**: Thay bằng `<Button variant="icon" size="compact" onClick={...}>` hoặc `<Button variant="primary">`.
- **Thẻ `<a>` trần**: Thay bằng `<ButtonLink to="...">` (nội bộ) hoặc `<ButtonAnchor href="..." target="_blank" rel="noopener noreferrer">` (ngoài).
- **Màu JSX thô (`bg-[#080e0b]`, `text-[rgba(...)]`)**: Thay bằng Tailwind semantic token (`bg-background`, `bg-card`, `text-primary`) hoặc biến CSS `var(--rogym-*)`. Nếu dùng cho canvas/chart thì import từ `TOKEN_COLORS` trong `@/styles/token-values`.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.2**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.2`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 345 xuống 324 (-21 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.3.

---

### Phase 4.3: Triệt tiêu ERROR tầng Auth, Home, Public, Dev, Liff (14 files, 45 errors)

#### 1. 🎯 Mục tiêu:
Triệt tiêu 45 lỗi vi phạm cấp ERROR trong 14 files thuộc luồng xác thực, landing page công khai, trang nhà phát triển và entrypoint LINE LIFF.

#### 2. 📋 Danh sách 14 files xử lý:
1. `src/pages/auth/LoginPage.tsx` (raw colors, raw interactive)
2. `src/pages/auth/NewPasswordPage.tsx`
3. `src/pages/auth/ForgotPasswordPage.tsx`
4. `src/pages/auth/RegisterPage.tsx`
5. `src/pages/auth/VerifyEmailPage.tsx`
6. `src/pages/home/LandingPage.tsx`
7. `src/pages/home/PublicTrainerListPage.tsx`
8. `src/pages/dev/DevToolsPage.tsx`
9. `src/pages/dev/ColorPalettePage.tsx`
10. `src/pages/dev/TokensViewerPage.tsx`
11. `src/pages/dev/ComponentsDemoPage.tsx`
12. `src/pages/dev/MockDataPage.tsx`
13. `src/pages/dev/ApiTesterPage.tsx`
14. `src/pages/liff/LiffEntryPage.tsx`

#### 3. 🛠️ Quy chuẩn chuyển đổi:
- Thay thế toàn bộ `<form>` native trên các trang Auth bằng `<Form onSubmit={handleSubmit} noValidate>`.
- Thay thế các thẻ link chuyển trang native `<a href="...">` bằng `<ButtonLink to="...">`.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.3**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.3`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 324 xuống 279 (-45 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.4.

---

### Phase 4.4: Triệt tiêu ERROR Module Member (20 files, 95 errors)

#### 1. 🎯 Mục tiêu:
Loại bỏ 95 lỗi vi phạm cấp ERROR trong 20 màn hình và component nghiệp vụ của vai trò Member.

#### 2. 📋 Danh sách 20 files xử lý:
1. `src/pages/member/DashboardPage.tsx`
2. `src/pages/member/ProfilePage.tsx`
3. `src/pages/member/PaymentAccountsPage.tsx`
4. `src/pages/member/subscription/CurrentPackagePage.tsx`
5. `src/pages/member/subscription/SubscriptionHistoryPage.tsx`
6. `src/pages/member/subscription/ChooseTrainerPage.tsx`
7. `src/pages/member/register/RegisterSuccessPage.tsx`
8. `src/pages/member/register/MemberRegisterStep2.tsx`
9. `src/pages/member/register/MemberRegisterStep3.tsx`
10. `src/pages/member/components/TrainerReviewsModal.tsx`
11. `src/pages/member/components/AttendanceCalendar.tsx`
12. `src/pages/member/components/MembershipCard.tsx`
13. `src/pages/member/components/SubscriptionCard.tsx`
14. `src/pages/member/components/TrainerCard.tsx`
15. `src/pages/member/workout/WorkoutHistoryPage.tsx`
16. `src/pages/member/workout/WorkoutPlanPage.tsx`
17. `src/pages/member/workout/WorkoutSessionPage.tsx`
18. `src/pages/member/feedback/FeedbackPage.tsx`
19. `src/pages/member/attendance/AttendanceHistoryPage.tsx`
20. `src/pages/member/progress/MemberProgressPage.tsx`

> [!IMPORTANT]
> **CHECKPOINT GATE 4.4**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.4`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 279 xuống 184 (-95 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.5.

---

### Phase 4.5: Triệt tiêu ERROR Module Staff & Trainer, khử XSS (22 files, 110 errors)

#### 1. 🎯 Mục tiêu:
Triệt tiêu 110 lỗi vi phạm cấp ERROR trong 11 files Staff và 11 files Trainer. Đặc biệt xử lý dứt điểm nguy cơ XSS duy nhất `NO_DANGEROUS_HTML` trong `RenewalPage.tsx`.

#### 2. 📋 Danh sách 22 files xử lý:
**Nhóm Staff (11 files):**
1. `src/pages/staff/renewal/RenewalPage.tsx` (Chứa `NO_DANGEROUS_HTML` & raw buttons)
2. `src/pages/staff/DashboardPage.tsx`
3. `src/pages/staff/members/MemberList.tsx`
4. `src/pages/staff/members/MemberDetailModal.tsx`
5. `src/pages/staff/check-in/CheckInPage.tsx`
6. `src/pages/staff/pos/PosRegisterPage.tsx`
7. `src/pages/staff/schedule/StaffSchedulePage.tsx`
8. `src/pages/staff/equipment/EquipmentListPage.tsx`
9. `src/pages/staff/timekeeping/TimekeepingPage.tsx`
10. `src/pages/staff/feedback/StaffFeedbackPage.tsx`
11. `src/pages/staff/gym/GymProfilePage.tsx`

**Nhóm Trainer (11 files):**
1. `src/pages/trainer/DashboardPage.tsx`
2. `src/pages/trainer/students/StudentListPage.tsx`
3. `src/pages/trainer/students/StudentDetailModal.tsx`
4. `src/pages/trainer/schedule/TrainerSchedulePage.tsx`
5. `src/pages/trainer/sessions/SessionListPage.tsx`
6. `src/pages/trainer/workouts/WorkoutLibraryPage.tsx`
7. `src/pages/trainer/workouts/WorkoutPlanCreatePage.tsx`
8. `src/pages/trainer/workouts/WorkoutPlanDetailPage.tsx`
9. `src/pages/trainer/progress/StudentProgressUpdateModal.tsx`
10. `src/pages/trainer/profile/TrainerProfilePage.tsx`
11. `src/pages/trainer/feedback/TrainerFeedbackPage.tsx`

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
> **CHECKPOINT GATE 4.5**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.5`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: `NO_DANGEROUS_HTML` đạt 0, tổng số ERROR giảm từ 184 xuống 74 (-110 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.6.

---

### Phase 4.6: Triệt tiêu ERROR Module Owner (10 files, 73 errors)

#### 1. 🎯 Mục tiêu:
Loại bỏ 73 lỗi vi phạm cấp ERROR trong 10 màn hình quản trị của vai trò Owner.

#### 2. 📋 Danh sách 10 files xử lý:
1. `src/pages/owner/DashboardPage.tsx`
2. `src/pages/owner/packages/PackageListPage.tsx`
3. `src/pages/owner/packages/PackageFormModal.tsx`
4. `src/pages/owner/accounts/AccountListPage.tsx`
5. `src/pages/owner/accounts/AccountFormModal.tsx`
6. `src/pages/owner/staff/StaffScheduleManagePage.tsx`
7. `src/pages/owner/equipment/OwnerEquipmentPage.tsx`
8. `src/pages/owner/rbac/RoleManagementPage.tsx`
9. `src/pages/owner/reports/RevenueReportPage.tsx`
10. `src/pages/owner/reports/AttendanceReportPage.tsx`

> [!IMPORTANT]
> **CHECKPOINT GATE 4.6**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.6`
> - Chạy: `npm --prefix client test`
> - Chạy: `npm --prefix client run type-check`
> - Kiểm tra: Số lượng ERROR giảm từ 74 về **0 ERRORS** (-74 errors).
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.7.

---

### Phase 4.7: Quét tổng thể Tầng 1, Đóng cổng 0 ERRORS Milestone

#### 1. 🎯 Mục tiêu:
Xác nhận codebase đạt **0 ERRORS** trên toàn bộ 19 rules, cập nhật `audit-baseline.json` với 0 errors, vượt qua kiểm thử Vitest và TypeScript build.

#### 2. 📋 Các bước thực hiện:
1. Chạy audit summary: `npm --prefix client run audit:summary` ➔ Xác nhận **0 ERRORS**.
2. Chạy audit strict: `npm --prefix client run audit:strict` ➔ PASS (0 lỗi vi phạm).
3. Cập nhật Baseline Snapshot Tầng 1: `npm --prefix client run audit:update-baseline`.
4. Chạy kiểm thử toàn diện: `npm --prefix client test` và `npm --prefix client run type-check`.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.7 (0 ERRORS MILESTONE)**:
> - Toàn bộ 345 lỗi ERROR được triệt tiêu hoàn toàn.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN HOÀN THÀNH TẦNG 1** trước khi mở cổng sang Tầng 2.

---

## 4. TẦNG 2: TRIỆT TIÊU TOÀN DIỆN 100% WARNING (2,768 WARNINGS -> 0 WARNINGS)

### Phase 4.8 (W1): Kiến trúc Dữ liệu & Type Safety (24 vị trí: fetch useEffect, API URL, any)

#### 1. 🎯 Mục tiêu:
Triệt tiêu triệt để 24 cảnh báo kiến trúc liên quan đến luồng dữ liệu, gọi API sai quy cách và vi phạm an toàn kiểu dữ liệu TypeScript.

#### 2. 📋 Danh sách 24 vị trí xử lý:
1. **`NO_EFFECT_FETCH` (19 vị trí)**:
   - `src/components/shared/NotificationBell.tsx` (2 vị trí)
   - `src/components/workout/ExerciseSearchPicker.tsx` (3 vị trí)
   - `src/hooks/useSubscriptionExpiry.ts` (1 vị trí)
   - `src/hooks/useTrainerPlans.ts` (1 vị trí)
   - `src/pages/member/PaymentAccountsPage.tsx` (1 vị trí)
   - `src/pages/member/subscription/CurrentPackagePage.tsx` (2 vị trí)
   - `src/pages/member/progress/MemberProgressPage.tsx` (2 vị trí)
   - `src/pages/staff/check-in/CheckInPage.tsx` (2 vị trí)
   - `src/pages/staff/gym/GymProfilePage.tsx` (1 vị trí)
   - `src/pages/trainer/sessions/SessionListPage.tsx` (2 vị trí)
   - `src/pages/trainer/students/StudentListPage.tsx` (2 vị trí)
   - *Cách khắc phục*: Chuyển toàn bộ các lệnh gọi API trực tiếp trong `useEffect` sang TanStack Query v5 `useQuery`, sử dụng đúng `queryKeys` factory từ `@/lib/query-keys`.
2. **`NO_HARDCODED_API_URL` (3 vị trí)**:
   - `src/pages/member/components/TrainerReviewsModal.tsx` (3 vị trí chuỗi `/api/v1/files/...`)
   - *Cách khắc phục*: Đưa chuỗi endpoint API vào `fileService.getFileUrl(fileId)` hoặc hàm tiện ích service chuẩn.
3. **`NO_TS_ANY` (2 vị trí)**:
   - `src/components/workout/ExerciseSearchPicker.tsx` (1 vị trí `: any`)
   - `src/pages/staff/renewal/RenewalPage.tsx` (1 vị trí `as any`)
   - *Cách khắc phục*: Khai báo interface/type TypeScript rõ ràng thay thế `: any`.

> [!IMPORTANT]
> **CHECKPOINT GATE 4.8 (GATE W1)**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.8`
> - Chạy: `node client/scripts/audit-conventions.mjs --rule=NO_EFFECT_FETCH` -> 0 warnings.
> - Chạy: `node client/scripts/audit-conventions.mjs --rule=NO_HARDCODED_API_URL` -> 0 warnings.
> - Chạy: `node client/scripts/audit-conventions.mjs --rule=NO_TS_ANY` -> 0 warnings.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi sang Phase 4.9.

---

### Phase 4.9 (W2): Design System & Code Hygiene (133 vị trí: dimensions, inline styles, keys, clicks, svg, z-index)

#### 1. 🎯 Mục tiêu:
Triệt tiêu triệt để 133 cảnh báo về vệ sinh mã nguồn, tính khả truy cập và kỷ luật design system.

#### 2. 📋 Danh sách công việc chi tiết:
1. **`NO_MAGIC_DIMENSIONS` (71 vị trí)**:
   - Chuẩn hóa các arbitrary pixel classes (`w-[327px]`, `min-h-[400px]`, `h-[340px]`, `w-[280px]`) tại `ChatInput.tsx`, `ChatWindow.tsx`, `ErrorBoundary.tsx`, `Modal.tsx`... về thang 8pt chuẩn của Tailwind (`w-80`, `min-h-96`) hoặc CSS variables token.
2. **`NO_INLINE_STYLE` (35 vị trí)**:
   - Xóa bỏ `style={{ ... }}` tại `FloatingChatWidget.tsx`, `LazyEmojiPicker.tsx`... thay bằng class CSS chuyên dụng hoặc gán biến CSS hợp lệ `--rogym-tone`.
3. **`NO_UNSTABLE_KEY` (12 vị trí)**:
   - Thay `key={index}` bằng ID thực thể duy nhất (`key={item.id}`) tại các danh sách lặp.
4. **`SEMANTIC_CLICK` (7 vị trí)**:
   - Thay các thẻ non-button có `onClick` bằng `<Button>` hoặc bổ sung `role="button"` + `tabIndex={0}` + handler `onKeyDown`.
5. **`NO_RAW_SVG_IN_JSX` (6 vị trí)**:
   - Thay thẻ `<svg>` nhúng thô tại `LoginPage.tsx`, `NewPasswordPage.tsx`, `ProfilePage.tsx`, `RegisterSuccessPage.tsx` bằng icon tương ứng từ `lucide-react` hoặc UI primitive `<Icon>`.
6. **`NO_MAGIC_Z_INDEX` (2 vị trí)**:
   - Chuẩn hóa z-index về đúng thang 5 tầng chuẩn (`z-0`, `z-10`, `z-20`, `z-50`, `z-100`).

> [!IMPORTANT]
> **CHECKPOINT GATE 4.9 (GATE W2)**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.9`
> - Quét kiểm tra 6 rules trên: 0 warnings.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi sang Phase 4.10.

---

### Phase 4.10 (W3): Tái cấu trúc file vượt 250 dòng vật lý (FILE_SIZE_LIMIT - 78 files)

#### 1. 🎯 Mục tiêu:
Giải quyết triệt để 78 cảnh báo `FILE_SIZE_LIMIT` theo nguyên tắc Single Responsibility Principle.

#### 2. 📋 Nguyên tắc tái cấu trúc đã thống nhất:
- **Nhóm 1: Các trang nghiệp vụ lớn (Pages > 250 dòng - ~70 files)**:
  - Tách các sub-component con (Modals, Forms, TableRows, FilterBars, StatCards) vào thư mục co-located `components/` cùng cấp.
  - Trích xuất logic nghiệp vụ phức tạp thành custom hooks trong thư mục co-located `hooks/`.
  - Đảm bảo file page chính <= 250 dòng.
- **Nhóm 2: Các UI Primitives nguyên tử phức tạp & Route App (`DataTable`, `Accordion`, `Modal`, `App.tsx` - ~8 files)**:
  - Nếu việc bẻ nhỏ làm phá vỡ cấu trúc compound component hoặc làm phân mảnh mã nguồn route, sử dụng chú thích ngoại lệ có lý do kỹ thuật rõ ràng:
    ```tsx
    // rogym-convention-exempt: FILE_SIZE_LIMIT [Atomic Compound UI Primitive - Giữ nguyên vẹn tính toàn khối của component]
    ```

> [!IMPORTANT]
> **CHECKPOINT GATE 4.10 (GATE W3)**:
> - Chạy: `node client/scripts/verify-batch-4.mjs --step=4.10`
> - Chạy: `node client/scripts/audit-conventions.mjs --rule=FILE_SIZE_LIMIT` ➔ **0 WARNINGS**.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi sang Phase 4.11.

---

### Phase 4.11 (W4): Chuẩn hóa Tháp Ngữ Nghĩa Semantic Tags (NO_NONSEMANTIC_TAGS - 2,533 vị trí)

#### 1. 🎯 Mục tiêu:
Giải quyết triệt để 2,533 vị trí thẻ non-semantic `div`/`span` theo đúng Tháp Ngữ Nghĩa và Bảng Ánh Xạ 1-1 của RoGym.

#### 2. 📋 4 Sub-Phases tuần tự theo cụm nghiệp vụ:

##### Sub-Phase 4.11.1: Shared Components, Layouts, Public, Dev, Auth (~700 vị trí)
- Phạm vi: `src/components/`, `src/layouts/`, `src/pages/dev/`, `src/pages/home/`, `src/pages/auth/`, `src/pages/liff/`.
- Thay thế các `div` container thành `<Page>`, `<Card as="section">`, `<Card as="article">`, `<header>`, `<footer>`, `<nav>`, `<aside>`, `<p>`.
- Đối với Recharts responsive wrapper và Radix slots: Gắn `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Recharts ResponsiveContainer requires div wrapper] */}`.
- *Checkpoint Gate 4.11.1: Chạy test & audit, chờ User duyệt.*

##### Sub-Phase 4.11.2: Module Member (716 vị trí)
- Phạm vi: 20 files tại `src/pages/member/` (Dashboard, Profile, CurrentPackage, Subscription, Workout, Attendance, Progress...).
- Thay thế toàn bộ `div`/`span` trần sang thẻ HTML5 semantic hoặc UI primitives (`Badge`, `StatusBadge`, `Card`, `Separator`).
- *Checkpoint Gate 4.11.2: Chạy test & audit, chờ User duyệt.*

##### Sub-Phase 4.11.3: Module Staff & Trainer (670 vị trí)
- Phạm vi: 22 files tại `src/pages/staff/` (382 vị trí) và `src/pages/trainer/` (288 vị trí).
- Chuẩn hóa cấu trúc bảng, danh sách học viên, lịch dạy, ca làm việc sang `<section>`, `<article>`, `<header>`, `<footer>`, `<ul>`, `<li>`.
- *Checkpoint Gate 4.11.3: Chạy test & audit, chờ User duyệt.*

##### Sub-Phase 4.11.4: Module Owner (278 vị trí)
- Phạm vi: 10 files tại `src/pages/owner/` (Dashboard, Packages, Accounts, Equipment, RBAC, Reports).
- Chuẩn hóa báo cáo doanh thu, bảng điểm danh, form quản trị sang thẻ ngữ nghĩa chuẩn mực.
- *Checkpoint Gate 4.11.4: Chạy test & audit, chờ User duyệt.*

> [!IMPORTANT]
> **CHECKPOINT GATE 4.11 (GATE W4)**:
> - Chạy: `node client/scripts/audit-conventions.mjs --rule=NO_NONSEMANTIC_TAGS` ➔ **0 WARNINGS**.
> - Chạy: `npm --prefix client test` và `npm --prefix client run type-check`.
> - **DỪNG LẠI, báo cáo kết quả chi tiết và ĐỢI USER XÁC NHẬN** trước khi chuyển sang Phase 4.12.

---

### Phase 4.12: Nghiệm thu Toàn diện Hệ thống (ZERO-DEBT FINAL ACCEPTANCE)

#### 1. 🎯 Mục tiêu:
Đóng toàn bộ dự án RoGym Conventions Suite với kết quả hoàn hảo: **0 ERRORS, 0 WARNINGS**, cập nhật snapshot baseline sạch sẽ và vượt qua 100% test suites/builds.

#### 2. 📋 Các bước nghiệm thu:
1. **Kiểm toán tĩnh 19 Rules**:
   ```bash
   npm --prefix client run audit:summary
   npm --prefix client run audit:strict
   ```
   *Yêu cầu*: Bảng tổng kết hiển thị **0 ERRORS | 0 WARNINGS** trên toàn bộ 276 files.
2. **Cập nhật Baseline Snapshot Sạch**:
   ```bash
   npm --prefix client run audit:update-baseline
   ```
   *Yêu cầu*: File `client/scripts/audit-baseline.json` hoàn toàn sạch sẽ (`{}`).
3. **Kiểm thử toàn diện**:
   ```bash
   npm --prefix client test
   npm --prefix client run type-check
   npm --prefix client run build
   ```
   *Yêu cầu*: 93 test files pass 100%, 0 lỗi TypeScript, build bundle dist/ thành công.
4. **Báo cáo nghiệm thu cuối cùng**:
   - Cập nhật [docs/VI/batch-4-implementation-progress.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/batch-4-implementation-progress.md) thành 100% Hoàn thành.
   - Bàn giao kỹ thuật toàn diện cho User.

---

## 5. CHIẾN LƯỢC QUẢN TRỊ RỦI RO & PHÒNG NGỪA LỖI

| Rủi ro tiềm ẩn | Mức độ | Biện pháp phòng ngừa chặt chẽ |
| :--- | :---: | :--- |
| **Vỡ layout khi thay `<div>` bằng thẻ ngữ nghĩa (`<section>`, `<article>`)** | Cao | Thẻ ngữ nghĩa HTML5 là block-level elements có hành vi layout mặc định hoàn toàn tương đương với `<div>`. Giữ nguyên 100% Tailwind layout classes (`flex`, `grid`, `gap`, `p-*`, `m-*`). Chạy test giao diện trực quan và test suites sau mỗi màn hình. |
| **Gãy luồng dữ liệu khi refactor `useEffect` fetch sang `useQuery` (W1)** | Cao | Sử dụng đúng query key factory từ `@/lib/query-keys`, tái sử dụng nguyên vẹn logic service layer đã có. Kiểm tra trạng thái `isLoading`, `isError`, `data` tương thích với UI hiện hữu. |
| **Gãy imports hoặc props khi tách file > 250 dòng (W3)** | Trung bình | Co-locate sub-components ngay trong thư mục `components/` cùng cấp, export rõ ràng interface props, chạy `tsc --noEmit` ngay sau khi tách từng file. |
| **Dead links khi xóa 6 tài liệu cũ** | Cao | Đã cập nhật và kiểm tra chéo 100% relative links bằng `verify-docs-integrity.mjs` trước khi thực thi xóa. |
| **Quá tải context window hoặc sót việc** | Cao | Chia nhỏ thành 12 Phases/Sub-Phases độc lập, **bắt buộc dừng lại đợi User xác nhận sau mỗi checkpoint**. |

---

## 6. MA TRẬN SẢN PHẨM ĐẦU RA TOÀN DIỆN (DELIVERABLES MATRIX)

| STT | Loại hành động | Đường dẫn file | Phase | Mô tả sản phẩm đầu ra |
| :---: | :---: | :--- | :---: | :--- |
| **1** | **[DELETE]** | `client/UI_COMPONENTS.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **2** | **[DELETE]** | `client/QUICK_START.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **3** | **[DELETE]** | `client/design.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **4** | **[DELETE]** | `client/design-system-kit/` (5 files) | **4.1** | Xóa thư mục kit cũ |
| **5** | **[DELETE]** | `client/src/components/ui/DESIGN_SYSTEM.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **6** | **[DELETE]** | `client/src/styles/CONVENTIONS.md` | **4.1** | Xóa tài liệu cũ trùng lặp |
| **7** | **[MODIFY]** | `client/README.md` | **4.1** | Cập nhật link sang `FRONTEND_CONVENTIONS.md` |
| **8** | **[MODIFY]** | `CLAUDE.md` (root) | **4.1** | Cập nhật Vitest 2.1 & test commands |
| **9** | **[MODIFY]** | `.claude/rules/ui.md` | **4.1** | Bổ sung 19 quy tắc cô đọng cho AI Assistant |
| **10** | **[NEW]** | `client/scripts/verify-batch-4.mjs` | **4.1** | Script kiểm tra tự động tại các Checkpoint Gates |
| **11** | **[NEW]** | `docs/VI/batch-4-implementation-progress.md` | **4.1** | Nhật ký tiến độ và phản hồi từ User |
| **12** | **[MODIFY]** | 12 files tại `src/components/`, `src/layouts/`, `src/lib/` | **4.2** | Khử 21 errors tầng dùng chung |
| **13** | **[MODIFY]** | 14 files tại `src/pages/auth/`, `home/`, `dev/`, `liff/` | **4.3** | Khử 45 errors nhóm Auth/Public/Dev |
| **14** | **[MODIFY]** | 20 files tại `src/pages/member/` | **4.4** | Khử 95 errors nhóm Member |
| **15** | **[MODIFY]** | 22 files tại `src/pages/staff/` & `src/pages/trainer/` | **4.5** | Khử 110 errors nhóm Staff & Trainer, khử XSS |
| **16** | **[MODIFY]** | 10 files tại `src/pages/owner/` | **4.6** | Khử 73 errors nhóm Owner |
| **17** | **[MODIFY]** | 10 files (fetch useEffect, API URL, any) | **4.8** | Khử 24 warnings W1 (Data flow & Types) |
| **18** | **[MODIFY]** | ~35 files (dimensions, inline style, keys, click, svg, z-index) | **4.9** | Khử 133 warnings W2 (Design System) |
| **19** | **[MODIFY/NEW]** | 78 files (Tách sub-components & hooks hoặc comment miễn trừ) | **4.10** | Khử 78 warnings W3 (File size limit) |
| **20** | **[MODIFY]** | ~18 files Shared, Dev, Public, Auth | **4.11.1** | Khử ~700 warnings non-semantic tags |
| **21** | **[MODIFY]** | 20 files Member | **4.11.2** | Khử 716 warnings non-semantic tags |
| **22** | **[MODIFY]** | 22 files Staff & Trainer | **4.11.3** | Khử 670 warnings non-semantic tags |
| **23** | **[MODIFY]** | 10 files Owner | **4.11.4** | Khử 278 warnings non-semantic tags |
| **24** | **[MODIFY]** | `client/scripts/audit-baseline.json` | **4.12** | Cập nhật snapshot sạch với 0 ERRORS và 0 WARNINGS |

---

## 7. QUY CHUẨN NGHIỆM THU 6 CỔNG (FINAL ACCEPTANCE GATES)

- **Gate 1 (Clean Documentation & Link Integrity)**: 100% tài liệu cũ trùng lặp được xóa dọn sạch sẽ; không có bất kỳ relative markdown link nào bị gãy.
- **Gate 2 (Zero Errors Production Baseline)**: `audit-conventions.mjs` quét toàn bộ codebase cho ra **0 ERRORS** trên 19 rules.
- **Gate 3 (Zero Warnings Clean Codebase)**: `audit-conventions.mjs` quét toàn bộ codebase cho ra **0 WARNINGS** trên 19 rules.
- **Gate 4 (Test Suites Reliability)**: 100% test suites Vitest (`npm test`) chạy thành công không có lỗi.
- **Gate 5 (TypeScript & Production Build)**: `npm run type-check` và `npm run build` thành công, không có bất kỳ cảnh báo biên dịch nào.
- **Gate 6 (Step-by-Step User Sign-off)**: Đã nhận được sự phê duyệt chính thức của User qua từng Checkpoint Gate từ 4.1 đến 4.12.
