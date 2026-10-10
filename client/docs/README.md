# Bản Đồ Tài Liệu & Lộ Trình Đọc Bộ Quy Chuẩn RoGym Frontend

> **Dự án:** RoGym Management System  
> **Phạm vi kỹ thuật:** Hệ sinh thái tài liệu quy chuẩn kỹ thuật `client/docs/`  
> **Cổng thông tin quy chuẩn trung tâm:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md)  
> **Cơ sở tham chiếu quốc tế:** [Bulletproof React](https://github.com/alan2207/bulletproof-react) (Alan Eicker / Sandro Roth), [TkDodo's Practical React Query](https://tkdodo.eu/blog) (Dominik Dorfmeister), [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/), [React.dev](https://react.dev), [Zustand Documentation](https://zustand.docs.pmnd.rs).  
> **Phiên bản:** 6.0 (Enterprise Quality Standard)  
> **Áp dụng cho:** Kỹ sư Frontend, Kỹ sư Fullstack, QA / Test Engineers, Tech Leads và AI Assistants pair-programming.  

---

## MỤC LỤC
1. [Giới Thiệu & Triết Lý Kiến Trúc Hub & Spokes](#1-giới-thiệu--triết-lý-kiến-trúc-hub--spokes)
2. [Bối Cảnh Kỹ Thuật Dự Án RoGym Frontend](#2-bối-cảnh-kỹ-thuật-dự-án-rogym-frontend)
3. [Sitemaps Toàn Bộ Hệ Thống Tài Liệu Quy Chuẩn](#3-sitemaps-toàn-bộ-hệ-thống-tài-liệu-quy-chuẩn)
4. [3 Lộ Trình Đọc Tài Liệu Theo Vai Trò](#4-3-lộ-trình-đọc-tài-liệu-theo-vai-trò)
5. [Ma Trận Phân Phối Trách Nhiệm Theo Tài Liệu](#5-ma-trận-phân-phối-trách-nhiệm-theo-tài-liệu)
6. [Quy Ước Đóng Góp & Cập Nhật Quy Chuẩn (RFC Governance Workflow)](#6-quy-ước-đóng-góp--cập-nhật-quy-chuẩn-rfc-governance-workflow)
7. [Các Câu Hỏi Thường Gặp (FAQ) Cho Kỹ Sư Mới](#7-các-câu-hỏi-thường-gặp-faq-cho-kỹ-sư-mới)

---

## 1. Giới Thiệu & Triết Lý Kiến Trúc Hub & Spokes

Hệ thống tài liệu quy chuẩn RoGym Frontend được cấu trúc theo mô hình **Foundation Code + Hub & Spokes** nhằm giải quyết hai bài toán kinh điển trong phát triển phần mềm doanh nghiệp:
1. **Tránh quá tải thông tin:** Kỹ sư mới vào dự án không bị choáng ngợp bởi hàng chục trang quy chuẩn dài dòng, mà có thể tiếp cận theo từng lát cắt công việc cụ thể.
2. **Loại bỏ sự phân mảnh & ảo giác:** Tất cả quy chuẩn đều quy tụ về một nguồn chân lý duy nhất (Single Source of Truth), có dẫn chiếu học thuật chuẩn quốc tế và liên kết chặt chẽ với codebase thực tế.

```
                                  ┌──────────────────────────────┐
                                  │ client/FRONTEND_CONVENTIONS  │
                                  │      (MASTER HUB PORTAL)     │
                                  └──────────────┬───────────────┘
                                                 │
                   ┌─────────────────────────────┼─────────────────────────────┐
                   │                             │                             │
                   ▼                             ▼                             ▼
       ┌───────────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐
       │   docs/01-ARCH &      │   │   docs/02-STATE       │   │   docs/03-CODING      │
       │   STRUCTURE           │   │   MANAGEMENT          │   │   STANDARDS (16 RULES)│
       └───────────────────────┘   └───────────────────────┘   └───────────────────────┘
                   │                             │                             │
                   ├─────────────────────────────┼─────────────────────────────┤
                   │                             │                             │
                   ▼                             ▼                             ▼
       ┌───────────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐
       │   docs/04-COMPONENT   │   │   docs/05-FORMS &     │   │   docs/06-STYLING &   │
       │   PATTERNS            │   │   VALIDATION          │   │   100% HEX TOKENS     │
       └───────────────────────┘   └───────────────────────┘   └───────────────────────┘
                                                 │
                                                 ▼
                                   ┌───────────────────────────┐
                                   │   docs/07-TESTING & QA    │
                                   │   (VITEST 2.1 & DOD)      │
                                   └───────────────────────────┘
```

- **Master Hub Portal ([`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md)):** Bản tuyên ngôn kỹ thuật đóng vai trò "Hiến pháp", tóm lược 4 trụ cột, công bố Tháp Phân Tầng Ngữ Nghĩa (Semantic Hierarchy) và Ma trận 16 Tiêu Chuẩn.
- **7 Chuyên đề Chuyên sâu (Spokes trong `client/docs/`):** Khảo sát cặn kẽ từng khía cạnh kiến trúc, từ cấu trúc thư mục, state management, coding standards, design patterns, form architecture, styling cho đến testing QA.

---

## 2. Bối Cảnh Kỹ Thuật Dự Án RoGym Frontend

RoGym là nền tảng quản lý phòng tập thể hình quy mô doanh nghiệp với kiến trúc Single Page Application (SPA). Toàn bộ hệ thống frontend được xây dựng trên stack công nghệ hiện đại:
- **Ngôn ngữ & Runtime:** React 18.3, TypeScript 5.4, Vite 5.2.
- **Quản lý Dữ liệu & State:** TanStack Query v5.35 (Server Cache), Zustand 4.5 (Client Session), React Router DOM (URL State).
- **Giao diện & Styling:** Tailwind CSS 3.4 kết hợp CSS Design Tokens thuần 100% HEX, Radix UI Primitives, Lucide React Icons.
- **Kiểm thử tự động:** Vitest 2.1 runner, React Testing Library, jsdom environment, tích hợp CI GitHub Actions và SonarQube Cloud.

---

## 3. Sitemaps Toàn Bộ Hệ Thống Tài Liệu Quy Chuẩn

Dưới đây là danh mục chi tiết 7 chuyên đề kỹ thuật thuộc bộ quy chuẩn RoGym Frontend:

| Chuyên đề | Tên tài liệu & Liên kết | Phạm vi kỹ thuật & Nội dung cốt lõi | Tài liệu tham chiếu chuẩn quốc tế |
| :---: | :--- | :--- | :--- |
| **01** | [`01-architecture-and-structure.md`](./01-architecture-and-structure.md) | Bản đồ 12 thư mục `client/src/`, quy tắc Co-location theo Bulletproof React, Rule of Three và Component Anatomy 4 khối chuẩn mực. | [Bulletproof React](https://github.com/alan2207/bulletproof-react) (Alan Eicker / Sandro Roth) |
| **02** | [`02-state-management.md`](./02-state-management.md) | Phân tầng State 4 lớp (Server, Global, URL, Local UI), nguyên tắc Derived State "Compute, Don't Duplicate", State Decision Tree. | [TkDodo's Practical React Query](https://tkdodo.eu/blog) & [React.dev](https://react.dev/learn/you-might-not-need-an-effect) |
| **03** | [`03-coding-standards.md`](./03-coding-standards.md) | Chi tiết 16 Tiêu chuẩn Coding Standards Doanh nghiệp, Bảng ánh xạ 1-1 Native sang Primitive và quy chuẩn chú thích ngoại lệ. | [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/) & [TypeScript Handbook](https://www.typescriptlang.org/docs/) |
| **04** | [`04-component-patterns.md`](./04-component-patterns.md) | React Design Patterns: Compound Components, Container/Presentational, Error Boundaries phân cấp, Polymorphic UI Primitives (`as`). | [Patterns.dev](https://www.patterns.dev/react) |
| **05** | [`05-forms-and-validation.md`](./05-forms-and-validation.md) | Form Architecture Tầng 1 (Primitive `<Form>`, `<FormField>`, `<SubmitButton>`) và lộ trình nâng cấp Tầng 2. | [W3C Form Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/form.html) |
| **06** | [`06-styling-and-design-tokens.md`](./06-styling-and-design-tokens.md) | Kỷ luật 100% mã màu HEX trong CSS (6-digit & 8-digit alpha), hệ thống tokens `--rogym-*`, kiến trúc BEM và Mobile-first. | RoGym Design Token Specification V1.0 |
| **07** | [`07-testing-and-quality-assurance.md`](./07-testing-and-quality-assurance.md) | Kim tự tháp kiểm thử Vitest 2.1 + React Testing Library, Accessibility-Driven Queries và PR Definition of Done. | [Testing Library](https://testing-library.com/) & [Vitest Docs](https://vitest.dev) |

---

## 4. 3 Lộ Trình Đọc Tài Liệu Theo Vai Trò

Nhằm đảm bảo hiệu suất tiếp thu cao nhất, các kỹ sư nên lựa chọn lộ trình đọc phù hợp với bối cảnh thực tế:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   3 LỘ TRÌNH ĐỌC TÀI LIỆU THEO VAI TRÒ                 │
├──────────────────┬──────────────────┬──────────────────────────────────┤
│ 1. ONBOARDING    │ 2. FEATURE DEV   │ 3. TECH LEAD / REVIEWER / QA     │
│  (Kỹ sư mới)     │  (Phát triển)    │  (Kiểm duyệt & Chất lượng)       │
├──────────────────┼──────────────────┼──────────────────────────────────┤
│ FRONTEND_CONVENTIONS FRONTEND_CONVENTIONS FRONTEND_CONVENTIONS         │
│        ▼                  ▼                  ▼                         │
│ 01-Architecture   02-State Mgmt      03-Coding Standards (16 Rules)    │
│        ▼                  ▼                  ▼                         │
│ 03-Coding Std     04-Patterns        07-Testing & QA (DoD)             │
│        ▼                  ▼                  ▼                         │
│ 06-Styling Tokens 05-Forms           Tooling Audit (13 Rules)          │
└──────────────────┴──────────────────┴──────────────────────────────────┘
```

### 🚀 Lộ trình 1: Onboarding Kỹ Sư Mới (Thời lượng dự kiến: 2 - 3 giờ)
- **Mục tiêu:** Nắm vững cấu trúc dự án, hiểu quy tắc viết mã và có thể gửi PR đầu tiên mà không mắc các lỗi cơ bản.
- **Bước 1:** Đọc kỹ [`FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) để nắm 4 trụ cột kỹ thuật, Tháp Ngữ Nghĩa và Ma trận 16 Tiêu chuẩn.
- **Bước 2:** Đọc [`01-architecture-and-structure.md`](./01-architecture-and-structure.md) để hiểu cách tổ chức thư mục, co-location theo tính năng và mẫu cấu trúc component (Component Anatomy).
- **Bước 3:** Đọc [`03-coding-standards.md`](./03-coding-standards.md) để nắm chắc 16 tiêu chuẩn, ghi nhớ Bảng ánh xạ 1-1 thẻ native sang primitive components và cú pháp chú thích ngoại lệ.
- **Bước 4:** Đọc [`06-styling-and-design-tokens.md`](./06-styling-and-design-tokens.md) để nắm được cách sử dụng hệ thống Design Token `--rogym-*` và quy chuẩn 100% màu HEX.

### 💻 Lộ trình 2: Lập Trình Viên Phát Triển Tính Năng / Màn Hình Nghiệp Vụ
- **Mục tiêu:** Xây dựng màn hình nghiệp vụ mới tuân thủ đúng kiến trúc dữ liệu và khả năng tiếp cận.
- **Bước 1:** Đọc [`02-state-management.md`](./02-state-management.md) để xác định rạch ròi trạng thái nào đưa vào TanStack Query, Zustand, URL hay `useState`.
- **Bước 2:** Đọc [`04-component-patterns.md`](./04-component-patterns.md) để áp dụng các mẫu thiết kế phù hợp (Compound Components, Widget Error Boundaries).
- **Bước 3:** Đọc [`05-forms-and-validation.md`](./05-forms-and-validation.md) khi xây dựng màn hình nhập liệu, đảm bảo 100% form được bọc bằng primitive `<Form>`.
- **Bước 4:** Đối chiếu với checklist 10 điều tại [`FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) trước khi gửi PR.

### 🛡️ Lộ trình 3: Tech Lead, Code Reviewer & Kỹ Sư QA
- **Mục tiêu:** Thiết lập hàng rào kiểm duyệt chất lượng mã nguồn, đảm bảo tính nhất quán của toàn bộ dự án.
- **Bước 1:** Nắm vững 16 Tiêu chuẩn Coding Standards tại [`03-coding-standards.md`](./03-coding-standards.md) làm tiêu chí từ chối PR nếu có vi phạm.
- **Bước 2:** Đọc [`07-testing-and-quality-assurance.md`](./07-testing-and-quality-assurance.md) để áp dụng bộ tiêu chí Definition of Done (DoD) và kịch bản test a11y.
- **Bước 3:** Chạy script kiểm tra tĩnh `client/scripts/audit-conventions.mjs` trên local trước khi tiến hành review mã nguồn thủ công.

---

## 5. Ma Trận Phân Phối Trách Nhiệm Theo Tài Liệu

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

---

## 6. Quy Ước Đóng Góp & Cập Nhật Quy Chuẩn (RFC Governance Workflow)

Bộ quy chuẩn RoGym Frontend là một tập tài liệu sống (Living Documentation). Khi dự án phát triển và có yêu cầu kỹ thuật mới phát sinh, quy trình cập nhật tuân theo 4 giai đoạn nghiêm ngặt:

1. **Giai đoạn 1: Đề xuất (Draft RFC)**
   - Kỹ sư mở GitHub Issue với nhãn `rfc:convention` mô tả: Lý do thay đổi, vấn đề gặp phải với quy chuẩn hiện tại, đề xuất phương án mới kèm ví dụ so sánh Before / After.
2. **Giai đoạn 2: Thẩm định Kỹ thuật (Technical Evaluation)**
   - Core Team / Tech Leads đánh giá dựa trên 4 trụ cột kỹ thuật: Predictability, Modularity, Accessibility, Testability.
   - Thử nghiệm giải pháp trên branch thử nghiệm (`spike/`).
3. **Giai đoạn 3: Phê duyệt & Ban hành (Approved & Implemented)**
   - Khi RFC được phê duyệt, tài liệu chuyên đề tương ứng tại `client/docs/` sẽ được cập nhật.
   - Cập nhật đồng thời Master Portal [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) và file luật AI assistant `.claude/rules/ui.md`.
4. **Giai đoạn 4: Cập nhật Tooling Automation**
   - Viết thêm hoặc điều chỉnh rule tương ứng trong script kiểm toán tĩnh `client/scripts/audit-conventions.mjs` để CI tự động kiểm soát.

---

## 7. Các Câu Hỏi Thường Gặp (FAQ) Cho Kỹ Sư Mới

**Q1: Tại sao RoGym lại cấm dùng thẻ `<button>` và `<a>` trực tiếp trên các trang nghiệp vụ?**  
*Trả lời:* Vì để đảm bảo 100% tính nhất quán về style, accessible state (focus-visible, loading, disabled) và an toàn liên kết (`rel="noopener noreferrer"`). Khi dùng `<Button>`, `<ButtonLink>` hoặc `<ButtonAnchor>`, bạn được bảo vệ tự động bởi Design System mà không cần nhớ viết lại từng thuộc tính ARIA.

**Q2: Khi nào tôi được phép dùng thẻ `<div>` hoặc `<span>` trên trang?**  
*Trả lời:* Chỉ khi bạn gặp rào cản kỹ thuật từ thư viện thứ 3 (như Recharts `ResponsiveContainer`, Radix Slot) hoặc layout flex/grid đa trục không có thẻ ngữ nghĩa tương đương. Trong mọi trường hợp đó, bạn **bắt buộc** phải ghi chú thích: `{/* exception-nonsemantic: [Lý do cụ thể] */}` ngay trên thẻ.

**Q3: Tôi có thể sử dụng `useEffect` để cập nhật state sau khi dữ liệu API trả về không?**  
*Trả lời:* **Tuyệt đối không.** Hãy sử dụng hàm `select` trong TanStack Query v5 hoặc tính toán trực tiếp giá trị đó trong thân hàm component (Derived State). Đọc chi tiết tại [`02-state-management.md`](./02-state-management.md).

**Q4: Làm sao để kiểm tra nhanh mã nguồn của tôi có vi phạm quy chuẩn nào không trước khi mở PR?**  
*Trả lời:* Bạn có thể chạy script kiểm tra tĩnh: `node client/scripts/verify-batch-2.mjs --all` hoặc `node client/scripts/audit-conventions.mjs` từ thư mục gốc của dự án.
