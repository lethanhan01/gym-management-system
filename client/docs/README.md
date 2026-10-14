# Bản Đồ Tài Liệu & Lộ Trình Đọc Bộ Quy Chuẩn RoGym Frontend

> **Dự án:** RoGym Management System  
> **Phạm vi kỹ thuật:** Hệ sinh thái tài liệu quy chuẩn kỹ thuật `client/docs/`  
> **Cổng thông tin quy chuẩn trung tâm:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md)  
> **Cơ sở tham chiếu quốc tế:** [Bulletproof React](https://github.com/alan2207/bulletproof-react) (Alan Eicker / Sandro Roth), [TkDodo's Practical React Query](https://tkdodo.eu/blog) (Dominik Dorfmeister), [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/), [React.dev](https://react.dev), [Zustand Documentation](https://zustand.docs.pmnd.rs).  
> **Phiên bản:** 7.0 (Enterprise Quality Standard — V1.2.0 Water-Tight)  
> **Áp dụng cho:** Kỹ sư Frontend, Kỹ sư Fullstack, QA / Test Engineers, Tech Leads và AI Assistants pair-programming.  

---

## MỤC LỤC
1. [Giới Thiệu & Triết Lý Kiến Trúc Hub & Spokes](#1-giới-thiệu--triết-lý-kiến-trúc-hub--spokes)
2. [Bối Cảnh Kỹ Thuật Dự Án RoGym Frontend](#2-bối-cảnh-kỹ-thuật-dự-án-rogym-frontend)
3. [Sitemaps Toàn Bộ Hệ Thống Tài Liệu Quy Chuẩn](#3-sitemaps-toàn-bộ-hệ-thống-tài-liệu-quy-chuẩn)
4. [Khung Cấu Trúc 6 Phần Doanh Nghiệp Của Bộ Chuyên Đề (Unified 6-Part Anatomy)](#4-khung-cấu-trúc-6-phần-doanh-nghiệp-của-bộ-chuyên-đề-unified-6-part-anatomy)
5. [3 Lộ Trình Đọc Tài Liệu Theo Vai Trò](#5-3-lộ-trình-đọc-tài-liệu-theo-vai-trò)
6. [Ma Trận Phân Phối Trách Nhiệm Theo Tài Liệu](#6-ma-trận-phân-phối-trách-nhiệm-theo-tài-liệu)
7. [Quy Ước Đóng Góp & Cập Nhật Quy Chuẩn (RFC Governance Workflow)](#7-quy-ước-đóng-góp--cập-nhật-quy-chuẩn-rfc-governance-workflow)
8. [Các Câu Hỏi Thường Gặp (FAQ) Cho Kỹ Sư Mới](#8-các-câu-hỏi-thường-gặp-faq-cho-kỹ-sư-mới)

---

## 1. Giới Thiệu & Triết Lý Kiến Trúc Hub & Spokes

Hệ thống tài liệu quy chuẩn RoGym Frontend được cấu trúc theo mô hình **Foundation Code + Hub & Spokes** nhằm giải quyết hai bài toán kinh điển trong phát triển phần mềm doanh nghiệp:
1. **Tránh quá tải thông tin:** Kỹ sư mới vào dự án không bị choáng ngợp bởi hàng chục trang quy chuẩn dài dòng, mà có thể tiếp cận theo từng lát cắt công việc cụ thể.
2. **Loại bỏ sự phân mảnh & ảo giác:** Tất cả quy chuẩn đều quy tụ về một nguồn chân lý duy nhất (Single Source of Truth), có dẫn chiếu học thuật chuẩn quốc tế và liên kết chặt chẽ với codebase thực tế.

```mermaid
flowchart TD
    classDef hubNode fill:#0f172a,stroke:#06c384,stroke-width:2.5px,color:#ffffff,font-weight:bold,rx:8,ry:8;
    classDef spokeNode fill:#1e293b,stroke:#3b82f6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef qaNode fill:#1e293b,stroke:#8b5cf6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;

    HUB["client/FRONTEND_CONVENTIONS<br/>(MASTER HUB PORTAL)"]:::hubNode

    subgraph Spokes ["9 CHUYÊN ĐỀ CHUYÊN SÂU (SPOKES)"]
        direction TB
        S1["<b>docs/01-ARCH & STRUCTURE</b><br/>12 thư mục, Co-location,<br/>Rule of Three & Anatomy"]:::spokeNode
        S2["<b>docs/02-STATE MANAGEMENT</b><br/>4 Lớp State, TanStack Query,<br/>Zustand & Derived State"]:::spokeNode
        S3["<b>docs/03-CODING STANDARDS</b><br/>19 Tiêu chuẩn, Ánh xạ 1-1,<br/>Quy chuẩn chú thích"]:::spokeNode
        S4["<b>docs/04-COMPONENT PATTERNS</b><br/>Compound, Presentational,<br/>3-level Error Boundary"]:::spokeNode
        S5["<b>docs/05-FORMS & VALIDATION</b><br/>Form 2 Tầng, Bộ ba Primitive,<br/>Validation Schema Co-location"]:::spokeNode
        S6["<b>docs/06-STYLING & TOKENS</b><br/>100% Mã màu HEX, Tokens,<br/>BEM & Mobile-first"]:::spokeNode
        S7["<b>docs/07-TESTING & QA</b><br/>Kim tự tháp kiểm thử Vitest 2.1, A11y Queries & PR Definition of Done"]:::qaNode
        S8["<b>docs/08-SEMANTIC DESIGN</b><br/>4 Trụ Cột S1-S4, Token 2 Tầng,<br/>CVA Variants & Vòng Đời S5"]:::spokeNode
        S9["<b>docs/09-ACCESSIBILITY</b><br/>W3C WAI-ARIA APG, Form a11y,<br/>Contrast Matrix & Touch Targets"]:::qaNode
    end

    HUB --> S1
    HUB --> S2
    HUB --> S3
    HUB --> S4
    HUB --> S5
    HUB --> S6
    HUB --> S8
    HUB --> S9
    S1 & S2 & S3 & S4 & S5 & S6 & S8 & S9 --> S7
```

- **Master Hub Portal ([`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md)):** Bản tuyên ngôn kỹ thuật đóng vai trò "Hiến pháp", tóm lược 4 trụ cột, công bố Tháp Phân Tầng Ngữ Nghĩa (Semantic Hierarchy) và Ma trận 19 Tiêu Chuẩn.
- **9 Chuyên đề Chuyên sâu (Spokes trong `client/docs/`):** Khảo sát cặn kẽ từng khía cạnh kiến trúc, từ cấu trúc thư mục, state management, coding standards, design patterns, form architecture, styling, testing QA, cho tới semantic design tokens và accessibility.

---

## 2. Bối Cảnh Kỹ Thuật Dự Án RoGym Frontend

RoGym là nền tảng quản lý phòng tập thể hình quy mô doanh nghiệp với kiến trúc Single Page Application (SPA). Toàn bộ hệ thống frontend được xây dựng trên stack công nghệ hiện đại:
- **Ngôn ngữ & Runtime:** React 18.3, TypeScript 5.4, Vite 5.2.
- **Quản lý Dữ liệu & State:** TanStack Query v5.35 (Server Cache), Zustand 4.5 (Client Session), React Router DOM (URL State).
- **Giao diện & Styling:** Tailwind CSS 3.4 kết hợp CSS Design Tokens thuần 100% HEX, Radix UI Primitives, Lucide React Icons.
- **Kiểm thử tự động:** Vitest 2.1 runner, React Testing Library, jsdom environment, tích hợp CI GitHub Actions và script kiểm toán tĩnh `audit-conventions.mjs`.

---

## 3. Sitemaps Toàn Bộ Hệ Thống Tài Liệu Quy Chuẩn

Dưới đây là danh mục chi tiết 7 chuyên đề kỹ thuật thuộc bộ quy chuẩn RoGym Frontend:

| Chuyên đề | Tên tài liệu & Liên kết | Phạm vi kỹ thuật & Nội dung cốt lõi | Tài liệu tham chiếu chuẩn quốc tế |
| :---: | :--- | :--- | :--- |
| **01** | [`01-architecture-and-structure.md`](./01-architecture-and-structure.md) | Bản đồ 12 thư mục `client/src/`, quy tắc Co-location theo Bulletproof React, Rule of Three và Component Anatomy 4 khối chuẩn mực. | [Bulletproof React](https://github.com/alan2207/bulletproof-react) (Alan Eicker / Sandro Roth) |
| **02** | [`02-state-management.md`](./02-state-management.md) | Phân tầng State 4 lớp (Server, Global, URL, Local UI), nguyên tắc Derived State "Compute, Don't Duplicate", State Decision Tree. | [TkDodo's Practical React Query](https://tkdodo.eu/blog) & [React.dev](https://react.dev/learn/you-might-not-need-an-effect) |
| **03** | [`03-coding-standards.md`](./03-coding-standards.md) | Chi tiết 19 Tiêu chuẩn Coding Standards Doanh nghiệp, Bảng ánh xạ 1-1 Native sang Primitive và quy chuẩn chú thích ngoại lệ. | [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/) & [TypeScript Handbook](https://www.typescriptlang.org/docs/) |
| **04** | [`04-component-patterns.md`](./04-component-patterns.md) | React Design Patterns: Compound Components, Container/Presentational, Error Boundaries phân cấp, Polymorphic UI Primitives (`as`). | [Patterns.dev](https://www.patterns.dev/react) |
| **05** | [`05-forms-and-validation.md`](./05-forms-and-validation.md) | Form Architecture Tầng 1 (Primitive `<Form>`, `<FormField>`, `<SubmitButton>`) và lộ trình nâng cấp Tầng 2. | [W3C Form Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/form.html) |
| **06** | [`06-styling-and-design-tokens.md`](./06-styling-and-design-tokens.md) | Kỷ luật 100% mã màu HEX trong CSS (6-digit & 8-digit alpha), hệ thống tokens `--rogym-*`, kiến trúc BEM và Mobile-first. | RoGym Design Token Specification V1.0 |
| **07** | [`07-testing-and-quality-assurance.md`](./07-testing-and-quality-assurance.md) | Kim tự tháp kiểm thử Vitest 2.1 + React Testing Library, Accessibility-Driven Queries và PR Definition of Done. | [Testing Library](https://testing-library.com/) & [Vitest Docs](https://vitest.dev) |
| **08** | [`08-semantic-design-system.md`](./08-semantic-design-system.md) | Single Source of Truth cho Semantic Design System: 4 trụ cột S1–S4, Token naming `--color-<category>-<role>`, CVA variants, Quản trị vòng đời quy chuẩn `SEM-*`. | RoGym Semantic Design System V1.0 |
| **09** | [`09-accessibility.md`](./09-accessibility.md) | Tiêu chuẩn Trợ năng W3C WAI-ARIA APG, Form a11y, Contrast Matrix AA, Touch target $\ge 44\text{px}$, Focus visibility, và tự động hóa với `vitest-axe`. | [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/) & WCAG 2.1 AA |

---

## 4. Khung Cấu Trúc 6 Phần Doanh Nghiệp Của Bộ Chuyên Đề (Unified 6-Part Anatomy)

Nhằm đảm bảo tính đồng bộ, dễ đọc, dễ hiểu, dễ áp dụng và dễ rà soát lỗi, toàn bộ 7 chuyên đề kỹ thuật (`01` đến `07`) đều được thiết kế nhất quán theo **Khung Cấu Trúc 6 Phần**:

```mermaid
flowchart TD
    classDef step fill:#1e293b,stroke:#06c384,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef gate fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#ffffff,font-weight:bold,rx:8,ry:8;

    P1["<b>1. HEADER METADATA & REFERENCES</b><br/>Phiên bản 7.0, Cổng chính & Tham chiếu quốc tế"]:::step
    P2["<b>2. TRIẾT LÝ & SƠ ĐỒ TƯ DUY</b><br/>Lý do tồn tại, Rủi ro vi phạm & Sơ đồ Mermaid"]:::step
    P3["<b>3. ĐẶC TẢ KỸ THUẬT CHI TIẾT</b><br/>Toàn bộ nguyên lý, quy tắc & phân tầng cấu trúc"]:::step
    P4["<b>4. THỰC CHIẾN DO'S & DON'TS</b><br/>Code Before/After, Bảng Anti-Patterns & Case Studies"]:::step
    P5["<b>5. ÁNH XẠ TOOLING KIỂM TOÁN CI</b><br/>Liên kết 19 Rules script audit-conventions.mjs"]:::step
    P6["<b>6. BẢNG CHECKLIST ĐỊNH LƯỢNG PR</b><br/>Review Gate: Mã tiêu chí, Lệnh CLI & Trọng tài duyệt PR"]:::gate

    P1 --> P2 --> P3 --> P4 --> P5 --> P6
```

1. **Phần 1: Header Metadata & Tài Liệu Tham Chiếu Quốc Tế:** Định danh phiên bản 7.0 chuẩn doanh nghiệp, ranh giới áp dụng và tài liệu quốc tế đối chiếu.
2. **Phần 2: Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model):** Trình bày trực quan lý do quy chuẩn tồn tại và sơ đồ Mermaid định hướng luồng xử lý.
3. **Phần 3: Đặc Tả Kỹ Thuật Chi Tiết:** Chi tiết hóa các quy tắc bất biến, phân tầng kiến trúc và tham số định lượng.
4. **Phần 4: Thực Chiến Do's & Don'ts & Case Studies:** Phân tách rạch ròi ❌ Anti-Pattern (Don't) và ✅ Chuẩn Mực RoGym (Do) với ví dụ mã nguồn thực tế.
5. **Phần 5: Ánh Xạ Tooling Kiểm Toán CI (Automation Integration):** Liên kết trực tiếp tới các Rule tương ứng trong script `client/scripts/audit-conventions.mjs`.
6. **Phần 6: Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate):** Bảng kiểm tra nhanh gồm Mã tiêu chí, Mô tả và Lệnh CLI giúp Tech Lead / QA / Dev duyệt code trong 3 phút.

---

## 5. 3 Lộ Trình Đọc Tài Liệu Theo Vai Trò

Nhằm đảm bảo hiệu suất tiếp thu cao nhất, các kỹ sư nên lựa chọn lộ trình đọc phù hợp với bối cảnh thực tế:

```mermaid
flowchart TD
    classDef onbNode fill:#1e293b,stroke:#3b82f6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef featNode fill:#1e293b,stroke:#06c384,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef leadNode fill:#1e293b,stroke:#f59e0b,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;

    subgraph T1 ["1. ONBOARDING (Kỹ sư mới)"]
        direction TB
        O0["FRONTEND_CONVENTIONS"]:::onbNode
        O1["01-Architecture & Structure"]:::onbNode
        O2["03-Coding Standards"]:::onbNode
        O3["06-Styling & Tokens"]:::onbNode
        O0 --> O1 --> O2 --> O3
    end

    subgraph T2 ["2. FEATURE DEV (Phát triển)"]
        direction TB
        F0["FRONTEND_CONVENTIONS"]:::featNode
        F1["02-State Management"]:::featNode
        F2["04-Component Patterns"]:::featNode
        F3["05-Forms & Validation"]:::featNode
        F0 --> F1 --> F2 --> F3
    end

    subgraph T3 ["3. TECH LEAD / REVIEWER / QA"]
        direction TB
        L0["FRONTEND_CONVENTIONS"]:::leadNode
        L1["03-Coding Standards (19 Rules)"]:::leadNode
        L2["07-Testing & QA (DoD)"]:::leadNode
        L3["Tooling Audit (19 Rules)"]:::leadNode
        L0 --> L1 --> L2 --> L3
    end
```

### 🚀 Lộ trình 1: Onboarding Kỹ Sư Mới (Thời lượng dự kiến: 2 - 3 giờ)
- **Mục tiêu:** Nắm vững cấu trúc dự án, hiểu quy tắc viết mã và có thể gửi PR đầu tiên mà không mắc các lỗi cơ bản.
- **Bước 1:** Đọc kỹ [`FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) để nắm 4 trụ cột kỹ thuật, Tháp Ngữ Nghĩa và Ma trận 19 Tiêu chuẩn.
- **Bước 2:** Đọc [`01-architecture-and-structure.md`](./01-architecture-and-structure.md) để hiểu cách tổ chức thư mục, co-location theo tính năng và mẫu cấu trúc component (Component Anatomy).
- **Bước 3:** Đọc [`03-coding-standards.md`](./03-coding-standards.md) để nắm chắc 19 tiêu chuẩn, ghi nhớ Bảng ánh xạ 1-1 thẻ native sang primitive components và cú pháp chú thích ngoại lệ.
- **Bước 4:** Đọc [`06-styling-and-design-tokens.md`](./06-styling-and-design-tokens.md) để nắm được cách sử dụng hệ thống Design Token `--rogym-*` và quy chuẩn 100% màu HEX.

### 💻 Lộ trình 2: Lập Trình Viên Phát Triển Tính Năng / Màn Hình Nghiệp Vụ
- **Mục tiêu:** Xây dựng màn hình nghiệp vụ mới tuân thủ đúng kiến trúc dữ liệu và khả năng tiếp cận.
- **Bước 1:** Đọc [`02-state-management.md`](./02-state-management.md) để xác định rạch ròi trạng thái nào đưa vào TanStack Query, Zustand, URL hay `useState`.
- **Bước 2:** Đọc [`04-component-patterns.md`](./04-component-patterns.md) để áp dụng các mẫu thiết kế phù hợp (Compound Components, Widget Error Boundaries).
- **Bước 3:** Đọc [`05-forms-and-validation.md`](./05-forms-and-validation.md) khi xây dựng màn hình nhập liệu, đảm bảo 100% form được bọc bằng primitive `<Form>`.
- **Bước 4:** Đối chiếu với checklist 10 điều tại [`FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) trước khi gửi PR.

### 🛡️ Lộ trình 3: Tech Lead, Code Reviewer & Kỹ Sư QA
- **Mục tiêu:** Thiết lập hàng rào kiểm duyệt chất lượng mã nguồn, đảm bảo tính nhất quán của toàn bộ dự án.
- **Bước 1:** Nắm vững 19 Tiêu chuẩn Coding Standards tại [`03-coding-standards.md`](./03-coding-standards.md) làm tiêu chí từ chối PR nếu có vi phạm.
- **Bước 2:** Đọc [`07-testing-and-quality-assurance.md`](./07-testing-and-quality-assurance.md) để áp dụng bộ tiêu chí Definition of Done (DoD) và kịch bản test a11y.
- **Bước 3:** Chạy script kiểm tra tĩnh `node client/scripts/audit-conventions.mjs` trên local trước khi tiến hành review mã nguồn thủ công.

---

## 6. Ma Trận Phân Phối Trách Nhiệm Theo Tài Liệu

| Tài liệu quy chuẩn | Kỹ sư Frontend | Kỹ sư Fullstack | Tech Lead / Reviewer | QA Engineer |
| :--- | :---: | :---: | :---: | :---: |
| [`FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | Bắt buộc | Bắt buộc | Bắt buộc | Bắt buộc |
| [`01-architecture-and-structure.md`](./01-architecture-and-structure.md) | Bắt buộc | Bắt buộc | Bắt buộc | Tham khảo |
| [`02-state-management.md`](./02-state-management.md) | Bắt buộc | Bắt buộc | Bắt buộc | Tham khảo |
| [`03-coding-standards.md`](./03-coding-standards.md) | Bắt buộc | Bắt buộc | Bắt buộc | Bắt buộc |
| [`04-component-patterns.md`](./04-component-patterns.md) | Bắt buộc | Tham khảo | Bắt buộc | Tham khảo |
| [`05-forms-and-validation.md`](./05-forms-and-validation.md) | Bắt buộc | Bắt buộc | Bắt buộc | Bắt buộc |
| [`06-styling-and-design-tokens.md`](./06-styling-and-design-tokens.md) | Bắt buộc | Tham khảo | Bắt buộc | Tham khảo |
| [`07-testing-and-quality-assurance.md`](./07-testing-and-quality-assurance.md) | Bắt buộc | Bắt buộc | Bắt buộc | Bắt buộc |
| [`08-semantic-design-system.md`](./08-semantic-design-system.md) | Bắt buộc | Bắt buộc | Bắt buộc | Bắt buộc |
| [`09-accessibility.md`](./09-accessibility.md) | Bắt buộc | Bắt buộc | Bắt buộc | Bắt buộc |

---

## 7. Quy Ước Đóng Góp & Cập Nhật Quy Chuẩn (RFC Governance Workflow)

Bộ quy chuẩn RoGym Frontend là một tập tài liệu sống (Living Documentation). Khi dự án phát triển và có yêu cầu kỹ thuật mới phát sinh, quy trình cập nhật tuân theo 4 giai đoạn nghiêm ngặt:

1. **Giai đoạn 1: Đề xuất (Draft RFC)**
   - Kỹ sư mở GitHub Issue với nhãn `rfc:convention` mô tả: Lý do thay đổi, vấn đề gặp phải với quy chuẩn hiện tại, đề xuất phương án mới kèm ví dụ so sánh Before / After.
2. **Giai đoạn 2: Thẩm định Kỹ thuật (Technical Evaluation)**
   - Core Team / Tech Leads đánh giá dựa trên 4 trụ cột kỹ thuật: Predictability, Modularity, Accessibility, Testability.
   - Thử nghiệm giải pháp trên branch thử nghiệm (`spike/`).
3. **Giai đoạn 3: Phê duyệt & Ban hành (Approved & Implemented)**
   - Khi RFC được phê duyệt, tài liệu chuyên đề tương ứng tại `client/docs/` sẽ được cập nhật.
   - Cập nhật đồng thời Master Portal [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) và file luật AI assistant `.agents/skills/rogym-frontend-conventions/SKILL.md`.
4. **Giai đoạn 4: Cập nhật Tooling Automation**
   - Viết thêm hoặc điều chỉnh rule tương ứng trong script kiểm toán tĩnh `client/scripts/audit-conventions.mjs` để CI tự động kiểm soát.

---

## 8. Các Câu Hỏi Thường Gặp (FAQ) Cho Kỹ Sư Mới

**Q1: Tại sao RoGym lại cấm dùng thẻ `<button>` và `<a>` trực tiếp trên các trang nghiệp vụ?**  
*Trả lời:* Vì để đảm bảo 100% tính nhất quán về style, accessible state (focus-visible, loading, disabled) và an toàn liên kết (`rel="noopener noreferrer"`). Khi dùng `<Button>`, `<ButtonLink>` hoặc `<ButtonAnchor>`, bạn được bảo vệ tự động bởi Design System mà không cần nhớ viết lại từng thuộc tính ARIA.

**Q2: Khi nào tôi được phép dùng thẻ `<div>` hoặc `<span>` trên trang?**  
*Trả lời:* Chỉ khi bạn gặp rào cản kỹ thuật từ thư viện thứ 3 (như Recharts `ResponsiveContainer`, Radix Slot) hoặc layout flex/grid đa trục không có thẻ ngữ nghĩa tương đương. Trong mọi trường hợp đó, bạn **bắt buộc** phải ghi chú thích: `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do cụ thể] */}` ngay trên thẻ.

**Q3: Tôi có thể sử dụng `useEffect` để cập nhật state sau khi dữ liệu API trả về không?**  
*Trả lời:* **Tuyệt đối không.** Hãy sử dụng hàm `select` trong TanStack Query v5 hoặc tính toán trực tiếp giá trị đó trong thân hàm component (Derived State). Đọc chi tiết tại [`02-state-management.md`](./02-state-management.md).

**Q4: Làm sao để kiểm tra nhanh mã nguồn của tôi có vi phạm quy chuẩn nào không trước khi mở PR?**  
*Trả lời:* Bạn có thể chạy script kiểm tra tĩnh: `node client/scripts/audit-conventions.mjs` hoặc kiểm tra toàn vẹn tài liệu với `node client/scripts/verify-docs-integrity.mjs` từ thư mục gốc của dự án.
