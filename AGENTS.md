# RoGym System — Master AI Agent Directives (`AGENTS.md`)

> **Chỉ thị Cốt lõi dành cho Toàn bộ AI Coding Assistants & Subagents**  
> Áp dụng cho: Antigravity IDE, Claude Code, GitHub Copilot, và các công cụ phát triển AI trong kho lưu trữ `gym-management-system`.

---

## 1. CẤU TRÚC DỰ ÁN & BẢN ĐỒ CHỈ DẪN

Hệ thống quản lý phòng tập RoGym là một Monorepo gồm 2 phân hệ độc lập hoàn toàn (không dùng chung `node_modules` hay `tsconfig`):
- `client/`: Single Page Application (React 19 + Vite 5 + Tailwind CSS 4 + Radix UI + TanStack Query v5 + Zustand 4 + Zod 4).
- `server/`: RESTful Backend (NestJS 10 + Prisma ORM + PostgreSQL / Supabase).
- `docs/`: Bộ tài liệu nghiệp vụ, thiết kế và vận hành hệ thống.
- `.agents/`: Hệ thống Customizations của Antigravity (12 Skills & Rules).

### Các Tài Liệu Quy Chuẩn Chuyên Sâu Cần Tuân Thủ:
1. **Frontend Architecture, Verified Stack & Hard Constraints:**
   - [`client/AGENTS.md`](client/AGENTS.md) — Chỉ thị nghiêm ngặt cho Frontend (Verified Stack, Anti-Hallucination, Semantic HTML, 100% HEX Tokens, Skill Routing & Precedence Rule).
   - [`client/FRONTEND_CONVENTIONS.md`](client/FRONTEND_CONVENTIONS.md) — Cổng quy chuẩn Master 19 Rules & Bảng tra cứu.
   - [`client/docs/QUICK_REFERENCE.md`](client/docs/QUICK_REFERENCE.md) — Sổ tay tra cứu nhanh 15 phút (Cheat-Recipes & 139 Rule IDs).
   - [`client/docs/features/README.md`](client/docs/features/README.md) — Hợp đồng triển khai theo tính năng (Feature Implementation Specs).
2. **Markdown Documentation & Path Rules:**
   - [`.agents/rules/markdown-standards.md`](.agents/rules/markdown-standards.md) — Tiêu chuẩn viết Markdown, cấu trúc đường dẫn tương đối và cú pháp Mermaid.
3. **Agent Skills (12 Skills):**
   - [`.agents/skills/rogym-frontend-conventions/SKILL.md`](.agents/skills/rogym-frontend-conventions/SKILL.md) — Cẩm nang phát triển RoGym Frontend.
   - [`.agents/skills/supabase/SKILL.md`](.agents/skills/supabase/SKILL.md) — Quy chuẩn tích hợp Supabase & Auth.
   - Danh mục định tuyến đầy đủ 12 skills (bao gồm `tanstack-integration-best-practices`, `vercel-*`, `web-design-guidelines`, `writing-guidelines`) xem tại [`client/AGENTS.md`](client/AGENTS.md#5-project-skills-routing-precedence-rule-12-skills).

---

## 2. QUY CHUẨN ĐƯỜNG DẪN TÀI LIỆU MARKDOWN (MARKDOWN PATH STANDARDS)

Khi tạo mới, chỉnh sửa, hoặc trích dẫn mã nguồn trong bất kỳ tệp Markdown (`.md`) nào:
- ❌ **TUYỆT ĐỐI CẤM** dùng đường dẫn tuyệt đối: `file:///...`, `c:/Users/...`, `C:\...`, `/home/...`.
- ✅ **BẮT BUỘC** dùng đường dẫn tương đối (Relative Paths) tính từ vị trí tệp Markdown hiện tại (ví dụ: `ui/Button.tsx`, `../shared/Badge.tsx`).
- ✅ **ĐỒNG BỘ NHÃN & LINK**: Hiển thị nhãn trực quan đúng với đích trỏ (ví dụ: nhãn `ui/SubmitButton.tsx` trỏ tới link tương đối `ui/SubmitButton.tsx`), không che giấu absolute path dưới link text tương đối.

---

## 3. QUY CHUẨN BIỂU ĐỒ MERMAID (MERMAID SYNTAX SAFETY)

Để ngăn chặn 100% lỗi cú pháp khi biên dịch sơ đồ Mermaid (`got 'PS'` / `got 'PIPE'`):
- **Node chứa dấu ngoặc hoặc ký tự đặc biệt:** Luôn bọc nhãn trong cặp nháy kép `["..."]`, đặc biệt là stadium nodes:
  - `Start(["Thông tin lớp phủ (Overlay)"])`
- **Nhãn trên đường nối cạnh (`|...|`):** Bắt buộc bọc trong cặp nháy kép nếu có chứa dấu ngoặc đơn `()` hoặc ký tự ngắt:
  - `NodeA -->|"Nhãn có (ngoặc đơn)"| NodeB`

---

## 4. QUY TRÌNH KIỂM SOÁT TOÀN VẸN TRƯỚC KHI HOÀN TẤT TASK

Trước khi bàn giao bất kỳ tính năng hoặc tài liệu nào, Agent bắt buộc chạy bộ kiểm tra tự động:
```bash
# 1. Kiểm tra tính toàn vẹn tài liệu Markdown, Link Paths & 2-Way Rule ID Sync
npm --prefix client run verify:docs

# 2. Kiểm tra tuân thủ Static Audit Frontend (Boy Scout Rule)
npm --prefix client run audit:strict

# 3. Kiểm tra TypeScript & Toàn bộ Test Suites
npm --prefix client run type-check
npm --prefix client test
```
