# Kế hoạch Thiết kế & Triển khai: Xử lý triệt để lỗi dính chữ và inline `<Text>` trong `client/`

> **For agentic workers:** Sử dụng `subagent-driven-development` cho các nhóm file UI độc lập (Task 2, 3, 4) và `test-driven-development` cho rule AST (Task 1), kết hợp `verification-before-completion` cho Task 5. Theo dõi tiến độ bằng checkbox (`- [ ]`).

**Mục tiêu:** Sửa triệt để toàn bộ lỗi dính chữ và `<Text>` inline mất hiệu lực utility block trong `client/src/`, gia cố khoảng trắng tường minh ở các vị trí inline nhạy cảm, và bổ sung rule AST `NO_INLINE_TEXT_COLLAPSE` (`SEM-HTML-009`) vào `audit:strict` để chặn tái phát tự động (0 vi phạm mới, không thêm baseline/exempt).

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vitest, Node.js ESM (`client/scripts/audit/`).

---

## 1. Bối cảnh, Nguyên nhân gốc & Quyết định Kiến trúc

Component [`Text.tsx`](../../../client/src/components/ui/typography/Text.tsx) mặc định render thẻ `<span>` (`display: inline`, được cố định bởi [`Text.test.tsx`](../../../client/src/components/ui/typography/Text.test.tsx)).

Khi dùng `<Text>` không có `as="p"` bên trong block container (`<Box>`, `<Card>`, `<TableCell>`) hoặc `<Button>`, phát sinh 3 nhóm lỗi thực tế:
1. **Dính chữ trực tiếp (Nhóm A):** 2+ phần tử inline (`<Text>`, `<Badge>`) đứng liền kề trong JSX không có ký tự trắng (JSX loại bỏ xuống dòng và thụt lề giữa hai thẻ) nên dính liền trên cùng một dòng (ví dụ `Hết hạn hiện tại22/11/2027`).
2. **Utility block bị vô hiệu (Nhóm B):** `<Text>` inline gắn `mt-*`, `mb-*`, `my-*`, `py-*`, `truncate`, `text-center`, `text-right`, `w-full` bị trình duyệt bỏ qua trên `display: inline`, làm mất khoảng cách dọc, không cắt chữ dấu ba chấm, hoặc không căn giữa.
3. **Khoảng trắng inline dễ vỡ khi format (Nhóm C):** 2 vị trí phụ thuộc khoảng trắng cuối dòng nằm bên trong thẻ (`{t(...)} `) thay vì tách tường minh `{' '}` giữa hai thẻ inline.

### Quyết định đã chốt

| Phương án | Đánh đổi | Quyết định |
| :--- | :--- | :--- |
| **PA1: Giữ `<Text>` mặc định `as="span"`, sửa tại từng call-site + thêm rule AST `audit:strict`** | Diff nhỏ, an toàn, không phá vỡ 634 call-site hay test hiện có, chặn tái phát tự động ở CI/local. | **Đã chọn** |
| PA2: Đổi mặc định `<Text>` sang `as="p"` | Rủi ro cao trên 634 call-site, dễ tạo DOM không hợp lệ `<p>` lồng trong `<p>`, `<button>`, `<span>`. | Loại bỏ |

### Ràng buộc Toàn cục (Global Constraints)

- Giữ nguyên contract mặc định `as="span"` của [`Text.tsx`](../../../client/src/components/ui/typography/Text.tsx); không sửa `Text.tsx` hay `Text.test.tsx`.
- **HTML5 hợp lệ trong `<Button>` (`TrainerPickerStep.tsx`):** Không đặt `<Text as="p">` bên trong `<Button>` (tránh `<p>` lồng trong `<button>`). Thay vào đó thêm `flex-col items-start gap-0.5` vào `<Button>` (vốn là `inline-flex`), giữ nguyên `<Text>` mặc định (`<span>`) và bỏ `mt-0.5` thừa.
- **Xử lý lỗi phát sinh thêm ngoài danh mục ban đầu:** Khi chạy rule `NO_INLINE_TEXT_COLLAPSE` trên toàn bộ `client/src/`, mọi lỗi thật phát sinh thêm đều được sửa trực tiếp để `audit:strict` đạt 0 vi phạm mới mà không ghi baseline hay thêm exemption.
- Tuân thủ [`client/AGENTS.md`](../../../client/AGENTS.md): không dùng thẻ HTML raw cấm, giữ `.tsx` <= 250 dòng, không cài thêm package mới.
- Chạy full Vitest suite bắt buộc qua `pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory client -Command "npm test"` (không chạy 2 runner nặng song song).

---

## 2. Thiết kế Rule Chống Tái Phát (`NO_INLINE_TEXT_COLLAPSE` / `SEM-HTML-009`)

Bổ sung vào [`html-semantic.mjs`](../../../client/scripts/audit/rules/html-semantic.mjs):
- **Rule ID:** `NO_INLINE_TEXT_COLLAPSE`
- **Canonical ID / DocRef:** `SEM-HTML-009`
- **Domain:** `html-semantic`, **Severity:** `ERROR`
- **Phạm vi quét (`filter`):** `src/**/*.tsx` ngoại trừ `src/components/ui/`, `src/components/shared/`, và file test (`isTestFile`).
- **Cơ chế (`checkFile` dùng TypeScript Compiler API từ `client/node_modules`):**
  1. Xác định container không phải `flex`/`grid` (tách token class chính xác cho `flex`/`inline-flex`/`grid`/`inline-grid`, không nhầm với `flex-1`; xuyên qua `<>...</>` lên ancestor thực; nhận diện các layout primitive `Flex`, `HStack`, `VStack`, `Grid`, `Stack`, `Center`, `Wrap`, `FilterBar`, `SearchToolbar`, `SegmentedControl`, `Breadcrumb`, `TabsList`, `CardHeader`, `CardFooter`, `Button`).
  2. Báo lỗi nếu có 2 phần tử inline (`<Text>` không có `as="p"`/`block`, `<Badge>`, `<StatusBadge>`, `<Chip>`, `<span>`, `<strong>`, `<em>`, `<small>`, `<code>`, `<time>`) đứng liền kề mà không có khoảng trắng tường minh (`' '` / `{' '}`), không có horizontal margin (`ml-*`/`mr-*`/`mx-*`/`ms-*`/`me-*`), và không phải cặp responsive loại trừ nhau (`hidden` + `*:hidden`).
  3. Báo lỗi nếu `<Text>` inline (không có `as="p"`, không có `block`, không có `line-clamp-*` hay prop `clamp`) gắn utility chỉ có hiệu lực trên block (`mt-*`, `mb-*`, `my-*`, `py-*`, `truncate`, `text-center`, `text-right`, `w-full`).
  4. Hỗ trợ exemption theo dòng (`rogym-convention-exempt: NO_INLINE_TEXT_COLLAPSE [...]`) thông qua `parseExemptions(rawLines)`.

### 5 Edge Case trọng tâm bắt buộc ghim bằng Unit Test

1. **Token `flex-1` / `flex-col` bị nhận nhầm là `display: flex`:** `<Box className="flex-1 min-w-0">` là block container — vẫn phải báo lỗi dính chữ bên trong.
2. **Fragment `<>...</>` lồng trong flex/grid ancestor:** Con trực tiếp của Fragment nằm trong flex/grid container trở thành flex/grid item — không báo false-positive.
3. **Cặp `<Text>` responsive loại trừ lẫn nhau:** `sm:hidden` + `hidden sm:inline` — không báo lỗi.
4. **`line-clamp-*` trên inline `<Text>`:** `line-clamp-*` đặt `display: -webkit-box` nên `mt-*` có hiệu lực — không báo false-positive.
5. **Exemption theo dòng (`rogym-convention-exempt`):** Bỏ qua đúng dòng có comment exemption.

---

## 3. Danh mục Chi tiết Các Vị trí Cần Sửa (22 file)

### 3.1. Nhóm A — Dính chữ trực tiếp (11 file)

| File | Dòng | Cách sửa |
| :--- | :--- | :--- |
| [`RenewPackagePage.tsx`](../../../client/src/pages/member/subscription/RenewPackagePage.tsx) | 96-105 | Thêm `as="p"` cho 4 thẻ `<Text>` trong 2 hộp ngày hết hạn. |
| [`SubscriptionCheckoutPage.tsx`](../../../client/src/pages/member/subscription/SubscriptionCheckoutPage.tsx) | 102-118 | Thêm `as="p"` cho 5 thẻ `<Text>` (3 dòng tóm tắt gói + 2 dòng giá). |
| [`TrainerPickerStep.tsx`](../../../client/src/pages/member/subscription/TrainerPickerStep.tsx) | 59-69 | Thêm `flex-col items-start gap-0.5` vào `<Button>`, giữ nguyên `<Text>` (`<span>`) và bỏ `mt-0.5` thừa (đúng chuẩn HTML5). |
| [`PromotionsTable.tsx`](../../../client/src/pages/admin/promotions/PromotionsTable.tsx) | 141-150 | Thêm `as="p"` cho `<Text className="mt-1">` sau `<Badge>` trong `<TableCell>`. |
| [`MemberPromotionsCard.tsx`](../../../client/src/pages/member/components/MemberPromotionsCard.tsx) | 161-168 | Thêm `as="p"` cho 2 `<Text>` (tên chiến dịch và hạn dùng). |
| [`progress-cards.tsx`](../../../client/src/pages/member/progress/progress-cards.tsx) | 119-128, 135-145 | Thêm `as="p"` cho cả 6 `<Text>` trong 2 khối `<Box>` (ngày/mục tiêu/ghi chú và cân nặng/chiều cao/BMI). |
| [`progress-subcomponents.tsx`](../../../client/src/pages/member/progress/progress-subcomponents.tsx) | 197-222 | Thêm `as="p"` cho 6 `<Text>` trong 3 ô thống kê (bài tập, ngày, sessions). |
| [`VerifyEmailPage.tsx`](../../../client/src/pages/member/register/VerifyEmailPage.tsx) | 58-62 | Thêm `as="p"` cho cả 2 `<Text>` (subtitle và email). |
| [`WorkoutPlanList.tsx`](../../../client/src/pages/member/workout/create-session/WorkoutPlanList.tsx) | 108-111 | Thêm `as="p"` cho 2 `<Text>` (tên ngày và số bài tập). |
| [`DayDetailModal.tsx`](../../../client/src/pages/member/workout/plan/DayDetailModal.tsx) | 43-46 | Thêm `as="p"` cho 2 `<Text>` (tên bài tập `truncate` và thông số `mt-0.5`). |
| [`PlanCard.tsx`](../../../client/src/pages/member/workout/plan/PlanCard.tsx) | 195-196 | Thêm `as="p"` cho 2 `<Text>` (tên ngày và số bài tập). |

### 3.2. Nhóm B — `<Text>` inline mất hiệu lực utility block (15 vị trí)

Thêm `as="p"` cho từng `<Text>` sau để khôi phục đúng `mt-*`, `mb-*`, `py-*`, `truncate`, `text-center`:
- [`MemberPromotionsCard.tsx`](../../../client/src/pages/member/components/MemberPromotionsCard.tsx) (dòng 124: `mt-1 truncate`)
- [`PaymentAccountItem.tsx`](../../../client/src/pages/member/payment-accounts/PaymentAccountItem.tsx) (dòng 55: `mt-0.5`)
- [`progress-cards.tsx`](../../../client/src/pages/member/progress/progress-cards.tsx) (dòng 84: `py-8 text-center`)
- [`progress-subcomponents.tsx`](../../../client/src/pages/member/progress/progress-subcomponents.tsx) (dòng 159: `mt-1`)
- [`ActiveSubPaymentPreview.tsx`](../../../client/src/pages/member/subscription/active-sub/ActiveSubPaymentPreview.tsx) (dòng 40: `py-4 text-center`)
- [`PaymentCheckoutPanel.tsx`](../../../client/src/pages/member/subscription/PaymentCheckoutPanel.tsx) (dòng 111: `mb-3`)
- [`PaymentPackageCard.tsx`](../../../client/src/pages/member/subscription/PaymentPackageCard.tsx) (dòng 48: `mb-1`)
- [`RestSegmentDisplay.tsx`](../../../client/src/pages/member/workout/create-session/RestSegmentDisplay.tsx) (dòng 120: `mt-1`)
- [`SessionConfigModal.tsx`](../../../client/src/pages/member/workout/create-session/SessionConfigModal.tsx) (dòng 94: `mb-5`)
- [`WorkoutPlanList.tsx`](../../../client/src/pages/member/workout/create-session/WorkoutPlanList.tsx) (dòng 58: `mt-1`)
- [`DayDetailModal.tsx`](../../../client/src/pages/member/workout/plan/DayDetailModal.tsx) (dòng 25: `mb-4`)
- [`PlanCard.tsx`](../../../client/src/pages/member/workout/plan/PlanCard.tsx) (dòng 87: `mt-1`)
- [`SavedPlanCard.tsx`](../../../client/src/pages/member/workout/plan/SavedPlanCard.tsx) (dòng 87: `mt-1`)
- [`plan-builder-floating-bar.tsx`](../../../client/src/pages/member/workout/plan-builder-floating-bar.tsx) (dòng 110: `mt-2`)
- [`plan-builder-suggested.tsx`](../../../client/src/pages/member/workout/plan-builder-suggested.tsx) (dòng 106: `mb-2`)

### 3.3. Nhóm C — Gia cố khoảng trắng inline tường minh (2 file)

- [`OwnerAlertsSection.tsx`](../../../client/src/pages/owner/dashboard/OwnerAlertsSection.tsx) (dòng 25-27): đặt `{' '}` tường minh giữa `</strong>` và hai `<Text>`.
- [`RenewalReviewStep.tsx`](../../../client/src/pages/staff/renewal/RenewalReviewStep.tsx) (dòng 143): đặt `{' '}` tường minh giữa hai `<Text as="span">`.

---

## 4. Kế hoạch Triển khai Từng Bước

### Task 1: Thêm rule AST `NO_INLINE_TEXT_COLLAPSE` (`SEM-HTML-009`) theo TDD

**Skills & Subagents:** `test-driven-development` (thực thi trực tiếp tại phiên chính).

**Files:**
- Modify: [`client/scripts/audit/rules/html-semantic.mjs`](../../../client/scripts/audit/rules/html-semantic.mjs)
- Test: [`client/scripts/audit/__tests__/rules.test.mjs`](../../../client/scripts/audit/__tests__/rules.test.mjs)

- [ ] **Step 1 (RED):** Cập nhật tổng số rule đăng ký từ `72` lên `73` trong `client/scripts/audit/__tests__/rules.test.mjs` và thêm `describe('NO_INLINE_TEXT_COLLAPSE (SEM-HTML-009)')` phủ đủ 7 test case (2 positive + 5 edge case negative/exempt).
- [ ] **Step 2 (Verify RED):** Chạy `npx --prefix client vitest run scripts/audit/__tests__/rules.test.mjs` và xác nhận FAIL đúng lý do thiếu rule.
- [ ] **Step 3 (GREEN):** Cài đặt `NO_INLINE_TEXT_COLLAPSE` dùng TypeScript Compiler API trong `client/scripts/audit/rules/html-semantic.mjs`.
- [ ] **Step 4 (Verify GREEN):** Chạy lại `npx --prefix client vitest run scripts/audit/__tests__/rules.test.mjs` và xác nhận PASS toàn bộ.
- [ ] **Step 5 (Scan toàn bộ `client/src`):** Chạy `node client/scripts/audit/cli.mjs --rule=NO_INLINE_TEXT_COLLAPSE` để đối chiếu danh sách lỗi thực tế; loại bỏ false-positive (nếu có, kèm unit test bổ sung) và ghi nhận mọi lỗi thật phát sinh thêm để sửa ở Task 2–4.

---

### Task 2: Sửa nhóm Subscription & Payment (6 file)

**Skills & Subagents:** `rogym-frontend-conventions` — chạy song song với Task 3 và Task 4 bằng subagent `flash`.

**Files:**
- [`client/src/pages/member/subscription/RenewPackagePage.tsx`](../../../client/src/pages/member/subscription/RenewPackagePage.tsx)
- [`client/src/pages/member/subscription/SubscriptionCheckoutPage.tsx`](../../../client/src/pages/member/subscription/SubscriptionCheckoutPage.tsx)
- [`client/src/pages/member/subscription/TrainerPickerStep.tsx`](../../../client/src/pages/member/subscription/TrainerPickerStep.tsx)
- [`client/src/pages/member/subscription/PaymentCheckoutPanel.tsx`](../../../client/src/pages/member/subscription/PaymentCheckoutPanel.tsx)
- [`client/src/pages/member/subscription/PaymentPackageCard.tsx`](../../../client/src/pages/member/subscription/PaymentPackageCard.tsx)
- [`client/src/pages/member/subscription/active-sub/ActiveSubPaymentPreview.tsx`](../../../client/src/pages/member/subscription/active-sub/ActiveSubPaymentPreview.tsx)

- [ ] **Step 1:** Áp dụng đúng thay đổi ở mục 3.1 và 3.2 (lưu ý `TrainerPickerStep.tsx` chỉ thêm `flex-col items-start gap-0.5` vào `<Button>`, giữ `<Text>` là `<span>` và bỏ `mt-0.5`).
- [ ] **Step 2:** Xác minh:
  ```bash
  node client/scripts/audit/cli.mjs --rule=NO_INLINE_TEXT_COLLAPSE --path=src/pages/member/subscription
  npx --prefix client vitest run src/pages/member/subscription/SubscriptionCheckoutPage.test.tsx
  ```

---

### Task 3: Sửa nhóm Workout & Plan Builder (8 file)

**Skills & Subagents:** `rogym-frontend-conventions` — chạy song song với Task 2 và Task 4 bằng subagent `flash`.

**Files:**
- [`client/src/pages/member/workout/create-session/RestSegmentDisplay.tsx`](../../../client/src/pages/member/workout/create-session/RestSegmentDisplay.tsx)
- [`client/src/pages/member/workout/create-session/SessionConfigModal.tsx`](../../../client/src/pages/member/workout/create-session/SessionConfigModal.tsx)
- [`client/src/pages/member/workout/create-session/WorkoutPlanList.tsx`](../../../client/src/pages/member/workout/create-session/WorkoutPlanList.tsx)
- [`client/src/pages/member/workout/plan/DayDetailModal.tsx`](../../../client/src/pages/member/workout/plan/DayDetailModal.tsx)
- [`client/src/pages/member/workout/plan/PlanCard.tsx`](../../../client/src/pages/member/workout/plan/PlanCard.tsx)
- [`client/src/pages/member/workout/plan/SavedPlanCard.tsx`](../../../client/src/pages/member/workout/plan/SavedPlanCard.tsx)
- [`client/src/pages/member/workout/plan-builder-floating-bar.tsx`](../../../client/src/pages/member/workout/plan-builder-floating-bar.tsx)
- [`client/src/pages/member/workout/plan-builder-suggested.tsx`](../../../client/src/pages/member/workout/plan-builder-suggested.tsx)

- [ ] **Step 1:** Thêm `as="p"` cho toàn bộ 11 `<Text>` trong 8 file theo mục 3.1 và 3.2.
- [ ] **Step 2:** Xác minh:
  ```bash
  node client/scripts/audit/cli.mjs --rule=NO_INLINE_TEXT_COLLAPSE --path=src/pages/member/workout
  npx --prefix client vitest run src/pages/member/workout/PlanBuilderPage.test.tsx
  ```

---

### Task 4: Sửa nhóm Progress, Promotions, Account, Admin, Owner & Staff (8 file + lỗi phát sinh thêm nếu có)

**Skills & Subagents:** `rogym-frontend-conventions` — chạy song song với Task 2 và Task 3 bằng subagent `flash`.

**Files:**
- [`client/src/pages/member/progress/progress-cards.tsx`](../../../client/src/pages/member/progress/progress-cards.tsx)
- [`client/src/pages/member/progress/progress-subcomponents.tsx`](../../../client/src/pages/member/progress/progress-subcomponents.tsx)
- [`client/src/pages/member/components/MemberPromotionsCard.tsx`](../../../client/src/pages/member/components/MemberPromotionsCard.tsx)
- [`client/src/pages/member/payment-accounts/PaymentAccountItem.tsx`](../../../client/src/pages/member/payment-accounts/PaymentAccountItem.tsx)
- [`client/src/pages/member/register/VerifyEmailPage.tsx`](../../../client/src/pages/member/register/VerifyEmailPage.tsx)
- [`client/src/pages/admin/promotions/PromotionsTable.tsx`](../../../client/src/pages/admin/promotions/PromotionsTable.tsx)
- [`client/src/pages/owner/dashboard/OwnerAlertsSection.tsx`](../../../client/src/pages/owner/dashboard/OwnerAlertsSection.tsx)
- [`client/src/pages/staff/renewal/RenewalReviewStep.tsx`](../../../client/src/pages/staff/renewal/RenewalReviewStep.tsx)

- [ ] **Step 1:** Sửa 6 file Nhóm A + B và gia cố `{' '}` tường minh cho 2 file Nhóm C theo mục 3.1–3.3.
- [ ] **Step 2:** Sửa thêm mọi lỗi thật phát hiện từ Task 1 Step 5 (nếu có ngoài 22 file trên).
- [ ] **Step 3:** Xác minh:
  ```bash
  node client/scripts/audit/cli.mjs --rule=NO_INLINE_TEXT_COLLAPSE
  npx --prefix client vitest run src/pages/member/progress/ProgressPage.test.tsx src/pages/member/components/MemberPromotionsCard.test.tsx src/pages/member/PaymentAccountsPage.test.tsx
  ```

---

### Task 5: Nghiệm thu Toàn diện (Verification Gate)

**Skills & Subagents:** `verification-before-completion`.

- [ ] **Step 1:** Chạy các cổng kiểm tra tĩnh:
  ```bash
  npm --prefix client run verify:docs
  npm --prefix client run audit:strict
  npm --prefix client run type-check
  ```
- [ ] **Step 2:** Chạy full Vitest suite qua wrapper an toàn phần cứng:
  ```bash
  pwsh -NoProfile -File scripts/run-test-safe.ps1 -WorkingDirectory client -Command "npm test"
  ```
- [ ] **Step 3:** Rà soát `git status -s` và `git diff --stat` để đảm bảo diff gọn, đúng phạm vi, không sót file thừa.
