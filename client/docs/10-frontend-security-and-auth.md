# Chuyên Đề 10: Bảo Mật Giao Diện & Quản Trị Phiên (Frontend Security & Session Governance)

> **Dự án:** Doanh nghiệp Phổ quát & RoGym Management System  
> **Phạm vi kỹ thuật:** Kiến trúc bảo mật client-side, CSP, Session & Token Governance, PII Masking  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản Đồ Tài Liệu](./README.md)  
> **Cơ sở tham chiếu quốc tế:** [OWASP Client-Side Top 10](https://owasp.org), [RFC 6749 / 6750 OAuth 2.0 Token](https://datatracker.ietf.org/doc/html/rfc6749), [MDN Content Security Policy (CSP)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP), [DOMPurify](https://github.com/cure53/DOMPurify)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Trạng thái:** Dàn ý cấu trúc chuẩn mực (Draft Skeleton - Sẵn sàng biên soạn chi tiết tại Batch 2)  

---

## MỤC LỤC
1. [Header Metadata & Tài Liệu Tham Chiếu Quốc Tế](#1-header-metadata--tài-liệu-tham-chiếu-quốc-tế)
2. [Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)](#2-triết-lý-kiến-trúc--sơ-đồ-tư-duy-visual-mental-model)
3. [Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn SEC-001 đến SEC-010)](#3-đặc-tả-kỹ-thuật-chi-tiết-bộ-quy-chuẩn-sec-001-đến-sec-010)
4. [Thực Chiến Do's & Don'ts & Case Studies](#4-thực-chiến-dos--donts--case-studies)
5. [Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)](#5-ánh-xạ-tooling-kiểm-toán-ci-automation-integration)
6. [Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)](#6-bảng-checklist-định-lượng-trước-khi-mở-pr-review-gate)

---

## 1. Header Metadata & Tài Liệu Tham Chiếu Quốc Tế

Ứng dụng web doanh nghiệp luôn là mục tiêu hàng đầu của các cuộc tấn công qua trình duyệt (XSS, CSRF, Session Hijacking, Data Leakage). Chuyên đề này quy định các tiêu chuẩn bảo mật bắt buộc nhằm bảo vệ toàn diện dữ liệu người dùng và phiên làm việc:
- **OWASP Client-Side Top 10:** Bộ tiêu chuẩn phòng chống lỗ hổng bảo mật phía client uy tín nhất thế giới.
- **RFC 6749 / 6750:** Chuẩn mực an toàn cho Access Token và Refresh Token.
- **Content Security Policy (CSP):** Hàng rào chính sách ngăn chặn mã độc thực thi trái phép từ các domain ngoài.
- **DOMPurify:** Thư viện làm sạch HTML an toàn hàng đầu chống Stored/Reflected XSS.

---

## 2. Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)

Triết lý cốt lõi: *"Không bao giờ tin tưởng dữ liệu đầu vào hoặc môi trường client (Zero Trust Client Architecture)"*. Access Token ngắn hạn chỉ được lưu trong bộ nhớ (In-Memory variable), còn Refresh Token dài hạn được bảo vệ tuyệt đối trong HTTP-Only Secure SameSite Cookie.

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant App as React SPA (In-Memory)
    participant API as Backend API Gateway
    participant Auth as Auth Server

    User->>App: Đăng nhập (Email/Password)
    App->>Auth: POST /auth/login
    Auth-->>App: Access Token (In-Memory) & Set-Cookie Refresh Token (HttpOnly)
    App->>API: GET /data (Authorization: Bearer <AccessToken>)
    API-->>App: 200 OK (Dữ liệu an toàn)
    Note over App,API: Khi Access Token hết hạn (401 Unauthorized)
    App->>Auth: POST /auth/refresh (Cookie tự gửi)
    Auth-->>App: Access Token mới (In-Memory)
    App->>API: Thử lại request ban đầu với Access Token mới
    API-->>App: 200 OK (Thành công liên tục, không logout ngắt quãng)
```

---

## 3. Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn SEC-001 đến SEC-010)

| Mã Rule | Tên Quy Chuẩn & Phạm Vi Kiểm Soát | Mức Độ | Hành Vi Bắt Buộc / Giải Pháp Kỹ Thuật |
| :---: | :--- | :---: | :--- |
| **`SEC-001`** | **Cấm Unsanitized `dangerouslySetInnerHTML`** | `ERROR` | Cấm tuyệt đối chèn HTML thô; bắt buộc sanitize qua `DOMPurify.sanitize(dirty)`. |
| **`SEC-002`** | **Cấu Hình Content Security Policy (CSP)** | `ERROR` | Thiết lập CSP headers chặt chẽ (`default-src 'self'`), chặn script/style từ domain không xác thực. |
| **`SEC-003`** | **Quản Trị Token An Toàn (In-Memory & HttpOnly)** | `ERROR` | Cấm lưu JWT trong `localStorage`/`sessionStorage`; dùng In-Memory state + HttpOnly Cookie. |
| **`SEC-004`** | **Bảo Vệ Dữ Liệu Định Danh Cá Nhân (PII Masking)** | `ERROR` | Masking số CCCD, thẻ tín dụng, số điện thoại trên giao diện; cấm in PII ra console/logs. |
| **`SEC-005`** | **Phòng Chống Clickjacking (`X-Frame-Options`)** | `ERROR` | Cấu hình `X-Frame-Options: DENY` hoặc `frame-ancestors 'none'` để ngăn chặn lồng iframe độc hại. |
| **`SEC-006`** | **Phòng Chống DOM Clobbering & Prototype Pollution** | `WARN` | Kiểm tra Object keys an toàn, dùng `Object.create(null)` hoặc `Map` cho dynamic lookups. |
| **`SEC-007`** | **Bảo Mật Liên Kết Ngoài (`rel="noopener noreferrer"`)** | `ERROR` | 100% liên kết ngoài mở tab mới (`target="_blank"`) phải có `rel="noopener noreferrer"`. |
| **`SEC-008`** | **Cơ Chế Token Refresh Tự Động Chống Race Condition** | `ERROR` | Sử dụng hàng đợi Refresh Queue trong Axios/Fetch interceptor, không gửi trùng lặp request refresh. |
| **`SEC-009`** | **Kiểm Soát CORS & Headers Bảo Mật** | `ERROR` | Kiểm tra nghiêm ngặt `Access-Control-Allow-Origin`, cấu hình HSTS, nosniff, Referrer-Policy. |
| **`SEC-010`** | **Hủy Phiên Làm Việc Hoàn Toàn Khi Đăng Xuất** | `ERROR` | Xóa sạch memory state, cache React Query, và gọi API hủy cookie Refresh Token phía server. |

---

## 4. Thực Chiến Do's & Don'ts & Case Studies

| Lĩnh vực | ❌ Anti-pattern (Don't) | ✅ Chuẩn Mực Doanh Nghiệp (Do) |
| :--- | :--- | :--- |
| **Render HTML** | `<div dangerouslySetInnerHTML={{ __html: bio }} />` | `<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(bio) }} />` |
| **Lưu Token** | `localStorage.setItem('accessToken', token);` | Lưu trữ trong biến state in-memory hoặc Zustand non-persisted store. |
| **Hiển thị PII** | Hiển thị nguyên vẹn số thẻ: `4111 2222 3333 4444` | Masking an toàn: `•••• •••• •••• 4444` bằng regex helper chuẩn hóa. |
| **Mở tab mới** | `<a href="https://ext.com" target="_blank">` | `<ButtonAnchor href="https://ext.com" target="_blank" rel="noopener noreferrer">` |

---

## 5. Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)

- **Static Audit Rule:** Tự động phát hiện việc sử dụng `localStorage.setItem('token')`, `eval()`, và `dangerouslySetInnerHTML` chưa bọc `DOMPurify`.
- **ESLint Plugin:** Cấu hình rule `react/no-danger` và `no-unsanitized/method`.
- **CI Dependency Audit:** Quét lỗ hổng bảo mật thư viện qua `npm audit --audit-level=high`.

---

## 6. Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)

- [ ] **1. `SEC-001` (HTML Sanitization):** Không có thẻ HTML nào render thô mà chưa qua `DOMPurify.sanitize`.
- [ ] **2. `SEC-002` (CSP Compliant):** Không nạp tài nguyên từ CDN ngoài danh sách cho phép của chính sách CSP.
- [ ] **3. `SEC-003` (Token Storage):** Không lưu Access Token hoặc Refresh Token trong `localStorage` / `sessionStorage`.
- [ ] **4. `SEC-004` (PII Masking):** Thông tin định danh cá nhân nhạy cảm (CCCD, tài khoản ngân hàng) được che giấu trên UI.
- [ ] **5. `SEC-007` (External Links):** Mọi liên kết ngoài đều được bọc qua `<ButtonAnchor>` hoặc có `rel="noopener noreferrer"`.
