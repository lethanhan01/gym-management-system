# KẾ HOẠCH TỔNG THỂ TRIỂN KHAI BỘ TIÊU CHUẨN FRONTEND DOANH NGHIỆP TOÀN DIỆN
## (Enterprise React Blueprint Master Implementation Plan — 15 Chuyên Đề Chuẩn Mực)

> **Mã tài liệu:** `PLAN-FE-ENTERPRISE-2026-V1`  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md) | [`client/docs/README.md`](../../client/docs/README.md)  
> **Phiên bản mục tiêu:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Định hướng chiến lược:** Documentation-First (Hoàn thiện 100% hệ sinh thái tài liệu quy chuẩn, mẫu thực hành và starter scaffold trước khi can thiệp mã nguồn ứng dụng).  
> **Trạng thái:** Sẵn sàng thực thi (Ready for Execution).

---

# PHẦN I: BÁO CÁO THẨM ĐỊNH HIỆN TRẠNG & ĐẶC TẢ KIẾN TRÚC HỆ THỐNG DOANH NGHIỆP

## 1. KẾT LUẬN THẨM ĐỊNH TỔNG THỂ (EXECUTIVE VERDICT)

### 1.1. Điểm mạnh vượt trội hiện tại của bộ tài liệu
Bộ tài liệu `client/docs` hiện tại là một trong những bộ tài liệu nội bộ chi tiết và có tính kỷ luật cao nhất ở khía cạnh **Semantic Design**, **Tháp phân tầng ngữ nghĩa (Semantic Hierarchy)**, **Phân tầng State (TanStack Query + Zustand)**, **Form Architecture 2 tầng** và **Kiểm thử khả năng tiếp cận (Accessibility - a11y)**:
- **Khung cấu trúc 6 phần (*Unified 6-Part Anatomy*):** Được áp dụng bài bản, có Anti-pattern vs Best Practice trực quan, giải thích rõ nguyên nhân kỹ thuật.
- **Công cụ kiểm toán tĩnh độc quyền:** [`client/scripts/audit-conventions.mjs`](../../client/scripts/audit-conventions.mjs) với cơ chế Baseline Snapshot và Boy Scout Rule ngăn chặn suy thoái chất lượng mã nguồn.
- **Cơ sở tham chiếu học thuật chuẩn mực quốc tế:** Dựa trên *Bulletproof React, TkDodo Architecture, W3C WAI-ARIA APG, WCAG 2.2 AA*.

### 1.2. Ba rào cản kỹ thuật khiến bộ tài liệu chưa thể nhân bản sang mọi dự án
Nếu đem bộ tài liệu hiện tại áp dụng nguyên trạng cho các dự án doanh nghiệp mới (FinTech, E-Commerce, B2B SaaS, ERP), dự án sẽ ngay lập tức đối mặt với **3 rào cản kỹ thuật nghiêm trọng**:

```mermaid
flowchart TD
    classDef gapNode fill:#7f1d1d,stroke:#ef4444,stroke-width:2px,color:#fee2e2;
    classDef currNode fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef solNode fill:#14532d,stroke:#22c55e,stroke-width:2px,color:#dcfce7;

    DOCS["BỘ TÀI LIỆU HIỆN TẠI (01 - 09)<br/>client/docs/"]:::currNode

    G1["<b>RÀO CẢN 1: TÍNH GHÉP NỐI NGHIỆP VỤ</b><br/>Gắn chặt tên 'RoGym', token --rogym-*,<br/>10 gym domains, LINE LIFF"]:::gapNode
    G2["<b>RÀO CẢN 2: THIẾU 6 MIỀN DOANH NGHIỆP</b><br/>Security, Web Vitals, Telemetry,<br/>API Contract, i18n, DevOps Frontend"]:::gapNode
    G3["<b>RÀO CẢN 3: PHẠM VI KIỂM THỬ THIẾU</b><br/>Chỉ có Vitest/RTL Unit/Integration.<br/>Thiếu MSW, Playwright E2E, Visual Regression"]:::gapNode

    DOCS --> G1 & G2 & G3

    S["<b>MỤC TIÊU NÂNG CẤP TOÀN DIỆN</b><br/>Hệ Thống 15 Chuyên Đề Doanh Nghiệp Phổ Quát<br/>(Core Spec Trung Tính + Case Study Thực Tế)"]:::solNode

    G1 & G2 & G3 --> S
```

1. **Rào cản 1 — Ghép nối quá chặt với nghiệp vụ phòng gym (Tight Domain Coupling):**
   - Hầu hết các tài liệu đều mở đầu bằng `> Dự án: RoGym Management System`, quy định biến CSS mang tiền tố `--rogym-*`, quy định cấu trúc domain gắn liền với 10 domain phòng gym (`members`, `packages`, `trainers`, `check-in`, `equipment`...).
   - Nếu chuyển giao cho đội ngũ phát triển sản phẩm khác, họ sẽ coi đây là tài liệu nội bộ riêng lẻ thay vì một bộ khung tiêu chuẩn công nghệ của tổ chức.
2. **Rào cản 2 — Bỏ sót 6 trụ cột kỹ thuật sống còn của môi trường Enterprise (Enterprise Gaps):**
   - **Bảo mật Frontend (Security & Auth):** Chưa có quy chuẩn chống XSS, cấu hình CSP headers, bảo vệ JWT/Refresh Token (In-memory vs HttpOnly Cookie), che giấu thông tin định danh cá nhân nhạy cảm (PII).
   - **Kỹ thuật Hiệu năng & Web Vitals:** Chưa có chỉ số định lượng về Core Web Vitals (LCP, INP, CLS), ngân sách dung lượng bundle (Bundle Budget $\le 180\text{KB}$), chiến lược ảo hóa danh sách lớn (Virtualization) và tối ưu hóa tài nguyên đa phương tiện.
   - **Giám sát & Viễn đo trình thấu suốt (Observability & Telemetry):** Doanh nghiệp bắt buộc phải có quy chuẩn bắt lỗi tập trung (Sentry/Datadog), giám sát người dùng thực (RUM), đính kèm W3C Trace Context correlation IDs với backend.
   - **Hợp đồng API & Độ bền mạng (API Contract & Network Resilience):** Chưa có chuẩn định dạng lỗi API thống nhất (RFC 7807 Problem Details), sinh code tự động từ OpenAPI/Swagger, hủy request khi unmount (`AbortController`), xử lý chế độ ngoại tuyến (Offline & Reconnect).
   - **Đa ngôn ngữ & Bản địa hóa (i18n & l10n):** Thiếu tiêu chuẩn dịch thuật, định dạng tiền tệ/ngày tháng theo chuẩn `Intl`, hỗ trợ bố cục ngược RTL.
   - **DevOps Frontend & Kỹ thuật Phát hành:** Thiếu tiêu chuẩn xác thực biến môi trường thời gian chạy (`zod` cho `.env`), chuẩn đóng gói Docker Nginx SPA đa tầng, Semantic Versioning và Feature Flags.
3. **Rào cản 3 — Kim tự tháp kiểm thử chưa bao trọn vòng đời sản phẩm (Testing Pyramid Gaps):**
   - Chuyên đề 07 hiện chỉ tập trung vào Vitest 2.1 + React Testing Library (Unit/Integration cấp component). Trong doanh nghiệp, tầng này không đảm bảo được toàn bộ luồng nghiệp vụ E2E phức tạp, thiếu chuẩn giả lập API qua mạng (Mock Service Worker - MSW), và thiếu kiểm thử hồi quy trực quan (Visual Regression).

---

## 2. BẢNG ĐÁNH GIÁ KHOẢNG CÁCH CHI TIẾT TỪNG CHUYÊN ĐỀ HIỆN HỮU (01 – 09)

| Chuyên đề hiện tại | Đánh giá hiện trạng | Điểm thiếu sót cần bổ sung để đạt chuẩn Doanh nghiệp tương lai | Mức độ ưu tiên |
| :--- | :--- | :--- | :---: |
| **01. Kiến Trúc & Cấu Trúc Thư Mục** ([`01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md)) | Rất tốt về Bulletproof React, Co-location, Rule of Three. | - Cần bổ sung kiến trúc **Monorepo vs Modular Monolith** (pnpm workspaces / Turborepo).<br/>- Quy chuẩn quản lý tài nguyên tĩnh (Static Assets: SVG Sprites vs React Component, WebP/AVIF images).<br/>- Quy chuẩn đặt tên file phân biệt chữ hoa/thường tránh xung đột Linux CI / Windows local dev. | **Cao** |
| **02. Quản Trị Trạng Thái** ([`02-state-management.md`](../../client/docs/02-state-management.md)) | Rất tốt về 4 tầng State, TanStack Query v5, Zustand, URL State. | - Thiếu quy chuẩn **đồng bộ trạng thái giữa các Tabs trình duyệt** (`BroadcastChannel` / Storage Events).<br/>- Thiếu chiến lược lưu trữ bộ đệm ngoại tuyến (Persistent Cache với IndexedDB).<br/>- Thiếu ma trận xử lý Race Conditions & Optimistic Updates khi kết nối mạng chậm. | **Trung bình** |
| **03. Tiêu Chuẩn Viết Mã & TS** ([`03-coding-standards.md`](../../client/docs/03-coding-standards.md)) | 19 tiêu chuẩn cực kỳ kỷ luật, có bảng ánh xạ Primitive và Masking regex. | - Bổ sung tiêu chuẩn **Async/Await & Hủy Request bắt buộc** với `AbortController`.<br/>- Kỷ luật thời gian: Lưu trữ UTC trên server, hiển thị múi giờ địa phương bằng `Intl.DateTimeFormat`.<br/>- Mở rộng phân loại lỗi miền (Domain Error Types: DomainError, ValidationError, NetworkError). | **Cao** |
| **04. Mô Hình Thiết Kế Component** ([`04-component-patterns.md`](../../client/docs/04-component-patterns.md)) | Tốt về Compound, Container/Presentational, Error Boundaries 3 cấp. | - Thiếu tiêu chuẩn tích hợp **Headless UI Primitives** (Radix UI / Floating UI / React Aria).<br/>- Thiếu quy chuẩn quản lý ngữ cảnh xếp chồng (Portal, Z-Index Scale, Focus Trap, Escape Key Lock).<br/>- Bổ sung nguyên tắc đồng bộ Controlled vs Uncontrolled Props chuẩn mực (`value` + `onChange` vs `defaultValue`). | **Trung bình** |
| **05. Biểu Mẫu & Xác Thực** ([`05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md)) | Tốt về kiến trúc Primitive `<Form>`, `<FormField>`, Zod Schema. | - Thiếu quy chuẩn cho **Wizard Form nhiều bước (Multi-step Form)** có lưu trữ bản nháp (Draft).<br/>- Hướng dẫn mảng trường động (`useFieldArray`) cho hóa đơn/bảng biểu lồng nhau.<br/>- Cơ chế xác thực bất đồng bộ (Async validation với debounce kiểm tra trùng lặp email/username). | **Cao** |
| **06. Styling & Design Tokens** ([`06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md)) | Kỷ luật 100% HEX, CSS Custom Properties, Tailwind & BEM. | - Tách rời tiền tố riêng `--rogym-*` thành kiến trúc token trung tính `--color-*`, `--spacing-*`, `--radius-*`.<br/>- Quy chuẩn **Chuyển đổi Dark/Light/High-Contrast Mode** chống chớp giao diện (FOUC).<br/>- Quy chuẩn Container Queries (`@container`) phục vụ thiết kế vi mô đáp ứng. | **Cao** |
| **07. Kiểm Thử & QA** ([`07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md)) | Tốt về Vitest 2.1, RTL, Accessible Queries, vitest-axe, DoD 10 điểm. | - Bắt buộc mở rộng lên **Kim tự tháp 4 tầng**: Bổ sung MSW (Mock Service Worker), Playwright E2E, và Visual Regression Testing.<br/>- Bổ sung kiểm toán suy giảm kích thước bundle trong pipeline CI (`bundlesize`). | **Rất cao** |
| **08. Semantic Design System** ([`08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md)) | Hoàn thiện về 4 trụ cột S1-S4, CVA Variants, Vòng đời SEM-*. | - Trừu tượng hóa các domain RoGym thành các layout mẫu phổ quát (Dashboard, Master-Detail, Analytics).<br/>- Quy chuẩn phát hành Storybook làm Catalog tài liệu hóa sống cho component library. | **Trung bình** |
| **09. Khả Năng Tiếp Cận (a11y)** ([`09-accessibility.md`](../../client/docs/09-accessibility.md)) | Đầy đủ về W3C WAI-ARIA APG, WCAG 2.2 AA, Contrast Matrix. | - Bổ sung ma trận phím tắt điều hướng cho các Widget phức tạp (Data Grid, Combobox, Tree View).<br/>- Quy chuẩn hỗ trợ giảm chuyển động (`prefers-reduced-motion`) cho người nhạy cảm tiền đình. | **Thấp** |

---

## 3. BẢN THIẾT KẾ ĐẶC TẢ HỆ THỐNG 15 CHUYÊN ĐỀ DOANH NGHIỆP PHỔ QUÁT

### 3.1. Sơ đồ Tư duy Mindmap Hệ thống 15 Chuyên đề

```mermaid
mindmap
  root((HỆ THỐNG QUY CHUẨN<br/>FRONTEND DOANH NGHIỆP<br/>15 CHUYÊN ĐỀ))
    Kiến Trúc & Nền Tảng
      01. Cấu Trúc Thư Mục & Modular Architecture
      02. Quản Trị Trạng Thái Đa Tầng & Cache
      03. Coding Standards & TypeScript Strict
      04. Enterprise Component Patterns & Headless
    Giao Diện & Tương Tác
      05. Form Architecture, Multi-step & Zod
      06. Styling, Tokens 100% HEX & Theming
      08. Semantic Design System & CVA
      09. W3C WAI-ARIA & Accessibility WCAG 2.2
    Đảm Bảo Chất Lượng
      07. Kim Tự Tháp Kiểm Thử 4 Tầng & QA
    Vận Hành Doanh Nghiệp Thực Chiến
      10. Frontend Security & Session Governance
      11. Web Performance & Core Web Vitals
      12. Observability, Telemetry & Logging
      13. API Contracts, Resilience & Offline
      14. Internationalization i18n & Localization l10n
      15. Release Engineering, Multi-Env & DevOps Frontend
```

> **Ghi chú tương thích sơ đồ:** Cú pháp `mindmap` được hỗ trợ chính thức trong hệ thống kiểm tra toàn vẹn tài liệu (Task 1.3 cập nhật `VALID_MERMAID_TYPES`). Đối với các môi trường hiển thị Markdown cũ không hỗ trợ Mindmap, sơ đồ phân cấp được ánh xạ tương đương qua cấu trúc Sơ đồ Luồng Hub & Spokes ở Mục 3.2 bên dưới.

### 3.2. Sơ đồ Luồng Điều hướng Hub & Spokes

```mermaid
flowchart TD
    classDef hubNode fill:#0f172a,stroke:#06c384,stroke-width:2.5px,color:#ffffff,font-weight:bold,rx:8,ry:8;
    classDef existNode fill:#1e293b,stroke:#3b82f6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef newNode fill:#1e293b,stroke:#f59e0b,stroke-width:1.5px,color:#fef3c7,rx:6,ry:6;
    classDef qaNode fill:#1e293b,stroke:#8b5cf6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;

    HUB["MASTER HUB PORTAL<br/>client/FRONTEND_CONVENTIONS.md"]:::hubNode

    subgraph CoreFoundations ["NHÓM 1: KIẾN TRÚC & NỀN TẢNG CỐT LÕI"]
        direction TB
        S01["<b>docs/01-ARCH & STRUCTURE</b><br/>Modular Monolith, Co-location,<br/>Rule of Three & Asset Pipeline"]:::existNode
        S02["<b>docs/02-STATE MANAGEMENT</b><br/>4 Lớp State, TanStack Query,<br/>BroadcastChannel & Persistent Cache"]:::existNode
        S03["<b>docs/03-CODING STANDARDS</b><br/>TypeScript Strict, AbortController,<br/>UTC Discipline & Primitive Boundary"]:::existNode
        S04["<b>docs/04-COMPONENT PATTERNS</b><br/>Compound, Headless UI,<br/>Portal Stacking & Error Boundary"]:::existNode
    end

    subgraph DesignAndInterface ["NHÓM 2: GIAO DIỆN, DESIGN SYSTEM & TƯƠNG TÁC"]
        direction TB
        S05["<b>docs/05-FORMS & VALIDATION</b><br/>Bộ ba Primitive, Wizard Form,<br/>Dynamic useFieldArray & Async Zod"]:::existNode
        S06["<b>docs/06-STYLING & TOKENS</b><br/>Tokens trung tính 100% HEX,<br/>Dark Mode chống FOUC, @container"]:::existNode
        S08["<b>docs/08-SEMANTIC DESIGN</b><br/>Trụ cột S1-S4, CVA Multi-axis,<br/>Storybook Catalog & SEM-* Rules"]:::existNode
        S09["<b>docs/09-ACCESSIBILITY</b><br/>W3C WAI-ARIA APG, WCAG 2.2 AA,<br/>Widget Navigation & Reduced Motion"]:::existNode
    end

    subgraph EnterpriseOps ["NHÓM 3: VẬN HÀNH DOANH NGHIỆP THỰC CHIẾN (MỚI)"]
        direction TB
        S10["<b>docs/10-SECURITY & AUTH</b><br/>OWASP Top 10, CSP, HttpOnly Cookie,<br/>Token Rotation & PII Masking"]:::newNode
        S11["<b>docs/11-PERFORMANCE & VITALS</b><br/>Core Web Vitals, Bundle Budget,<br/>Code-splitting & Virtualization"]:::newNode
        S12["<b>docs/12-OBSERVABILITY & LOGS</b><br/>Sentry/Datadog, RUM Metrics,<br/>Trace Context & Privacy Scrubbing"]:::newNode
        S13["<b>docs/13-API CONTRACT & OFFLINE</b><br/>Contract Code-gen, RFC 7807 Errors,<br/>Exponential Backoff & MSW"]:::newNode
        S14["<b>docs/14-I18N & LOCALIZATION</b><br/>Zero Hardcoded String, i18next,<br/>Intl API & Logical RTL Layout"]:::newNode
        S15["<b>docs/15-DEVOPS & RELEASE</b><br/>Zod Env Schema, Docker Nginx SPA,<br/>Cache-Busting & Feature Flags"]:::newNode
    end

    subgraph QualityAssurance ["NHÓM 4: ĐẢM BẢO CHẤT LƯỢNG & KIỂM THỬ"]
        direction TB
        S07["<b>docs/07-TESTING & QA</b><br/>Kim tự tháp 4 tầng: Vitest, RTL,<br/>MSW, Playwright & Visual Regression"]:::qaNode
    end

    HUB --> CoreFoundations
    HUB --> DesignAndInterface
    HUB --> EnterpriseOps
    CoreFoundations & DesignAndInterface & EnterpriseOps --> QualityAssurance
```

---

## 4. ĐẶC TẢ CHI TIẾT 6 CHUYÊN ĐỀ DOANH NGHIỆP MỚI (10 – 15)

### 🔐 Chuyên Đề 10: Bảo Mật Giao Diện & Quản Trị Phiên (Frontend Security & Session Governance)
* **Ý nghĩa thực tế:** Ứng dụng doanh nghiệp luôn là mục tiêu của các cuộc tấn công qua trình duyệt; tài liệu bắt buộc phải có quy chuẩn kỹ thuật ngăn chặn rủi ro thất thoát dữ liệu và chiếm quyền điều khiển phiên.
* **Nội dung cốt lõi:**
  1. *OWASP Client-Side Top 10:* Phòng chống XSS lưu trữ/phản xạ, CSRF, DOM Clobbering, Prototype Pollution.
  2. *Kỷ luật Render an toàn:* Cấm tuyệt đối `dangerouslySetInnerHTML` không qua bộ lọc `DOMPurify`.
  3. *Chính sách bảo mật nội dung (CSP - Content Security Policy):* Cấu hình header CSP chuẩn, chặn mã độc thực thi ngầm từ CDN lạ.
  4. *Quản trị Token & Vòng đời xác thực:* Cơ chế lưu Access Token trong bộ nhớ (In-Memory), Refresh Token trong HTTP-Only Secure Cookie; quy trình xoay vòng token tự động qua Axios/Fetch Interceptors mà không làm đứt đoạn thao tác người dùng.
  5. *Bảo mật dữ liệu nhạy cảm (PII):* Masking số CCCD, tài khoản ngân hàng, thông tin cá nhân trên giao diện và loại bỏ hoàn toàn khỏi log trình duyệt.

### ⚡ Chuyên Đề 11: Kỹ Thuật Hiệu Năng & Web Vitals (Web Performance & Core Web Vitals)
* **Ý nghĩa thực tế:** Đảm bảo hệ thống tải nhanh, mượt mà dưới dữ liệu lớn và không bị rò rỉ bộ nhớ (memory leaks).
* **Nội dung cốt lõi:**
  1. *Bộ ba chỉ số Core Web Vitals:* Ngưỡng tiêu chuẩn cho LCP ($\le 2.5\text{s}$), INP ($\le 200\text{ms}$), CLS ($\le 0.1$).
  2. *Ngân sách Bundle (Bundle Budgets):* Giới hạn kích thước gói ban đầu (Initial JS Bundle $\le 180\text{KB}$ nén gzip).
  3. *Chiến lược phân tách mã (Code Splitting):* Tách mã nguồn theo tuyến đường (Route-based) và theo linh kiện nặng (Component-based với `React.lazy` và `Suspense`).
  4. *Ảo hóa danh sách lớn (List/Table Virtualization):* Bắt buộc dùng `@tanstack/react-virtual` khi render danh sách vượt quá 100 phần tử để bảo toàn số lượng DOM node.
  5. *Tối ưu hóa tài nguyên tĩnh:* Pipeline chuyển đổi ảnh tự động sang định dạng WebP/AVIF, lazy-loading ảnh dưới màn hình (Fold), và nạp trước font chữ hệ thống (`preload`).

### 📡 Chuyên Đề 12: Giám Sát, Viễn Đo Trình Thấu Suốt & Ghi Nhật Ký (Observability, Telemetry & Logging)
* **Ý nghĩa thực tế:** Khi người dùng gặp lỗi ngoài môi trường thực tế, đội ngũ kỹ thuật phải nhận diện và tái hiện được lỗi ngay lập tức mà không cần hỏi người dùng.
* **Nội dung cốt lõi:**
  1. *Kiến trúc giám sát lỗi tập trung:* Tích hợp Sentry/Datadog với phân loại cấp độ (Error, Warning, Info).
  2. *Theo dõi người dùng thực (Real User Monitoring - RUM):* Thu thập thời gian tải trang thực tế và tương tác của người dùng.
  3. *Liên kết viễn đo W3C (Trace Context Correlation):* Tự động đính kèm `X-Correlation-ID` hoặc `traceparent` vào mọi header gọi API để ánh xạ lỗi từ Frontend xuống Microservices Backend.
  4. *Bảo mật quyền riêng tư trong Telemetry:* Loại bỏ thông tin nhận dạng cá nhân (PII), mật khẩu và token khỏi breadcrumbs và payload log.

### 🤝 Chuyên Đề 13: Hợp Đồng API, Khả Năng Chống Chịu & Xử Lý Ngoại Tuyến (API Contracts & Network Resilience)
* **Ý nghĩa thực tế:** Xóa bỏ sự xung đột giữa đội Frontend và Backend, đảm bảo giao diện không sập khi mạng gián đoạn.
* **Nội dung cốt lõi:**
  1. *Phát triển dựa trên hợp đồng (Contract-First):* Tự động sinh TypeScript Types và Query Hooks từ định dạng OpenAPI/Swagger (sử dụng Orval hoặc Zodios).
  2. *Chuẩn hóa định dạng lỗi API:* Áp dụng chuẩn quốc tế **RFC 7807 (Problem Details for HTTP APIs)** với trường định danh mã lỗi thống nhất.
  3. *Kỷ luật hủy request (Request Cancellation):* Luôn liên kết `AbortController.signal` vào mọi API request để hủy bỏ khi component unmount hoặc khi người dùng nhập từ khóa tìm kiếm mới.
  4. *Cơ chế thử lại thích ứng (Adaptive Retry & Backoff):* Thuật toán Exponential Backoff với Jitter cho các lỗi mạng tạm thời (503, Network Error).
  5. *Chế độ ngoại tuyến (Offline & Reconnect Detection):* Thông báo trạng thái mạng (`useOnlineStatus`) và xếp hàng yêu cầu (Mutation Offline Queue) khi kết nối bị ngắt.

### 🌐 Chuyên Đề 14: Quốc Tế Hóa & Bản Địa Hóa (Internationalization - i18n & Localization - l10n)
* **Ý nghĩa thực tế:** Chuẩn bị sẵn sàng cho sản phẩm mở rộng ra thị trường toàn cầu hoặc hỗ trợ đa ngôn ngữ nội địa.
* **Nội dung cốt lõi:**
  1. *Nguyên tắc Zero Hardcoded Strings:* 100% văn bản hiển thị phải đi qua hàm dịch `t('namespace.key')`.
  2. *Quy ước đặt tên khóa dịch thuật:* Quy chuẩn phân cấp `[feature].[screen].[section].[element]`.
  3. *Bản địa hóa dữ liệu nhạy cảm:* Sử dụng API chuẩn của trình duyệt `Intl.DateTimeFormat`, `Intl.NumberFormat` cho tiền tệ, tỷ lệ phần trăm và ngày giờ; cấm format chuỗi thủ công.
  4. *Xử lý số nhiều (Pluralization) & Nội suy biến (Interpolation):* Quy chuẩn truyền tham số động an toàn chống injection.
  5. *Hỗ trợ bố cục hai chiều (LTR & RTL):* Sử dụng CSS Logical Properties (`margin-inline-start`, `inset-inline`) thay thế cho `left`/`right`.

### 🚀 Chuyên Đề 15: Kỹ Thuật Phát Hành, Đa Môi Trường & CI/CD DevOps Frontend (Release Engineering & DevOps)
* **Ý nghĩa thực tế:** Chuẩn hóa quy trình đưa sản phẩm từ máy cá nhân lên môi trường Production an toàn và tin cậy.
* **Nội dung cốt lõi:**
  1. *Xác thực biến môi trường nghiêm ngặt:* Sử dụng `zod` để kiểm tra schema của `import.meta.env` ngay tại thời điểm build; ứng dụng lập tức báo lỗi nếu thiếu biến bắt buộc.
  2. *Đóng gói Docker SPA đa tầng (Multi-stage Build):* Tách biệt tầng build (Node.js) và tầng phục vụ (Nginx Alpine) với cấu hình gzip/brotli, security headers và điều hướng fallback `/index.html`.
  3. *Chiến lược vô hiệu hóa bộ đệm (Cache-Busting & CDN):* Thiết lập `Cache-Control: no-cache` cho file `index.html` và `max-age=31536000, immutable` cho các file assets có băm nội dung (hash).
  4. *Cờ tính năng (Feature Flags):* Quản lý bật/tắt tính năng theo môi trường mà không cần deploy lại mã nguồn.
  5. *Đánh phiên bản ngữ nghĩa (Semantic Versioning) & Tự động sinh Changelog:* Tích hợp Commitlint và Release-it.

---

## 5. HỆ THỐNG THỰC THI 3 TUYẾN PHÒNG THỦ (3-TIER DEFENSE ENFORCEMENT)

Để đảm bảo bộ tài liệu này trở thành tiêu chuẩn **bắt buộc tuân thủ** trong doanh nghiệp chứ không phải tài liệu tham khảo suông, quy trình kiểm soát được phân định thành 3 tuyến phòng thủ tự động:

```mermaid
flowchart LR
    classDef t1 fill:#1e3a8a,stroke:#3b82f6,stroke-width:2px,color:#ffffff;
    classDef t2 fill:#4c1d95,stroke:#8b5cf6,stroke-width:2px,color:#ffffff;
    classDef t3 fill:#14532d,stroke:#22c55e,stroke-width:2px,color:#ffffff;

    subgraph T1 ["TUYẾN 1: LOCAL DEVELOPER IDE"]
        direction TB
        E1["TypeScript Strict Mode<br/>(noUncheckedIndexedAccess)"]
        E2["ESLint v9 Flat Config<br/>(Bắt buộc Primitive Boundary)"]
        E3["Prettier Code Formatter"]
    end
    class T1 t1

    subgraph T2 ["TUYẾN 2: GIT HOOKS & LOCAL CLI"]
        direction TB
        H1["Husky Pre-commit Hook"]
        H2["lint-staged Check"]
        H3["Static Audit Tool CLI<br/>(Boy Scout Rule & Baseline)"]
    end
    class T2 t2

    subgraph T3 ["TUYẾN 3: CI/CD QUALITY GATE & PR"]
        direction TB
        C1["GitHub Actions Workflow"]
        C2["Vitest + RTL + Axe Coverage"]
        C3["Playwright E2E Suite"]
        C4["PR Definition of Done (DoD)<br/>12 Tiêu chí Lượng hóa"]
    end
    class T3 t3

    T1 --> T2 --> T3
```

1. **Tuyến 1 (Local IDE):**
   - Phản hồi tức thì ngay khi kỹ sư gõ mã nguồn. Cảnh báo đỏ nếu dùng thẻ interactive nguyên bản (`<button>`, `<input>`) mà không thông qua Primitive.
2. **Tuyến 2 (Pre-commit CLI):**
   - Không thể commit nếu vi phạm các quy tắc nghiêm ngặt hoặc làm tăng số lượng cảnh báo so với Baseline Snapshot (`audit:strict`).
3. **Tuyến 3 (CI/CD Quality Gate & PR DoD):**
   - Khóa merge tự động nếu test fail, độ phủ coverage tụt dưới 80%, hoặc không thỏa mãn checklist PR DoD 12 tiêu chí.

---

## 6. CHIẾN LƯỢC TÁCH BẠCH 2 LỚP (DECOUPLING ARCHITECTURE)

Nhằm đảm bảo bộ tài liệu vừa giải quyết hoàn hảo bài toán dự án hiện tại, vừa dùng làm chuẩn mực cho mọi dự án sau này, nội dung của từng chuyên đề được cấu trúc theo **Mô hình 2 Tầng**:

```mermaid
classDiagram
    class CoreUniversalSpec {
        <<Tầng 1: Tiêu Chuẩn Phổ Quát Doanh Nghiệp>>
        +Nguyên lý kiến trúc chung
        +Quy tắc cấm & khuyến nghị (Don't / Do)
        +Mô hình dữ liệu & Token trừu tượng
        +Bảng tiêu chí định lượng & Checklist DoD
    }

    class ProjectImplementationProfile {
        <<Tầng 2: Hồ Sơ Áp Dụng Thực Tế & Case Study>>
        +Case Study hệ thống thật (RoGym System)
        +File minh họa thực tế trong repo
        +Các quyết định kỹ thuật đặc thù dự án
    }

    CoreUniversalSpec <|-- ProjectImplementationProfile : Hiện thực hóa cụ thể
```

- **Tầng 1 — Core Universal Specification (Chuẩn Mực Phổ Quát):**
  - Sử dụng văn phong trung tính của kỹ sư trưởng doanh nghiệp.
  - Mọi định danh mang tính quy ước chuẩn (`--color-primary`, `components/ui/`, `features/auth/`, `features/billing/`).
  - Áp dụng được ngay cho mọi dự án SaaS / ERP / E-Commerce mà không phải sửa đổi nội dung nguyên lý.
- **Tầng 2 — Reference Case Study (Minh Họa Thực Chiến Bằng Dự Án Thật):**
  - Mỗi chuyên đề đều trích dẫn các file có thật trong repository làm minh chứng thực tế (ví dụ: màn hình lịch tập, form thanh toán, kiểm thử nút bấm). Điều này giúp tài liệu có sức thuyết phục tuyệt đối, chứng minh rằng các quy chuẩn này đã chạy thành công trong sản phẩm thật chứ không phải lý thuyết giáo điều.

---

## 7. HỆ THỐNG MÃ QUY CHUẨN ĐỊNH LƯỢNG DOANH NGHIỆP (ENTERPRISE RULE IDS)

Toàn bộ các quy tắc trong 15 chuyên đề được định danh chuẩn hóa theo cấu trúc:  
`[TIỀN_TỐ]-[LĨNH_VỰC]-[SỐ_THỨ_TỰ]`

| Tiền tố Rule | Tên chuyên đề & Phạm vi quản trị | Số lượng Rule | Mức độ nghiêm trọng | Mục tiêu kiểm soát |
| :---: | :--- | :---: | :---: | :--- |
| **`STD-*`** | Chuyên đề 03: Coding Standards & TypeScript Strict | 19 Rules | ERROR & WARN | Kỷ luật viết mã, cấm `any`, Primitive Boundary, Clean Code. |
| **`SEM-*`** | Chuyên đề 08: Semantic Design System & Tokens | 24 Rules | ERROR & WARN | 100% HEX, CVA multi-axis variants, Semantic HTML hierarchy. |
| **`A11Y-*`** | Chuyên đề 09: W3C Accessibility & WCAG 2.2 AA | 12 Rules | ERROR & WARN | Tương phản $\ge 4.5:1$, touch target $\ge 44\text{px}$, ARIA role hợp lệ (*Đồng bộ mã chuẩn doanh nghiệp, duy trì Alias `SEM-A11Y-*` cho công cụ kiểm toán hiện hành*). |
| **`SEC-*`** | **Chuyên đề 10: Frontend Security & Session Governance** | 10 Rules | **ERROR** (Strict) | Chống XSS, CSP headers, HttpOnly Cookie token, PII masking. |
| **`PERF-*`**| **Chuyên đề 11: Web Performance & Core Web Vitals** | 10 Rules | WARN / ERROR | LCP $\le 2.5\text{s}$, Initial Bundle $\le 180\text{KB}$, Virtualization. |
| **`OBS-*`** | **Chuyên đề 12: Observability, Telemetry & Logging** | 8 Rules | WARN | Bắt lỗi tập trung, Trace Context `traceparent`, loại bỏ PII khỏi log. |
| **`API-*`** | **Chuyên đề 13: API Contracts & Network Resilience** | 10 Rules | ERROR & WARN | Sinh code từ OpenAPI, lỗi chuẩn RFC 7807, `AbortController`. |
| **`I18N-*`**| **Chuyên đề 14: Internationalization & Localization** | 8 Rules | WARN / ERROR | Cấm hardcode text, bắt buộc dùng `Intl` API, hỗ trợ RTL CSS. |
| **`OPS-*`** | **Chuyên đề 15: Release Engineering & DevOps Frontend** | 10 Rules | **ERROR** (Strict) | Schema Zod cho biến môi trường, Dockerfile multi-stage, Cache-Busting. |

> **Nguyên tắc Quản trị & Tương thích Tooling của Rule IDs:**
> 1. **Khả năng tương thích ngược (Backward Compatibility):** Chuyên đề 09 chuẩn hóa tiền tố `A11Y-001` đến `A11Y-012`, đồng thời giữ bảng đối chiếu song song (Alias Map) với `SEM-A11Y-01` đến `SEM-A11Y-06` để bảo toàn tính tương thích với kịch bản `client/scripts/audit-conventions.mjs` và snapshot `audit-baseline.json` hiện hành.
> 2. **Phân định phạm vi thực thi (Scope of Enforcement):** 6 nhóm quy tắc doanh nghiệp mới (`SEC-*`, `PERF-*`, `OBS-*`, `API-*`, `I18N-*`, `OPS-*`) đóng vai trò là **Đặc tả quy chuẩn bắt buộc trong tài liệu** (*Specification*), phục vụ **Checklist nghiệm thu Pull Request (PR Review)** và cấu hình công cụ chuyên dụng (ESLint, Zod, Docker, Rollup-visualizer). Trong giai đoạn *Documentation-First* này, hệ sinh thái KHÔNG can thiệp sửa đổi mã nguồn script `audit-conventions.mjs` để tránh tạo ra 56 rule kiểm tra thô chưa được thử nghiệm làm gián đoạn luồng làm việc hiện tại.

---

# PHẦN II: KẾ HOẠCH TRIỂN KHAI THỰC THI CHI TIẾT THEO 4 BATCHES (WBS)

Toàn bộ quá trình thực thi được cấu trúc thành 4 Batches tuần tự, kiểm soát chặt chẽ theo từng đầu việc cụ thể:

### BATCH 1: CỔNG QUY CHUẨN TRUNG TÂM & BẢN ĐỒ ĐIỀU HƯỚNG
> **Mục tiêu:** Tái thiết lập bản đồ kiến trúc 15 chuyên đề, cập nhật bản hiến pháp trung tâm và cấu hình công cụ kiểm tra tính toàn vẹn tài liệu.

- [x] **Task 1.1: Tái cấu trúc Cổng quy chuẩn chính ([`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md))**
  - Mở rộng mục lục từ 9 lên 15 chuyên đề.
  - Công bố mô hình 2 tầng (*Core Universal Specification* + *Reference Case Study*).
  - Tích hợp Hệ thống Thực thi 3 Tuyến Phòng Thủ (IDE, Pre-commit, CI Quality Gate).
  - Cập nhật ma trận định danh quy chuẩn bao gồm toàn bộ các tiền tố mới (`SEC-*`, `PERF-*`, `OBS-*`, `API-*`, `I18N-*`, `OPS-*`).
  - Cập nhật định nghĩa PR Definition of Done (DoD) lên 12 tiêu chí bắt buộc.
- [x] **Task 1.2: Cập nhật Bản đồ Lộ trình & Hub điều hướng ([`client/docs/README.md`](../../client/docs/README.md))**
  - Bổ sung bảng sitemaps 15 chuyên đề kèm mô tả phạm vi kỹ thuật và tài liệu tham chiếu quốc tế.
  - Cập nhật sơ đồ Mermaid Hub & Spokes từ 9 spokes thành 15 spokes phân bổ theo 4 nhóm.
  - Mở rộng Ma trận Phân phối Trách nhiệm (RACI Matrix) cho đủ 15 chuyên đề.
  - Bổ sung lộ trình đọc tài liệu thứ 4 dành riêng cho Kỹ sư Vận hành & SecOps/DevOps.
- [x] **Task 1.3: Cập nhật Kịch bản Kiểm toán Toàn vẹn ([`client/scripts/verify-docs-integrity.mjs`](../../client/scripts/verify-docs-integrity.mjs))**
  - Bổ sung `'mindmap'` vào mảng `VALID_MERMAID_TYPES` để hỗ trợ sơ đồ tư duy trực quan mà không báo lỗi cú pháp.
  - Bổ sung 6 đường dẫn file mới (`10-frontend-security-and-auth.md` đến `15-release-engineering-and-devops.md`) vào mảng `TARGET_FILES`.
  - Bổ sung bộ từ khóa bắt buộc (`REQUIRED_KEYWORDS_BY_FILE`) tương ứng cho 6 file mới.
- [x] **Task 1.4: Khởi tạo 6 File Stubs Chuyên Đề Mới (Docs Skeletons / Khung Sườn 6 Phần)**
  - Tạo sẵn 6 file tài liệu rỗng chuẩn mực từ `10-frontend-security-and-auth.md` đến `15-release-engineering-and-devops.md`.
  - Mỗi file stub được định hình sẵn Metadata, tiêu đề H1/H2 theo đúng **Khung Cấu Trúc 6 Phần Đồng Bộ (Unified 6-Part Anatomy)** và chứa sẵn các từ khóa bắt buộc ở trạng thái dàn ý (Draft Skeleton).
  - *Ý nghĩa then chốt:* Giải quyết triệt để rủi ro xung đột phụ thuộc (Chicken-and-Egg dependency), giúp kịch bản `verify-docs-integrity.mjs` chạy thành công 100% (Exit Code 0) ngay tại Gate nghiệm thu của Batch 1 trước khi Batch 2 điền nội dung chi tiết.
- [x] 🎯 **Gate Nghiệm Thu Batch 1:** File `FRONTEND_CONVENTIONS.md` và `client/docs/README.md` liên kết liền mạch 100%, 6 file stubs đã được khởi tạo trong `client/docs/`, sơ đồ Mermaid hiển thị chính xác, lệnh `node client/scripts/verify-docs-integrity.mjs` trả về Exit Code 0 trên toàn bộ 15 files mục tiêu.

---

### BATCH 2: BIÊN SOẠN 6 CHUYÊN ĐỀ DOANH NGHIỆP MỚI (10 – 15)
> **Mục tiêu:** Xây dựng mới hoàn toàn 6 chuyên đề còn thiếu, tuân thủ nghiêm ngặt Khung Cấu Trúc 6 Phần Đồng Bộ (Unified 6-Part Anatomy) và hệ thống mã Rule IDs.

- [x] **Task 2.1: Biên soạn Chuyên Đề 10 — Bảo Mật Giao Diện & Quản Trị Phiên ([`client/docs/10-frontend-security-and-auth.md`](../../client/docs/10-frontend-security-and-auth.md))**
  - *Phần 1:* Metadata, Tham chiếu OWASP Client-Side Top 10, Auth0 RFC 6749/6750.
  - *Phần 2:* Mental Model: Vòng đời Token an toàn (In-memory Access Token + HttpOnly Refresh Token Cookie) bằng sơ đồ Sequence Mermaid.
  - *Phần 3:* 10 Quy chuẩn `SEC-001` đến `SEC-010` (CSP headers, cấm `dangerouslySetInnerHTML`, lọc `DOMPurify`, chống Clickjacking qua `X-Frame-Options`, DOM Clobbering, Prototype Pollution, Masking PII).
  - *Phần 4:* Thực chiến Do's & Don'ts: Cấu hình Axios/Fetch Token Refresh Interceptor tự động chống race condition, Code masking số CCCD/thẻ ngân hàng.
  - *Phần 5:* Ánh xạ Tooling kiểm toán tĩnh (tự động phát hiện `dangerouslySetInnerHTML` và `localStorage.setItem('token')`).
  - *Phần 6:* Checklist định lượng 10 tiêu chí duyệt PR Bảo mật.
- [x] **Task 2.2: Biên soạn Chuyên Đề 11 — Kỹ Thuật Hiệu Năng & Web Vitals ([`client/docs/11-performance-and-web-vitals.md`](../../client/docs/11-performance-and-web-vitals.md))**
  - *Phần 1:* Metadata, Tham chiếu Google Web Vitals Spec, Web.dev performance guidelines.
  - *Phần 2:* Mental Model: Luồng phân tích và tối ưu hóa tài nguyên (Critical Rendering Path) qua Mermaid Flowchart.
  - *Phần 3:* 10 Quy chuẩn `PERF-001` đến `PERF-010` (Ngưỡng LCP/INP/CLS, Ngân sách bundle $\le 180\text{KB}$, Route-based Lazy loading, Virtualization `@tanstack/react-virtual` cho danh sách $>100$ items, Image pipeline WebP/AVIF, font preload).
  - *Phần 4:* Thực chiến Do's & Don'ts: Bảng phân tích khi nào NÊN và KHÔNG NÊN dùng `useMemo`/`useCallback`, Code mẫu ảo hóa bảng dữ liệu 10,000 dòng.
  - *Phần 5:* Ánh xạ Tooling: Cấu hình rollup-plugin-visualizer, kiểm tra ngân sách gói bundle trong CI.
  - *Phần 6:* Checklist định lượng 10 tiêu chí duyệt PR Hiệu năng.
- [x] **Task 2.3: Biên soạn Chuyên Đề 12 — Giám Sát, Viễn Đo Trình Thấu Suốt & Ghi Nhật Ký ([`client/docs/12-observability-and-telemetry.md`](../../client/docs/12-observability-and-telemetry.md))**
  - *Phần 1:* Metadata, Tham chiếu OpenTelemetry W3C Trace Context, Sentry Best Practices.
  - *Phần 2:* Mental Model: Kiến trúc luồng viễn đo từ Frontend tới Backend APM qua Mermaid.
  - *Phần 3:* 8 Quy chuẩn `OBS-001` đến `OBS-008` (Cấu hình Sentry error capturing, Real User Monitoring - RUM, Gắn `traceparent` W3C header, Bộ lọc tự động loại trừ PII/passwords khỏi logs).
  - *Phần 4:* Thực chiến Do's & Don'ts: Code mẫu Custom Logger chuẩn doanh nghiệp phân cấp (Debug, Info, Warn, Error) có gắn ngữ cảnh User Session an toàn.
  - *Phần 5:* Ánh xạ Tooling: Cảnh báo `console.log` rác trong production build.
  - *Phần 6:* Checklist định lượng 8 tiêu chí duyệt PR Observability.
- [x] **Task 2.4: Biên soạn Chuyên Đề 13 — Hợp Đồng API, Khả Năng Chống Chịu & Xử Lý Ngoại Tuyến ([`client/docs/13-api-contracts-and-resilience.md`](../../client/docs/13-api-contracts-and-resilience.md))**
  - *Phần 1:* Metadata, Tham chiếu RFC 7807 (Problem Details for HTTP APIs), OpenAPI v3.1, Mock Service Worker (MSW).
  - *Phần 2:* Mental Model: Cây quyết định xử lý lỗi mạng & Thử lại thích ứng (Exponential Backoff with Jitter).
  - *Phần 3:* 10 Quy chuẩn `API-001` đến `API-010` (Sinh code tự động từ OpenAPI qua Orval/Zodios, Tiêu chuẩn schema lỗi RFC 7807, Bắt buộc liên kết `AbortController.signal`, Xếp hàng mutation ngoại tuyến).
  - *Phần 4:* Thực chiến Do's & Don'ts: Code mẫu bọc API Service tự động sinh `AbortSignal`, Hook lắng nghe trạng thái kết nối `useNetworkStatus`.
  - *Phần 5:* Ánh xạ Tooling: Quy chuẩn Mock Service Worker (MSW) dùng chung cho cả Test suites lẫn Local Dev.
  - *Phần 6:* Checklist định lượng 10 tiêu chí duyệt PR Hợp đồng API.
- [x] **Task 2.5: Biên soạn Chuyên Đề 14 — Quốc Tế Hóa & Bản Địa Hóa ([`client/docs/14-internationalization-and-localization.md`](../../client/docs/14-internationalization-and-localization.md))**
  - *Phần 1:* Metadata, Tham chiếu i18next Documentation, MDN Internationalization API (`Intl`).
  - *Phần 2:* Mental Model: Kiến trúc nạp động ngôn ngữ (Lazy Namespace Loading) và chuyển đổi bố cục LTR/RTL.
  - *Phần 3:* 8 Quy chuẩn `I18N-001` đến `I18N-008` (Nguyên tắc Zero Hardcoded Strings, Cấu trúc phân cấp key `[module].[screen].[component].[item]`, Chuẩn format tiền tệ/ngày giờ qua `Intl.NumberFormat` và `Intl.DateTimeFormat`, CSS Logical Properties).
  - *Phần 4:* Thực chiến Do's & Don'ts: Ví dụ sai lầm format tiền tệ thủ công vs Code chuẩn dùng `Intl.NumberFormat`, Code xử lý số nhiều (Pluralization).
  - *Phần 5:* Ánh xạ Tooling: Lệnh quét chuỗi chưa dịch tự động (`i18next-parser`).
  - *Phần 6:* Checklist định lượng 8 tiêu chí duyệt PR Đa ngôn ngữ.
- [x] **Task 2.6: Biên soạn Chuyên Đề 15 — Kỹ Thuật Phát Hành, Đa Môi Trường & CI/CD DevOps Frontend ([`client/docs/15-release-engineering-and-devops.md`](../../client/docs/15-release-engineering-and-devops.md))**
  - *Phần 1:* Metadata, Tham chiếu 12-Factor App (Config), Docker Best Practices, Semantic Versioning (SemVer 2.0.0).
  - *Phần 2:* Mental Model: Đường ống CI/CD 3 chốt chặn tự động (Pipeline Architecture) qua Mermaid.
  - *Phần 3:* 10 Quy chuẩn `OPS-001` đến `OPS-010` (Xác thực schema Zod cho biến môi trường, Dockerfile multi-stage Nginx Alpine, Cache-Busting headers, Feature Flagging, Semantic Versioning).
  - *Phần 4:* Thực chiến Do's & Don'ts: File mẫu `env.ts` kiểm tra biến môi trường nghiêm ngặt, File mẫu `Dockerfile` và `nginx.conf` tối ưu bảo mật và nén gzip/brotli.
  - *Phần 5:* Ánh xạ Tooling: Kịch bản CI GitHub Actions kiểm tra toàn diện trước khi phát hành.
  - *Phần 6:* Checklist định lượng 10 tiêu chí duyệt PR DevOps Frontend.
- [x] 🎯 **Gate Nghiệm Thu Batch 2:** 6 file chuyên đề mới (10–15) hoàn thành 100%, tuân thủ trọn vẹn Khung 6 phần, sở hữu đầy đủ mã quy chuẩn định lượng và code thực chiến.

---

### BATCH 3: NÂNG CẤP & TRỪU TƯỢNG HÓA 9 CHUYÊN ĐỀ HIỆN HỮU (01 – 09)
> **Mục tiêu:** Khử bỏ tính ghép nối hẹp (Tight Coupling), nâng cấp lên mô hình 2 tầng (Core Spec + Case Study), và bổ sung toàn bộ các khoảng trống kỹ thuật đã nhận diện trong Bảng Khoảng Cách ở Phần I.

- [x] **Task 3.1: Nâng cấp Chuyên Đề 01 ([`01-architecture-and-structure.md`](../../client/docs/01-architecture-and-structure.md))**
  - Mở rộng kiến trúc Monorepo vs Modular Monolith (quy chuẩn chia sẻ code giữa các ứng dụng bằng pnpm workspaces / Turborepo).
  - Chuẩn hóa quản lý Static Assets (SVG Sprites vs React SVG Component, định dạng WebP/AVIF).
  - Bổ sung quy định đặt tên file an toàn cho cả môi trường Linux CI lẫn Windows local dev (case-sensitive linting).
- [x] **Task 3.2: Nâng cấp Chuyên Đề 02 ([`02-state-management.md`](../../client/docs/02-state-management.md))**
  - Bổ sung quy chuẩn đồng bộ state giữa các trình duyệt tabs qua `BroadcastChannel` và Storage Events.
  - Chuẩn hóa lưu trữ Persistent Cache với IndexedDB cho các tác vụ tải dữ liệu nặng.
  - Ma trận giải quyết Race Conditions và Optimistic Updates trong kết nối mạng yếu hoặc không ổn định.
- [x] **Task 3.3: Nâng cấp Chuyên Đề 03 ([`03-coding-standards.md`](../../client/docs/03-coding-standards.md))**
  - Bổ sung quy chuẩn bắt buộc `AbortController` cho các hàm async kéo dài hoặc tìm kiếm tức thì.
  - Chuẩn hóa kỷ luật lưu trữ thời gian UTC trên Server và hiển thị qua `Intl.DateTimeFormat`.
  - Chuẩn hóa Domain Error Hierarchy (`DomainError`, `ValidationError`, `NetworkError`).
- [x] **Task 3.4: Nâng cấp Chuyên Đề 04 ([`04-component-patterns.md`](../../client/docs/04-component-patterns.md))**
  - Tích hợp nguyên lý Headless UI Primitives (Radix UI / Floating UI / React Aria).
  - Chuẩn hóa quy tắc đồng bộ Controlled vs Uncontrolled Props (`value` + `onChange` vs `defaultValue`).
  - Chuẩn hóa kiến trúc Portal, Focus Trap, Escape Lock và thang Z-Index Scale chuẩn doanh nghiệp.
- [x] **Task 3.5: Nâng cấp Chuyên Đề 05 ([`05-forms-and-validation.md`](../../client/docs/05-forms-and-validation.md))**
  - Bổ sung quy chuẩn cho Biểu mẫu Wizard nhiều bước (Multi-step Form) và lưu trữ bản nháp (Draft lưu trữ LocalStorage/SessionStorage).
  - Hướng dẫn quản trị mảng trường động (`useFieldArray`) cho hóa đơn/bảng biểu dữ liệu lồng nhau.
  - Cơ chế xác thực bất đồng bộ (Async validation với debounce kiểm tra trùng lặp email/username).
- [x] **Task 3.6: Nâng cấp Chuyên Đề 06 ([`06-styling-and-design-tokens.md`](../../client/docs/06-styling-and-design-tokens.md))**
  - Trừu tượng hóa token theo nguyên tắc **Brand Namespacing**: Tầng 1 (Core Universal Spec) chuẩn hóa cú pháp `--{prefix}-*` với namespace trung tính `--color-*`, `--spacing-*`, `--radius-*` làm mẫu cho doanh nghiệp. Tầng 2 (Reference Case Study) minh chứng dự án RoGym hiện thực hóa cụ thể bằng namespace `--rogym-*`. Bảo toàn tuyệt đối mã nguồn CSS thực tế trong `client/src/styles` mà không gây nguy cơ hồi quy diện rộng.
  - Quy chuẩn Chuyển đổi Dark / Light / High-Contrast Mode chống chớp giao diện (FOUC).
  - Hướng dẫn sử dụng Container Queries (`@container`) cho thiết kế linh kiện đáp ứng vi mô.
- [x] **Task 3.7: Nâng cấp Chuyên Đề 07 ([`07-testing-and-quality-assurance.md`](../../client/docs/07-testing-and-quality-assurance.md))**
  - Mở rộng Kim tự tháp kiểm thử lên **4 Tầng đầy đủ**: Unit/Integration (Vitest + RTL), Network Mocking chuẩn quốc tế (Mock Service Worker - MSW), End-to-End Testing (Playwright), và Visual Regression Testing (Playwright screenshot / Storybook test).
  - Quy chuẩn kiểm toán suy giảm kích thước bundle trong CI pipeline (`bundlesize`).
- [x] **Task 3.8: Nâng cấp Chuyên Đề 08 ([`08-semantic-design-system.md`](../../client/docs/08-semantic-design-system.md))**
  - Trừu tượng hóa các domain phòng gym thành các thực thể giao diện doanh nghiệp mẫu (Dashboard, Master-Detail, Analytics).
  - Quy chuẩn phát hành Storybook làm Catalog tài liệu hóa sống cho component library.
- [x] **Task 3.9: Nâng cấp Chuyên Đề 09 ([`09-accessibility.md`](../../client/docs/09-accessibility.md))**
  - Đồng bộ hóa 12 quy tắc khả năng tiếp cận chuẩn doanh nghiệp `A11Y-001` đến `A11Y-012`, đồng thời tích hợp Bảng đối chiếu Alias song song với `SEM-A11Y-01` đến `SEM-A11Y-06` nhằm đảm bảo 100% tương thích ngược với script kiểm toán `audit-conventions.mjs` và baseline snapshot hiện hành.
  - Bổ sung ma trận phím tắt điều hướng cho các Widget phức tạp (Data Grid, Combobox, Tree View).
  - Bổ sung quy chuẩn hỗ trợ giảm chuyển động (`prefers-reduced-motion`) cho người dùng nhạy cảm tiền đình.
- 🎯 **Gate Nghiệm Thu Batch 3:** Toàn bộ 9 chuyên đề cũ được nâng cấp lên mô hình 2 tầng, loại bỏ hoàn toàn tính phụ thuộc cứng nhắc, tích hợp đầy đủ các giải pháp kỹ thuật nâng cao.

---

### BATCH 4: RÀ SOÁT TOÀN DIỆN, VERIFICATION & STARTER TEMPLATE
> **Mục tiêu:** Đảm bảo 100% tính toàn vẹn, không có liên kết gãy (broken links), vượt qua toàn bộ các bài kiểm tra tự động và đóng gói Starter Scaffold để nhân bản sang dự án tương lai trong 1 lệnh.

- [x] **Task 4.1: Đồng bộ hóa toàn bộ Anchor Links & Cross-references**
  - Kiểm tra đối chiếu chéo giữa [`client/FRONTEND_CONVENTIONS.md`](../../client/FRONTEND_CONVENTIONS.md), [`client/docs/README.md`](../../client/docs/README.md) và 15 chuyên đề.
  - Đảm bảo tất cả các đường dẫn tương đối (e.g., `./10-frontend-security-and-auth.md`) đều trỏ chính xác vào file thật.
- [x] **Task 4.2: Chạy Kiểm toán Toàn vẹn Tài liệu bằng CLI Tool**
  - Chạy kịch bản `node client/scripts/verify-docs-integrity.mjs`.
  - Khắc phục triệt để mọi lỗi cú pháp Mermaid, lỗi thiếu từ khóa bắt buộc, hoặc lỗi định dạng tiêu đề.
- [x] **Task 4.3: Xuất bản Bản Tóm Tắt Khung Tiêu Chuẩn Cho Kỹ Sư Mới (Quick Reference Sheet)**
  - Đóng gói tài liệu tra cứu nhanh 1 trang tóm tắt ma trận quy tắc để onboarding kỹ sư mới trong 15 phút ([`QUICK_REFERENCE.md`](../../client/docs/QUICK_REFERENCE.md)).
- [x] **Task 4.4: Xây dựng Thư mục Cấu trúc Mẫu (Starter Scaffold / Boilerplate Template)**
  - Khởi tạo thư mục độc lập tại [`templates/enterprise-react-starter/`](../../templates/enterprise-react-starter/) sẵn sàng clone/kế thừa sang bất kỳ dự án mới nào trong 1 bước:
    - **Cấu hình chuẩn mực:** `.eslintrc.cjs` (Flat config nghiêm ngặt), `tsconfig.json` (Strict mode + `noUncheckedIndexedAccess`), `vite.config.ts`, `tailwind.config.js`, `vitest.config.ts`.
    - **Design Tokens trung tính:** `tokens.css` và `primitive.css` chuẩn 100% HEX, hỗ trợ Theming Dark/Light Mode.
    - **Bộ ba UI Primitives mẫu:** `<Button>`, `<Form>`, `<FormField>` tối giản đạt chuẩn WCAG 2.2 AA và Semantic Boundary.
    - **Công cụ kiểm toán tĩnh trung tính:** Kịch bản `audit-conventions.mjs` độc lập không gắn phụ thuộc vào nghiệp vụ riêng.
    - **Tài liệu hướng dẫn:** `README.md` hướng dẫn 3 bước khởi tạo (`pnpm install -> pnpm dev -> pnpm audit`). Tuyệt đối không commit thư mục `node_modules`.
- [x] **Task 4.5: Hiện Thực Hóa Nền Tảng Mã Nguồn Cốt Lõi (Foundation Implementation Porting)**
  - Chuyển giao trực tiếp 15+ Core Blueprints từ 6 chuyên đề mới vào mã nguồn thực tế của dự án (`client/src/`):
    - **Security & PII:** `client/src/lib/pii-masker.ts`, `client/src/components/ui/SanitizedHTML.tsx`
    - **Performance:** `client/src/components/ui/VirtualDataTable.tsx`, `client/src/lib/lazyWithRetry.ts`, `client/src/hooks/useDebounce.ts`
    - **Observability:** `client/src/lib/logger.ts`, `client/src/lib/trace-context.ts`
    - **API Resilience:** `client/src/lib/rfc7807-parser.ts`, `client/src/lib/backoff-retry.ts`, `client/src/hooks/useNetworkStatus.ts`
    - **i18n & Formatters:** `client/src/lib/formatters.ts` (Memoized Intl cache cho Currency & Date), `client/src/hooks/useLanguageSwitch.ts`
    - **Release Engineering:** `client/src/env.ts` (Zod validation fail-fast), `client/src/stores/feature-flag.store.ts`, `client/Dockerfile`, `client/nginx.conf`
  - Đảm bảo 100% các tiện ích mới đều có Unit Test bằng Vitest với độ phủ $\ge 90\%$ và vượt qua kiểm thử thành công.
- [x] 🎯 **Gate Nghiệm Thu Batch 4:** Script `verify-docs-integrity.mjs` trả về Exit Code 0, 0 lỗi, 0 cảnh báo; Starter Scaffold sẵn sàng clone; các Core Blueprints được tích hợp và kiểm thử thành công trong `client/src/`; toàn bộ hệ sinh thái 15 chuyên đề đạt trạng thái hoàn thiện tuyệt đối.

---

## 8. MA TRẬN PHÂN TÍCH RỦI RO & CHIẾN LƯỢC GIẢM THIỂU (RISK MANAGEMENT)

| Rủi ro kỹ thuật | Mức độ | Hậu quả tiềm tàng | Chiến lược giảm thiểu & Phòng ngừa |
| :--- | :---: | :--- | :--- |
| **Xung đột phụ thuộc vòng giữa Batch 1 và Batch 2 (Chicken-and-Egg)** | Cao | Script `verify-docs-integrity.mjs` đánh rớt Batch 1 vì 6 file (10-15) chưa tồn tại. | Bổ sung Task 1.4 tạo sẵn 6 file Stubs (khung sườn Markdown chuẩn 6 phần, metadata, từ khóa dàn ý) ngay tại Batch 1 để script verify kiểm tra thông suốt. |
| **Khối lượng tài liệu quá lớn gây mâu thuẫn chéo giữa các file** | Cao | Các file dẫn chiếu sai lệch phiên bản hoặc quy tắc đá nhau. | Sử dụng mô hình Hub & Spokes nghiêm ngặt: `FRONTEND_CONVENTIONS.md` là nguồn chân lý tối cao; chạy script `verify-docs-integrity.mjs` sau mỗi batch để bắt lỗi lệch anchor. |
| **Tài liệu trở nên quá trừu tượng, khó hiểu cho kỹ sư dự án hiện tại** | Trung bình | Kỹ sư không biết áp dụng vào mã nguồn RoGym như thế nào. | Duy trì nghiêm ngặt **Mô hình 2 Tầng**: Phần nguyên lý viết tổng quát (Brand Namespacing), phần Case Study trích dẫn trực tiếp file thật trong `client/src/` để minh họa. |
| **Sơ đồ Mermaid bị lỗi cú pháp render trên GitHub / IDE** | Trung bình | Người đọc thấy code raw thay vì sơ đồ trực quan. | Cập nhật `VALID_MERMAID_TYPES` bổ sung `mindmap` trong script verify; đồng thời duy trì sơ đồ Flowchart song song ở Mục 3.2 để đảm bảo tương thích 100%. |
| **PR của RoGym bị chặn đứng do tiêu chí DoD mới (i18n, AbortController)** | Cao | Đội ngũ kỹ sư hiện tại không thể merge code tính năng hàng ngày. | Phân tầng rõ rệt: Tách thành **DoD 9.2A** (Chuẩn mục tiêu doanh nghiệp cho dự án mới) và **DoD 9.2B** (Quy tắc chuyển tiếp theo Boy Scout Rule cho dự án RoGym hiện hành). |
| **Starter Scaffold bị lỗi thời so với 15 chuyên đề quy chuẩn** | Trung bình | Dự án mới kế thừa cấu hình cũ không đồng bộ với tài liệu. | Đặt Starter Scaffold thành một phần của Gate 4; mọi cập nhật về Rule ID trong tài liệu đều phải được phản ánh ngay vào file cấu hình mẫu của Starter Scaffold. |

---

## 9. ĐỊNH NGHĨA HOÀN THÀNH (DEFINITION OF DONE - DOD)

Hệ thống quy chuẩn doanh nghiệp thiết lập **2 cấp độ Định nghĩa Hoàn thành** riêng biệt: Cấp độ nghiệm thu dự án nâng cấp tài liệu và Cấp độ kiểm soát chất lượng mã nguồn hàng ngày.

### 9.1. Master Plan Project DoD (9 Tiêu Chí Nghiệm Thu Toàn Bộ Đợt Triển Khai)
Một chuyên đề hoặc toàn bộ kế hoạch chỉ được công nhận là **Hoàn Thành (Done)** khi thỏa mãn đầy đủ **9 Tiêu Chí Nghiệm Thu Định Lượng**:

1. [x] **Đầy đủ 15 Chuyên đề:** Thư mục `client/docs/` sở hữu chính xác 15 file chuyên đề từ `01` đến `15` cộng với `README.md`.
2. [x] **Tuân thủ Khung 6 Phần Đồng Bộ:** 100% chuyên đề có đầy đủ 6 phần cấu trúc theo Unified 6-Part Anatomy.
3. [x] **Mã Quy Chuẩn Doanh Nghiệp Định Lượng:** Mọi quy tắc trong 15 chuyên đề đều sở hữu mã Rule ID rõ ràng (`STD-*`, `SEM-*`, `A11Y-*`, `SEC-*`, `PERF-*`, `OBS-*`, `API-*`, `I18N-*`, `OPS-*`) kèm phân cấp lỗi (ERROR/WARN).
4. [x] **Mô hình 2 Tầng Rõ Rệt:** Phân tách rạch ròi giữa đặc tả nguyên lý phổ quát (*Core Universal Spec*) và case study minh họa bằng mã nguồn thực tế (*Reference Case Study*).
5. [x] **Code Do's & Don'ts Thực Chiến:** Mỗi quy tắc đều có ít nhất 1 cặp ví dụ so sánh ❌ Anti-Pattern (Don't) vs ✅ Best Practice (Do) được giải thích cặn kẽ lý do kỹ thuật.
6. [x] **Checklist PR Lượng Hóa:** Mỗi chuyên đề đều kết thúc bằng bảng Checklist định lượng giúp Tech Lead duyệt PR trong 3 phút.
7. [x] **Sơ Đồ Trực Quan Đồng Bộ:** Mỗi chuyên đề chứa ít nhất 1 sơ đồ Mermaid chuẩn xác mô tả kiến trúc hoặc luồng tư duy.
8. [x] **Toàn Vẹn Liên Kết 100%:** Lệnh `node client/scripts/verify-docs-integrity.mjs` chạy thành công với Exit Code 0, không có broken link nào trong toàn bộ hệ thống.
9. [x] **Starter Scaffold Sẵn Sàng:** Hoàn thành thư mục template mẫu chứa đầy đủ file cấu hình chuẩn để nhân bản dự án mới trong 1 bước.

---

### 9.2. Daily PR Code DoD (Phân Tầng Nghiệm Thu Mã Nguồn Hàng Ngày)

Nhằm đảm bảo tính khả thi cao nhất, quy chuẩn nghiệm thu PR được phân tách thành 2 tầng: **Chuẩn Doanh Nghiệp Mục Tiêu** (áp dụng cho Starter Scaffold và các dự án mới) và **Quy Tắc Chuyển Tiếp Thực Tế** (áp dụng cho dự án RoGym hiện hành theo Boy Scout Rule).

#### 9.2A. Enterprise Standard Target DoD (12 Tiêu Chí Doanh Nghiệp Chuẩn Mực)
*Áp dụng bắt buộc cho các dự án mới khởi tạo từ Starter Template hoặc khi hệ thống đạt độ chín toàn diện:*

1. [ ] **Zero Primitive Bypass:** 100% thẻ tương tác (`button`, `input`, `select`) phải đi qua Primitive Components (`<Button>`, `<Input>`, `<Select>`); cấm dùng thẻ raw.
2. [ ] **100% CSS Tokens:** Không sử dụng mã màu hardcoded (hex/rgb inline) ngoài định nghĩa CSS Variables trong Design Tokens.
3. [ ] **Semantic HTML Hierarchy:** Cấu trúc phân cấp heading (`h1` -> `h2` -> `h3`) và semantic landmarks (`header`, `main`, `nav`, `aside`, `footer`) chuẩn mực.
4. [ ] **TypeScript Strict:** Tuyệt đối không sử dụng `any`; không ép kiểu cưỡng bức `as unknown as Type` nếu không có comment giải trình.
5. [ ] **Controlled Request Lifecycle:** Mọi API query/mutation đều có `AbortController.signal` và xử lý trạng thái Loading/Error/Empty qua UI Primitives.
6. [ ] **Zod Schema Form Validation:** 100% form dữ liệu phải được bọc bởi bộ ba `<Form>`, `<FormField>`, `<SubmitButton>` và validate qua Zod Schema.
7. [ ] **Accessibility WCAG 2.2 AA:** Tương phản màu sắc đạt $\ge 4.5:1$, touch target $\ge 44\text{px}$, vượt qua kiểm tra tự động `vitest-axe`.
8. [ ] **Security Sanitization:** Cấm `dangerouslySetInnerHTML` không qua `DOMPurify`; không lưu trữ JWT trong `localStorage`.
9. [ ] **Zero Hardcoded Strings:** Tất cả văn bản hiển thị phải đi qua hàm dịch `t(...)` hoặc khai báo hằng số ngữ nghĩa tập trung.
10. [ ] **Test Coverage Baseline:** Đạt độ phủ kiểm thử tối thiểu $\ge 80\%$ cho logic mới; không làm giảm tỷ lệ coverage của toàn repo.
11. [ ] **Static Audit Boy Scout Rule:** Lệnh `npm run audit:strict` trả về Exit Code 0; số lượng vi phạm trong file sửa đổi $\le$ số lượng trong baseline.
12. [ ] **Reviewer Approval:** Ít nhất 1 Senior/Lead Engineer phê duyệt dựa trên PR Checklist tương ứng của chuyên đề.

#### 9.2B. RoGym Transition DoD (Quy Tắc Chuyển Tiếp Áp Dụng Cho Dự Án RoGym)
*Áp dụng thực chiến cho mọi Pull Request trong dự án RoGym hiện tại để vừa đảm bảo kỷ luật kỹ thuật, vừa không làm tắc nghẽn luồng phát hành tính năng:*

* **Nhóm 1 — Chốt Chặn Bắt Buộc (Strict Blocking Gates):**
  - [ ] **Primitive Boundary:** Bắt buộc 100% thẻ tương tác mới dùng Primitive (`<Button>`, `<Input>`).
  - [ ] **100% Token RoGym:** Tuân thủ token `--rogym-*`, không đưa thêm mã màu HEX thô vào file code.
  - [ ] **TypeScript Strict:** Không khai báo biến hoặc tham số mang kiểu `any` mới.
  - [ ] **Form Validation:** Toàn bộ form mới phải qua Zod Schema và Primitive Form.
  - [ ] **Boy Scout Audit Gate:** Lệnh `npm run audit:strict` phải trả về Exit Code 0; số lỗi/cảnh báo trong các file sửa đổi không được vượt quá chỉ số trong `audit-baseline.json`.
* **Nhóm 2 — Lộ Trình Nâng Cấp Từng Bước (Incremental Scope):**
  - [ ] **i18n String Extraction:** Chưa áp dụng quy tắc chặn cứng `t(...)` cho các màn hình RoGym cũ; khuyến khích gom text vào hằng số tập trung cho các module mới viết lại.
  - [ ] **Request Cancellation:** Bắt buộc gắn `AbortController.signal` cho các tính năng tìm kiếm tức thì (Search as you type) và tác vụ gọi API dài; các API query cũ được bổ sung dần khi refactor.
  - [ ] **Token Storage:** Giữ nguyên cơ chế Auth Client hiện tại của RoGym; chuẩn Token In-memory + HttpOnly Cookie áp dụng cho Module Auth mới khi triển khai chuyên đề Security.
