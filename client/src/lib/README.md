# RoGym Core Libraries & Utilities Architecture (README)

> **Cẩm Nang Kiến Trúc & Tiện Ích Nền Tảng Frontend RoGym (`client/src/lib/`)**  
> *Phiên bản:* 2.0.0 (Strict Enterprise Standard)  
> *Cập nhật lần cuối:* 2026-10-18  
> *Phạm vi áp dụng:* Toàn bộ lập trình viên frontend khi tạo mới, sử dụng, hoặc mở rộng các module tiện ích, giao thức bảo mật và thư viện lõi trong RoGym Management System.

---

## MỤC LỤC TỔNG QUAN

1. [Chương 1: Kiến Trúc Phân Hệ Thư Viện Lõi & 7 Cụm Chức Năng (Core Architecture)](#chương-1-kiến-trúc-phân-hệ-thư-viện-lõi-7-cụm-chức-năng-core-architecture)
2. [Chương 2: Chiến Lược Tối Ưu Bundle Size & Quy Chuẩn Import Trực Tiếp (Vercel Bundle Rules)](#chương-2-chiến-lược-tối-ưu-bundle-size-quy-chuẩn-import-trực-tiếp-vercel-bundle-rules)
3. [Chương 3: Giao Thức Khả Năng Phục Hồi & Xử Lý Lỗi (API Resilience & RFC Standards)](#chương-3-giao-thức-khả-năng-phục-hồi-xử-lý-lỗi-api-resilience-rfc-standards)
4. [Chương 4: Bảo Mật PII, Vệ Sinh Dữ Liệu & Logging Có Cấu Trúc (Security & Observability)](#chương-4-bảo-mật-pii-vệ-sinh-dữ-liệu-logging-có-cấu-trúc-security-observability)
5. [Chương 5: Định Dạng Chuẩn Hóa & Hiệu Năng Cao (High-Performance Formatters & i18n)](#chương-5-định-dạng-chuẩn-hóa-hiệu-năng-cao-high-performance-formatters-i18n)
6. [Chương 6: Cẩm Nang Nâng Cấp, Tái Cấu Trúc & Mở Rộng Thư Viện (Library Refactoring Playbook)](#chương-6-cẩm-nang-nâng-cấp-tái-cấu-trúc-mở-rộng-thư-viện-library-refactoring-playbook)
7. [Chương 7: Catalog Toàn Diện 100% Thư Viện Lõi (27 Modules Theo 7 Cụm)](#chương-7-catalog-toàn-diện-100-thư-viện-lõi-27-modules-theo-7-cụm)
8. [Chương 8: Quy Chuẩn Chuẩn Mực, Quy Trình Đóng Góp & Ma Trận Tra Cứu Nhanh 5 Giây](#chương-8-quy-chuẩn-chuẩn-mực-quy-trình-đóng-góp-ma-trận-tra-cứu-nhanh-5-giây)

---

## CHƯƠNG 1: KIẾN TRÚC PHÂN HỆ THƯ VIỆN LÕI & 7 CỤM CHỨC NĂNG (CORE ARCHITECTURE)

Thư mục `client/src/lib/` là tầng hạ tầng nền móng (Foundation Infrastructure) của toàn bộ frontend RoGym. Phân hệ bao gồm **27 modules độc lập**, được tổ chức thành **7 cụm chức năng** chuyên biệt:

```mermaid
graph TD
    subgraph "RoGym Core Library Architecture (@/lib)"
        C1["Cụm 1: API Resilience & Protocols<br/>- api-error, rfc7807-parser<br/>- backoff-retry, trace-context"]
        C2["Cụm 2: Security & Privacy<br/>- pii-masker (Phone, Email, CCCD, Bank)"]
        C3["Cụm 3: Observability & Telemetry<br/>- logger (StructuredLogger, PII redaction)"]
        C4["Cụm 4: Formatters & Internationalization<br/>- date, formatters, currency, i18n, notification-i18n"]
        C5["Cụm 5: Design Tokens & Styling Engine<br/>- utils (cn), variants, tone-styles"]
        C6["Cụm 6: Platform & Browser Capabilities<br/>- liff, line-browser, lazyWithRetry"]
        C7["Cụm 7: Domain Business Calculators<br/>- query-keys, status, subscription, subscriptionResponse<br/>- package, shift, staff-schedule-calendar, score-utils, owner-constants, toast"]
    end
```

### 1.1 Bốn Trụ Cột Thiết Kế Bất Biến (The 4 Architectural Pillars)

1. **Hàm Thuần Túy (Pure Functions & Deterministic Output)**:
   - Các hàm tính toán tiện ích (format, parse, mask, calculate) phải là Pure Functions: Cùng một giá trị đầu vào luôn luôn trả về cùng một kết quả đầu ra; không gây tác dụng phụ ẩn (no hidden side-effects) và không phụ thuộc vào mutable global state.
2. **Tuân Thủ Tuyệt Đối Các Chuẩn Quốc Tế W3C & IETF RFC**:
   - Lỗi API tuân thủ **IETF RFC 7807 / RFC 9457 (Problem Details for HTTP APIs)**.
   - Truy vết phân tán tuân thủ **W3C Distributed Trace Context Recommendation**.
   - Thời gian tuân thủ **ISO 8601** và khóa cứng múi giờ Việt Nam **`Asia/Ho_Chi_Minh` (UTC+7)**.
3. **Quy Tắc 100% Design Tokens & Không Hardcode**:
   - Toàn bộ màu sắc và tone trạng thái (như `status.ts`, `tone-styles.ts`, `owner-constants.ts`, `score-utils.ts`) tuyệt đối không dùng mã HEX thô, mà ánh xạ trực tiếp sang **Semantic Token CSS Variables** (`--color-...`, `--rogym-...`) hoặc `SEMANTIC_TOKEN_COLORS`.
4. **Nghiêm Cấm Sử Dụng `console.log` Tùy Tiện**:
   - 100% thông tin theo dõi và cảnh báo trong ứng dụng phải đi qua [`logger.ts`](logger.ts) để tự động bảo vệ thông tin cá nhân (PII) và tự động tắt chế độ debug trên môi trường Production.

---

## CHƯƠNG 2: CHIẾN LƯỢC TỐI ƯU BUNDLE SIZE & QUY CHUẨN IMPORT TRỰC TIẾP (VERCEL BUNDLE RULES)

### 2.1 Nguyên Tắc Vercel `bundle-barrel-imports`: Nghiêm Cấm Monolithic Barrel

> [!CAUTION]
> **QUY TẮC CỐT LÕI:** Tuyệt đối **KHÔNG ĐƯỢC TẠO** tệp `client/src/lib/index.ts` tập trung để re-export toàn bộ 27 modules.

#### Phân Tích Kỹ Thuật Về Chi Phí Bundle (Bundle Cost Analysis):
Nếu tạo tệp barrel `lib/index.ts`:
- Khi một component đơn giản chỉ cần hàm gộp class `cn` từ `utils.ts`, cơ chế import từ barrel `import { cn } from '@/lib'` sẽ kéo theo toàn bộ:
  - `@line/liff` SDK (~120KB)
  - `date-fns` locale engines (~45KB)
  - `sonner` toast animations (~20KB)
  - `axios` instance và toàn bộ runtime dependencies
- Việc này phá vỡ khả năng Tree-shaking của Vite/Rollup, làm tăng chỉ số **First Contentful Paint (FCP)** và **Largest Contentful Paint (LCP)** trên thiết bị di động kết nối mạng 3G/4G.

### 2.2 Quy Chuẩn Import Trực Tiếp (Static Analyzable Direct Imports)

Mọi module trong `client/src/lib/` bắt buộc phải được import trực tiếp theo từng tệp chức năng cụ thể:

```tsx
// ❌ SAI: Import từ barrel trung gian (BỊ CẤM HOÀN TOÀN)
import { cn, formatDate, toast, logger } from '@/lib'

// ✅ ĐÚNG: Import trực tiếp đích danh từng tệp tiện ích
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/date'
import { toast } from '@/lib/toast'
import { logger } from '@/lib/logger'
import { getApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
```

---

## CHƯƠNG 3: GIAO THỨC KHẢ NĂNG PHỤC HỒI & XỬ LÝ LỖI (API RESILIENCE & RFC STANDARDS)

### 3.1 Bộ Phân Tích Lỗi Tiêu Chuẩn IETF RFC 7807 / RFC 9457 (`rfc7807-parser.ts`)

Hệ thống backend RoGym trả về lỗi theo chuẩn Problem Details. Frontend chuẩn hóa việc bóc tách thông qua [`rfc7807-parser.ts`](rfc7807-parser.ts):

- **Interface chuẩn:**
  ```ts
  export interface ProblemDetailsPayload {
    type?: string
    title?: string
    status?: number
    detail?: string
    instance?: string
    code?: string
    errors?: Record<string, string[]> // Field-level validation errors
    [key: string]: unknown
  }
  ```
- **Thứ tự ưu tiên trích xuất thông báo thân thiện (`getFriendlyErrorMessage`)**:
  1. Nếu có mảng lỗi validation theo từng trường (`errors`), lấy thông báo lỗi đầu tiên.
  2. Nếu có `detail`, trả về chuỗi `detail`.
  3. Nếu có `title`, trả về chuỗi `title`.
  4. Nếu là `Error` chuẩn, trả về `error.message`.
  5. Fallback về chuỗi mặc định đã bản địa hóa.

### 3.2 Cơ Chế Exponential Backoff Kèm Full Jitter (`backoff-retry.ts`)

Khi gặp sự cố mạng chập chờn hoặc máy chủ phản hồi mã lỗi 5xx tạm thời, tiện ích [`retryWithBackoff`](../utils/backoff-retry.ts) tự động thực hiện lại yêu cầu:

$$\text{CalculatedDelay} = \min\left(\text{maxDelayMs}, \text{initialDelayMs} \times \text{factor}^{\text{attempt} - 1}\right)$$

Để triệt tiêu hiện tượng **Thundering Herd** (hàng nghìn máy khách cùng đồng loạt gửi lại request tại cùng một giây gây sập hoàn toàn máy chủ), thuật toán áp dụng **Full Jitter**:
$$\text{ActualDelay} = \text{random}(0, \text{CalculatedDelay})$$

Hàm sử dụng bộ tạo số ngẫu nhiên an toàn mã hóa:
```ts
// Dùng CSPRNG chuẩn trình duyệt thay vì Math.random() thông thường
const uint32Array = new Uint32Array(1)
globalThis.crypto.getRandomValues(uint32Array)
const ratio = uint32Array[0] / (0xffffffff + 1)
```

### 3.3 W3C Distributed Trace Context (`trace-context.ts`)

Để phục vụ phân tích nhật ký phân tán xuyên suốt giữa Client, API Gateway và Microservices, tiện ích [`trace-context.ts`](trace-context.ts) tự động khởi tạo các tiêu đề HTTP chuẩn:
- **`traceparent`**: Định dạng `00-{trace_id}-{span_id}-{trace_flags}` (ví dụ: `00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`).
- **`X-Correlation-ID`**: Mã định danh truy vết đồng nhất.

---

## CHƯƠNG 4: BẢO MẬT PII, VỆ SINH DỮ LIỆU & LOGGING CÓ CẤU TRÚC (SECURITY & OBSERVABILITY)

### 4.1 Bộ Che Giấu Thông Tin Định Danh Cá Nhân (`pii-masker.ts`)

Để tuân thủ các quy định bảo mật dữ liệu người dùng (GDPR / Nghị định bảo vệ dữ liệu cá nhân), [`pii-masker.ts`](../utils/pii-masker.ts) cung cấp các thuật toán che giấu ở cấp độ trường và đệ quy toàn bộ object:

| Loại dữ liệu nhạy cảm | Đầu vào mẫu | Kết quả sau che giấu | Thuật toán áp dụng |
| :--- | :--- | :--- | :--- |
| **Số điện thoại** | `0901234567` | `090****567` | Giữ 3 số đầu và 3 số cuối |
| **Email cá nhân** | `an.nguyen@example.com` | `a***n@example.com` | Giữ ký tự đầu và cuối của username |
| **Căn cước công dân (CCCD)**| `001095012345` | `0010****2345` | Giữ 4 số đầu và 4 số cuối |
| **Số tài khoản ngân hàng** | `1903456789012` | `*********9012` | Giữ 4 số cuối, ẩn toàn bộ số đầu |

#### Che Giấu Tự Động Cấp Độ Object (`maskObjectPII`):
Hàm tự động quét toàn bộ cây dữ liệu (kể cả object lồng nhau và mảng) dựa trên Regex nhận diện tên khóa:
```ts
const sanitizedMember = maskObjectPII({
  fullName: 'Nguyễn Văn A',
  phone: '0901234567',
  email: 'a@example.com',
  bankAccount: '1234567890',
})
```

### 4.2 Nhật Ký Có Cấu Trúc Độc Lập (`logger.ts`)

[`logger.ts`](logger.ts) cung cấp instance `logger` chuẩn doanh nghiệp:
- **Tự động chặn thông tin bí mật (Automatic Credential Redaction):** Bất kỳ thuộc tính nào khớp với: `password`, `token`, `secret`, `accesstoken`, `refreshtoken`, `auth`, `authorization`, `credential` đều bị thay thế bằng chuỗi `[REDACTED]`.
- **Lọc theo môi trường:** Tự động tắt nhật ký mức `debug` khi chạy trên môi trường `production`.
- **Enrichment ngữ cảnh:** Hỗ trợ hàm `logger.withContext({ route: '/trainer/plans', userId: '...' })`.

---

## CHƯƠNG 5: ĐỊNH DẠNG CHUẨN HÓA & HIỆU NĂNG CAO (HIGH-PERFORMANCE FORMATTERS & I18N)

### 5.1 Kỹ Thuật Memoized Cache Cho `Intl` API (`formatters.ts`)

Việc gọi `new Intl.NumberFormat()` hoặc `new Intl.DateTimeFormat()` liên tục bên trong vòng lặp render hàng nghìn dòng bảng dữ liệu gây nghẽn Garbage Collection và tụt FPS.

[`formatters.ts`](../utils/formatters.ts) giải quyết triệt để vấn đề này bằng cơ chế **Memoization Map Cache**:
```ts
const numberFormatCache = new Map<string, Intl.NumberFormat>()
function getNumberFormatter(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const cacheKey = `${locale}-${JSON.stringify(options)}`
  let formatter = numberFormatCache.get(cacheKey)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    numberFormatCache.set(cacheKey, formatter)
  }
  return formatter
}
```

### 5.2 Khóa Múi Giờ Cứng Việt Nam (`date.ts`)

Mọi phép định dạng ngày giờ (`formatDate`, `formatDateTime`, `formatTime`, `todayInput`, `startOfLocalDayIso`) đều khóa cứng múi giờ:
```ts
timeZone: 'Asia/Ho_Chi_Minh'
```
Điều này ngăn chặn 100% lỗi lệch ngày khi người dùng mở ứng dụng từ các múi giờ khác nhau (ví dụ: học viên ở Nhật Bản UTC+9 hay Châu Âu UTC+1 vẫn xem đúng giờ tập tại phòng tập Việt Nam UTC+7).

### 5.3 Định Dạng Tiền Tệ Chuẩn Việt Nam Đồng (`currency.ts` & `formatters.ts`)

- `formatVnd(1500000)` ➔ `1.500.000 ₫`
- `formatVndCompact(15000000)` ➔ `15 Tr`

---

## CHƯƠNG 6: CẨM NANG NÂNG CẤP, TÁI CẤU TRÚC & MỞ RỘNG THƯ VIỆN (LIBRARY REFACTORING PLAYBOOK)

Khi nâng cấp hoặc mở rộng tầng thư viện, lập trình viên cần tuân thủ các quy tắc sau:

### 6.1 Quy Chuẩn 5 Bước Khi Bổ Sung Module Tiện Ích Mới

1. **Khẳng định tính thuần túy (Pure Function):** Tiện ích không được tạo kết nối mạng ngầm, không đọc biến môi trường toàn cục trừ khi được đóng gói rõ ràng.
2. **Khóa kiểu dữ liệu chặt chẽ (Zero `any`):** Tuyệt đối không dùng kiểu `any`, bắt buộc sử dụng generics hoặc `unknown` kết hợp Type Guards (`isNetworkError`, `isValidTone`).
3. **Bao phủ 100% trường hợp biên (Edge Cases):** Unit test phải kiểm thử các giá trị dị biệt: `null`, `undefined`, chuỗi rỗng `""`, số âm, định dạng ngày không hợp lệ (`Invalid Date`).
4. **Không phụ thuộc chéo vòng tròn (Circular Dependency Protection):** Tệp `A` import `B` thì `B` không được phép import ngược lại `A`.
5. **Cập nhật tài liệu Catalog:** Khai báo module mới vào Chương 7 của tài liệu này.

---

## CHƯƠNG 7: CATALOG TOÀN DIỆN 100% THƯ VIỆN LÕI (27 MODULES THEO 7 CỤM)

### 7.1 Cụm 1: API Resilience & Error Protocols

#### 1. `api-error.ts`
- **File nguồn:** [`api-error.ts`](api-error.ts) | **Kiểm thử:** [`api-error.test.ts`](api-error.test.ts)
- **Vai trò:** Nhận diện và thu hẹp kiểu lỗi Axios, phân biệt lỗi mất mạng (`isNetworkError`), lỗi xung đột dữ liệu (`isApiConflict`), và bóc tách thông báo lỗi thân thiện (`getApiError`).

#### 2. `rfc7807-parser.ts`
- **File nguồn:** [`rfc7807-parser.ts`](rfc7807-parser.ts) | **Kiểm thử:** [`rfc7807-parser.test.ts`](rfc7807-parser.test.ts)
- **Vai trò:** Parser chuẩn RFC 7807/9457 trích xuất `title`, `detail`, `status`, `code`, và mảng validation errors từ phản hồi của server.

#### 3. `backoff-retry.ts`
- **File nguồn:** [`backoff-retry.ts`](../utils/backoff-retry.ts) | **Kiểm thử:** [`backoff-retry.test.ts`](../utils/backoff-retry.test.ts)
- **Vai trò:** Hàm thử lại bất đồng bộ với thuật toán Exponential Backoff và Full Jitter sử dụng bộ sinh số ngẫu nhiên an toàn mã hóa.

#### 4. `trace-context.ts`
- **File nguồn:** [`trace-context.ts`](trace-context.ts) | **Kiểm thử:** [`trace-context.test.ts`](trace-context.test.ts)
- **Vai trò:** Sinh mã `trace-id` (16 bytes hex), `span-id` (8 bytes hex) và tiêu đề `traceparent` theo chuẩn W3C Distributed Tracing.

---

### 7.2 Cụm 2: Security & Privacy

#### 5. `pii-masker.ts`
- **File nguồn:** [`pii-masker.ts`](../utils/pii-masker.ts) | **Kiểm thử:** [`pii-masker.test.ts`](../utils/pii-masker.test.ts)
- **Vai trò:** Che giấu thông tin cá nhân (SĐT, Email, CCCD, STK) cho từng chuỗi hoặc đệ quy toàn bộ cấu trúc Object.

---

### 7.3 Cụm 3: Observability & Telemetry

#### 6. `logger.ts`
- **File nguồn:** [`logger.ts`](logger.ts) | **Kiểm thử:** [`logger.test.ts`](logger.test.ts)
- **Vai trò:** Structured Logger phân cấp (`debug`, `info`, `warn`, `error`), tự động lọc credentials và tắt debug trên Production.

---

### 7.4 Cụm 4: Formatters & Internationalization

#### 7. `date.ts`
- **File nguồn:** [`date.ts`](../utils/date.ts) | **Kiểm thử:** [`date.test.ts`](../utils/date.test.ts)
- **Vai trò:** Định dạng ngày tháng, giờ giấc, chuyển đổi qua lại giữa ISO UTC và giờ địa phương Việt Nam (`Asia/Ho_Chi_Minh`).

#### 8. `formatters.ts`
- **File nguồn:** [`formatters.ts`](../utils/formatters.ts) | **Kiểm thử:** [`formatters.test.ts`](../utils/formatters.test.ts)
- **Vai trò:** Cung cấp các formatter hiệu năng cao có bộ đệm memoization cho tiền tệ, ngày tháng và số lượng.

#### 9. `currency.ts`
- **File nguồn:** [`currency.ts`](../utils/currency.ts) | **Kiểm thử:** [`currency.test.ts`](../utils/currency.test.ts)
- **Vai trò:** Điểm re-export quy chuẩn duy nhất cho các hàm định dạng tiền tệ `formatVnd` và `formatVndCompact`.

#### 10. `i18n.ts`
- **File nguồn:** [`i18n.ts`](i18n.ts)
- **Vai trò:** Cấu hình và khởi tạo thư viện `i18next`, thiết lập ngôn ngữ mặc định (`vi`), nạp các tài nguyên dịch thuật từ `locales/`.

#### 11. `notification-i18n.ts`
- **File nguồn:** [`notification-i18n.ts`](notification-i18n.ts)
- **Vai trò:** Bản địa hóa nội dung thông báo hệ thống (buổi tập, điểm danh, thanh toán, hợp đồng) dựa trên metadata sự kiện.

---

### 7.5 Cụm 5: Design Tokens & Styling Engine

#### 12. `utils.ts`
- **File nguồn:** [`utils.ts`](../utils/utils.ts) | **Kiểm thử:** [`utils.test.ts`](../utils/utils.test.ts)
- **Vai trò:** Xuất hàm `cn(...inputs)` kết hợp giữa `clsx` và `tailwind-merge` để xử lý classnames điều kiện và khử xung đột class Tailwind.

#### 13. `variants.ts`
- **File nguồn:** [`variants.ts`](variants.ts)
- **Vai trò:** Single Source of Truth định nghĩa các hằng số và Type Guards cho hệ thống Semantic Design System: `TONES`, `EMPHASES`, `SIZES`.

#### 14. `tone-styles.ts`
- **File nguồn:** [`tone-styles.ts`](tone-styles.ts) | **Kiểm thử:** [`__tests__/tone-styles.test.ts`](__tests__/tone-styles.test.ts)
- **Vai trò:** Ma trận ánh xạ 6 Tones (`success`, `warning`, `danger`, `info`, `neutral`, `accent`) $\times$ 3 Emphases (`solid`, `subtle`, `outline`) sang các class Tailwind Semantic Tokens tự động hỗ trợ Dark/Light mode.

---

### 7.6 Cụm 6: Platform & Browser Capabilities

#### 15. `liff.ts`
- **File nguồn:** [`liff.ts`](liff.ts)
- **Vai trò:** Tích hợp bộ SDK LINE Front-end Framework (LIFF), hỗ trợ đăng nhập, trích xuất ID token và chế độ Mock giả lập trong môi trường phát triển local.

#### 16. `line-browser.ts`
- **File nguồn:** [`line-browser.ts`](../utils/line-browser.ts) | **Kiểm thử:** [`line-browser.test.ts`](../utils/line-browser.test.ts)
- **Vai trò:** Kiểm tra xem trình duyệt hiện tại có phải là LINE In-App Browser hay không để tối ưu giao diện.

#### 17. `lazyWithRetry.ts`
- **File nguồn:** [`lazyWithRetry.ts`](lazyWithRetry.ts) | **Kiểm thử:** [`lazyWithRetry.test.tsx`](lazyWithRetry.test.tsx)
- **Vai trò:** Bọc `React.lazy` với cơ chế tự động thử lại (Retry) khi tải chunk JavaScript thất bại do mất mạng đột ngột hoặc bản release mới làm mất chunk cũ.

---

### 7.7 Cụm 7: Domain Business Calculators & Mappers

#### 18. `query-keys.ts`
- **File nguồn:** [`query-keys.ts`](query-keys.ts) | **Kiểm thử:** [`query-keys.test.ts`](query-keys.test.ts)
- **Vai trò:** Quản lý khóa bộ nhớ đệm tập trung cho 12 domains TanStack Query v5.

#### 19. `toast.tsx`
- **File nguồn:** [`toast.tsx`](toast.tsx) | **Kiểm thử:** [`toast.test.tsx`](toast.test.tsx)
- **Vai trò:** Hệ thống thông báo nổi (Sonner toast wrapper) tích hợp giao diện RoGym Notification UI, hỗ trợ tone màu và tự động khử trùng lặp (Deduplication trong 1.5s).

#### 20. `status.ts`
- **File nguồn:** [`status.ts`](../utils/status.ts) | **Kiểm thử:** [`status.test.ts`](../utils/status.test.ts)
- **Vai trò:** Ánh xạ trạng thái chuỗi bất kỳ từ backend (`active`, `pending`, `completed`, `cancelled`...) sang nhãn dịch thuật (`statusLabel`) và Semantic Tone (`statusTone`).

#### 21. `subscription.ts`
- **File nguồn:** [`subscription.ts`](../utils/subscription.ts) | **Kiểm thử:** [`subscription.test.ts`](../utils/subscription.test.ts)
- **Vai trò:** Tính toán tính hợp lệ của hợp đồng tập luyện theo ngày địa phương Việt Nam (`hasActiveSubscription`, `isSubscriptionActive`).

#### 22. `subscriptionResponse.ts`
- **File nguồn:** [`subscriptionResponse.ts`](../utils/subscriptionResponse.ts) | **Kiểm thử:** [`subscriptionResponse.test.ts`](../utils/subscriptionResponse.test.ts)
- **Vai trò:** Kiểm tra và bóc tách dữ liệu phản hồi danh sách hợp đồng hội viên, ném ngoại lệ `InvalidSubscriptionResponseError` nếu cấu trúc sai lệch.

#### 23. `package.ts`
- **File nguồn:** [`package.ts`](../utils/package.ts) | **Kiểm thử:** [`package.test.ts`](../utils/package.test.ts)
- **Vai trò:** Phân tích cú pháp danh sách quyền lợi gói tập (`parsePackageBenefits`), tương thích cả định dạng JSON lẫn văn bản xuống dòng cũ.

#### 24. `shift.ts`
- **File nguồn:** [`shift.ts`](../utils/shift.ts)
- **Vai trò:** Chuyển đổi mã ca làm việc của nhân viên (`morning`, `afternoon`, `evening`) sang nhãn hiển thị đa ngôn ngữ.

#### 25. `staff-schedule-calendar.ts`
- **File nguồn:** [`staff-schedule-calendar.ts`](../utils/staff-schedule-calendar.ts)
- **Vai trò:** Tiện ích tính toán khoảng ngày bắt đầu/kết thúc tháng phục vụ dựng lưới lịch làm việc ca nhân viên.

#### 26. `score-utils.ts`
- **File nguồn:** [`score-utils.ts`](../utils/score-utils.ts) | **Kiểm thử:** [`score-utils.test.ts`](../utils/score-utils.test.ts)
- **Vai trò:** Tính toán tone màu và định dạng điểm số thể trạng học viên (`scoreTone`, `scoreColor`, `scoreLabel`).

#### 27. `owner-constants.ts`
- **File nguồn:** [`owner-constants.ts`](owner-constants.ts)
- **Vai trò:** Bảng hằng số và ánh xạ màu sắc chuẩn token cho bảng điều khiển của Chủ phòng tập (Owner Dashboard).

---

## CHƯƠNG 8: QUY CHUẨN CHUẨN MỰC, QUY TRÌNH ĐÓNG GÓP & MA TRẬN TRA CỨU NHANH 5 GIÂY

### 8.1 Năm Quy Tắc Vàng Bất Khả Xâm Phạm (The 5 Golden Rules)

> [!CAUTION]
> 1. **Cấm Tạo Tệp Re-export Tập Trung (`index.ts`):** 100% import phải trỏ trực tiếp tới từng file cụ thể (`@/lib/<module>`).
> 2. **Hàm Phải Thuần Túy:** Không phụ thuộc biến toàn cục mutable; không gây side-effect không mong muốn.
> 3. **Không Hardcode Màu Thô / Tokens:** Sử dụng 100% Semantic CSS Variables và `SEMANTIC_TOKEN_COLORS`.
> 4. **Bao Phủ Unit Test Toàn Diện:** Mọi tiện ích mới phải có file `.test.ts` kiểm thử đầy đủ các trường hợp ngoại lệ.
> 5. **Bảo Mật Tuyệt Đối:** Không bao giờ log dữ liệu nhạy cảm ra ngoài mà không qua `maskPII` hoặc `logger`.

### 8.2 Quy Trình 4 Bước Đóng Góp Tiện Ích Mới

```mermaid
graph TD
    Step1["Bước 1: Thiết Kế Pure Function<br/>Xác định interface TypeScript rõ ràng, không dùng any."]
    Step2["Bước 2: Viết Unit Test Edge Cases<br/>Tạo file module.test.ts kiểm thử null, undefined, invalid format."]
    Step3["Bước 3: Hiện Thực Hóa Tại client/src/lib/<br/>Tuân thủ W3C/RFC chuẩn, khóa múi giờ Asia/Ho_Chi_Minh nếu xử lý thời gian."]
    Step4["Bước 4: Cập Nhật Catalog & Chạy Kiểm Toán<br/>Ghi nhận vào README.md này và chạy npm run verify:docs."]
    Step1 --> Step2 --> Step3 --> Step4
```

### 8.3 Bảng Tra Cứu Nhanh 5 Giây (Cheat Sheet Matrix)

| Bạn muốn làm gì? | Sử dụng Hàm / Đối tượng | Đường dẫn Import |
| :--- | :--- | :--- |
| Ghép class Tailwind thông minh, khử xung đột | `cn` | `import { cn } from '@/lib/utils'` |
| Lấy thông báo lỗi API thân thiện | `getApiError` | `import { getApiError } from '@/lib/api-error'` |
| Phân tích chi tiết lỗi chuẩn RFC 7807/9457 | `parseProblemDetails`, `getFriendlyErrorMessage` | `import { parseProblemDetails } from '@/lib/rfc7807-parser'` |
| Gửi lại request khi mạng chập chờn (Backoff) | `retryWithBackoff` | `import { retryWithBackoff } from '@/lib/backoff-retry'` |
| Tạo tiêu đề W3C Trace Context truy vết phân tán | `createTraceHeaders` | `import { createTraceHeaders } from '@/lib/trace-context'` |
| Che giấu thông tin cá nhân (SĐT, Email, CCCD) | `maskPhone`, `maskEmail`, `maskObjectPII` | `import { maskPhone, maskObjectPII } from '@/lib/pii-masker'` |
| Ghi nhật ký có cấu trúc, tự che credentials | `logger` | `import { logger } from '@/lib/logger'` |
| Định dạng ngày tháng chuẩn múi giờ Việt Nam | `formatDate`, `formatDateTime`, `todayInput` | `import { formatDate } from '@/lib/date'` |
| Định dạng tiền tệ Việt Nam Đồng | `formatVnd`, `formatVndCompact` | `import { formatVnd } from '@/lib/currency'` |
| Lấy class Semantic Tone theo mức độ nhấn | `toneClasses` | `import { toneClasses } from '@/lib/tone-styles'` |
| Khởi tạo SDK LINE LIFF | `initLiff` | `import { initLiff } from '@/lib/liff'` |
| Lấy Query Key cho TanStack Query v5 | `queryKeys` | `import { queryKeys } from '@/lib/query-keys'` |
| Hiển thị thông báo nổi Toast (Sonner) | `toast` | `import { toast } from '@/lib/toast'` |
| Chuyển chuỗi trạng thái thành Tone màu | `statusTone`, `statusLabel` | `import { statusTone } from '@/lib/status'` |
| Kiểm tra gói tập hội viên còn hạn không | `hasActiveSubscription` | `import { hasActiveSubscription } from '@/lib/subscription'` |
