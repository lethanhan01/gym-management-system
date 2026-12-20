---
trigger: model_decision
description: 'Apply whenever deciding whether to write tests, writing or editing tests, triaging test failures, running test suites, cleaning up test processes, or organizing test files across client/ and server/.'
---

# RoGym Project Testing Standards & Hardware-Safe Execution

> **Phiên bản:** 1.0.0 (Monorepo Testing SSOT)  
> **Phạm vi:** AI Agents & kỹ sư trên `client/` và `server/`.  
> **SSOT phân hệ:** [Frontend Testing Doc](../../client/docs/07-testing-and-quality-assurance.md) | [Frontend Directives](../../client/AGENTS.md) | [Backend Directives](../../server/AGENTS.md) | [Safe Runner](../../scripts/run-test-safe.ps1)

---

## 1. Nền Tảng Best Practices Kiểm Chứng (Authoritative Foundations)

- **Software Engineering at Google** (Ch. 11–14, `abseil.io/resources/swe-book`): Phân loại test theo tài nguyên (Small/Medium/Large); kiểm thử hành vi công khai thay vì chi tiết triển khai; ưu tiên state testing và real implementation/fake hơn mock dây chuyền phức tạp.
- **Martin Fowler & Ham Vocke** (*Practical Test Pyramid*, `martinfowler.com`): Tỷ lệ cân bằng Solitary/Sociable Unit -> HTTP/Component Integration -> E2E; tránh mô hình "Ice-Cream Cone".
- **Kent C. Dodds & Testing Library** (*Testing Trophy*, `testing-library.com`): Static analysis (`tsc`, ESLint, `audit:strict`, `test:hygiene`) làm nền; kiểm thử tương tác như người dùng (`getByRole` -> `getByLabelText` -> `getByText` -> `getByDisplayValue`); không test internal state hay CSS class nội bộ.
- **Vladimir Khorikov** (*Unit Testing: Principles, Practices, and Patterns*): Cân bằng 4 Pillars (Regression Protection, Refactoring Resistance, Fast Feedback, Maintainability) và **Humble Object Pattern**.
- **Yoni Goldberg** (*JS & Node.js Testing Best Practices*): Cấu trúc AAA tường minh, 1 mục tiêu hành vi/test, tên test theo hành vi, zero shared mutable state, diệt test rỗng ("The Liar").
- **Docs chính thức Runner đã cài:** Vitest `2.1` (`minWorkers: 1`, `maxWorkers: 2`, `testTimeout: 15_000`, `vitest run`) và Jest `29.7` (`maxWorkers: 2`, `workerIdleMemoryLimit: "512MB"`, `@nestjs/testing`, `supertest`).

---

## 2. Khi Nào BẮT BUỘC Viết Test vs KHÔNG (`TEST-SCOPE-*`)

### `TEST-SCOPE-01` — Ma trận quyết định theo rủi ro (Humble Object Boundary)

| Phạm vi thay đổi | Quyết định | Ghi chú |
| :--- | :--- | :--- |
| Domain core & nghiệp vụ (`server/` Auth/JWT/RBAC/OTP, Booking BR-01..BR-10, Subscriptions, Payments, Workout/Nutrition schedulers, LINE webhook HMAC; `client/` Zod v4 schemas, `@/utils/*`, `@/lib/*`, Zustand stores) | **BẮT BUỘC** Unit Test | Rủi ro regression cao nhất. |
| Mọi Bug Fix ở bất kỳ phân hệ nào (`client/` hoặc `server/`) | **BẮT BUỘC** Regression Test | Áp dụng `TEST-OBJ-03` (Red-before-Green). |
| UI tương tác / Stateful / Form / LINE LIFF (`<Form noValidate>` + Zod, modal/drawer/combobox, custom hooks có logic, `@line/liff-mock`) | **BẮT BUỘC** Component/Hook Test | Dùng `renderWithQueryClient` từ `@/test/query-test-utils` & `userEvent.setup()`. |
| HTTP Pipeline & Persistence (`server/` Controller + `ValidationPipe` + `JwtAuthGuard`/`RolesGuard` + `HttpExceptionFilter` + Prisma `$transaction`) | **BẮT BUỘC** Sociable / HTTP Test | Dùng `@nestjs/testing` + `supertest` (mock `PrismaService` ở module level). |
| Pure types/interfaces, barrel `index.ts`, static constants/enums không logic | **KHÔNG** viết unit test | `type-check` / `tsc` đã kiểm chứng. |
| Pure presentational UI không logic & tinh chỉnh CSS/copy/layout thuần | **KHÔNG** viết smoke test thừa | Dùng `type-check`, `audit:strict`, `audit:contrast`. |
| Thin wiring & framework internals (`*.module.ts`, DTO khai báo field thuần, passthrough wrapper, nội tại Radix/Prisma/NestJS) | **KHÔNG** viết unit test | Đã có `type-check`, `lint`, HTTP/Sociable test. |
| Throwaway spike/prototype đã gắn nhãn tạm | **KHÔNG** viết test | Chỉ viết khi đưa vào production. |

### `TEST-SCOPE-02` — Risk-Based (Cấm chạy theo % Coverage ảo)

Đánh giá test theo mức độ bảo vệ hành vi rủi ro cao. Giữ nguyên sàn coverage hiện cấu hình làm regression floor (`server/package.json`: statements `79%`, branches `67%`, functions `74%`, lines `81%`; `client/vitest.config.ts`: `90/85/90/90` cho 4 file subscription) — tuyệt đối không viết test rỗng để kéo %.

### `TEST-SCOPE-03` — Đủ 3 nhóm kịch bản cho đơn vị có logic

Mọi test mới cho logic, form, service, guard, parser phải phủ:
1. **Happy path:** 1–2 ca cốt lõi theo nghiệp vụ.
2. **Edge/Boundary:** Rỗng, `null`/`undefined`, biên độ dài, mảng rỗng, Unicode tiếng Việt & tiếng Nhật (`vi`/`ja`), `BigInt` IDs, UTC/timezone, `0`/âm/max, trùng lặp.
3. **Error paths:** Validation fail (`400`), `401`/`403`/`404`/`409`, Prisma `P2002`/`P2025`, network/timeout, fallback.

### `TEST-SCOPE-04` — Schema & Contract Alignment (`client/` <-> `server/`)

Khi thay đổi DTO/response backend hoặc service/Zod schema frontend: payload mock phải khớp runtime schema thật (Zod v4 ở `client/`, `class-validator` DTO ở `server/`, `BigInt` serialize sang `string`, và raw body/signature cho `/api/v1/line/webhook`).

### `TEST-SCOPE-05` — Ranh giới Mocking & Chống Hallucinate Package

- Chỉ mock tại **ranh giới I/O ngoại vi** (`PrismaService`, `axios`/API client, `@line/liff`, `socket.io-client`, `nodemailer`, clock, random); giữ implementation thật cho collaborator thuần trong bộ nhớ.
- Không mock SUT, UI primitives lõi (`@/components/ui/*`), hoặc `@tanstack/react-query` (bị chặn cứng bởi rule `NO_MOCK_TANSTACK_QUERY`).
- **Chống hallucinate gói `[Target - chưa cài]`:** Kiểm tra `client/package.json` và `server/package.json` trước khi import. Các gói roadmap sau **chưa cài đặt — CẤM import**: `msw`, `@playwright/test`, `vitest-axe`, `jest-axe`, `storybook`, `bundlesize`, `react-hook-form`, `@hookform/resolvers`.

---

## 3. Tính Khách Quan, Trung Lập & Xử Lý Test Fail (`TEST-OBJ-*`)

### `TEST-OBJ-01` — Spec-Derived Assertions

Viết `expect(...)` từ yêu cầu, API/DTO contract, domain invariant và hành vi người dùng quan sát được. **CẤM** đọc implementation đang lỗi rồi sao chép output hiện tại làm giá trị kỳ vọng (mirroring bug).

### `TEST-OBJ-02` — Phân loại 4 nguyên nhân gốc & Khối Triage bắt buộc

Mỗi khi test **FAIL**, hoặc trước khi sửa assertion của test cũ, agent **BẮT BUỘC** in khối sau:

```text
[TEST TRIAGE]
- Classification: production bug | test bug | spec ambiguity | flaky/infra
- Evidence: <bằng chứng từ spec/contract/stack trace/file:line>
- Action: <sửa mã nguồn, sửa setup test, hoặc dừng hỏi user>
```

1. **`production bug`:** Sửa production code (hoặc chỉ báo cáo diff nếu ở vai trò QA read-only); tuyệt đối không sửa assertion để khớp bug.
2. **`test bug`:** Sửa test sau khi ghi rõ bằng chứng sai setup/selector/fixture tại `Evidence`.
3. **`spec ambiguity`:** **DỪNG và hỏi user**; cấm tự suy đoán rồi sửa test cho xanh.
4. **`flaky/infra`:** Sửa tính tất định (clock/random/async ordering) hoặc kiểm tra port `:5173` / `:3000` / Supabase `:5432` / `:6543`; cấm vá bằng `setTimeout` hay tăng retry.

### `TEST-OBJ-03` — Red-before-Green khi sửa Bug

Với mọi bug fix: (1) viết regression test tái hiện triệu chứng -> (2) chạy riêng file xác nhận **RED** đúng nguyên nhân -> (3) sửa mã nguồn tối thiểu -> (4) chạy lại xác nhận **GREEN** và chạy phạm vi liên quan.

### `TEST-OBJ-04` — Chống tự hợp lý hóa (Anti-Rationalization)

Các mẫu sau bị cấm tuyệt đối và được kiểm soát tự động bằng `npm --prefix client run audit:testing` + `npm --prefix server run test:hygiene`:

- `[SAI]` Tắt/cô lập test bằng `.skip`, `.only`, `.todo`, `xit`, `fit`, `xdescribe`, `fdescribe`, hoặc comment `expect` (`NO_SKIPPED_OR_FOCUSED_TESTS`) -> `[ĐÚNG]` Sửa nguyên nhân gốc hoặc dừng báo `spec ambiguity` / thiếu infra.
- `[SAI]` Chèn `setTimeout` vá flaky (`NO_TEST_SLEEP`) hoặc `waitFor(() => {})` rỗng (`NO_EMPTY_WAITFOR`) -> `[ĐÚNG]` Dùng `screen.findBy*`, `waitFor(() => expect(...))`, hoặc `vi.useFakeTimers()` / `jest.useFakeTimers()`.
- `[SAI]` Assertion rỗng kiểu tautology (`expect(true).toBe(true)`, `expect(1).toEqual(1)`) (`NO_TAUTOLOGY_ASSERTION`) hoặc nới lỏng `toBeTruthy()` thay giá trị thật -> `[ĐÚNG]` Assert đúng giá trị, HTTP status, payload và trạng thái DOM.
- `[SAI]` Lạm dụng `*ByTestId` cho nút/input/text (`NO_TESTID_QUERY`) -> `[ĐÚNG]` Dùng `getByRole` -> `getByLabelText` -> `getByText` (chỉ gắn `rogym-convention-exempt: NO_TESTID_QUERY` cho SVG/Canvas đặc thù).

### `TEST-OBJ-05` — Điều kiện sửa test có sẵn

Chỉ sửa assertion của test đã tồn tại khi: (a) yêu cầu hiện tại của user đổi behavior tường minh, hoặc (b) `[TEST TRIAGE]` chứng minh cụ thể `test bug`.

---

## 4. Kỷ Luật Phần Cứng, Thứ Tự Chạy & Dọn Tiến Trình (`TEST-HW-*`)

> **Môi trường cục bộ:** Windows (`pwsh`), 8C/16T, **15.7 GB RAM** (chạy kèm IDE, trình duyệt, dịch vụ cục bộ).

### `TEST-HW-01` — Tối đa 1 tiến trình Test/Build nặng tại 1 thời điểm

Chạy **tuần tự (sequential)**. Cấm mở song song nhiều runner nặng (`vitest`, `jest`, `tsc --noEmit`, `vite build`, `nest build`) kể cả qua nhiều subagent. Chờ tiến trình trước kết thúc hoàn toàn trước khi chạy lệnh kế.

### `TEST-HW-02` — Thang chạy Fail-Fast 5 bậc

```mermaid
flowchart LR
    B1["B1: Static Gate (verify:docs / audit:strict / test:hygiene / db:safety:check / type-check / lint)"] -->|"PASS"| B2["B2: Targeted 1-File Unit"]
    B2 -->|"PASS"| B3["B3: Related Dir / Feature Specs"]
    B3 -->|"PASS"| B4["B4: Full Subproject Suite (run-test-safe.ps1)"]
    B4 -->|"Khi cần"| B5["B5: Coverage / Production Build"]
```

Dừng sửa ngay tại bậc lỗi; không chạy full suite hoặc build khi static gate hay unit mục tiêu chưa xanh.

### `TEST-HW-03` — Ma trận phạm vi chạy test theo file thay đổi

| Vùng file thay đổi | Chạy nhanh (vòng lặp dev) | Chốt trước hoàn tất |
| :--- | :--- | :--- |
| `client/src/**` (components, pages, hooks, lib, services, stores, utils) | `npm --prefix client test -- <file>` | `audit:strict`, `type-check`, full `npm test` qua `run-test-safe.ps1` |
| `client/src/styles/**` | `audit:css`, `audit:contrast` | `audit:strict`, `type-check`, test token/styles liên quan |
| `client/scripts/audit/**` | `npm --prefix client test -- scripts/audit/__tests__/rules.test.mjs` | `audit:strict`, `audit-conventions.test.ts`, full `npm test` qua `run-test-safe.ps1` |
| `server/src/**/*.ts` | `npm --prefix server test -- <file.spec.ts>` | `db:safety:check`, `test:hygiene`, `lint`, full `npm test` qua `run-test-safe.ps1` |
| `server/prisma/**`, `server/scripts/**` | `db:safety:check`, `prisma:generate` | `db:safety:check`, `test:hygiene`, `lint`, full `npm test` qua `run-test-safe.ps1` |
| Tệp `*.md`, `.agents/rules/**`, `AGENTS.md` | `npm --prefix client run verify:docs` | `npm --prefix client run verify:docs` + `docs-integrity.test.ts` |

### `TEST-HW-04` — Bẫy lệnh nguy hiểm & ngưỡng Worker cố định

- **CẤM watch mode** (`npm run test:watch`, `npx vitest` thiếu `run`, `jest --watch`, `jest --watchAll`) trong shell agent — bị chặn cứng bởi `.agents/hooks/pre-tool-guard.mjs`.
- **Ngưỡng worker & RAM đã khóa trong config:**
  - `client/vitest.config.ts`: `minWorkers: 1`, `maxWorkers: 2`, `testTimeout: 15_000`.
  - `server/package.json`: `maxWorkers: 2`, `workerIdleMemoryLimit: "512MB"`.

### `TEST-HW-05` — Quy tắc bọc bằng `scripts/run-test-safe.ps1`

- **BẮT BUỘC** bọc bằng [scripts/run-test-safe.ps1](../../scripts/run-test-safe.ps1) cho mọi **suite đa file, full unit suite, coverage run, hoặc build nặng**:

```powershell
pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory client -Command "npm test"
pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory client -Command "npm run test:coverage"
pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory server -Command "npm test"
pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory server -Command "npm run test:cov"
```

- **Cho phép chạy trực tiếp** (non-watch, tuần tự theo `TEST-HW-01`) khi chỉ chạy **1 file unit đơn lẻ**.
- **Mã thoát wrapper:** `2` = có runner nặng khác đang chạy (chờ xong, không dùng `-Force` tùy tiện); `124` = quá `-TimeoutSeconds` và cây PID con đã bị dọn.

### `TEST-HW-06` — Kill tiến trình an toàn theo PID-Tree

- Mọi child process của phiên test được `run-test-safe.ps1` tự động dọn trong khối `finally` bằng Win32 JobObject + PID-tree sweep. Khi dọn thủ công, chỉ dùng `taskkill /PID <pid> /T /F` trên đúng PID vừa sinh ra.
- **CẤM TUYỆT ĐỐI** (bị chặn cứng bởi `.agents/hooks/pre-tool-guard.mjs`): `taskkill /IM node.exe`, `Stop-Process -Name node`, `taskkill /IM chrome.exe`, `pkill node`, hoặc tắt dev server mở sẵn trên port `5173` (`client/`) / `3000` (`server/`) của người dùng.

---

## 5. Tổ Chức Code, File & Thư Mục Test (`TEST-ORG-*`)

### `TEST-ORG-01` — Cấu trúc nội bộ file test (AAA & Behavior Naming)

Tách rõ **Arrange -> Act -> Assert**; mỗi case tối đa **1 `Act` chính**; khai báo hằng số có nghĩa ở Arrange thay vì magic values ở Assert. Chuẩn đặt tên mặc định cho test mới là **Behavior Naming** (mô tả rõ hành vi + điều kiện + kết quả kỳ vọng); cho phép tùy chọn tiền tố `TC-[MODULE]-[INDEX]:` hoặc mã nghiệp vụ (`BR-01..BR-10`) khi ánh xạ trực tiếp từ spec.

### `TEST-ORG-02` — Thiết kế dễ test (Humble Object / Functional Core)

Tách logic tính toán, kiểm tra điều kiện, parser, state transition ra khỏi lớp I/O (`PrismaService`, HTTP/Axios, React effects) để unit test chạy `< 5ms` không cần mock dây chuyền.

### `TEST-ORG-03` — Rule of Three cho Test Data & Factories

- Dùng 1–2 file -> viết `make*()` / `build*()` cục bộ trong file test (mỗi lần gọi trả về bản sao mới).
- Dùng `>= 3` file cùng phân hệ -> tách lên `client/src/test/` (như `subscriptionFactory.ts`, `query-test-utils.tsx`) hoặc `server/src/common/test-utils/`.

### `TEST-ORG-04` — Cô lập tuyệt đối (Zero Cross-Test Coupling)

- Cấm import chéo giữa các file test; cấm biến mutable dùng chung ngoài `beforeEach`/`afterEach`.
- Trong mọi test mới, khôi phục mock tường minh (`vi.restoreAllMocks()` / `jest.restoreAllMocks()`) và reset Zustand store state (`authStore`, `themeStore`, `chat.store`, `workoutSessionControlStore`) trong `beforeEach`/`afterEach` để mọi test độc lập thứ tự (giữ nguyên `client/src/test/setup.ts` để tránh ảnh hưởng 187 file test cũ).

### `TEST-ORG-05` — Bản đồ thư mục & đặt tên chuẩn cho mọi test MỚI

> **Nguyên tắc Boy-Scout:** Áp dụng cho mọi test **tạo mới**; không di chuyển hàng loạt file legacy (`client/src/lib/__tests__/`, `client/src/styles/__tests__/`, hay 4 file `*.e2e.spec.ts`/`*.integration.spec.ts` chạy in-memory trong `server/src/`) ngoài phạm vi task.

| Phân hệ | Loại test | Vị trí & đặt tên chuẩn | Lưu ý |
| :--- | :--- | :--- | :--- |
| `client/` | Unit / Component / Hook | Co-locate `*.test.{ts,tsx}` cạnh nguồn (`src/components/`, `src/pages/`, `src/hooks/`, `src/lib/`, `src/services/`, `src/stores/`, `src/utils/`) | Dùng `renderWithQueryClient` từ `@/test/query-test-utils`; giữ môi trường `jsdom` mặc định (do `src/test/setup.ts` nạp `@/lib/i18n` đọc `localStorage`). |
| `client/` | Shared Test Utils & Meta Tests | `client/src/test/*.{ts,tsx}` | Chứa `setup.ts`, `query-test-utils.tsx`, factories (`>= 3` file), meta tests (`audit-conventions`, `docs-integrity`, `pre-tool-guard`). |
| `server/` | Unit / Sociable HTTP (mock Prisma) | Co-locate `*.spec.ts` cạnh nguồn trong `server/src/` | Chạy nhanh trong `npm --prefix server test` (`maxWorkers: 2`, `512MB`). |
| `server/` | Integration / E2E chạm DB/mạng thật (tương lai) | `server/test/*.integration-spec.ts` / `server/test/*.e2e-spec.ts` kèm config Jest riêng (`maxWorkers: 1`) | **CẤM** đặt test kết nối DB/network thật vào `server/src/`. |

---

## 6. Tham Chiếu Chéo Chuyên Sâu

- Frontend Testing & Quality Assurance (chi tiết RTL, Query Priority, Roadmap 4 tầng): [client/docs/07-testing-and-quality-assurance.md](../../client/docs/07-testing-and-quality-assurance.md)
- Frontend Hard Directives & Package Policy: [client/AGENTS.md](../../client/AGENTS.md)
- Backend Contracts, Prisma Safety & Coverage Floor: [server/AGENTS.md](../../server/AGENTS.md)
- Wrapper thực thi an toàn phần cứng: [scripts/run-test-safe.ps1](../../scripts/run-test-safe.ps1)
- Chuẩn Markdown & kiểm toán tài liệu: [markdown-standards.md](./markdown-standards.md)
