# Kế Hoạch Khắc Phục & Dọn Dẹp Toàn Diện Frontend (`client/`) — Lộ Trình 7 Waves (Wave 0 → Wave 5)

> **Phạm vi:** Toàn bộ `client/src/` và các tệp cấu hình/tài liệu liên quan trong `client/`  
> **Cơ sở kiểm toán thực tế:** Quét trực tiếp `audit-conventions.mjs --format=json` & `npm --prefix client run lint` (0 `ERROR`, 1.603 `WARN` static audit; 4 `ERROR`, 17 `WARN` ESLint; 18+ chuỗi i18n hardcode trên production; 13 tệp `pages/dev/` + 9 tệp dead code)  
> **Nguyên tắc tối thượng:** Mọi thay đổi tuân thủ nghiêm ngặt `client/AGENTS.md` (Section 1–4), `client/FRONTEND_CONVENTIONS.md`, và không sử dụng thư viện ngoài danh sách `[Active]` trong `client/package.json`.

---

## 1. Goal Description & Trạng Thái Mục Tiêu

Kế hoạch này dọn dẹp triệt để mã thừa/trang dev không cần thiết và khắc phục **100% vi phạm** từ rủi ro cao nhất đến thấp nhất, đồng thời đặt **Wave 4 (Tách file > 250 dòng)** chạy **trước Wave 5 (Semantic HTML)** để tránh sửa thẻ `<div>`/`<span>` hai lần trên các file monolith 500–1.085 dòng.

| Cổng Kiểm Toán                                           |   Hiện Tại (Live Scan)    | Sau Wave 0 (Cleanup)  |               Mục Tiêu Cuối (Sau Wave 5)                |
| :------------------------------------------------------- | :-----------------------: | :-------------------: | :-----------------------------------------------------: |
| **TypeScript (`type-check`)**                            |        `0 errors`         |      `0 errors`       |                       `0 errors`                        |
| **ESLint (`npm run lint`)**                              |   `4 errors / 17 warns`   | `4 errors / 17 warns` |                **`0 errors / 0 warns`**                 |
| **Static Audit `ERROR`**                                 |            `0`            |          `0`          |                         **`0`**                         |
| **Static Audit `WARN` (Kiến trúc/A11y/State/UI)**        |           `338`           | `336` (-2 `layouts/`) |                         **`0`**                         |
| **Static Audit `WARN` (`NO_NONSEMANTIC_TAGS`)**          |          `1.265`          |        `1.265`        | **`0`** (Semantic HTML + exempt hợp lệ có hạn `until:`) |
| **Hardcoded i18n (`pages/dev/` + Production)**           |   `223 dev + 18+ prod`    |  `0 dev + 18+ prod`   |               **`0`** (100% `vi` & `ja`)                |
| **Dead Code (`pages/dev/`, `layouts/`, `feature-flag`)** |        `22 files`         |     **`0 files`**     |                      **`0 files`**                      |
| **Unit Tests (`vitest run`)**                            | `179 files / 1.132 tests` |       Xanh 100%       |        **Xanh 100% + Test mới cho P0 & Wave 1**         |

```mermaid
flowchart LR
    W0["Wave 0: Cleanup<br/>Xóa pages/dev 13 files<br/>Xóa layouts & feature-flag"]
    P0["Wave P0: Critical<br/>ESLint 0E/0W + 4 useEffect fetch<br/>Logout rule + QueryKey + TZ"]
    W1["Wave 1: API & i18n<br/>53 AbortSignal 19 services<br/>21 Derived State + Prod i18n"]
    W2["Wave 2: Forms & A11y<br/>95 FORMS_LABEL_ASSOC<br/>3 Click + SVG + Portal + Keys"]
    W3["Wave 3: Styling & UI<br/>20 Button + 3 Palette + 18 Style<br/>57 Dimensions + 26 Layout/Border"]
    W4["Wave 4: Modularity<br/>Tách đủ 26/26 file > 250L<br/>4 sub-batches co-location"]
    W5["Wave 5: Semantic HTML<br/>1.265 NO_NONSEMANTIC_TAGS -> 0<br/>5 sub-batches theo phân hệ"]

    W0 --> P0 --> W1 --> W2 --> W3 --> W4 --> W5
```

---

## 2. User Review Required (Các Quyết Định Đã Chốt)

> [!IMPORTANT]
> **4 Quyết Định Kiến Trúc Đã Thống Nhất Qua Phỏng Vấn `/grill-me`:**
>
> 1. **Wave 0 (Cleanup Scope):** Xóa toàn bộ `client/src/pages/dev/` (gồm cả `DesignSystemShowcasePage` + `showcase/` và `LineMockInboxPage` + 2 routes `/dev/ui-showcase`, `/dev/line-mock`), xóa toàn bộ dead code production (`client/src/components/layouts/` và `client/src/stores/feature-flag.store.ts` + test), đồng bộ lại docs/scripts liên quan. **Giữ nguyên** bộ scripts audit/verify chính.
> 2. **Wave 1 (`AbortSignal` Signature Contract):** Chuẩn hóa **toàn bộ 53 hàm `GET` trên 19 services** nhận **1 tham số object duy nhất** `({ ..., signal } = {})` (hoặc `({ id, signal })` với hàm cần ID bắt buộc) và refactor đồng bộ mọi call-sites (`hooks/queries/*`, pages, components) + unit tests.
> 3. **Wave 4 (`FILE_SIZE_LIMIT`):** Tách đủ **26/26 file > 250 dòng** về ≤ 250 dòng theo mô hình co-location (`<feature>/...`).
> 4. **Wave 5 (`NO_NONSEMANTIC_TAGS`) & Kiểm Thử:** Đưa `NO_NONSEMANTIC_TAGS` về **0 warnings** toàn dự án qua 5 sub-batches (ưu tiên thẻ HTML5 ngữ nghĩa / UI Primitives; chỉ gắn `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do] until: 2026-12-31 */}` cho wrapper flex/grid thuần túy hoặc thư viện thứ 3 như Recharts/Radix). **Bắt buộc viết thêm unit test mới** cho mọi logic hành vi bị sửa (Wave P0 `useEffect` → `useQuery`, Wave 1 `AbortSignal` forwarding & derived state).

> [!IMPORTANT]
> **Quyết Định Triển Khai & Nghiệm Thu Đã Thống Nhất (Phiên `/grill-me` Thực Thi):**
>
> 5. **Phạm vi thực thi:** Triển khai đủ toàn bộ **7 Waves** (`Wave 0 → Wave P0 → Wave 1 → Wave 2 → Wave 3 → Wave 4 [4 sub-batches] → Wave 5 [5 sub-batches]`).
> 6. **Nhịp thực thi & Quản lý ngữ cảnh:**
>    - Chạy **liền mạch** qua các Wave không dừng chờ giữa chừng (chỉ dừng khi gặp vướng mắc hoặc sau khi hoàn tất toàn bộ 7 Waves).
>    - Chỉ nạp tệp cần thiết cho bước hiện tại, cô lập các phần việc tách rời qua subagent khi phù hợp, bỏ qua log nhiễu, và duy trì tóm tắt trạng thái `[Mục tiêu] - [Đã xong] - [Đang làm] - [Vướng mắc]` cuối mỗi Wave.
> 7. **Cổng kiểm duyệt UI/UX bằng Screenshot (`client/src/pages/`):**
>    - Khởi chạy đồng thời cả **server + client local**, đăng nhập bằng bộ tài khoản test đã chuẩn bị trong [`MOCK_DATA.md`](../../MOCK_DATA.md).
>    - **Nhịp chụp theo mốc tác động UI:** Wave P0 & Wave 1 chụp các trang thay đổi data/i18n cốt lõi; từ **Wave 2, Wave 3, Wave 4, Wave 5** chụp đủ **screenshot toàn màn hình (full-page)** cho mọi trang bị sửa ở cuối mỗi Wave/sub-batch:
>      - **Desktop (`1440×900`):** Bắt buộc cho **mọi trang** bị sửa truy cập trực tiếp được sau khi đăng nhập.
>      - **Mobile (`375×812`):** Bổ sung bắt buộc cho các trang mobile-first / responsive trọng điểm (`Home`, `Auth`, `LIFF`, `Member`, `RevenuePage`).
>    - **Trang cần ngữ cảnh động:** Nhóm trang yêu cầu ID động, token URL hoặc LINE LIFF (`StudentDetailPage`, `UserDetailPage`, `WorkoutSessionPage`, `NewPasswordPage`, `LiffEntryPage`...) được kiểm chứng qua unit test & DOM audit.
>    - **Xử lý sự cố môi trường:** Nếu `server` local hoặc tài khoản trong `MOCK_DATA.md` lỗi khi chụp screenshot, dừng báo ngay để người dùng khắc phục (không tự ý mock/bypass login).
>    - Chỉ xác nhận hoàn thành trang khi **không phát hiện bất kỳ vi phạm UI/UX nào** trên ảnh chụp; nếu có lỗi phải khắc phục và chụp lại ngay.
> 8. **Git Workflow & Baseline Ratchet:**
>    - Tự động tạo **git commit độc lập** cho từng Wave (và từng sub-batch ở Wave 4 & Wave 5) ngay trên nhánh `feat/tailwind-v4` sau khi pass đủ 6 cổng kiểm tra và chạy `audit:update-baseline`.
>    - Giữ nguyên, không stage hay chỉnh sửa các file đang có sẵn trên working tree ngoài phạm vi Wave.
> 9. **Chính Sách Refactor Wave 4 & Wave 5:**
>    - **Wave 4 (`_authui.tsx` & Test):** Giữ `_authui.tsx` làm barrel re-export mỏng (≤ 30 dòng) từ `AuthShell` & `AuthFormPrimitives`; giữ nguyên test cấp Page hiện có và chỉ bổ sung test mới khi tách custom hook có logic phức tạp.
>    - **Wave 5 (`NO_NONSEMANTIC_TAGS`):** Ưu tiên đổi sang thẻ HTML5 ngữ nghĩa và UI Primitives có sẵn (`Card`, `Flex`, `Grid`, `Box`, `Text`, `Heading`, `Badge`); chỉ gắn `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS ... until: 2026-12-31 */}` cho container thư viện thứ 3 (Recharts, Radix, VirtualDataTable) hoặc layout đặc thù — giữ tỷ lệ exempt tối thiểu (< 15%).

> [!WARNING]
> **Nguyên Tắc Ratchet & Cô Lập Rủi Ro:**
>
> - Mỗi Wave (và mỗi sub-batch ở Wave 4, Wave 5) phải là một **PR/commit độc lập**, pass đủ 6 cổng kiểm tra ở Section 4 rồi mới chạy `npm --prefix client run audit:update-baseline`.
> - Baseline **chỉ được phép giảm**, tuyệt đối không tăng bất kỳ rule nào.
> - Sau khi xóa `pages/dev/` và `feature-flag.store.ts` ở Wave 0, **bắt buộc** chạy `npm --prefix client run verify:docs` để đảm bảo không còn broken markdown links.

---

## 3. Proposed Changes (Chi Tiết Từng Wave)

---

### Wave 0 — Cleanup: Dọn Dẹp `pages/dev/` & Dead Code Production

**Mục tiêu:** Loại bỏ toàn bộ trang dev nội bộ, route `/dev/*` và mã chết (0 lượt import production), làm sạch codebase trước khi sửa lỗi.

#### `[DELETE]` Thư mục `client/src/pages/dev/` (13 files)

- `client/src/pages/dev/DesignSystemShowcasePage.tsx`
- `client/src/pages/dev/LineMockInboxPage.tsx`
- `client/src/pages/dev/LineMockInboxPage.test.tsx`
- `client/src/pages/dev/showcase/components/ComponentPlaygroundCard.tsx`
- `client/src/pages/dev/showcase/components/QuickComponentFinder.tsx`
- `client/src/pages/dev/showcase/components/QuickComponentFinder.test.tsx`
- `client/src/pages/dev/showcase/mock-data/showcaseData.ts`
- `client/src/pages/dev/showcase/sections/ButtonsShowcase.tsx`
- `client/src/pages/dev/showcase/sections/DataDisplayShowcase.tsx`
- `client/src/pages/dev/showcase/sections/FeedbackShowcase.tsx`
- `client/src/pages/dev/showcase/sections/FormsShowcase.tsx`
- `client/src/pages/dev/showcase/sections/GymDomainFlowsShowcase.tsx`
- `client/src/pages/dev/showcase/sections/NavigationShowcase.tsx`
- `client/src/pages/dev/showcase/sections/OverlaysShowcase.tsx`

#### `[DELETE]` Dead Code Production (9 files — 0 lượt import ngoài test)

- Thư mục `client/src/components/layouts/` (7 files): `AnalyticsPanel.tsx`, `AnalyticsPanel.test.tsx`, `DashboardGrid.tsx`, `DashboardGrid.test.tsx`, `SplitPane.tsx`, `SplitPane.test.tsx`, `index.ts`. _(Tự động xóa luôn 2 cảnh báo `NO_PADDING_OVERFLOW_DRIFT` tại `AnalyticsPanel.tsx:106` và `SplitPane.tsx:79`.)_
- `client/src/stores/feature-flag.store.ts` & `client/src/stores/feature-flag.store.test.ts` (2 files).

#### `[MODIFY]` Cập nhật Routes, Scripts & Docs tham chiếu

1. **`client/src/routes/public.routes.tsx`**:
   - Xóa import `isLiffMockEnabled` (dòng 3), `LineMockInboxPage` (dòng 14–16), `DesignSystemShowcasePage` (dòng 19–21).
   - Xóa 2 `<Route>` `/dev/ui-showcase` và `/dev/line-mock` (dòng 34–35).
   - _(Lưu ý: Giữ nguyên `client/src/lib/liff.ts` và `client/src/services/api.ts` vì `isLiffMockEnabled` vẫn phục vụ mock LIFF SDK trong chế độ `dev:liff-mock` và test `@line/liff-mock`.)_
2. **`client/scripts/audit/measure-styles.mjs`**:
   - Xóa mapping `['src/pages/dev/', 'pages/dev']` (dòng 135), `'pages/dev'` (dòng 324), nhánh `if (modName === 'pages/dev')` (dòng 355), và cập nhật ghi chú dòng 361.
3. **`client/scripts/audit/rules/state.mjs`**:
   - Xóa ngoại lệ thừa `!rel.endsWith('feature-flag.store.ts')` tại dòng 79.
4. **`client/src/stores/README.md`** & **`client/src/components/README.md`**:
   - Gỡ các mục liệt kê `feature-flag.store.ts` (dòng 85, 253, 273 trong `stores/README.md`) và `components/layouts/` (nếu có trong `components/README.md` hoặc `client/docs/`) để `verify:docs` pass 100%.

**Cổng nghiệm thu Wave 0:** Không còn bất kỳ tham chiếu nào tới `pages/dev`, `ui-showcase`, `line-mock`, `components/layouts`, `feature-flag.store`; `type-check`, `test`, `verify:docs`, `audit:strict` pass; `NO_PADDING_OVERFLOW_DRIFT` giảm từ 14 → 12.

---

### Wave P0 — Critical: ESLint Zero-Error/Zero-Warning, `useEffect` Fetch, Logout Rule, QueryKey & Timezone

**Mục tiêu:** Đưa `npm --prefix client run lint` từ `4 errors, 17 warnings` về **`0 errors, 0 warnings`**, triệt tiêu 100% lỗi nhóm P0 (State/Security/Timezone/Tree-shaking).

#### 1. ESLint `no-explicit-any` (4 Errors) + Static Audit `NO_TS_ANY` (1 Warn)

- **`client/src/components/trainer/session-detail-modal/SessionDetailModal.tsx:146`**:
  - Hiện tại: `t: (k, opt) => t(k as any, opt as any)`
  - Khắc phục: Định nghĩa chữ ký `t` trong `resolveModalParts` khớp `TFunction<'trainer'>` (hoặc truyền thẳng `t` từ `useTranslation('trainer')` mà không bọc lambda `as any`).
- **`client/src/pages/trainer/DashboardPage.test.tsx:38, 42`**:
  - Hiện tại: `mockResolvedValue({ data: [], meta: ... } as any)`
  - Khắc phục: Gõ kiểu chuẩn theo `Awaited<ReturnType<typeof memberService.list>>` và `Awaited<ReturnType<typeof trainingSessionService.getSessions>>` (bổ sung đầy đủ trường `total`, `page`, `pageSize` đúng contract thực tế).

#### 2. ESLint `react-hooks/exhaustive-deps` (2 Warnings)

- **`client/src/pages/trainer/dashboard/useTrainerDashboard.ts:52-53`**:
  - Khắc phục: Bọc `const students = useMemo(() => studentsQuery.data?.data ?? [], [studentsQuery.data?.data])` và `const sessions = useMemo(() => sessionsQuery.data?.data ?? [], [sessionsQuery.data?.data])` (hoặc đưa fallback vào trong `useMemo` tại dòng 143).

#### 3. ESLint `react-refresh/only-export-components` (15 Warnings trên 6 files)

Tách toàn bộ non-component exports (variants, constants, helper functions, hooks) sang file `.ts` đồng vị và cập nhật import callers:
| File hiện tại | Số warns | File tách mới (`[NEW]`) | Thành phần tách ra |
| :--- | :---: | :--- | :--- |
| `src/components/ui/data-display/Accordion.tsx:198-199` | 2 | `accordion-variants.ts` | CVA variants / helper exports không phải component |
| `src/components/ui/forms/RadioGroup.tsx:17` | 1 | `radio-group-variants.ts` | `radioGroupVariants` / constants |
| `src/components/ui/forms/date-picker-utils.tsx:10..111` | 9 | `date-picker-helpers.ts` | 9 pure helper functions/constants (giữ lại phần JSX component trong `.tsx` hoặc đổi tên nếu thuần TS) |
| `src/components/ui/navigation/Tabs.tsx:174` | 1 | `tabs-variants.ts` | `tabsVariants` / non-component export |
| `src/pages/member/workout/create-session/WorkoutSegmentViews.tsx:16` | 1 | `workout-segment-helpers.ts` | Helper/constant export tại dòng 16 |
| `src/pages/member/workout/workout-session-subcomponents.tsx:20` | 1 | `workout-session-helpers.ts` | Helper/constant export tại dòng 20 |

#### 4. `NO_EFFECT_FETCH` (4 Warnings trên 3 files) + Unit Tests Mới

Chuyển toàn bộ `useEffect` gọi service sang TanStack Query v5 với `@/lib/query-keys`:

- **`client/src/pages/owner/DashboardPage.tsx:161-179`**:
  - Thay `useEffect` + `Promise.all` (5 calls: `memberService.list`, `feedbackService.list`, `packageService.list`, `facilityService.listEquipment` broken & repairing) bằng `useQuery` (hoặc `useQueries`) với key thuộc `queryKeys.owner` / các domain tương ứng. Xóa 6 `useState` dư thừa (`memberTotal`, `openFeedbacks`, `openFeedbackCount`, `totalPackages`, `equipmentBroken`, `equipmentRepairing`, `loading`, `error`).
  - **`[NEW]` Test**: `client/src/pages/owner/DashboardPage.test.tsx` kiểm tra trạng thái loading, hiển thị số liệu tổng hợp, và error state khi API lỗi.
- **`client/src/pages/staff/DashboardPage.tsx:223-242`**:
  - Thay `useEffect` + `Promise.all` (4 calls: `staffService.getMe`, `attendanceService.getAttendance`, `feedbackService.list`, `memberService.list`) bằng `useQuery` (cùng key theo `today` từ `todayInput()`). Đồng thời thay chuỗi lỗi hardcode `'Không thể tải tổng quan.'` bằng `t(...)`.
  - **`[NEW]` Test**: `client/src/pages/staff/DashboardPage.test.tsx` kiểm tra tải dữ liệu dashboard và hiển thị lỗi qua `PageErrorState`.
- **`client/src/pages/staff/equipment/EquipmentPage.tsx:46-48`**:
  - Thay `useEffect(() => { facilityService.listRooms().then(setRooms)... })` bằng `useQuery({ queryKey: queryKeys.facility.rooms(), queryFn: ... })`.
  - **`[NEW]` Test**: `client/src/pages/staff/equipment/EquipmentPage.test.tsx` kiểm tra load danh sách phòng & thiết bị qua QueryClient.

#### 5. `NO_UNREGISTERED_LOGOUT_CLEANUP` (3 False Positives trên `stores/chat-slices/*`)

- **Phân tích nguyên nhân gốc:** `client/src/stores/chat.store.ts:24-26` **đã đăng ký** `onLogout(() => { useChatStore.getState().clear() })`. Rule `NO_UNREGISTERED_LOGOUT_CLEANUP` trong `client/scripts/audit/rules/state.mjs:74-80` quét từng tệp `.ts` trong `src/stores/` nên báo nhầm 3 tệp slice/types (`chat.types.ts`, `messages.slice.ts`, `socket.slice.ts`).
- **Khắc phục:** Cập nhật `filter` của `NO_UNREGISTERED_LOGOUT_CLEANUP` trong `client/scripts/audit/rules/state.mjs` bỏ qua tệp kiểu và slice con (`!rel.endsWith('.types.ts') && !rel.endsWith('.slice.ts')`), đồng thời bổ sung test case vào `client/scripts/audit/__tests__/rules.test.mjs` xác nhận `*.store.ts` thiếu `onLogout` vẫn bị bắt còn `*.slice.ts`/`*.types.ts` không bị báo nhầm.

#### 6. Raw `queryKey` (1), `NO_UNLOCKED_TIMEZONE` (1), `NO_BARREL_IMPORT_UTILS` (1)

- **`client/src/lib/query-keys.ts`** & **`client/src/hooks/queries/useExerciseMetadataQuery.ts:13`**:
  - Bổ sung `metadata: () => ['workouts', 'metadata'] as const` vào `queryKeys.workouts` trong `lib/query-keys.ts`.
  - Sửa `useExerciseMetadataQuery.ts:13` dùng `queryKey: queryKeys.workouts.metadata()`.
- **`client/src/pages/staff/members/MemberRegisterPage.tsx:172`**:
  - Thay `max={new Date().toISOString().split('T')[0]}` bằng `max={toDateInput()}` từ `@/utils/date`.
- **`client/src/utils/cn.ts:1`**:
  - Hiện tại re-export `export { cn } from './utils'` (kích hoạt `NO_BARREL_IMPORT_UTILS`).
  - Khắc phục: Cài đặt trực tiếp `export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }` trong `utils/cn.ts`, và trong `utils/utils.ts` re-export ngược lại từ `./cn` (nếu cần) hoặc giữ duy nhất 1 nguồn tại `utils/cn.ts`.
- **Ghi chú xác minh `ChatImageModal.tsx:21-22`:** `const response = await fetch(imageUrl); const blob = await response.blob()` là phụ thuộc tuần tự bắt buộc (`blob()` cần `response`), **không phải waterfall bug** — không cần sửa thành `Promise.all`.

**Cổng nghiệm thu Wave P0:** `npm --prefix client run lint` đạt **0 errors, 0 warnings**; `NO_TS_ANY`, `NO_EFFECT_FETCH`, `NO_UNREGISTERED_LOGOUT_CLEANUP`, `NO_UNLOCKED_TIMEZONE`, `NO_BARREL_IMPORT_UTILS` = **0**.

---

### Wave 1 — API Resilience (`AbortSignal`), Derived State & Production i18n

**Mục tiêu:** 100% GET services chuẩn hóa 1 tham số object `({ ..., signal })`, xóa sạch 21 cảnh báo `NO_EFFECT_DERIVED_STATE`, và đưa 100% chuỗi tiếng Việt cứng trên Production Pages vào `vi` & `ja` locales.

#### 1A. `NO_BYPASS_ABORT_SIGNAL` (53 vị trí trên 19 services)

**Hợp đồng chữ ký thống nhất (Single-Object Options Contract):**

```ts
// Quy ước chuẩn cho mọi hàm GET trong client/src/services/*.service.ts:
export interface GetByIdOptions {
  id: string
  signal?: AbortSignal
}

// Hàm không có tham số bắt buộc:
async list({ page, pageSize, search, signal }: ListParams & { signal?: AbortSignal } = {}) {
  const res = await api.get<ApiResponse<Item[]>>('/endpoint', {
    params: { page, pageSize, search },
    signal,
  })
  return res.data.data
}

// Hàm có ID bắt buộc:
async getById({ id, signal }: { id: string; signal?: AbortSignal }) {
  const res = await api.get<ApiResponse<Item>>(`/endpoint/${id}`, { signal })
  return res.data.data
}

// Trong TanStack Query hook:
useQuery({
  queryKey: queryKeys.domain.detail(id),
  queryFn: ({ signal }) => domainService.getById({ id, signal }),
})
```

**Danh sách đầy đủ 19 service files (53 vị trí):**

|  #  | Service File (`client/src/services/...`) | Số hàm | Các dòng vi phạm chính xác                 |
| :-: | :--------------------------------------- | :----: | :----------------------------------------- |
|  1  | `workout.service.ts`                     |   10   | `38, 43, 48, 53, 72, 84, 89, 94, 180, 195` |
|  2  | `report.service.ts`                      |   7    | `15, 22, 29, 36, 48, 58, 72`               |
|  3  | `member.service.ts`                      |   5    | `40, 47, 63, 83, 91`                       |
|  4  | `facility.service.ts`                    |   4    | `14, 39, 77, 102`                          |
|  5  | `staff.service.ts`                       |   4    | `15, 56, 74, 96`                           |
|  6  | `feedback.service.ts`                    |   3    | `19, 30, 35`                               |
|  7  | `notification.service.ts`                |   3    | `11, 16, 23`                               |
|  8  | `rbac.service.ts`                        |   3    | `17, 34, 72`                               |
|  9  | `training-session.service.ts`            |   3    | `35, 93, 100`                              |
| 10  | `package.service.ts`                     |   2    | `13, 18`                                   |
| 11  | `attendance.service.ts`                  |   1    | `53`                                       |
| 12  | `auth.service.ts`                        |   1    | `41`                                       |
| 13  | `member-progress.service.ts`             |   1    | `15`                                       |
| 14  | `owner.service.ts`                       |   1    | `6`                                        |
| 15  | `payment.service.ts`                     |   1    | `17`                                       |
| 16  | `paymentAccount.service.ts`              |   1    | `6`                                        |
| 17  | `staffAttendance.service.ts`             |   1    | `20`                                       |
| 18  | `subscription.service.ts`                |   1    | `66`                                       |
| 19  | `trainer.service.ts`                     |   1    | `6`                                        |

- **Đồng bộ call-sites & tests:** Cập nhật toàn bộ custom hooks trong `client/src/hooks/queries/*.ts`, các trang gọi trực tiếp service (nếu còn), và toàn bộ file `*.service.test.ts` / `*.test.tsx` theo chữ ký object mới.
- **Test mới bắt buộc:** Thêm/cập nhật assertions trong `*.service.test.ts` (và bổ sung test cho các service quan trọng chưa có test như `workout.service.test.ts`, `facility.service.test.ts`, `report.service.test.ts`) xác minh `api.get` nhận đúng `{ signal }` từ `AbortController`.

#### 1B. `NO_EFFECT_DERIVED_STATE` (21 vị trí trên 9 files)

|  #  | File & Dòng                                                                               | Mẫu Refactor Chuẩn React 19                                                                                                                                                           |
| :-: | :---------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  1  | `src/pages/liff/LiffEntryPage.tsx:68`                                                     | Tính `circuitBreakerError` trực tiếp từ điều kiện trong render body thay vì `useEffect(() => setError(...))`.                                                                         |
|  2  | `src/pages/member/workout/CancelPtBookingModal.tsx:35`                                    | Dùng `key={session?.sessionId}` trên modal hoặc reset `reason` trong handler `onClose` thay vì `useEffect(() => setReason(''))`.                                                      |
|  3  | `src/pages/member/workout/create-session/useCreateWorkoutDaySession.ts:323`               | Đưa cleanup `setControls(null)` vào hàm unmount cleanup (`return () => setControls(null)`) của effect đăng ký controls thay vì effect riêng.                                          |
|  4  | `src/pages/member/workout/WorkoutSchedulePage.tsx:65, 71`                                 | Đọc `deepLinkSessionId` / `book` param trực tiếp vào initial state của `useState` hoặc derive từ `useSearchParams()` thay vì đồng bộ qua `useEffect`.                                 |
|  5  | `src/pages/owner/packages/PackagesPage.tsx:46`                                            | Tách form modal nhận `key={editingPkg?.packageId ?? 'new'}` và khởi tạo `useState(() => toFormState(editingPkg))`.                                                                    |
|  6  | `src/pages/staff/attendance/AttendancePage.tsx:280`                                       | Derive `elapsed = activeShift ? tickElapsed : ''` trong render body (chỉ dùng `useEffect` cho `setInterval` khi có `activeShift`).                                                    |
|  7  | `src/pages/staff/DashboardPage.tsx:55`                                                    | Tương tự `AttendancePage.tsx:280`: derive `elapsed` trong render khi không có ca đang chạy.                                                                                           |
|  8  | `src/pages/staff/renewal/RenewalPage.tsx:347`                                             | Chuyển logic fetch sang TanStack Query (`isLoading`/`isFetching`) hoặc đặt `setLoading(true)` trong event handler kích hoạt.                                                          |
|  9  | `src/pages/trainer/sessions/create/useCreateSession.ts:80-84, 93-94, 100-105` (12 vị trí) | Refactor form state thành `useReducer` hoặc khởi tạo từ `existingSession` kết hợp `key={sessionId}` / `prevSessionId` pattern, loại bỏ 12 lệnh `setState` nối tiếp trong `useEffect`. |

- **Test mới bắt buộc:** Viết/mở rộng unit test cho `useCreateSession.ts`, `CancelPtBookingModal.tsx`, và `WorkoutSchedulePage.tsx` xác nhận reset form và deep-link hoạt động chính xác không gây double-render thừa.

#### 1C. Production Hardcoded i18n (8 Production Files + `ChatImageModal.tsx`)

Thêm đầy đủ key vào cả 2 bộ từ điển `client/src/locales/vi/*.json` và `client/src/locales/ja/*.json`, sau đó thay bằng `t(...)`:

|  #  | File                                                         | Các dòng & Chuỗi tiếng Việt cần migrate                                                                                                                                                                                                                                                                             | Namespace đích                      |
| :-: | :----------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------- |
|  1  | `src/pages/member/workout/plan/PlanCard.tsx`                 | `L113-114` ("Tạo buổi tập"), `L123-124` ("Sửa plan"), `L134-135` ("Xóa plan")                                                                                                                                                                                                                                       | `member` (`workout.plan.*`)         |
|  2  | `src/pages/member/workout/plan/SavedPlanCard.tsx`            | `L144-145` ("Sửa plan")                                                                                                                                                                                                                                                                                             | `member` (`workout.plan.*`)         |
|  3  | `src/pages/staff/feedback/FeedbackPage.tsx`                  | `L30` ("Tất cả mức sao"), `L48` ("Gửi phản hồi / Lời cảm ơn"), `L192` ("Ẩn danh"), `L197, 403` ("Hội viên"), `L242` ("ảnh"), `L307` ("Lọc theo mức sao"), `L393` ("Ẩn danh với HLV"), `L401` ("Người gửi:"), `L409` ("HLV liên quan:"), `L416` ("Phòng tập:"), `L423` ("Thiết bị:"), `L449` ("Hình ảnh minh chứng") | `staff` (`feedback.*`)              |
|  4  | `src/pages/member/profile/PersonalInfoEditFields.tsx`        | `L38` ("Nhập họ và tên"), `L76` ("Số nhà, đường, quận, thành phố")                                                                                                                                                                                                                                                  | `member` (`profile.*`)              |
|  5  | `src/pages/member/payment-accounts/PaymentAccountForm.tsx`   | `L133` ("VD: Thẻ chính, Ví cá nhân...")                                                                                                                                                                                                                                                                             | `member` (`paymentAccounts.*`)      |
|  6  | `src/pages/member/subscription/CurrentPackagePage.tsx`       | `L99` (fallback error), `L172-174` (`eyebrow`, `title`, `description`)                                                                                                                                                                                                                                              | `member` (`subscription.current.*`) |
|  7  | `src/pages/member/workout/workout-history-subcomponents.tsx` | `L27` (`${pct}% set hoàn thành`), `L123` (`Xem chi tiết buổi tập...`), `L173` ("KG thực")                                                                                                                                                                                                                           | `member` (`workout.history.*`)      |
|  8  | `src/pages/staff/members/MemberRegisterPage.tsx`             | `L114` ("Số điện thoại không hợp lệ"), `L126` ("Ngày sinh..."), `L143` ("Nguyễn Văn A"); đồng thời đổi `L245, L351` sang dùng `formatCurrency()` từ `@/utils/currency`                                                                                                                                              | `staff` (`members.register.*`)      |
|  9  | `src/components/chat/ChatImageModal.tsx`                     | `L14` default prop `altText = 'Chi tiết hình ảnh'` → `altText ?? t('imageDetail')`                                                                                                                                                                                                                                  | `chat`                              |

**Cổng nghiệm thu Wave 1:** `NO_BYPASS_ABORT_SIGNAL` = **0**, `NO_EFFECT_DERIVED_STATE` = **0**, 0 chuỗi tiếng Việt hardcode trên Production Pages, 100% key đồng bộ `vi` & `ja`.

---

### Wave 2 — Forms Accessibility & Semantic Controls (102 Warnings)

**Mục tiêu:** Đưa `FORMS_LABEL_ASSOC` (95), `SEMANTIC_CLICK` (3), `NO_RAW_SVG_IN_JSX` (1), `NO_BYPASS_PORTAL_OVERLAYS` (1), `NO_UNSTABLE_KEY` (2) về **0**.

#### 2A. `FORMS_LABEL_ASSOC` (95 vị trí trên 30 files)

**Quy ước 2 tầng bắt buộc:**

- **Tầng 1 (Trường nhập liệu trong Form):** Bọc bằng `<FormField label={t(...)} htmlFor={id}>` và gắn `id` tương ứng lên `<Input>` / `<Select>` / `<Textarea>`.
- **Tầng 2 (Ô tìm kiếm / bộ lọc inline trên toolbar):** Gắn `aria-label={t(...)}` trực tiếp lên `<Input>` / `<Select>` / `<SearchInput>`.

**Danh sách đầy đủ 30 files (95 vị trí):**

- **Nhóm Trainer (24):** `trainer/exercises/ExercisesPage.tsx` (8: `260,271,283,294,305,316,351,359`), `trainer/profile/TrainerMainCard.tsx` (6: `71,157,176,216,267,311`), `trainer/students/AddProgressPage.tsx` (4: `113,124,146,154`), `trainer/sessions/CalendarPage.tsx` (2: `341,352`), `trainer/students/StudentDetailPage.tsx` (2: `591,608`), `trainer/students/StudentsListPage.tsx` (1: `151`).
- **Nhóm Owner (38):** `owner/reports/RevenuePage.tsx` (7: `751,765,779,796,813,828,836`), `owner/packages/PackagesPage.tsx` (6: `145,155,165,176,186,383`), `owner/reports/EmployeePerformanceReportPage.tsx` (5: `344,354,368,385,393`), `owner/equipment/EquipmentPage.tsx` (4: `283,354,363,393`), `owner/staff-management/UserDetailPage.tsx` (4: `199,212,223,232`), `owner/reports/TransactionInvoicesPage.tsx` (3: `272,283,294`), `owner/users/UsersOverviewPage.tsx` (3: `248,260,273`), `owner/ProfilePage.tsx` (2: `137,145`), `owner/staff-management/SchedulePage.tsx` (2: `251,265`), `owner/staff-management/UsersPage.tsx` (2: `205,216`), `owner/rbac/PermissionsPage.tsx` (1: `114`).
- **Nhóm Staff (24):** `staff/members/MemberRegisterPage.tsx` (7: `140,149,159,179,187,199,401`), `staff/feedback/FeedbackPage.tsx` (5: `285,292,304,489,497`), `staff/facility/FacilityPage.tsx` (4: `192,201,209,219`), `staff/equipment/EquipmentPage.tsx` (3: `270,277,460`), `staff/members/MembersPage.tsx` (2: `137,149`), `staff/ProfilePage.tsx` (2: `133,151`), `staff/renewal/RenewalPage.tsx` (1: `866`).
- **Nhóm Member & Auth (9):** `member/progress/progress-subcomponents.tsx` (2: `72,84`), `member/workout/plan-builder-name-view.tsx` (2: `73,83`), `member/workout/workout-session-subcomponents.tsx` (2: `92,108`), `auth/_authui.tsx` (1: `194`), `member/workout/CancelPtBookingModal.tsx` (1: `120`), `member/workout/plan-builder-forms.tsx` (1: `108`).

#### 2B. `SEMANTIC_CLICK` (3) & `NO_RAW_SVG_IN_JSX` (1)

- **`src/pages/auth/ForgotPasswordPage.tsx:40`**: Thay raw `<svg>` bằng icon từ `lucide-react` (`MailCheck` / `CheckCircle2`) và chuyển phần tử có `onClick` sang `<Button>` / `<ButtonLink>`.
- **`src/pages/auth/NewPasswordPage.tsx:35-36`**: Chuyển các phần tử tương tác trong `done` view & `AuthShell` sang `<Button>` / `<ButtonLink>` đúng ngữ nghĩa.

#### 2C. `NO_BYPASS_PORTAL_OVERLAYS` (1) & `NO_UNSTABLE_KEY` (2)

- **`src/components/subscription/PackagePickerLightbox.tsx:79`**: Chuyển lightbox tự chế sang render qua `<Modal>` hoặc `<Portal>` từ `@/components/ui/overlay`, giữ nguyên keyboard `Escape` + focus trap + nút đóng accessible.
- **`src/components/shared/bottom-nav/BottomNav.tsx:20`**: Đổi `key={item.to ?? \`action-${index}\`}` sang key ổn định theo định danh item (`item.id ?? item.to ?? item.label`).
- **`src/pages/owner/reports/RevenuePage.tsx:401`**: Đổi `key={i}` sang key nghiệp vụ duy nhất (ví dụ `item.date` / `item.label` / `item.id`).

**Cổng nghiệm thu Wave 2:** `FORMS_LABEL_ASSOC`, `SEMANTIC_CLICK`, `NO_RAW_SVG_IN_JSX`, `NO_BYPASS_PORTAL_OVERLAYS`, `NO_UNSTABLE_KEY` đều = **0**.

---

### Wave 3 — Styling Discipline, Semantic Tokens & Navigation Primitives (124 Warnings sau Wave 0)

**Mục tiêu:** Xử lý sạch 100% lỗi Styling & UI (từ 126 giảm còn 124 sau Wave 0 → về **0**).

#### 3A. `NO_BUTTON_ABUSE` (20 vị trí trên 11 files)

Thay toàn bộ `<Button onClick={() => navigate(...)}>` bằng `<ButtonLink to="...">` (hoặc `<BackButton>` cho nút quay lại):

- `member/dashboard/dashboard-widgets.tsx` (`53, 69, 133, 185`), `member/dashboard/dashboard-subscription-card.tsx` (`53, 130, 138`), `member/profile/PersonalInfoCard.tsx` (`162, 175`), `member/workout/CreateWorkoutDaySessionPage.tsx` (`69, 72`), `member/workout/plan/PlanCard.tsx` (`109, 119`), `member/workout/PlanBuilderPage.tsx` (`70, 121`), `member/progress/progress-subcomponents.tsx` (`165`), `member/subscription/PackageHistoryPage.tsx` (`86`), `member/subscription/RenewPackagePage.tsx` (`75`), `member/workout/plan/SavedPlanCard.tsx` (`140`), `member/workout/WorkoutSessionPage.tsx` (`196`).

#### 3B. `NO_RAW_TAILWIND_PALETTE` (3 vị trí trên 3 files)

- `src/components/workout/ExercisePickerItem.tsx:39`, `src/components/workout/ExercisePickerPreview.tsx:18`, `src/components/workout/ExerciseUI.tsx:67`: Thay `bg-white` bằng semantic token (`bg-surface-card` hoặc `bg-card` — nếu cần nền sáng cố định cho ảnh GIF nền trắng của bài tập thì dùng semantic token media surface từ `tokens/semantic.css`).

#### 3C. `NO_INLINE_STYLE` (18 vị trí trên 11 files)

Phân loại xử lý triệt để theo 3 nhóm:

1. **Chuyển sang Tailwind utility (1):** `LazyEmojiPicker.tsx:35` (`maxWidth: '320px', width: '280px'` → `w-72 max-w-80`).
2. **Dùng CSS Custom Property + Tailwind arbitrary var hoặc `<ProgressBar>` (11):** `ProgressBar.tsx:98`, `RestSegmentDisplay.tsx:73`, `WorkoutCelebrationModal.tsx:51`, `WorkoutSegmentViews.tsx:123`, `PlanCard.tsx:152`, `RevenuePage.tsx` (`208, 271, 353, 403, 631`), `EmployeePerformanceReportPage.tsx:145`, `Alert.tsx:107`.
3. **Runtime geometry bắt buộc — gắn exempt có hạn `until: 2026-12-31` (6):** `VirtualDataTable.tsx` (`79, 99, 114` — `@tanstack/react-virtual` `translateY` & `height`), `Spinner.tsx` (`14, 33` — dynamic `size` & `minHeight` props).

#### 3D. `NO_MAGIC_DIMENSIONS` (57 vị trí trên 37 files)

Quy đổi toàn bộ `w-[...px]`, `h-[...px]`, `min-h-[...px]`, `max-h-[...px]` về thang **Spacing 8pt chuẩn của Tailwind** (`w-72`, `w-80`, `h-84`, `min-h-14`, `min-h-96`, `max-h-96`, `min-w-24`, `min-w-32`...):

- **UI Primitives (19):** `FilterDropdown.tsx` (5), `DateTimePickerInput.tsx` (3), `Stepper.tsx` (3), `Checkbox.tsx` (2), `Switch.tsx` (2), `DatePickerInput.tsx` (1), `radio-group-subcomponents.tsx` (1), `TagInput.tsx` (1), `PageUI.tsx` (1), `Separator.tsx` (1), `Breadcrumb.tsx` (1), `Pagination.tsx` (1), `ThemeToggle.tsx` (1).
- **Chat & Shared (11):** `NotificationBellPanel.tsx` (2), `ChatEmojiButton.tsx` (1), `ChatImageModal.tsx` (1), `FloatingChatWidget.tsx` (1), `LazyEmojiPicker.tsx` (1), `TrainerConversationList.tsx` (1), `ProfileInfoRow.tsx` (1), `ErrorBoundary.tsx` (1), `NotificationBell.tsx` (1), `NotificationUI.tsx` (1).
- **Pages (27):** `RevenuePage.tsx` (4), `staff/attendance/AttendancePage.tsx` (4), `HomePage.tsx` (3), `member/attendance/attendance-calendar.tsx` (2), `StaffScheduleCalendar.tsx` (1), `check-in-subcomponents.tsx` (1), `choose-trainer-toolbar.tsx` (1), `RegisterSuccessPage.tsx` (1), `CreateWorkoutDaySessionPage.tsx` (1), `workout-schedule-cells.tsx` (1), `workout-schedule-sidebar.tsx` (1), `GroupsPage.tsx` (1), `TransactionInvoicesPage.tsx` (1), `staff/check-in/CheckInPage.tsx` (1). _(Lưu ý giữ `min-h-11` = 44px cho touch target LINE LIFF/Mobile.)_

#### 3E. Layout & Border Polish (26 vị trí còn lại sau Wave 0)

- **`NO_PADDING_OVERFLOW_DRIFT` (12 vị trí — đổi `p-8`/`p-12` sang `p-4 sm:p-8` hoặc `p-6 sm:p-10`):** `ErrorBoundary.tsx:80`, `Table.tsx:147`, `VirtualDataTable.tsx:50`, `PageUI.tsx:63`, `HomePage.tsx:177,336`, `member-chat-body.tsx:95,115,135`, `RegisterSuccessPage.tsx:62`, `ActiveSubscriptionDetails.tsx:94`, `CreateWorkoutDaySessionPage.tsx:60`.
- **`NO_DECORATIVE_BORDER_OVERLOAD` (9 vị trí):**
  - 5 spinner tự vẽ bằng `border-2`/`border-4` (`SubscriptionRequired.tsx:28`, `LoginPage.tsx:215`, `LiffEntryPage.tsx:159`, `AvailablePackagesModal.tsx:95`, `Spinner.tsx:11`) → dùng thống nhất primitive `<Spinner />` (chỉ để 1 exempt duy nhất trong `Spinner.tsx` nếu cần viền vòng xoay).
  - 4 vị trí còn lại (`TopbarAvatarDropdown.tsx:49`, `check-in-subcomponents.tsx:45`, `MemberRegisterPage.tsx:56`, `RenewalPage.tsx:55`) → thay `border-2` bằng `border` hoặc `ring-2 ring-action-primary`.
- **`NO_REDUNDANT_BORDER_PADDING` (5 vị trí — thay `<div>` tự style card bằng `<Card as="section|article">`):** `auth/_authui.tsx:273`, `HomePage.tsx:250,334`, `EmployeePerformanceReportPage.tsx:90`, `TransactionInvoicesPage.tsx:247`.

**Cổng nghiệm thu Wave 3:** Toàn bộ 7 rules Styling & UI = **0**; `audit:contrast` giữ nguyên 26/26 PASS.

---

### Wave 4 — Modularity: Tách Đủ 26/26 File > 250 Dòng (`FILE_SIZE_LIMIT`)

**Mục tiêu:** Đưa **100% (26/26)** tệp `.tsx` về **≤ 250 dòng vật lý** theo mô hình **Co-location** (`<feature>/use<Page>.ts` + `<feature>/<Section>.tsx`), không làm gãy bất kỳ lazy import nào trong `src/routes/*.routes.tsx`.

Chia làm **4 sub-batches độc lập**:

#### Wave 4.1 — Nhóm Staff Operations (8 files — lớn nhất hệ thống)

|  #  | File                                             |  Số dòng   | Kế hoạch tách co-location                                                                                                                                |
| :-: | :----------------------------------------------- | :--------: | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  1  | `src/pages/staff/renewal/RenewalPage.tsx`        | **1.085L** | Tách `useRenewalPage.ts`, `RenewalStepper.tsx`, `RenewalMemberLookup.tsx`, `RenewalPackageStep.tsx`, `RenewalPaymentStep.tsx`, `RenewalReceiptModal.tsx` |
|  2  | `src/pages/staff/feedback/FeedbackPage.tsx`      |  **541L**  | Tách `useStaffFeedback.ts`, `FeedbackFiltersBar.tsx`, `FeedbackListCard.tsx`, `FeedbackDetailModal.tsx`                                                  |
|  3  | `src/pages/staff/members/MemberRegisterPage.tsx` |  **517L**  | Tách `useMemberRegister.ts`, `RegisterInfoStep.tsx`, `RegisterPackageStep.tsx`, `RegisterConfirmStep.tsx`                                                |
|  4  | `src/pages/staff/equipment/EquipmentPage.tsx`    |  **482L**  | Tách `useStaffEquipment.ts`, `EquipmentFiltersBar.tsx`, `EquipmentDetailDrawer.tsx`, `ReportBrokenModal.tsx`                                             |
|  5  | `src/pages/staff/attendance/AttendancePage.tsx`  |  **456L**  | Tách `useStaffAttendance.ts`, `ShiftClockCard.tsx`, `AttendanceHistoryTable.tsx`                                                                         |
|  6  | `src/pages/staff/DashboardPage.tsx`              |  **348L**  | Tách `StaffShiftBanner.tsx`, `StaffAttendanceFeed.tsx`, `StaffFeedbackQueue.tsx`                                                                         |
|  7  | `src/pages/staff/check-in/CheckInPage.tsx`       |  **278L**  | Tách `CheckInScannerPanel.tsx`, `CheckInResultCard.tsx`                                                                                                  |
|  8  | `src/pages/staff/ProfilePage.tsx`                |  **263L**  | Tách `StaffProfileInfoCard.tsx` (tái sử dụng `ProfilePasswordField` & `ProfileAppearanceCard`)                                                           |

#### Wave 4.2 — Nhóm Owner Reports & Admin (12 files)

|  #  | File                                                        | Số dòng  | Kế hoạch tách co-location                                                                                                           |
| :-: | :---------------------------------------------------------- | :------: | :---------------------------------------------------------------------------------------------------------------------------------- |
|  9  | `src/pages/owner/reports/RevenuePage.tsx`                   | **860L** | Tách `useRevenueReport.ts`, `RevenueKpiRow.tsx`, `RevenueChartsSection.tsx`, `RevenueBreakdownTable.tsx`, `RevenueFiltersModal.tsx` |
| 10  | `src/pages/owner/reports/EmployeePerformanceReportPage.tsx` | **556L** | Tách `useEmployeePerformance.ts`, `PerformanceKpiGrid.tsx`, `PerformanceCharts.tsx`, `PerformanceTable.tsx`                         |
| 11  | `src/pages/owner/rbac/GroupsPage.tsx`                       | **503L** | Tách `useRbacGroups.ts`, `GroupFormModal.tsx`, `GroupPermissionsMatrix.tsx`                                                         |
| 12  | `src/pages/owner/reports/TransactionInvoicesPage.tsx`       | **474L** | Tách `useTransactionInvoices.ts`, `InvoiceFiltersBar.tsx`, `InvoiceTable.tsx`, `InvoiceDetailModal.tsx`                             |
| 13  | `src/pages/owner/packages/PackagesPage.tsx`                 | **462L** | Tách `useOwnerPackages.ts`, `PackageFormModal.tsx`, `PackagesGrid.tsx`                                                              |
| 14  | `src/pages/owner/equipment/EquipmentPage.tsx`               | **423L** | Tách `useOwnerEquipment.ts`, `OwnerEquipmentFormModal.tsx`, `OwnerEquipmentTable.tsx`                                               |
| 15  | `src/pages/owner/users/UsersOverviewPage.tsx`               | **395L** | Tách `UsersOverviewStats.tsx`, `UsersOverviewTable.tsx`                                                                             |
| 16  | `src/pages/owner/staff-management/UserDetailPage.tsx`       | **364L** | Tách `useOwnerUserDetail.ts`, `UserAccountForm.tsx`, `UserRoleSection.tsx`                                                          |
| 17  | `src/pages/owner/DashboardPage.tsx`                         | **313L** | Tách `OwnerKpiGrid.tsx`, `OwnerAlertsSection.tsx`                                                                                   |
| 18  | `src/pages/owner/staff-management/SchedulePage.tsx`         | **285L** | Tách `OwnerShiftModal.tsx`, `OwnerScheduleToolbar.tsx`                                                                              |
| 19  | `src/pages/owner/staff-management/UsersPage.tsx`            | **280L** | Tách `StaffUsersTable.tsx`, `StaffUsersToolbar.tsx`                                                                                 |
| 20  | `src/pages/owner/ProfilePage.tsx`                           | **261L** | Tách `OwnerProfileInfoCard.tsx`                                                                                                     |

#### Wave 4.3 — Nhóm Trainer Pages (4 files)

|  #  | File                                               | Số dòng  | Kế hoạch tách co-location                                                                                |
| :-: | :------------------------------------------------- | :------: | :------------------------------------------------------------------------------------------------------- |
| 21  | `src/pages/trainer/students/StudentDetailPage.tsx` | **668L** | Tách `useStudentDetail.ts`, `StudentOverviewTab.tsx`, `StudentSessionsTab.tsx`, `StudentProgressTab.tsx` |
| 22  | `src/pages/trainer/profile/TrainerMainCard.tsx`    | **530L** | Tách `TrainerBasicInfoFields.tsx`, `TrainerSpecialtiesField.tsx`, `TrainerCertificationsSection.tsx`     |
| 23  | `src/pages/trainer/sessions/CalendarPage.tsx`      | **496L** | Tách `useTrainerCalendar.ts`, `CalendarToolbar.tsx`, `CalendarGridView.tsx`                              |
| 24  | `src/pages/trainer/exercises/ExercisesPage.tsx`    | **371L** | Tách `useTrainerExercises.ts`, `ExerciseFiltersBar.tsx`, `ExerciseGrid.tsx`                              |

#### Wave 4.4 — Nhóm Home & Auth (2 files)

|  #  | File                          | Số dòng  | Kế hoạch tách co-location                                                                                                                              |
| :-: | :---------------------------- | :------: | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 25  | `src/pages/home/HomePage.tsx` | **603L** | Tách `HeroSection.tsx`, `StatsStrip.tsx`, `ProgramsPreviewSection.tsx`, `PricingPreviewSection.tsx`, `TrainersPreviewSection.tsx`, `FooterSection.tsx` |
| 26  | `src/pages/auth/_authui.tsx`  | **278L** | Tách `AuthShell.tsx` và `AuthFormPrimitives.tsx` (giữ re-export sạch tại `_authui.tsx` nếu cần, hoặc cập nhật trực tiếp 4 trang Auth)                  |

**Cổng nghiệm thu Wave 4:** `FILE_SIZE_LIMIT` = **0** (không file `.tsx` mới tạo nào vượt 250 dòng); toàn bộ `AppRoutes.test.tsx` và test từng trang pass 100%.

---

### Wave 5 — Semantic HTML Cleanup (`NO_NONSEMANTIC_TAGS`: 1.265 Warnings → 0)

**Mục tiêu:** Đưa `NO_NONSEMANTIC_TAGS` từ **1.265 → 0** trên toàn bộ `client/src/` theo **Cây Quyết Định 3 Tầng**:

1. **Tầng 1 (Ưu tiên cao nhất):** Đổi `<div>`/`<span>` sang thẻ ngữ nghĩa HTML5 (`<section>`, `<article>`, `<header>`, `<nav>`, `<aside>`, `<main>`, `<footer>`, `<figure>`, `<figcaption>`, `<ul>`/`<li>`, `<dl>`/`<dt>`/`<dd>`, `<p>`, `<time>`, `<strong>`, `<em>`).
2. **Tầng 2:** Đổi sang UI Primitives có sẵn (`<Card as="...">`, `<Page>`, `<Badge>`, `<Text>`, `<Heading>`, `<Stack>`, `<Box>`, `<Separator>`).
3. **Tầng 3 (Ngoại lệ có kiểm soát):** Chỉ dùng `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do cụ thể: flex/grid layout wrapper | Recharts container | Radix trigger wrapper] until: 2026-12-31 */}` khi Tầng 1 và Tầng 2 đều phá vỡ ngữ nghĩa DOM hoặc cấu trúc CSS/thư viện thứ 3.

Chia làm **5 sub-batches độc lập** (số liệu live chính xác):

|  Sub-batch   | Phân hệ / Thư mục                                                                                                                      | Số Warnings | Thứ tự |
| :----------: | :------------------------------------------------------------------------------------------------------------------------------------- | :---------: | :----: |
| **Wave 5.1** | `pages/auth` (32) + `pages/liff` (6) + `pages/member` (17) + `components/subscription` (43) + `components/profile` (4) + `layouts` (3) |   **105**   |   1    |
| **Wave 5.2** | `pages/home` (136) + `components/home` (6) + `components/chat` (72) + `components/workout` (20)                                        |   **234**   |   2    |
| **Wave 5.3** | `pages/owner` (250)                                                                                                                    |   **250**   |   3    |
| **Wave 5.4** | `pages/trainer` (272) + `components/trainer` (16)                                                                                      |   **288**   |   4    |
| **Wave 5.5** | `pages/staff` (366) + `components/staff` (22)                                                                                          |   **388**   |   5    |
|   **Tổng**   | **Toàn bộ `client/src/`**                                                                                                              |  **1.265**  |   —    |

---

## 4. Verification Plan (Cổng Kiểm Duyệt Bắt Buộc Sau Mỗi Wave)

### Automated Quality Gate (Chạy tuần tự sau mỗi Wave / Sub-batch)

```bash
# 1. ESLint (Bắt buộc 0 errors, 0 warnings từ Wave P0 trở đi)
npm --prefix client run lint

# 2. TypeScript Strict Check
npm --prefix client run type-check

# 3. Static Conventions Audit (Boy Scout Strict — số warnings phải GIẢM)
npm --prefix client run audit:strict

# 4. Cập nhật Baseline Ratchet (chỉ chạy khi bước 1–3 PASS 100%)
npm --prefix client run audit:update-baseline

# 5. Chạy toàn bộ Unit Tests (bao gồm test mới của Wave)
npm --prefix client test

# 6. Kiểm tra Color Contrast & Tính toàn vẹn tài liệu Markdown
npm --prefix client run audit:contrast
npm --prefix client run verify:docs
```

### Manual Verification (Smoke-Test Theo Nhóm Wave)

- **Sau Wave 0:** Kiểm tra build production (`npm --prefix client run build`) sạch, mở `/dev/ui-showcase` và `/dev/line-mock` tự redirect về `/` theo fallback route.
- **Sau Wave P0 & Wave 1:** Kiểm tra Network tab trên Owner Dashboard, Staff Dashboard, Staff Equipment (hủy request khi chuyển trang nhanh không gây warning React), đổi ngôn ngữ `VI ↔ JA` trên Member/Staff pages không còn sót chuỗi tiếng Việt cứng.
- **Sau Wave 2 & Wave 3:** Kiểm tra Tab/Keyboard navigation + Screen reader label trên các form chính, mở `PackagePickerLightbox` đóng bằng `Esc`, kiểm tra responsive mobile 375px trên `HomePage`, `MemberChatPage`, `RevenuePage` không tràn ngang.
- **Sau Wave 4 & Wave 5:** Kiểm tra visual regression trên các trang đã tách (`RenewalPage`, `RevenuePage`, `HomePage`, `StudentDetailPage`), xác nhận DOM tree không xuất hiện cảnh báo React hydration/nesting (`<p>` lồng `<p>`, `<button>` lồng `<button>`).
