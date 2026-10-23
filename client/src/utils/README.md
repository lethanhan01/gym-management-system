# RoGym Utilities & Domain Calculators Architecture (README)

> **Cẩm Nang Kiến Trúc & Tiện Ích Thuần Túy RoGym Frontend (`client/src/utils/`)**  
> *Phiên bản:* 2.0.0 (React Enterprise Standard)  
> *Cập nhật lần cuối:* 2026-10-23  
> *Phạm vi áp dụng:* Toàn bộ lập trình viên frontend khi tạo mới, sử dụng, hoặc tái cấu trúc các hàm tiện ích, formatters, bộ lọc PII và các bộ tính toán nghiệp vụ trong RoGym Management System.  
> *Tài liệu liên quan:* [Cổng Quy Chuẩn Master Frontend](../../FRONTEND_CONVENTIONS.md) | [Kiến Trúc Hạ Tầng Thư Viện Lõi (`src/lib/README.md`)](../lib/README.md) | [Chuyên Đề 01: Kiến Trúc & Cấu Trúc Thư Mục](../../docs/01-architecture-and-structure.md) | [Chuyên Đề 03: 19 Tiêu Chuẩn Coding](../../docs/03-coding-standards.md)

---

## MỤC LỤC TỔNG QUAN

1. [Chương 1: Kiến Trúc Phân Hệ Tiện Ích & 3 Vùng Trách Nhiệm (Core Architecture)](#chương-1-kiến-trúc-phân-hệ-tiện-ích-3-vùng-trách-nhiệm-core-architecture)
2. [Chương 2: Tối Ưu Bundle Size Theo Chuẩn Vercel: Cấm Monolithic Barrel & Dùng Direct Imports](#chương-2-tối-ưu-bundle-size-theo-chuẩn-vercel-cấm-monolithic-barrel-dùng-direct-imports)
3. [Chương 3: Tính Thuần Túy Của Hàm & An Toàn Múi Giờ UTC+7 (Pure Functions & Timezone Safety)](#chương-3-tính-thuần-túy-của-hàm-an-toàn-múi-giờ-utc7-pure-functions-timezone-safety)
4. [Chương 4: Nhận Diện Anti-patterns & Cẩm Nang Tái Cấu Trúc (Refactoring Playbook)](#chương-4-nhận-diện-anti-patterns-cẩm-nang-tái-cấu-trúc-refactoring-playbook)
5. [Chương 5: Cây Quyết Định Định Vị Tiện Ích Trong 15 Giây (Decision Tree)](#chương-5-cây-quyết-định-định-vị-tiện-ích-trong-15-giây-decision-tree)
6. [Chương 6: Catalog Toàn Diện 100% Modules Tại `utils/` (15 Modules)](#chương-6-catalog-toàn-diện-100-modules-tại-utils-15-modules)
7. [Chương 7: Tiêu Chuẩn Kiểm Thử Tiện Ích Với Vitest (Unit Testing Standards)](#chương-7-tiêu-chuẩn-kiểm-thử-tiện-ích-với-vitest-unit-testing-standards)
8. [Chương 8: Quy Định Bắt Buộc & Bảng Tra Cứu Nhanh 5 Giây (Quick Reference)](#chương-8-quy-định-bắt-buộc-bảng-tra-cứu-nhanh-5-giây-quick-reference)

---

## CHƯƠNG 1: KIẾN TRÚC PHÂN HỆ TIỆN ÍCH & 3 VÙNG TRÁCH NHIỆM (CORE ARCHITECTURE)

Thư mục `client/src/utils/` là nơi tập trung các hàm tiện ích thuần túy (Pure Functions) và các bộ tính toán nghiệp vụ (Calculators) phục vụ toàn bộ ứng dụng frontend. Phân hệ được chia thành **3 vùng trách nhiệm chuyên biệt**:

```mermaid
graph TD
    subgraph "RoGym Utilities Architecture (@/utils)"
        V1["Vùng 1: Generic Utilities (Không phụ thuộc nghiệp vụ)<br/>- cn.ts: Gộp Tailwind classes an toàn<br/>- date.ts: Định dạng ngày giờ UTC+7<br/>- currency.ts & formatters.ts: Định dạng tiền tệ VND & số học"]
        V2["Vùng 2: Platform & Security<br/>- pii-masker.ts: Ẩn thông tin cá nhân (SĐT, Email, CCCD, STK)<br/>- backoff-retry.ts: Thuật toán Exponential Backoff + Full Jitter<br/>- line-browser.ts: Phát hiện môi trường LINE In-App Browser"]
        V3["Vùng 3: Domain Business Calculators (Tính toán nghiệp vụ gym)<br/>- subscription.ts & subscriptionResponse.ts: Kiểm tra hiệu lực gói tập<br/>- shift.ts: Chuyển đổi ca làm việc nhân viên<br/>- package.ts: Bóc tách quyền lợi gói tập<br/>- status.ts: Ánh xạ trạng thái backend sang UI Tone & Label<br/>- score-utils.ts: Điểm số thể trạng & tone màu<br/>- staff-schedule-calendar.ts: Tính toán lưới lịch làm việc"]
    end
```

### 1.1 Phân Định Rạch Ròi Giữa `@/utils` và `@/lib`

Để tránh nhầm lẫn và trùng lặp trách nhiệm trong dự án, lập trình viên cần tuân thủ ranh giới phân định sau:

| Tiêu Chí | Thư Mục `client/src/utils/` | Thư Mục `client/src/lib/` |
| :--- | :--- | :--- |
| **Bản chất** | Hàm tính toán thuần túy (Pure Functions), formatters và calculators. | Cấu hình hạ tầng mạng, adapter thư viện bên thứ 3 và SDKs. |
| **Ví dụ điển hình** | `formatDate`, `formatVnd`, `maskPII`, `hasActiveSubscription`, `cn`. | `api.ts` (Axios), `logger.ts`, `i18n.ts`, `liff.ts`, `query-keys.ts`, `toast.tsx`. |
| **Side-effects** | 100% không có side-effect; không gọi network, không khởi tạo global client. | Có thể chứa singletons, interceptors, SDK event listeners hoặc third-party wrappers. |
| **Trạng thái (State)** | Không nắm giữ mutable state hoặc in-memory state. | Có thể quản lý state kết nối (LIFF session, Axios interceptors, cache key mapping). |

---

## CHƯƠNG 2: TỐI ƯU BUNDLE SIZE THEO CHUẨN VERCEL: CẤM MONOLITHIC BARREL & DÙNG DIRECT IMPORTS

### 2.1 Quy Tắc Vercel `bundle-barrel-imports`

> [!WARNING]
> **CẢNH BÁO BUNDLE SIZE:** File `client/src/utils/index.ts` hiện tại re-export toàn bộ 15 modules. Đây là một anti-pattern khiến cơ chế Tree-shaking của Vite/Rollup gặp khó khăn khi tối ưu gói mã nguồn build production.

#### Phân Tích Kỹ Thuật (Tree-shaking Hazard):
Khi một component chỉ cần hàm `cn` để gộp class CSS:
- Nếu import qua barrel: `import { cn } from '@/utils'`
- Trình đóng gói bundler có nguy cơ phải phân tích và nạp kèm các dependencies nặng từ các module khác trong barrel (như logic regex phức tạp của `pii-masker.ts`, cấu trúc tính toán ngày tháng của `date.ts`).
- Kết quả: Làm tăng kích thước initial JavaScript chunk không cần thiết, làm chậm chỉ số LCP và FCP trên thiết bị di động.

### 2.2 Quy Chuẩn Import Trực Tiếp (Granular Direct Imports)

Mọi module tại `client/src/utils/` bắt buộc phải được import trực tiếp từ file đích danh:

```tsx
// ❌ TRÁNH: Import toàn bộ qua monolithic barrel
import { cn, formatDate, formatVnd } from '@/utils'

// ✅ NÊN LÀM: Import trực tiếp theo từng tệp chức năng
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/date'
import { formatVnd } from '@/utils/currency'
import { maskPII } from '@/utils/pii-masker'
```

---

## CHƯƠNG 3: TÍNH THUẦN TÚY CỦA HÀM & AN TOÀN MÚI GIỜ UTC+7 (PURE FUNCTIONS & TIMEZONE SAFETY)

### 3.1 Tiêu Chí Pure Function Bắt Buộc Cho Tầng `utils/`

Mọi hàm được đặt tại thư mục `utils/` bắt buộc phải thỏa mãn 3 tiêu chí:
1. **Deterministic (Định lượng xác định):** Cùng một tham số đầu vào luôn luôn trả về cùng một kết quả đầu ra.
2. **Zero Side-effects (Không tác dụng phụ):** Không thay đổi tham số truyền vào (no mutations), không đọc/ghi biến toàn cục bên ngoài hàm, không phát sinh network request ngầm.
3. **Fail-safe (An toàn trước giá trị dị biệt):** Luôn xử lý an toàn khi tham số là `null`, `undefined`, chuỗi rỗng `""` hoặc số không hợp lệ `NaN`. Không bao giờ để phát sinh lỗi `Uncaught TypeError` làm crash ứng dụng.

### 3.2 Khóa Cứng Múi Giờ Việt Nam `Asia/Ho_Chi_Minh` (UTC+7)

Trong ứng dụng quản lý phòng gym, việc lệch ngày tháng giữa học viên và phòng tập sẽ dẫn đến sai lệch lịch tập và trạng thái hợp đồng. Module [`date.ts`](date.ts) khóa cứng múi giờ chuẩn:

```typescript
export const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh'

// Mọi phép định dạng hiển thị ngày giờ bắt buộc gắn timezone cố định:
export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  // Tự động fallback và ép múi giờ Asia/Ho_Chi_Minh
}
```

---

## CHƯƠNG 4: NHẬN DIỆN ANTI-PATTERNS & CẨM NANG TÁI CẤU TRÚC (REFACTORING PLAYBOOK)

### 4.1 Bảng Nhận Diện 3 Anti-patterns Trong Code Hiện Tại

| Anti-pattern Hiện Tại | Vị Trí Code | Rủi Ro Kỹ Thuật | Giải Pháp Chuẩn Mực |
| :--- | :--- | :--- | :--- |
| **1. Trộn lẫn Domain Calculators vào Utils** | `subscription.ts`, `shift.ts`, `package.ts`, `score-utils.ts` nằm ngay gốc `src/utils/` | Vi phạm ranh giới kiến trúc: logic nghiệp vụ phòng gym bị đặt lẫn với tiện ích thuần túy dùng chung. | Chuyển dần các file này sang `src/features/<domain>/utils` hoặc gom vào thư mục con `src/utils/domain/`. |
| **2. Tồn tại 2 file trùng chức năng** | `src/utils/cn.ts` và `src/utils/utils.ts` | Gây phân mảnh import: một số file import `cn` từ `cn.ts`, file khác import từ `utils.ts` hoặc barrel `index.ts`. | Thống nhất dùng duy nhất `src/utils/cn.ts`, đánh dấu `utils.ts` là deprecated và dọn dẹp dần. |
| **3. Monolithic Barrel Export** | `src/utils/index.ts` re-export 15 modules | Phá vỡ tree-shaking, kéo theo toàn bộ module vào bundle khi chỉ cần 1 hàm nhỏ. | Loại bỏ thói quen import từ `@/utils`, chuyển sang import đích danh `@/utils/<file>`. |

### 4.2 Lộ Trình Tái Cấu Trúc 3 Giai Đoạn (Refactoring Roadmap)

```mermaid
flowchart LR
    P1["<b>Giai đoạn 1 (Hiện tại)</b><br/>• Giữ nguyên vị trí vật lý<br/>• Thiết lập chuẩn Direct Imports<br/>• Ngăn chặn phát sinh barrel mới"]
    P2["<b>Giai đoạn 2 (Chuẩn hóa)</b><br/>• Gộp utils.ts vào cn.ts<br/>• Nhóm Domain Calculators vào utils/domain/<br/>• Thêm deprecation warning cho index.ts"]
    P3["<b>Giai đoạn 3 (Feature-driven)</b><br/>• Đưa subscription.ts về features/subscription<br/>• Đưa shift.ts về features/staff<br/>• utils/ chỉ còn Pure Generic Utils"]

    P1 --> P2 --> P3
```

---

## CHƯƠNG 5: CÂY QUYẾT ĐỊNH ĐỊNH VỊ TIỆN ÍCH TRONG 15 GIÂY (DECISION TREE)

Khi tạo một hàm hỗ trợ mới, lập trình viên sử dụng cây quyết định sau để chọn đúng vị trí đặt code:

```mermaid
flowchart TD
    Start(["Tôi cần viết một hàm tiện ích mới"]) --> Q1{"Hàm có chứa logic nghiệp vụ phòng gym không?<br/>(Gói tập, ca làm, hội viên, điểm số)"}
    
    Q1 -- "Có (Chứa domain logic)" --> Q2{"Hàm được dùng ở nhiều trang/vai trò khác nhau hay chỉ 1 trang?"}
    Q2 -- "Dùng chung nhiều vai trò" --> LocDomain["Đặt tại src/utils/ (Domain Calculators)<br/>Ví dụ: subscription.ts, shift.ts"]
    Q2 -- "Chỉ dùng riêng 1 trang/tính năng" --> LocColocate["Co-location: Đặt tại thư mục trang đó<br/>Ví dụ: src/pages/owner/reports/report-utils.ts"]
    
    Q1 -- "Không (Thuần túy kỹ thuật / Format)" --> Q3{"Hàm có kết nối network, SDK ngoài, hay logging không?"}
    Q3 -- "Có (Network / SDK / Infra)" --> LocLib["Đặt tại src/lib/<br/>Ví dụ: api.ts, logger.ts, liff.ts"]
    Q3 -- "Không (Hàm thuần túy: date, math, string, cn)" --> LocUtils["Đặt tại src/utils/<br/>Ví dụ: date.ts, currency.ts, cn.ts"]
```

---

## CHƯƠNG 6: CATALOG TOÀN DIỆN 100% MODULES TẠI `UTILS/` (15 MODULES)

### 6.1 Nhóm 1: Generic Utilities (Tiện Ích Thuần Túy)

#### 1. `cn.ts` (Class Names Merger)
- **Đường dẫn:** [`cn.ts`](cn.ts) | **Phụ thuộc:** `clsx`, `tailwind-merge`
- **Các hàm xuất bản:** `cn(...inputs: ClassValue[]): string`
- **Vai trò:** Hợp nhất classnames có điều kiện và tự động xử lý xung đột class Tailwind (ví dụ: `px-2` bị ghi đè chuẩn xác bởi `px-4`).

#### 2. `date.ts` (DateTime Formatter)
- **Đường dẫn:** [`date.ts`](date.ts) | **Kiểm thử:** [`date.test.ts`](date.test.ts)
- **Các hàm xuất bản:** `formatDate`, `formatDateTime`, `formatTime`, `todayInput`, `startOfLocalDayIso`, `endOfLocalDayIso`.
- **Vai trò:** Định dạng ngày giờ chuẩn ISO UTC sang giờ hiển thị Việt Nam (`Asia/Ho_Chi_Minh`), hỗ trợ các component lịch và form nhập ngày.

#### 3. `currency.ts` (Currency Formatter)
- **Đường dẫn:** [`currency.ts`](currency.ts) | **Kiểm thử:** [`currency.test.ts`](currency.test.ts)
- **Các hàm xuất bản:** `formatVnd(amount: number): string`, `formatVndCompact(amount: number): string`.
- **Vai trò:** Định dạng số tiền sang định dạng tiền tệ Việt Nam Đồng (ví dụ: `1500000` ➔ `1.500.000 ₫`, `15000000` ➔ `15 Tr`).

#### 4. `formatters.ts` (Memoized High-Performance Formatters)
- **Đường dẫn:** [`formatters.ts`](formatters.ts) | **Kiểm thử:** [`formatters.test.ts`](formatters.test.ts)
- **Các hàm xuất bản:** `formatCurrency`, `formatNumber`, `formatPercentage`.
- **Vai trò:** Quản lý bộ đệm `Intl.NumberFormat` cache trong `Map` để tái sử dụng instance, ngăn chặn nghẽn Garbage Collection khi render bảng hàng nghìn dòng.

---

### 6.2 Nhóm 2: Platform & Security

#### 5. `pii-masker.ts` (Personally Identifiable Information Masker)
- **Đường dẫn:** [`pii-masker.ts`](pii-masker.ts) | **Kiểm thử:** [`pii-masker.test.ts`](pii-masker.test.ts)
- **Các hàm xuất bản:** `maskPII(value: string, type: PIIType): string`, `maskObjectPII(data: T): T`.
- **Vai trò:** Che giấu các trường dữ liệu nhạy cảm theo quy định bảo vệ dữ liệu cá nhân (SĐT: `090 ••• 1234`, CCCD: `•••••••• 5678`, STK: `•••• •••• •••• 1234`).

#### 6. `backoff-retry.ts` (Network Resilience Retry Algorithm)
- **Đường dẫn:** [`backoff-retry.ts`](backoff-retry.ts) | **Kiểm thử:** [`backoff-retry.test.ts`](backoff-retry.test.ts)
- **Các hàm xuất bản:** `retryWithBackoff<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T>`.
- **Vai trò:** Thử lại request bất đồng bộ khi gặp lỗi mạng tạm thời bằng thuật toán Exponential Backoff kết hợp Full Jitter ngẫu nhiên.

#### 7. `line-browser.ts` (LINE In-App Browser Detector)
- **Đường dẫn:** [`line-browser.ts`](line-browser.ts) | **Kiểm thử:** [`line-browser.test.ts`](line-browser.test.ts)
- **Các hàm xuất bản:** `isLineBrowser(): boolean`.
- **Vai trò:** Phát hiện người dùng đang truy cập bằng trình duyệt in-app của LINE để kích hoạt giao diện tối ưu Safe Area Insets.

---

### 6.3 Nhóm 3: Domain Business Calculators (Tính Toán Nghiệp Vụ)

#### 8. `subscription.ts` (Subscription Validity Calculator)
- **Đường dẫn:** [`subscription.ts`](subscription.ts) | **Kiểm thử:** [`subscription.test.ts`](subscription.test.ts)
- **Các hàm xuất bản:** `hasActiveSubscription(subscriptions: Subscription[]): boolean`, `isSubscriptionActive(sub: Subscription): boolean`.
- **Vai trò:** Kiểm tra xem hội viên có gói tập nào đang còn hiệu lực tính đến ngày hiện tại theo giờ Việt Nam.

#### 9. `subscriptionResponse.ts` (Subscription API Response Parser)
- **Đường dẫn:** [`subscriptionResponse.ts`](subscriptionResponse.ts) | **Kiểm thử:** [`subscriptionResponse.test.ts`](subscriptionResponse.test.ts)
- **Các hàm xuất bản:** `parseSubscriptionResponse(data: unknown): Subscription[]`, `InvalidSubscriptionResponseError`.
- **Vai trò:** Bóc tách và kiểm tra tính toàn vẹn cấu trúc danh sách hợp đồng trả về từ API backend.

#### 10. `package.ts` (Package Benefits Parser)
- **Đường dẫn:** [`package.ts`](package.ts) | **Kiểm thử:** [`package.test.ts`](package.test.ts)
- **Các hàm xuất bản:** `parsePackageBenefits(benefits: string | string[]): string[]`.
- **Vai trò:** Phân tích chuỗi quyền lợi gói tập hỗ trợ cả định dạng mảng JSON lẫn văn bản ngăn cách bằng dấu xuống dòng.

#### 11. `shift.ts` (Staff Shift Mapper)
- **Đường dẫn:** [`shift.ts`](shift.ts)
- **Các hàm xuất bản:** `getShiftLabel(shift: string): string`, `getShiftTime(shift: string): string`.
- **Vai trò:** Chuyển đổi mã ca làm việc (`morning`, `afternoon`, `evening`) sang nhãn hiển thị và khung giờ làm việc.

#### 12. `staff-schedule-calendar.ts` (Staff Calendar Range Calculator)
- **Đường dẫn:** [`staff-schedule-calendar.ts`](staff-schedule-calendar.ts)
- **Các hàm xuất bản:** `getMonthDateRange(year: number, month: number): { startDate: string, endDate: string }`.
- **Vai trò:** Tính toán khoảng ngày đầu tháng và cuối tháng phục vụ truy vấn và dựng lưới lịch phân ca nhân viên.

#### 13. `status.ts` (Status to UI Tone Mapper)
- **Đường dẫn:** [`status.ts`](status.ts) | **Kiểm thử:** [`status.test.ts`](status.test.ts)
- **Các hàm xuất bản:** `getStatusTone(status: string): Tone`, `getStatusLabel(status: string): string`.
- **Vai trò:** Ánh xạ trạng thái chuỗi (`active`, `pending`, `expired`, `cancelled`) sang Semantic Tone tương ứng (`success`, `warning`, `danger`, `neutral`).

#### 14. `score-utils.ts` (Physical Score & Tone Calculator)
- **Đường dẫn:** [`score-utils.ts`](score-utils.ts) | **Kiểm thử:** [`score-utils.test.ts`](score-utils.test.ts)
- **Các hàm xuất bản:** `getScoreTone(score: number): Tone`, `getScoreColor(score: number): string`.
- **Vai trò:** Tính toán màu sắc và tone đánh giá dựa trên thang điểm thể trạng học viên (0–100).

#### 15. `utils.ts` (Legacy Helper - Deprecated)
- **Đường dẫn:** [`utils.ts`](utils.ts) | **Kiểm thử:** [`utils.test.ts`](utils.test.ts)
- **Vai trò:** File cũ chứa hàm `cn`. Được giữ lại để tương thích ngược, khuyến khích chuyển sang dùng `cn.ts`.

---

## CHƯƠNG 7: TIÊU CHUẨN KIỂM THỬ TIỆN ÍCH VỚI VITEST (UNIT TESTING STANDARDS)

Toàn bộ các hàm tại thư mục `utils/` phải có độ bao phủ kiểm thử cao vì chúng là nền móng tính toán cho toàn bộ ứng dụng:

```typescript
// Ví dụ test case mẫu cho date.ts kiểm thử cả trường hợp biên (Edge Cases):
import { describe, it, expect } from 'vitest'
import { formatDate } from './date'

describe('formatDate()', () => {
  it('định dạng chính xác ngày hợp lệ theo chuẩn giờ Việt Nam', () => {
    const result = formatDate('2026-10-15T08:30:00.000Z')
    expect(result).toBe('15/10/2026')
  })

  it('xử lý an toàn khi giá trị đầu vào là chuỗi rỗng hoặc không hợp lệ', () => {
    expect(formatDate('')).toBe('—')
    expect(formatDate('invalid-date')).toBe('—')
  })

  it('xử lý an toàn khi giá trị đầu vào là null hoặc undefined', () => {
    expect(formatDate(null as unknown as string)).toBe('—')
    expect(formatDate(undefined as unknown as string)).toBe('—')
  })
})
```

---

## CHƯƠNG 8: QUY ĐỊNH BẮT BUỘC & BẢNG TRA CỨU NHANH 5 GIÂY (QUICK REFERENCE)

### 8.1 Năm Nguyên Tắc Bắt Buộc Khi Làm Việc Với `src/utils/`

1. **Hàm Phải Thuần Túy:** Tuyệt đối không tạo kết nối mạng, không đọc `window.localStorage` hoặc biến toàn cục mutable trong hàm tiện ích.
2. **Khóa Múi Giờ UTC+7:** Xử lý ngày tháng luôn chỉ định múi giờ `Asia/Ho_Chi_Minh` để bảo đảm tính thống nhất cho hệ thống phòng gym.
3. **Import Đích Danh:** Không import từ file barrel `index.ts`; luôn import trực tiếp từ file chức năng cụ thể (`@/utils/date`, `@/utils/cn`).
4. **Viết Unit Test Cho Mọi Tiện Ích Mới:** File tiện ích mới bắt buộc phải đi kèm file `*.test.ts` kiểm thử đầy đủ các trường hợp ngoại lệ.
5. **Cấm Hardcode Mã Màu Thô:** Các hàm trả về tone màu (như `status.ts`, `score-utils.ts`) phải trả về Semantic Tone (`success`, `warning`, `danger`, `neutral`), cấm trả về mã màu HEX thô hoặc tên màu HTML.
