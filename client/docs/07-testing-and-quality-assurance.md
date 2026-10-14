# Chuyên Đề 07: Chiến Lược Kiểm Thử & Đảm Bảo Chất Lượng (QA)

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Phiên bản:** 7.0 (Enterprise Quality Standard — V1.2.0 Water-Tight)  
> **Số lượng quy chuẩn cốt lõi:** 19 Coding Standards (Đồng bộ toàn diện hệ thống)  
> **Phạm vi kỹ thuật:** Vitest 2.1, React Testing Library 16.1, `@testing-library/user-event` 14.5, JSDOM 25.0, TanStack Query v5, Zustand 4.5  
> **Áp dụng cho:** Toàn bộ test suites (`*.test.ts`, `*.test.tsx`) trên UI Primitives (`src/components/ui/`), Shared Shells (`src/components/shared/`), Pages (`src/pages/`), Hooks, Stores và Services  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory) — Nguồn chân lý định hướng refactor toàn bộ frontend

---

## MỤC LỤC
1. [Tuyên Ngôn Triết Lý Kiểm Thử RoGym & Kim Tự Tháp Kiểm Thử Vitest 2.1](#1-tuyên-ngôn-triết-lý-kiểm-thử-rogym--kim-tự-tháp-kiểm-thử-vitest-21)
2. [Cấu Hình Runner Vitest 2.1 & Setup Môi Trường Kiểm Thử](#2-cấu-hình-runner-vitest-21--setup-môi-trường-kiểm-thử)
3. [Thứ Tự Ưu Tiên Accessible Queries (W3C APG Standard)](#3-thứ-tự-ưu-tiên-accessible-queries-w3c-apg-standard)
   - [Bảng Ma Trận 5 Bậc Ưu Tiên Truy Vấn RTL](#bảng-ma-trận-5-bậc-ưu-tiên-truy-vấn-rtl)
   - [Quy Định Nghiêm Ngặt Về `getByTestId`](#quy-định-nghiêm-ngặt-về-getbytestid)
4. [Chiến Lược Mocking Phân Tầng Thực Tế (Mocking Boundaries)](#4-chiến-lược-mocking-phân-tầng-thực-tế-mocking-boundaries)
   - [Tầng 1: Server State — TanStack Query v5 Wrapper](#tầng-1-server-state--tanstack-query-v5-wrapper)
   - [Tầng 2: Network / API Services Spy](#tầng-2-network--api-services-spy)
   - [Tầng 3: Global Client State — Zustand Store Reset Protocol](#tầng-3-global-client-state--zustand-store-reset-protocol)
   - [Tầng 4: Client Navigation — MemoryRouter](#tầng-4-client-navigation--memoryrouter)
   - [Tầng 5: External SDKs & Browser Environments](#tầng-5-external-sdks--browser-environments)
5. [Tiêu Chuẩn Xử Lý Bất Đồng Bộ (Async Assertions) & Chống Anti-Patterns](#5-tiêu-chuẩn-xử-lý-bất-đồng-bộ-async-assertions--chống-anti-patterns)
   - [Nguyên Tắc Vàng: `findBy*` vs `waitFor`](#nguyên-tắc-vàng-findby-vs-waitfor)
   - [Nghiêm Cấm Gọi `act()` Thủ Công](#nghiêm-cấm-gọi-act-thủ-công)
   - [Ưu Tiên Tuyệt Đối `userEvent` Thay Cho `fireEvent`](#ưu-tiên-tuyệt-đối-userevent-thay-cho-fireevent)
6. [Cấu Trúc Chuẩn Cho Một File Test & Pattern AAA (Case Studies)](#6-cấu-trúc-chuẩn-cho-một-file-test--pattern-aaa-case-studies)
   - [Quy Ước Định Danh Mã Test Case: `TC-[MODULE]-[INDEX]`](#quy-ước-định-danh-mã-test-case-tc-module-index)
   - [Case Study 1: Component & UI Primitive Test (`SubmitButton.test.tsx`)](#case-study-1-component--ui-primitive-test-submitbuttontesttsx)
   - [Case Study 2: Integration & Server State Page Test (`ActivePackagesView.test.tsx`)](#case-study-2-integration--server-state-page-test-activepackagesviewtesttsx)
7. [Kiểm Thử Tiếp Cận (Accessibility `vitest-axe`), Ma Trận Tương Phản & Token Snapshot Oracle](#7-kiểm-thử-tiếp-cận-accessibility-vitest-axe-ma-trận-tương-phản--token-snapshot-oracle)
   - [7.1. Kiểm thử Tự Động Tiếp Cận với `vitest-axe` (`SEM-A11Y-001..012`)](#71-kiểm-thử-tự-động-tiếp-cận-với-vitest-axe-sem-a11y-001012)
   - [7.2. Kiểm Tra Tương Phản Tự Động `audit:contrast` (`SEM-A11Y-010`)](#72-kiểm-tra-tương-phản-tự-động-auditcontrast-sem-a11y-010)
   - [7.3. Kiểm Thử Token Snapshot Oracle (`SEM-TOKEN-008`)](#73-kiểm-thử-token-snapshot-oracle-sem-token-008)
8. [Đo Lường Độ Phủ (Coverage) & PR Definition of Done (DoD 10 Tiêu Chí)](#8-đo-lường-độ-phủ-coverage--pr-definition-of-done-dod-10-tiêu-chí)
   - [Ngưỡng Coverage V8 Bắt Buộc](#ngưỡng-coverage-v8-bắt-buộc)
   - [Bảng 10 Tiêu Chí Definition of Done Bắt Buộc](#bảng-10-tiêu-chí-definition-of-done-bắt-buộc)
9. [Bảng Checklist Định Lượng 10 Điểm Tự Đánh Giá Test Suite Trước Khi Mở PR](#9-bảng-checklist-định-lượng-10-điểm-tự-đánh-giá-test-suite-trước-khi-mở-pr)
10. [Ánh Xạ Tooling Kiểm Toán CI & Static Rules](#10-ánh-xạ-tooling-kiểm-toán-ci--static-rules)

---

## 1. Tuyên Ngôn Triết Lý Kiểm Thử RoGym & Kim Tự Tháp Kiểm Thử Vitest 2.1

Trong hệ sinh thái RoGym SPA, kiểm thử tự động không nhằm mục đích tích lũy số lượng test hình thức hay chạy theo độ phủ phần trăm ảo. Triết lý kiểm thử cốt lõi được xây dựng trên định hướng của Kent C. Dodds:

> *"The more your tests resemble the way your software is used, the more confidence they can give you."*  
> *(Các bài kiểm thử càng mô phỏng sát cách người dùng thực tế sử dụng phần mềm, chúng càng mang lại sự tin cậy vững chắc.)*

### Bốn Trụ Cột Triết Lý Kiểm Thử RoGym:
1. **Kiểm thử Hành vi (Behavior-Driven), Không kiểm thử Chi tiết Triển khai (Implementation Details)**: Test case tập trung vào những gì người dùng nhìn thấy, click vào hoặc nhập dữ liệu, không kiểm tra state nội bộ (`component.state`) hay tên hàm riêng tư.
2. **Ưu tiên Khả năng Tiếp cận (Accessibility First)**: Tìm kiếm phần tử thông qua vai trò ngữ nghĩa (ARIA role) và tên tiếp cận (accessible name), giúp test suite đồng thời đóng vai trò là chốt chặn kiểm định chuẩn tiếp cận W3C.
3. **Cô lập Bất đồng bộ & Ổn định Tuyệt đối (Flakiness-Free)**: Loại bỏ triệt để các lệnh chờ cưỡng bức (`setTimeout`, sleep) gây trễ pipeline; kiểm soát 100% vòng đời bất đồng bộ qua Promises và QueryClient cô lập.
4. **Bảo tồn Luồng Xử Lý Thật (Realistic Boundaries)**: Giữ nguyên logic tính toán của React Query v5 và Zustand stores, chỉ thiết lập mock tại ranh giới mạng (HTTP Services) và SDK môi trường ngoài.

### Kim Tự Tháp Kiểm Thử Vitest 2.1 Chuẩn Doanh Nghiệp:

```mermaid
flowchart TD
    classDef p3 fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef p2 fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef p1 fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph TestingPyramid ["KIM TỰ THÁP KIỂM THỬ VITEST 2.1 CHUẨN DOANH NGHIỆP"]
        direction TB
        L3["<b>TẦNG 3: Integration &amp; User-Flow Tests (~10-15%)</b><br/>Wizard luồng đăng ký hội viên, LINE LIFF Handoff, Router flow"]:::p3
        L2["<b>TẦNG 2: Component &amp; UI Primitives Tests (~45-50%)</b><br/>Button, Form, Modal, Tabs với RTL + userEvent, ARIA compliance"]:::p2
        L1["<b>TẦNG 1: Unit Tests Nền Tảng (~35-40%)</b><br/>Utils, Formatters, Store Reducers, Regex Validators, Date logic"]:::p1

        L3 --- L2 --- L1
    end
```

- **Tầng 1 — Unit Tests Nền Tảng (35-40%)**: Kiểm thử các hàm thuần túy (pure functions), logic xử lý chuỗi ngày tháng ([`date.ts`](../src/lib/date.ts)), phân tích gói tập ([`subscription.ts`](../src/lib/subscription.ts)), bóc tách mã lỗi API ([`api-error.ts`](../src/lib/api-error.ts)). Chạy cực nhanh trên bộ nhớ (vài mili-giây).
- **Tầng 2 — Component & UI Primitives Tests (45-50%)**: Trọng tâm của dự án. Kiểm thử toàn bộ 40+ UI primitives và shared shells; xác nhận hành vi hiển thị, tương tác bàn phím, kích hoạt click, vô hiệu hóa nút bấm và phản hồi validation lỗi.
- **Tầng 3 — Integration & User-Flow Tests (10-15%)**: Kiểm thử phối hợp giữa Container điều phối, Presentational View, bộ đệm TanStack Query, router chuyển trang và mock môi trường LINE LIFF.

---

## 2. Cấu Hình Runner Vitest 2.1 & Setup Môi Trường Kiểm Thử

Dự án RoGym sử dụng runner **Vitest 2.1** tích hợp sẵn bộ giả lập trình duyệt `jsdom 25.0` và plugin `@vitejs/plugin-react`. Cấu hình được tập trung tại [`client/vitest.config.ts`](../vitest.config.ts):

```typescript
// Trích xuất cấu hình chuẩn từ client/vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'lcov'],
      reportsDirectory: './coverage',
      thresholds: {
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90,
      },
    },
  },
})
```

### Setup Toàn Cục Tại [`client/src/test/setup.ts`](../src/test/setup.ts)
Tệp setup chạy tự động trước mỗi test suite, đảm bảo môi trường kiểm thử luôn sạch sẽ và sẵn sàng matchers:

```typescript
// Trích xuất từ client/src/test/setup.ts
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '@/lib/i18n'

afterEach(() => {
  cleanup() // Tự động unmount DOM tree sau mỗi test case
})
```

### Các Lệnh Thực Thi Kiểm Thử Tiêu Chuẩn:
```bash
# Chạy một lần toàn bộ test suite (dùng trong CI và kiểm tra nhanh)
npm test

# Chạy ở chế độ theo dõi tương tác (Watch mode khi phát triển tính năng mới)
npm run test:watch

# Chạy kiểm thử kèm đo lường độ phủ Code Coverage (V8 engine)
npm run test:coverage

# Chạy riêng một tệp kiểm thử cụ thể
npx vitest run src/components/ui/Button.test.tsx
```

---

## 3. Thứ Tự Ưu Tiên Accessible Queries (W3C APG Standard)

### Bảng Ma Trận 5 Bậc Ưu Tiên Truy Vấn RTL

Để kiểm thử sát với người dùng thực tế và hỗ trợ tốt cho Screen Readers, React Testing Library định nghĩa thứ tự ưu tiên truy vấn phần tử (Query Priority). Lập trình viên RoGym bắt buộc tuân thủ thứ tự sau:

| Bậc Ưu Tiên | Phương Thức Truy Vấn | Ý Nghĩa Khả Năng Tiếp Cận & Khuyến Nghị | Ví Dụ Minh Họa Chuẩn Mực |
| :---: | :--- | :--- | :--- |
| **BẬC 1 (Ưu tiên cao nhất)** | `getByRole`<br>`findByRole` | **Luôn là lựa chọn số 1**. Tìm phần tử qua vai trò ngữ nghĩa (ARIA role) trong Accessibility Tree kết hợp với Accessible Name (`name: /.../i`). | `screen.getByRole('button', { name: /đăng ký/i })`<br>`screen.getByRole('heading', { level: 2, name: /danh sách/i })`<br>`screen.getByRole('alert')` (thông báo lỗi) |
| **BẬC 2** | `getByLabelText`<br>`findByLabelText` | **Bắt buộc cho Form controls**. Đảm bảo trường nhập liệu (`Input`, `Select`, `Textarea`) được liên kết chặt chẽ với `<label htmlFor="...">`. | `screen.getByLabelText(/họ và tên/i)`<br>`screen.getByLabelText(/số điện thoại/i)` |
| **BẬC 3** | `getByPlaceholderText` | Chỉ sử dụng khi input không có nhãn hiển thị trực tiếp (search bar đơn giản) hoặc để kiểm tra text gợi ý. | `screen.getByPlaceholderText(/nhập từ khóa tìm kiếm/i)` |
| **BẬC 4** | `getByText`<br>`findByText` | Sử dụng cho nội dung văn bản tĩnh không có role tương tác (đoạn mô tả `<p>`, nội dung thông báo thành công). | `screen.getByText(/giao dịch đã được ghi nhận/i)` |
| **BẬC 5** | `getByDisplayValue` | Kiểm tra giá trị hiện tại của ô nhập liệu sau khi người dùng gõ phím. | `screen.getByDisplayValue('0912345678')` |

### Quy Định Nghiêm Ngặt Về `getByTestId`

> [!CAUTION]
> **Cấm lạm dụng `getByTestId`:**  
> - **Nguyên tắc**: Người dùng không nhìn thấy `data-testid`, họ chỉ nhìn thấy nhãn, nút bấm và nội dung văn bản. Việc lạm dụng `data-testid` sẽ tạo ra các bài kiểm thử "mù quáng" trước các lỗi về khả năng tiếp cận (Accessibility Bugs).  
> - **Ngoại lệ duy nhất (99% cấm)**: Chỉ được phép dùng `getByTestId` cho các phần tử đồ họa đặc thù không có vai trò ngữ nghĩa tự nhiên trong Accessibility Tree, bao gồm:
>   - Đồ thị Recharts container (`<ResponsiveContainer data-testid="attendance-chart" />`).
>   - Phần tử HTML5 `<canvas>` vẽ biểu đồ thể lực.
>   - Khung quét camera QR Code của thư viện `@zxing/browser`.  
> - **Bắt buộc có chú thích ngoại lệ**: Nếu buộc phải dùng `getByTestId`, lập trình viên phải ghi chú rõ ràng lý do trong test code:  
>   `// exception: Recharts SVG container không hỗ trợ native ARIA role`  
>   `expect(screen.getByTestId('attendance-chart')).toBeInTheDocument()`

---

## 4. Chiến Lược Mocking Phân Tầng Thực Tế (Mocking Boundaries)

Một hệ thống kiểm thử đáng tin cậy phải hạn chế tối đa việc mock tràn lan. Quy chuẩn RoGym áp dụng nguyên tắc **Mocking Phân Tầng Thực Tế**: Giữ nguyên logic xử lý của React Query và Zustand, chỉ mock ở ranh giới mạng (HTTP Services) và SDK môi trường ngoài.

### Tầng 1: Server State — TanStack Query v5 Wrapper
Tuyệt đối **KHÔNG** mock hook `useQuery` hay `useMutation` (ví dụ `vi.mock('@tanstack/react-query')` là anti-pattern nghiêm trọng). Thay vào đó, sử dụng hàm helper chuẩn từ [`client/src/test/query-test-utils.tsx`](../src/test/query-test-utils.tsx):

```tsx
// ✅ DO: Sử dụng renderWithQueryClient với QueryClient cô lập
import { renderWithQueryClient, createTestQueryClient } from '@/test/query-test-utils'
import { ActivePackagesView } from '@/pages/member/subscription/ActivePackagesView'

it('TC-PKG-01: renders package list correctly from server state', async () => {
  const queryClient = createTestQueryClient() // retry: false, gcTime: Infinity, staleTime: 0
  renderWithQueryClient(<ActivePackagesView />, { queryClient })
  // QueryClient thật sẽ kích hoạt queryFn thật và cập nhật trạng thái
})
```

### Tầng 2: Network / API Services Spy
Thiết lập mock trực tiếp tại tầng service method bằng Vitest spy. Điều này bảo vệ tính toàn vẹn của TanStack Query cache logic:

```typescript
// ✅ DO: Mock tầng service method với dữ liệu kiểu chuẩn
import packageService, { type Package } from '@/services/package.service'
import { vi } from 'vitest'

const mockPackages: Package[] = [
  {
    packageId: 'pkg-1',
    packageCode: 'VIP1M',
    name: 'Gói Tập VIP 1 Tháng',
    price: '500000',
    durationDays: 30,
    benefits: 'Full dịch vụ',
    includesPt: true,
    status: 'active',
    stats: null,
    createdAt: '2026-01-01T00:00:00Z',
    deletedAt: null,
  },
  {
    packageId: 'pkg-2',
    packageCode: 'STD1M',
    name: 'Gói Tập Tiêu Chuẩn',
    price: '300000',
    durationDays: 30,
    benefits: 'Tập tự do',
    includesPt: false,
    status: 'active',
    stats: null,
    createdAt: '2026-01-01T00:00:00Z',
    deletedAt: null,
  },
]

vi.spyOn(packageService, 'list').mockResolvedValue({
  data: mockPackages,
  meta: { page: 1, pageSize: 10, total: 2 },
})
```

### Tầng 3: Global Client State — Zustand Store Reset Protocol
Tuyệt đối **KHÔNG** mock module `zustand`. Sử dụng store thật và reset trạng thái trong hook `beforeEach` để chống rò rỉ dữ liệu (state leak) giữa các bài test:

```typescript
// ✅ DO: Reset Zustand store thật trong beforeEach
import { beforeEach, vi } from 'vitest'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'

beforeEach(() => {
  // Đưa các store về trạng thái khởi tạo ban đầu
  useAuthStore.getState().clearAuth()
  useSubscriptionStore.getState().clearSubscription()
  vi.clearAllMocks()
})
```

### Tầng 4: Client Navigation — MemoryRouter
Khi component chứa liên kết nội bộ (`ButtonLink`, `BreadcrumbLink`, `useNavigate`), bọc component bằng `<MemoryRouter>` để kiểm soát lịch sử duyệt web:

```tsx
// ✅ DO: Bọc component với MemoryRouter
import { MemoryRouter } from 'react-router-dom'
import { render } from '@testing-library/react'
import { Topbar } from '@/components/shared/Topbar'

render(
  <MemoryRouter initialEntries={['/member/dashboard']}>
    <Topbar />
  </MemoryRouter>
)
```

### Tầng 5: External SDKs & Browser Environments
Đối với các SDK ngoài trình duyệt không chạy được trong JSDOM, thực hiện mock tối thiểu:
- **LINE LIFF SDK**: Sử dụng `@line/liff-mock` hoặc mock các phương thức cốt lõi:
  ```typescript
  vi.mock('@line/liff', () => ({
    default: {
      init: vi.fn().mockResolvedValue(undefined),
      isLoggedIn: vi.fn().mockReturnValue(true),
      getProfile: vi.fn().mockResolvedValue({ userId: 'line-usr-1', displayName: 'Hội Viên' }),
    },
  }))
  ```
- **Socket.IO Realtime**: Mock `socket.io-client` để tránh kết nối WebSocket thật khi chạy unit test.

---

## 5. Tiêu Chuẩn Xử Lý Bất Đồng Bộ (Async Assertions) & Chống Anti-Patterns

### Nguyên Tắc Vàng: `findBy*` vs `waitFor`

Trong môi trường SPA, dữ liệu từ API hoặc trạng thái animation thường xuất hiện bất đồng bộ. Quy chuẩn xử lý bất đồng bộ bắt buộc:

1. **Ưu tiên tuyệt đối `await screen.findByRole(...)`**:
   - Phương thức `findBy*` tích hợp sẵn cơ chế retry ngầm định (mặc định thử lại trong 1000ms).
   - Ngắn gọn, tường minh và báo lỗi rõ ràng nếu phần tử không xuất hiện kịp thời.
2. **Chỉ sử dụng `waitFor()` khi thực sự cần thiết**:
   - Khi cần kiểm tra hành vi không gắn liền với phần tử DOM (ví dụ: xác nhận spy method đã được gọi `expect(mockSubmit).toHaveBeenCalled()`, hoặc xác nhận router đã redirect).
   - **CẤM**: Cấm viết callback rỗng trong `waitFor(() => {})` hoặc lồng `waitFor` bên trong một `waitFor` khác.

```tsx
// ❌ DON'T: Dùng waitFor bọc getByRole một cách dài dòng và dễ lỗi
await waitFor(() => {
  expect(screen.getByRole('heading', { name: /danh sách gói tập/i })).toBeInTheDocument()
})

// ✅ DO: Sử dụng trực tiếp findByRole chuẩn mực
const heading = await screen.findByRole('heading', { name: /danh sách gói tập/i })
expect(heading).toBeInTheDocument()
```

### Nghiêm Cấm Gọi `act()` Thủ Công

> [!IMPORTANT]
> **Quy định về React `act()`:**  
> - Trong phiên bản React 18 và React Testing Library hiện đại, các thao tác của `@testing-library/user-event` và các truy vấn `findBy*` **đã tự động được bọc bên trong `act()`**.  
> - **CẤM TUYỆT ĐỐI** việc gọi thủ công `act(() => { ... })` trong mã nguồn kiểm thử. Nếu gặp cảnh báo *"An update to Component inside a test was not wrapped in act(...)"*, nguyên nhân 100% là do test case kết thúc trước khi Promise bất đồng bộ của component giải quyết xong.  
> - **Cách khắc phục chuẩn**: Chờ đợi kết quả bất đồng bộ bằng `await screen.findBy*` hoặc `await waitFor(...)` thay vì bọc `act()` thủ công để che giấu cảnh báo.

### Ưu Tiên Tuyệt Đối `userEvent` Thay Cho `fireEvent`

- `fireEvent.click()` chỉ đơn thuần kích hoạt sự kiện DOM `click` giả lập, bỏ qua hoàn toàn các sự kiện liên quan trong thực tế (`pointerdown`, `mousedown`, `focus`, `mouseup`, `click`).
- `@testing-library/user-event` mô phỏng 100% hành vi người dùng thật, tự động kích hoạt đầy đủ chuỗi sự kiện, kiểm tra trạng thái vô hiệu hóa (`disabled`) và focus:

```typescript
// ❌ DON'T: Dùng fireEvent cũ kỹ
fireEvent.change(input, { target: { value: 'Nguyễn Văn A' } })
fireEvent.click(button)

// ✅ DO: Dùng userEvent setup chuẩn mực
const user = userEvent.setup()
await user.type(input, 'Nguyễn Văn A')
await user.click(button)
```

---

## 6. Cấu Trúc Chuẩn Cho Một File Test & Pattern AAA (Case Studies)

### Quy Ước Định Danh Mã Test Case: `TC-[MODULE]-[INDEX]`
Mọi bài test phải có mã định danh duy nhất để dễ theo dõi trong báo cáo CI/CD và tài liệu QA:
- `TC-BTN-01`: Test case cho component Button.
- `TC-FORM-02`: Test case cho component Form.
- `TC-AUTH-03`: Test case cho authStore.
- `TC-PKG-VIEW-01`: Test case cho ActivePackagesView.

### Cấu Trúc 3 Bước Arrange - Act - Assert (AAA Pattern):
1. **Arrange (Chuẩn bị)**: Khởi tạo dữ liệu giả lập, thiết lập spies, render component với wrappers.
2. **Act (Hành động)**: Tương tác người dùng thông qua `userEvent` (click, type, keyboard navigate).
3. **Assert (Kiểm chứng)**: Khẳng định kỳ vọng giao diện hoặc tác vụ gọi API (`expect(...).toBeInTheDocument()`).

---

### Case Study 1: Component & UI Primitive Test (`SubmitButton.test.tsx`)

Minh họa kiểm thử UI Primitive với trạng thái loading spinner, vô hiệu hóa click khi submitting và accessibility role:

```tsx
// client/src/components/ui/SubmitButton.test.tsx
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SubmitButton } from './SubmitButton'

describe('SubmitButton Primitive Component', () => {
  it('TC-SUBMIT-BTN-01: renders default button with accessible submit name', () => {
    // 1. Arrange & Render
    render(<SubmitButton>Lưu Thay Đổi</SubmitButton>)

    // 2. Assert bằng Accessible Query
    const button = screen.getByRole('button', { name: /lưu thay đổi/i })
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'submit')
    expect(button).not.toBeDisabled()
  })

  it('TC-SUBMIT-BTN-02: disables button and displays loading spinner when loading is true', () => {
    // 1. Arrange & Render
    render(<SubmitButton loading={true}>Đang Xử Lý...</SubmitButton>)

    // 2. Assert
    const button = screen.getByRole('button', { name: /đang xử lý/i })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('TC-SUBMIT-BTN-03: prevents onClick execution when button is in loading state', async () => {
    // 1. Arrange
    const user = userEvent.setup()
    const handleClick = vi.fn()
    render(
      <SubmitButton loading={true} onClick={handleClick}>
        Xác Nhận
      </SubmitButton>
    )

    // 2. Act
    const button = screen.getByRole('button', { name: /xác nhận/i })
    await user.click(button)

    // 3. Assert
    expect(handleClick).not.toHaveBeenCalled()
  })
})
```

---

### Case Study 2: Integration & Server State Page Test (`ActivePackagesView.test.tsx`)

Minh họa kiểm thử kết hợp TanStack Query v5, mocked service qua `vi.spyOn`, và kiểm thử luồng hiển thị danh sách gói tập:

```tsx
// client/src/pages/member/subscription/ActivePackagesView.test.tsx
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithQueryClient, createTestQueryClient } from '@/test/query-test-utils'
import packageService, { type Package } from '@/services/package.service'
import { Card, Button, Badge } from '@/components/ui'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'

// Presentational component mẫu chuẩn mực Tháp Ngữ Nghĩa
function ActivePackagesView({ onSelect }: { onSelect: (pkgId: string) => void }) {
  const { data: packages, isLoading, isError } = useQuery({
    queryKey: queryKeys.packages.active(),
    queryFn: async () => {
      const res = await packageService.list({ status: 'active' })
      return res.data
    },
  })

  if (isLoading) {
    return <p role="status">Đang tải danh sách gói tập...</p>
  }

  if (isError) {
    return <p role="alert">Không thể tải danh sách gói tập. Vui lòng thử lại.</p>
  }

  return (
    <Card as="section" aria-labelledby="packages-heading" variant="compact" className="p-4">
      <header>
        <h2 id="packages-heading" className="text-xl font-bold text-white">
          Gói Tập Đang Hoạt Động
        </h2>
      </header>
      <ul className="mt-4 space-y-3">
        {packages?.map((pkg) => (
          <li key={pkg.packageId}>
            <Card as="article" variant="compact" className="p-3 flex items-center justify-between">
              <header>
                <h3 className="font-semibold text-white">{pkg.name}</h3>
                <p className="text-sm text-[var(--rogym-text-secondary)]">{Number(pkg.price).toLocaleString()} đ</p>
              </header>
              <Button variant="primary" size="compact" onClick={() => onSelect(pkg.packageId)}>
                Chọn gói này
              </Button>
            </Card>
          </li>
        ))}
      </ul>
    </Card>
  )
}

describe('ActivePackagesView Integration Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('TC-PKG-VIEW-01: displays loading status initially then renders packages from API', async () => {
    // 1. Arrange Mock Data Chuẩn Interface Package
    const mockData: Package[] = [
      {
        packageId: 'pkg-1',
        packageCode: 'HV1M',
        name: 'Gói Hội Viên Tháng',
        price: '600000',
        durationDays: 30,
        benefits: 'Gym + Yoga',
        includesPt: false,
        status: 'active',
        stats: null,
        createdAt: '2026-01-01T00:00:00Z',
        deletedAt: null,
      },
      {
        packageId: 'pkg-2',
        packageCode: 'PT12B',
        name: 'Gói PT 12 Buổi',
        price: '3600000',
        durationDays: 60,
        benefits: '12 buổi kèm 1-1',
        includesPt: true,
        status: 'active',
        stats: null,
        createdAt: '2026-01-01T00:00:00Z',
        deletedAt: null,
      },
    ]
    vi.spyOn(packageService, 'list').mockResolvedValue({
      data: mockData,
      meta: { page: 1, pageSize: 10, total: 2 },
    })

    const handleSelect = vi.fn()
    const queryClient = createTestQueryClient()

    // 2. Act: Render với QueryClient cô lập
    renderWithQueryClient(<ActivePackagesView onSelect={handleSelect} />, { queryClient })

    // Kiểm tra trạng thái tải ban đầu
    expect(screen.getByRole('status')).toHaveTextContent(/đang tải danh sách/i)

    // 3. Assert: Chờ dữ liệu trả về qua findByRole chuẩn W3C
    const heading = await screen.findByRole('heading', { level: 2, name: /gói tập đang hoạt động/i })
    expect(heading).toBeInTheDocument()

    // Xác nhận render đúng các bài viết con
    expect(screen.getByRole('heading', { level: 3, name: 'Gói Hội Viên Tháng' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Gói PT 12 Buổi' })).toBeInTheDocument()

    // 4. Act tương tác người dùng
    const user = userEvent.setup()
    const chooseButtons = screen.getAllByRole('button', { name: /chọn gói này/i })
    await user.click(chooseButtons[0])

    // 5. Assert callback
    expect(handleSelect).toHaveBeenCalledWith('pkg-1')
  })

  it('TC-PKG-VIEW-02: displays error alert when service API fails', async () => {
    // 1. Arrange Mock Lỗi Network
    vi.spyOn(packageService, 'list').mockRejectedValue(new Error('Network Error'))
    const queryClient = createTestQueryClient()

    // 2. Act
    renderWithQueryClient(<ActivePackagesView onSelect={vi.fn()} />, { queryClient })

    // 3. Assert: Chờ thông báo lỗi hiển thị với role alert
    const errorAlert = await screen.findByRole('alert')
    expect(errorAlert).toHaveTextContent(/không thể tải danh sách gói tập/i)
  })
})
```

---

## 7. Kiểm Thử Tiếp Cận (Accessibility `vitest-axe`), Ma Trận Tương Phản & Token Snapshot Oracle

Để đảm bảo các quy chuẩn Semantic Design System và Trợ năng WCAG 2.1 AA được kiểm chứng tự động liên tục, RoGym tích hợp 3 cơ chế kiểm thử chuyên biệt:

```mermaid
flowchart LR
    classDef testBox fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef toolBox fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph A11y_Testing ["Bộ Ba Kiểm Chứng Ngữ Nghĩa & Trợ Năng Tự Động"]
        T1["1. vitest-axe<br/>DOM Tree a11y audit"]:::testBox
        T2["2. audit:contrast Engine<br/>Relative Luminance WCAG AA"]:::testBox
        T3["3. Token Snapshot Oracle<br/>Computed CSS Token Regression"]:::testBox
    end

    T1 --> R1["Chặn 0 vi phạm axe-core"]:::toolBox
    T2 --> R2["Text ≥ 4.5:1, UI ≥ 3.0:1"]:::toolBox
    T3 --> R3["Phát hiện trôi giá trị token"]:::toolBox
```

### 7.1. Kiểm thử Tự Động Tiếp Cận với `vitest-axe` (`SEM-A11Y-001..012`)
Mọi UI Primitive và Page Layout cốt lõi bắt buộc phải có test case chạy qua `vitest-axe` để khẳng định cây DOM không vi phạm bất kỳ tiêu chuẩn WCAG nào:

```tsx
// src/components/ui/FormField.test.tsx
import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { FormField } from './FormField'
import { Input } from './Input'

expect.extend(matchers)

describe('FormField Accessibility', () => {
  it('TC-A11Y-FORM-01: renders without axe accessibility violations', async () => {
    const { container } = render(
      <FormField label="Email hội viên" required error="Email không hợp lệ">
        <Input type="email" placeholder="member@rogym.vn" />
      </FormField>
    )

    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
```

### 7.2. Kiểm Tra Tương Phản Tự Động `audit:contrast` (`SEM-A11Y-010`)
Độ tương phản màu sắc không phụ thuộc vào cảm tính. Hệ thống sử dụng engine tính toán Relative Luminance theo công thức chuẩn W3C để kiểm tra tự động ma trận các cặp màu văn bản và nền (`contrast-pairs.json`):

- **Text thường (< 18pt hoặc < 14pt bold)**: Tỷ lệ tương phản tối thiểu $\ge 4.5:1$.
- **Text lớn (≥ 18pt hoặc ≥ 14pt bold) & UI Primitives**: Tỷ lệ tương phản tối thiểu $\ge 3.0:1$.
- **Kiểm tra song song cả hai theme**: Bắt buộc đạt chuẩn trên cả Dark Mode (`:root`) và Light Mode (`[data-theme=light]`).

```bash
# Lệnh kiểm tra tương phản tự động toàn bộ ma trận tokens
npm run audit:contrast
```

### 7.3. Kiểm Thử Token Snapshot Oracle (`SEM-TOKEN-008`)
Để ngăn chặn việc vô tình thay đổi giá trị biến CSS, phá vỡ fallback hoặc làm trôi computed value trong quá trình tái cấu trúc, bộ kiểm thử snapshot computed style (`token-computed-snapshot.test.ts`) đóng vai trò là "Thầy Bói Tiên Tri" (Oracle) ghi nhận chính xác 100% computed values:

```bash
# Lệnh chạy kiểm thử snapshot oracle cho token hệ thống
npm test -- src/styles/__tests__/token-computed-snapshot.test.ts --run
```

---

## 8. Đo Lường Độ Phủ (Coverage) & PR Definition of Done (DoD 10 Tiêu Chí)

### Ngưỡng Coverage V8 Bắt Buộc

Trong [`client/vitest.config.ts`](../vitest.config.ts), quy chuẩn bắt buộc đo lường kiểm thử qua V8 Coverage Engine với các ngưỡng tối thiểu sau đối với mã nguồn nghiệp vụ cốt lõi:

- **Statements (Độ phủ câu lệnh)**: $\ge 90\%$
- **Branches (Độ phủ nhánh điều kiện rẽ nhánh `if/else`, switch)**: $\ge 85\%$
- **Functions (Độ phủ hàm và closures)**: $\ge 90\%$
- **Lines (Độ phủ dòng code)**: $\ge 90\%$

Khi chạy lệnh `npm run test:coverage`, runner sẽ xuất bảng thống kê trực quan và tạo báo cáo `lcov.info` phục vụ phân tích tự động trên SonarQube Cloud.

### Bảng 10 Tiêu Chí Definition of Done Bắt Buộc Trước Khi Mở PR

Trước khi một Pull Request được phép merge vào nhánh chính (`develop` hoặc `main`), lập trình viên bắt buộc phải đáp ứng đủ **10 tiêu chí Definition of Done (DoD)**:

| STT | Tiêu Chí Definition of Done | Lệnh / Công Cụ Xác Minh | Yêu Cầu Chấp Thuận Tuyệt Đối |
| :---: | :--- | :--- | :--- |
| **1** | **Unit & Component Tests Pass** | `npm test` | 100% test suites đạt PASS (0 lỗi, 0 test bị skip không có lý do). |
| **2** | **TypeScript Zero Errors** | `npm run type-check` | `tsc --noEmit` hoàn thành với 0 lỗi; cấm dùng kiểu `any` (`: any`, `as any`). |
| **3** | **Tháp Ngữ Nghĩa Semantic** | `audit-conventions.mjs` | Không có thẻ `<button>` hoặc `<form>` raw ngoài `src/components/ui/` và `shared/`. |
| **4** | **Chú Thích Ngoại Lệ Nonsemantic** | `audit-conventions.mjs` | 100% thẻ `<div>` và `<span>` ngoài UI Primitives bắt buộc có comment `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do] */}`. |
| **5** | **Kỷ Luật 100% CSS HEX** | `verify-batch-3.mjs` | 0 mã màu `rgba`, `rgb`, `hsl`, `hsla`, `color-mix` trong toàn bộ file CSS. |
| **6** | **Accessibility (W3C APG)** | Vitest RTL queries | Mọi control tương tác đều có accessible name; form field liên kết chặt chẽ `label/id`. |
| **7** | **A11y Automated Checks (`vitest-axe`)** | `vitest-axe` | 0 vi phạm khả năng tiếp cận WCAG trên các UI primitives cốt lõi (`SEM-A11Y-001..012`). |
| **8** | **Độ Tương Phản WCAG AA** | `npm run audit:contrast` | 100% cặp màu đạt $\ge 4.5:1$ (text) và $\ge 3.0:1$ (UI) trên cả Dark và Light mode. |
| **9** | **Token Computed Snapshot Oracle** | `token-computed-snapshot.test.ts` | 100% snapshot trùng khớp, không có hồi quy computed styles ngoài ý muốn. |
| **10** | **Peer Review Phê Duyệt** | GitHub Code Review | Đạt ít nhất 1 phê duyệt (Approval) từ Senior Developer / Tech Lead. |

---

## 9. Bảng Checklist Định Lượng 10 Điểm Tự Đánh Giá Test Suite Trước Khi Mở PR

Trước khi gửi Pull Request liên quan đến kiểm thử hoặc tính năng mới, lập trình viên bắt buộc phải tự đối soát bộ kiểm thử theo bảng định lượng 10 điểm sau:

| STT | Tiêu Chí Kiểm Tra (Checklist Item) | Quy Chuẩn Tham Chiếu | Ngưỡng Định Lượng / Yêu Cầu Kỹ Thuật | Phương Thức Kiểm Tra & Mã Lệnh | Trạng Thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **1** | **Cô Lập Kiểm Thử** | Test Isolation Protocol | Có `beforeEach` dọn dẹp state và mocks (`vi.clearAllMocks()`, store resets); 100% test độc lập. | Code review & test runner | Bắt buộc |
| **2** | **Không Mock `useQuery`** | Mocking Boundaries | Dùng `renderWithQueryClient` thay vì mock module `@tanstack/react-query`. | `grep -rn "vi.mock('@tanstack" src/` (kết quả 0) | Bắt buộc |
| **3** | **W3C Accessible Role** | Query Priority Matrix | Sử dụng `getByRole` / `findByRole` kèm tùy chọn `name` làm phương thức tìm kiếm chính (Bậc 1). | Code review RTL queries | Bắt buộc |
| **4** | **Hạn Chế Tuyệt Đối `data-testid`** | Non-semantic Test Ban | Không dùng `getByTestId` cho nút, input, heading; chỉ dùng cho Recharts SVG/Canvas kèm comment ngoại lệ. | Code review RTL queries | Bắt buộc |
| **5** | **Thao Tác Người Dùng Chuẩn** | User Interaction Fidelity | 100% tương tác click/gõ phím dùng `userEvent.setup()` thay cho `fireEvent`. | `grep -rn "fireEvent" src/` (kết quả 0) | Bắt buộc |
| **6** | **Async Assertions Tường Minh** | Async Timing Rule | Chờ đợi phần tử API bằng `await screen.findByRole(...)`; không dùng callback rỗng `waitFor(() => {})`. | Code review async logic | Bắt buộc |
| **7** | **Cấm `act()` Thủ Công** | React 18 Concurrency Rule | Tuyệt đối 0 lệnh gọi thủ công `act(() => { ... })` trong file test. | `grep -rn "act(" src/**/*.test.tsx` (kết quả 0) | Bắt buộc |
| **8** | **Đầy Đủ Luồng Lỗi (Error UX)** | Full State Coverage | Tối thiểu 1 test case cho trạng thái tải (`isLoading`) và 1 test case cho lỗi mạng (`isError` / `role="alert"`). | Test suite inspection | Bắt buộc |
| **9** | **Định Danh Test Case Chuẩn** | TC Naming Symmetry | 100% câu lệnh `it(...)` tuân thủ định dạng chuẩn `it('TC-[MODULE]-[INDEX]: description', ...)`. | Test report regex review | Bắt buộc |
| **10** | **Tốc Độ Chạy & Coverage** | V8 Quality Thresholds | Suite chạy dưới 2 giây trên local; đạt ngưỡng Statements $\ge 90\%$, Branches $\ge 85\%$. | `npm run test:coverage` | Bắt buộc |

---

## 10. Ánh Xạ Tooling Kiểm Toán CI & Static Rules

Hệ thống CI Gatekeeper kiểm soát việc thực thi kiểm thử và quy chuẩn chất lượng thông qua:

| Mã Kiểm Toán | Loại Kiểm Tra | Ngưỡng Bắt Buộc | Lệnh Thực Thi Trong Pipeline CI | Hành Động Khi Thất Bại |
| :---: | :--- | :--- | :--- | :--- |
| **TEST_RUNNER** | Unit & Integration Tests | 100% PASS (0 thất bại) | `npm test` | Chặn merge PR; kiểm tra logs và sửa lỗi test case thất bại. |
| **COVERAGE_GATE** | Độ phủ V8 Engine | Statements $\ge 90\%$, Branches $\ge 85\%$ | `npm run test:coverage` | Bổ sung test cases cho các nhánh điều kiện `if/else` còn thiếu. |
| **CONVENTIONS_GATE**| Kiểm toán tĩnh 19 Rules | 0 Errors trên toàn dự án | `node client/scripts/audit-conventions.mjs` | Khắc phục vi phạm quy chuẩn theo mã lỗi trước khi commit. |
| **TYPE_CHECK** | TypeScript Type Safety | 0 Errors, 0 `any` | `npm run type-check` | Khai báo kiểu tường minh cho toàn bộ props, return values và state. |
| **CONTRAST_CHECK** | Độ tương phản WCAG AA | 0 Vi phạm contrast | `npm run audit:contrast` | Điều chỉnh token màu trong `tokens/semantic.css`. |
| **TOKEN_ORACLE** | Snapshot Computed Tokens | Snapshot khớp 100% | `npm test -- token-computed-snapshot.test.ts` | Điều tra nguyên nhân thay đổi computed token hoặc cập nhật snapshot có chủ đích. |
