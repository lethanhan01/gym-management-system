# Chuyên Đề 12: Giám Sát, Viễn Đo Trình Thấu Suốt & Ghi Nhật Ký (Observability, Telemetry & Logging)

> **Dự án:** Doanh nghiệp Phổ quát & RoGym Management System  
> **Phạm vi kỹ thuật:** Theo dõi lỗi tập trung (Sentry), viễn đo RUM, liên kết W3C Trace Context, Structured Logging  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản Đồ Tài Liệu](./README.md)  
> **Cơ sở tham chiếu quốc tế:** [W3C Trace Context Specification](https://www.w3.org/TR/trace-context/), [Sentry Best Practices for React](https://docs.sentry.io/platforms/javascript/guides/react/), [OpenTelemetry JavaScript](https://opentelemetry.io/docs/languages/js/)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Trạng thái:** Dàn ý cấu trúc chuẩn mực (Draft Skeleton - Sẵn sàng biên soạn chi tiết tại Batch 2)  

---

## MỤC LỤC
1. [Header Metadata & Tài Liệu Tham Chiếu Quốc Tế](#1-header-metadata--tài-liệu-tham-chiếu-quốc-tế)
2. [Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)](#2-triết-lý-kiến-trúc--sơ-đồ-tư-duy-visual-mental-model)
3. [Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn OBS-001 đến OBS-008)](#3-đặc-tả-kỹ-thuật-chi-tiết-bộ-quy-chuẩn-obs-001-đến-obs-008)
4. [Thực Chiến Do's & Don'ts & Case Studies](#4-thực-chiến-dos--donts--case-studies)
5. [Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)](#5-ánh-xạ-tooling-kiểm-toán-ci-automation-integration)
6. [Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)](#6-bảng-checklist-định-lượng-trước-khi-mở-pr-review-gate)

---

## 1. Header Metadata & Tài Liệu Tham Chiếu Quốc Tế

Trong môi trường doanh nghiệp quy mô lớn, việc người dùng gặp sự cố ngoài thực tế bắt buộc phải được phát hiện và xử lý chủ động trước khi họ phản ánh tới bộ phận hỗ trợ khách hàng:
- **Sentry / APM Centralized Tracking:** Nền tảng thu thập và phân loại lỗi tập trung.
- **W3C Trace Context:** Chuẩn liên kết phân tán giúp ánh xạ vết lỗi giữa Frontend và Backend microservices.
- **Enterprise Structured Logging:** Kỷ luật ghi nhật ký có cấu trúc, bảo vệ dữ liệu nhạy cảm PII.

---

## 2. Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)

Triết lý cốt lõi: *"Thấu suốt toàn diện nhưng không xâm phạm quyền riêng tư (Observable Yet Privacy-Safe)"*. Mọi ngoại lệ chưa được xử lý đều được bắt giữ, lọc sạch thông tin nhạy cảm (PII), đính kèm W3C Trace Context ID và truyền về hệ thống APM tập trung.

```mermaid
flowchart LR
    classDef clientNode fill:#1e293b,stroke:#3b82f6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef scrubNode fill:#1e293b,stroke:#f59e0b,stroke-width:1.5px,color:#fef3c7,rx:6,ry:6;
    classDef serverNode fill:#0f172a,stroke:#06c384,stroke-width:2px,color:#ffffff,font-weight:bold,rx:8,ry:8;

    subgraph ClientLayer ["TRÌNH DUYỆT NGƯỜI DÙNG"]
        ERR["Lỗi Runtime / API Exception"]:::clientNode
        CTX["W3C Trace Context (traceparent)"]:::clientNode
        LOG["Structured Logger Event"]:::clientNode
    end

    subgraph DefenseLayer ["BỘ LỌC BẢO MẬT VIỄN ĐO"]
        SCRUB["<b>PII Scrubbing Filter</b><br/>Loại bỏ Token, Password,<br/>Số CCCD, Thông tin cá nhân"]:::scrubNode
    end

    subgraph MonitoringBackend ["HỆ THỐNG GIÁM SÁT TẬP TRUNG"]
        SENTRY["<b>Sentry / Datadog APM</b><br/>Alerts, Root Cause Analysis<br/>& Real User Monitoring (RUM)"]:::serverNode
    end

    ERR & CTX & LOG --> SCRUB --> SENTRY
```

---

## 3. Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn OBS-001 đến OBS-008)

| Mã Rule | Tên Quy Chuẩn & Phạm Vi Kiểm Soát | Mức Độ | Yêu Cầu Kỹ Thuật Bắt Buộc |
| :---: | :--- | :---: | :--- |
| **`OBS-001`** | **Tích Hợp Giám Sát Lỗi Tập Trung Sentry** | `ERROR` | Cấu hình Sentry SDK bọc quanh ứng dụng, phân loại chính xác các cấp độ lỗi. |
| **`OBS-002`** | **Giám Sát Người Dùng Thực (Real User Monitoring - RUM)** | `WARN` | Thu thập thời gian tải trang thực tế, Web Vitals, và thời gian hoàn thành tác vụ quan trọng. |
| **`OBS-003`** | **Liên Kết Viễn Đo W3C Trace Context** | `ERROR` | Tự động đính kèm header `traceparent` hoặc `X-Correlation-ID` vào 100% request gọi API. |
| **`OBS-004`** | **Lọc Sạch Dữ Liệu Riêng Tư (PII Scrubbing)** | `ERROR` | Cấm tuyệt đối gửi mật khẩu, access token, số thẻ tín dụng hoặc PII trong payload viễn đo. |
| **`OBS-005`** | **Hệ Thống Structured Logging Chuẩn Hóa** | `WARN` | Dùng logger tiện ích bọc ngoài (`logger.info`, `logger.error`), đính kèm timestamp và metadata. |
| **`OBS-006`** | **Khử Triệt Để `console.log` Debug Trong Production** | `ERROR` | Cấu hình Vite / Rollup loại bỏ hoàn toàn `console.log` khi build bản thương phẩm. |
| **`OBS-007`** | **Lưu Vết Hành Vi Người Dùng (Action Breadcrumbs)** | `WARN` | Ghi nhận chuỗi thao tác trước khi xảy ra sự cố (navigation, button clicks) phục vụ tái hiện lỗi. |
| **`OBS-008`** | **Bắt Giữ Sự Cố Mạng & HTTP 5xx** | `ERROR` | Báo cáo chi tiết các request API bị lỗi mạng hoặc timeout kèm theo correlation ID. |

---

## 4. Thực Chiến Do's & Don'ts & Case Studies

| Lĩnh vực | ❌ Anti-pattern (Don't) | ✅ Chuẩn Mực Doanh Nghiệp (Do) |
| :--- | :--- | :--- |
| **Ghi log** | `console.log("User data:", user);` | `logger.info("Người dùng đăng nhập thành công", { userId: user.id });` |
| **Bắt lỗi** | `catch (e) { /* nuốt lỗi im lặng */ }` | `catch (err) { logger.error("Thao tác thất bại", err); Sentry.captureException(err); }` |
| **Gọi API** | Gửi fetch không có correlation header | Axios interceptor tự sinh và gán `traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`. |

---

## 5. Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)

- **Static Audit Rule:** Script `audit-conventions.mjs` (Rule 16) quét và chặn commit các lệnh `console.log` không có chú thích ngoại lệ.
- **Vite Compiler Terser:** Bật tùy chọn `drop_console: true` trong cấu hình build production.
- **Sentry Source Maps Upload:** Tích hợp pipeline CI upload source maps an toàn để giải mã stacktrace lỗi.

---

## 6. Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)

- [ ] **1. `OBS-003` (Trace Context):** Mọi API endpoint mới đều kế thừa cơ chế gắn W3C correlation header.
- [ ] **2. `OBS-004` (PII Scrubbing):** Không có log hoặc telemetry payload nào chứa dữ liệu nhạy cảm của người dùng.
- [ ] **3. `OBS-006` (No Console):** Mã nguồn đã dọn dẹp sạch sẽ toàn bộ các lệnh `console.log` tạm thời.
- [ ] **4. `OBS-008` (Error Capture):** Các tác vụ bất đồng bộ quan trọng đều có khối xử lý và báo lỗi chuẩn mực.
