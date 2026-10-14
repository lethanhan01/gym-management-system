# Chuyên Đề 13: Hợp Đồng API, Khả Năng Chống Chịu & Xử Lý Ngoại Tuyến (API Contracts & Network Resilience)

> **Dự án:** Doanh nghiệp Phổ quát & RoGym Management System  
> **Phạm vi kỹ thuật:** Hợp đồng API (OpenAPI), Định dạng lỗi RFC 7807, Hủy request AbortController, Thử lại thích ứng, MSW  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản Đồ Tài Liệu](./README.md)  
> **Cơ sở tham chiếu quốc tế:** [RFC 7807 Problem Details for HTTP APIs](https://datatracker.ietf.org/doc/html/rfc7807), [OpenAPI Specification v3.1](https://spec.openapis.org/oas/latest.html), [Mock Service Worker (MSW)](https://mswjs.io/), [TanStack Query Resilience](https://tanstack.com/query/latest)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Trạng thái:** Dàn ý cấu trúc chuẩn mực (Draft Skeleton - Sẵn sàng biên soạn chi tiết tại Batch 2)  

---

## MỤC LỤC
1. [Header Metadata & Tài Liệu Tham Chiếu Quốc Tế](#1-header-metadata--tài-liệu-tham-chiếu-quốc-tế)
2. [Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)](#2-triết-lý-kiến-trúc--sơ-đồ-tư-duy-visual-mental-model)
3. [Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn API-001 đến API-010)](#3-đặc-tả-kỹ-thuật-chi-tiết-bộ-quy-chuẩn-api-001-đến-api-010)
4. [Thực Chiến Do's & Don'ts & Case Studies](#4-thực-chiến-dos--donts--case-studies)
5. [Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)](#5-ánh-xạ-tooling-kiểm-toán-ci-automation-integration)
6. [Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)](#6-bảng-checklist-định-lượng-trước-khi-mở-pr-review-gate)

---

## 1. Header Metadata & Tài Liệu Tham Chiếu Quốc Tế

Giao tiếp mạng giữa Frontend và Backend là nơi dễ phát sinh xung đột, lỗi giao tiếp và suy giảm trải nghiệm người dùng nhất:
- **Contract-First Development:** Sử dụng OpenAPI/Swagger làm bản hợp đồng pháp lý kỹ thuật giữa hai đội ngũ.
- **RFC 7807 (Problem Details):** Chuẩn quốc tế thống nhất cấu trúc phản hồi lỗi API.
- **Request Cancellation & Resilience:** Kỷ luật hủy bỏ request thừa bằng `AbortController` và thuật toán Exponential Backoff.
- **Mock Service Worker (MSW):** Giả lập mạng ở tầng Service Worker phục vụ kiểm thử và phát triển độc lập.

---

## 2. Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)

Triết lý cốt lõi: *"Không có kết nối mạng nào là hoàn hảo (Assume Network Failure)"*. Frontend phải có khả năng hủy request ngay khi component unmount, tự động thử lại khi mất mạng tạm thời bằng Exponential Backoff và hiển thị thông báo lỗi có cấu trúc.

```mermaid
flowchart TD
    classDef reqNode fill:#1e293b,stroke:#3b82f6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef errNode fill:#7f1d1d,stroke:#ef4444,stroke-width:1.5px,color:#fee2e2,rx:6,ry:6;
    classDef okNode fill:#14532d,stroke:#22c55e,stroke-width:1.5px,color:#dcfce7,rx:6,ry:6;

    START["BẮT ĐẦU GỌI API REQUEST"]:::reqNode

    SIG{"Kiểm tra AbortSignal<br/>Component unmount?"}
    START --> SIG

    SIG -- Có --> CANCEL["HỦY REQUEST<br/>AbortController.abort()"]:::errNode
    SIG -- Không --> SEND["Gửi HTTP Request qua Axios/Fetch"]:::reqNode

    RESP{"Kết quả phản hồi?"}
    SEND --> RESP

    RESP -- 2xx OK --> DTO["Chuyển đổi dữ liệu (DTO Mapping)<br/>➔ Render giao diện"]:::okNode
    RESP -- 4xx Client Error --> RFC["Phân tích lỗi chuẩn RFC 7807<br/>Hiển thị ValidationError trên Form"]:::errNode
    RESP -- 5xx / Network Error --> RETRY{"Số lần thử lại &le; 3?"}

    RETRY -- Còn --> BACKOFF["Thuật toán Exponential Backoff<br/>với Jitter ngẫu nhiên"]:::reqNode --> SEND
    RETRY -- Hết --> TOAST["Thông báo lỗi kết nối mạng<br/>Cho phép người dùng bấm thử lại thủ công"]:::errNode
```

---

## 3. Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn API-001 đến API-010)

| Mã Rule | Tên Quy Chuẩn & Phạm Vi Kiểm Soát | Mức Độ | Yêu Cầu Kỹ Thuật Bắt Buộc |
| :---: | :--- | :---: | :--- |
| **`API-001`** | **Phát Triển Theo Hợp Đồng OpenAPI** | `ERROR` | Tự động sinh TypeScript Types và DTOs từ file schema OpenAPI/Swagger của Backend. |
| **`API-002`** | **Chuẩn Hóa Định Dạng Lỗi RFC 7807** | `ERROR` | Parser lỗi xử lý thống nhất các trường: `type`, `title`, `status`, `detail`, `instance`. |
| **`API-003`** | **Kỷ Luật Hủy Request Bắt Buộc (`AbortController`)** | `ERROR` | 100% API functions và Query hooks phải chấp nhận và truyền `AbortSignal`. |
| **`API-004`** | **Thuật Toán Thử Lại Thích Ứng (Exponential Backoff)** | `WARN` | Tự động thử lại tối đa 3 lần với khoảng chờ tăng dần theo cấp số nhân có Jitter. |
| **`API-005`** | **Chế Độ Ngoại Tuyến & Xếp Hàng Mutation** | `WARN` | Lắng nghe trạng thái kết nối (`useOnlineStatus`) và giữ các thao tác trong hàng đợi ngoại tuyến. |
| **`API-006`** | **Chuẩn Giả Lập Mạng Qua MSW (Mock Service Worker)** | `WARN` | Sử dụng MSW làm công cụ mock API chung cho toàn bộ Vitest suites và môi trường dev offline. |
| **`API-007`** | **Bóc Tách Dữ Liệu Tầng Biên (DTO Mapping)** | `ERROR` | Không để cấu trúc JSON thô của backend rò rỉ trực tiếp vào UI; chuyển đổi qua mapper sạch. |
| **`API-008`** | **Thiết Lập Thời Gian Chờ (Network Timeout)** | `ERROR` | Giới hạn timeout mặc định 10 giây cho truy vấn đọc và 30 giây cho mutation ghi dữ liệu. |
| **`API-009`** | **Bảo Toàn Tính Bất Biến (Idempotency Keys)** | `ERROR` | Đính kèm `Idempotency-Key` header cho các thao tác thanh toán, tạo đơn hàng quan trọng. |
| **`API-010`** | **Đồng Bộ Bộ Đệm (Cache Invalidation Rules)** | `ERROR` | Mọi mutation thành công bắt buộc gọi `queryClient.invalidateQueries` theo đúng `queryKeys`. |

---

## 4. Thực Chiến Do's & Don'ts & Case Studies

| Lĩnh vực | ❌ Anti-pattern (Don't) | ✅ Chuẩn Mực Doanh Nghiệp (Do) |
| :--- | :--- | :--- |
| **Hủy Request** | `fetch('/api/search?q=' + text)` không thể hủy khi gõ phím mới | `fetch('/api/search?q=' + text, { signal })` tự động hủy request cũ khi text thay đổi. |
| **Bắt Lỗi API** | `alert(err.response.data.message || 'Lỗi!')` | Phân tích RFC 7807 Problem Details: trích xuất mã lỗi `detail` và ánh xạ vào trường Form. |
| **Thử Lại Mạng** | Gọi lại API liên tục trong vòng lặp vô tận | Dùng TanStack Query retry config với Exponential Backoff: `delay = Math.min(1000 * 2 ** attempt, 30000)`. |

---

## 5. Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)

- **OpenAPI Schema Check:** Script CI so sánh file schema OpenAPI của backend để phát hiện breaking changes.
- **MSW Integration:** Kiểm thử Vitest sử dụng MSW server giả lập mọi kịch bản 200, 400, 500, timeout.
- **AbortSignal Linter:** Cảnh báo hàm API client không nhận tham số `signal: AbortSignal`.

---

## 6. Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)

- [ ] **1. `API-002` (RFC 7807):** Xử lý lỗi API tuân theo cấu trúc Problem Details, không hiển thị JSON thô cho người dùng.
- [ ] **2. `API-003` (Abort Signal):** Mọi API service và custom query hook đều truyền `AbortController.signal`.
- [ ] **3. `API-007` (DTO Mapping):** Dữ liệu từ API được chuyển đổi qua TypeScript interface chuẩn trước khi xuống UI.
- [ ] **4. `API-010` (Cache Invalidation):** Các mutation có logic làm tươi bộ đệm `queryClient.invalidateQueries` chính xác.
