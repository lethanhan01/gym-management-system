# Chuyên Đề 15: Kỹ Thuật Phát Hành, Đa Môi Trường & CI/CD DevOps Frontend (Release Engineering & DevOps)

> **Dự án:** Doanh nghiệp Phổ quát & RoGym Management System  
> **Phạm vi kỹ thuật:** Quản trị biến môi trường (Zod), Dockerfile multi-stage, Cache-Busting, Feature Flags, CI/CD  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản Đồ Tài Liệu](./README.md)  
> **Cơ sở tham chiếu quốc tế:** [The Twelve-Factor App (Config)](https://12factor.net/config), [Docker Multi-Stage Builds](https://docs.docker.com/build/building/multi-stage/), [Semantic Versioning 2.0.0](https://semver.org/), [Zod Schema Validation](https://zod.dev)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Trạng thái:** Dàn ý cấu trúc chuẩn mực (Draft Skeleton - Sẵn sàng biên soạn chi tiết tại Batch 2)  

---

## MỤC LỤC
1. [Header Metadata & Tài Liệu Tham Chiếu Quốc Tế](#1-header-metadata--tài-liệu-tham-chiếu-quốc-tế)
2. [Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)](#2-triết-lý-kiến-trúc--sơ-đồ-tư-duy-visual-mental-model)
3. [Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn OPS-001 đến OPS-010)](#3-đặc-tả-kỹ-thuật-chi-tiết-bộ-quy-chuẩn-ops-001-đến-ops-010)
4. [Thực Chiến Do's & Don'ts & Case Studies](#4-thực-chiến-dos--donts--case-studies)
5. [Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)](#5-ánh-xạ-tooling-kiểm-toán-ci-automation-integration)
6. [Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)](#6-bảng-checklist-định-lượng-trước-khi-mở-pr-review-gate)

---

## 1. Header Metadata & Tài Liệu Tham Chiếu Quốc Tế

Đưa sản phẩm từ máy kỹ sư lên môi trường production an toàn và tin cậy đòi hỏi một quy trình đóng gói và phát hành được tiêu chuẩn hóa cao độ:
- **The Twelve-Factor App:** Quy chuẩn quản lý cấu hình và biến môi trường độc lập với mã nguồn.
- **Docker Multi-Stage Build:** Tách biệt môi trường build Node.js nặng nề khỏi container phục vụ Nginx Alpine siêu nhẹ.
- **Cache-Busting Strategy:** Chiến lược vô hiệu hóa bộ đệm chính xác, ngăn chặn lỗi người dùng nhận mã JavaScript cũ.
- **Semantic Versioning (SemVer 2.0.0):** Đánh số phiên bản chuẩn hóa (`MAJOR.MINOR.PATCH`).

---

## 2. Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)

Triết lý cốt lõi: *"Bất biến trong đóng gói và an toàn trong phát hành (Immutable Artifacts & Safe Delivery)"*. Mã nguồn được kiểm thử nghiêm ngặt, đóng gói thành Docker image độc lập, và phục vụ qua Nginx với chính sách cache tối ưu.

```mermaid
flowchart TD
    classDef buildNode fill:#1e293b,stroke:#3b82f6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef gateNode fill:#0f172a,stroke:#f59e0b,stroke-width:1.5px,color:#fef3c7,rx:6,ry:6;
    classDef prodNode fill:#14532d,stroke:#22c55e,stroke-width:2px,color:#ffffff,font-weight:bold,rx:8,ry:8;

    subgraph Phase1 ["CHẶNG 1: KIỂM TOÁN & XÁC THỰC CI"]
        V1["<b>Zod Env Validation</b><br/>Kiểm tra schema import.meta.env"]:::gateNode
        V2["<b>Quality Gates</b><br/>Type-check + Vitest + Axe + Audit"]:::buildNode
    end

    subgraph Phase2 ["CHẶNG 2: ĐÓNG GÓI DOCKER MULTI-STAGE"]
        D1["<b>Tầng 1: Node.js Builder</b><br/>pnpm build ➔ Thư mục /dist"]:::buildNode
        D2["<b>Tầng 2: Nginx Alpine Server</b><br/>Chỉ copy dist + Nginx config an toàn"]:::buildNode
    end

    subgraph Phase3 ["CHẶNG 3: CHIẾN LƯỢC CACHE-BUSTING CDN"]
        C1["<b>index.html</b><br/>Cache-Control: no-cache, must-revalidate"]:::prodNode
        C2["<b>/assets/*.js & *.css</b><br/>Cache-Control: max-age=31536000, immutable"]:::prodNode
    end

    V1 & V2 --> D1 --> D2 --> C1 & C2
```

---

## 3. Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn OPS-001 đến OPS-010)

| Mã Rule | Tên Quy Chuẩn & Phạm Vi Kiểm Soát | Mức Độ | Yêu Cầu Kỹ Thuật Bắt Buộc |
| :---: | :--- | :---: | :--- |
| **`OPS-001`** | **Xác Thực Biến Môi Trường Qua Schema Zod** | `ERROR` | Định nghĩa schema `env.ts` bắt buộc; ứng dụng dừng build ngay nếu thiếu biến môi trường. |
| **`OPS-002`** | **Đóng Gói Docker Multi-Stage An Toàn** | `ERROR` | Tách riêng tầng Builder (Node.js) và tầng Server (Nginx Alpine siêu nhẹ không chứa build tools). |
| **`OPS-003`** | **Chiến Lược Vô Hiệu Hóa Bộ Đệm (Cache-Busting)** | `ERROR` | Thiết lập `no-cache` cho `index.html` và `max-age=31536000, immutable` cho hashed assets. |
| **`OPS-004`** | **Quản Trị Cờ Tính Năng (Feature Flags)** | `WARN` | Cho phép bật/tắt tính năng theo môi trường (dev/staging/prod) mà không cần deploy lại code. |
| **`OPS-005`** | **Đánh Phiên Bản Ngữ Nghĩa (Semantic Versioning)** | `WARN` | Tuân thủ SemVer 2.0.0; tự động sinh Changelog từ Conventional Commits. |
| **`OPS-006`** | **Điều Hướng SPA Dự Phòng (Fallback Routing)** | `ERROR` | Cấu hình Nginx `try_files $uri $uri/ /index.html;` tránh lỗi 404 khi người dùng F5 trang sâu. |
| **`OPS-007`** | **Thực Thi Không Đặc Quyền (Non-Root Container)** | `ERROR` | Container Nginx chạy dưới quyền người dùng không có đặc quyền `nginx:nginx` để bảo mật. |
| **`OPS-008`** | **Kiểm Soát Lỗ Hổng Phụ Thuộc (Zero Vulnerabilities)** | `ERROR` | Pipeline CI chặn merge nếu phát hiện lỗ hổng mức High hoặc Critical trong `npm audit`. |
| **`OPS-009`** | **Chốt Chặn Kích Thước Gói Build (Bundle Gate)** | `ERROR` | Pipeline CI tự động so sánh kích thước file sau khi build với ngân sách tối đa cho phép. |
| **`OPS-010`** | **Điểm Kiểm Tra Sức Khỏe Vận Hành (Healthcheck Endpoint)** | `WARN` | Cung cấp endpoint `/healthz` trên web server phục vụ Kubernetes / Container Orchestrator. |

---

## 4. Thực Chiến Do's & Don'ts & Case Studies

| Lĩnh vực | ❌ Anti-pattern (Don't) | ✅ Chuẩn Mực Doanh Nghiệp (Do) |
| :--- | :--- | :--- |
| **Biến môi trường** | Gọi trực tiếp `import.meta.env.VITE_API_URL` không kiểm tra | Khởi tạo module `env.ts` với `zod.object({...})` parse và export kiểu an toàn. |
| **Cache Nginx** | Caching vô tội vạ file `index.html` khiến user không nhận được code mới | `index.html` đặt `Cache-Control: no-cache, no-store, must-revalidate`. |
| **Docker Build** | Chạy image Node.js nặng 1.2GB trên production để serve SPA | Đóng gói Nginx Alpine chỉ nặng ~25MB, loại bỏ toàn bộ mã nguồn thừa. |

---

## 5. Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)

- **Zod Env Validation Script:** Chạy `node client/scripts/validate-env.mjs` trước mỗi lần build Vite.
- **Docker Lint (Hadolint):** Kiểm tra Dockerfile tuân thủ các thực hành bảo mật tốt nhất.
- **Commitlint:** Bắt buộc tuân thủ Conventional Commits trên Git commit message.

---

## 6. Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)

- [ ] **1. `OPS-001` (Env Schema):** Mọi biến môi trường mới đều được khai báo vào schema Zod trong `env.ts`.
- [ ] **2. `OPS-003` (Cache Headers):** Cấu hình web server phân tách rạch ròi giữa HTML và hashed assets.
- [ ] **3. `OPS-006` (SPA Fallback):** Thử nghiệm reload trang ở URL sâu (`/members/123`) không bị lỗi 404 Not Found.
- [ ] **4. `OPS-008` (Audit Gate):** Chạy `npm audit` không có bất kỳ cảnh báo mức độ High hoặc Critical nào.
