# Chuyên Đề 11: Kỹ Thuật Hiệu Năng & Web Vitals (Web Performance & Core Web Vitals)

> **Dự án:** Doanh nghiệp Phổ quát & RoGym Management System  
> **Phạm vi kỹ thuật:** Tối ưu hóa hiệu năng, Core Web Vitals, Bundle Budget, Virtualization, Rendering Optimization  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản Đồ Tài Liệu](./README.md)  
> **Cơ sở tham chiếu quốc tế:** [Google Web Vitals](https://web.dev/vitals/), [Web.dev Fast Load Times](https://web.dev/fast/), [TanStack Virtual](https://tanstack.com/virtual), [Vite Production Build Optimization](https://vitejs.dev/guide/build.html)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Trạng thái:** Dàn ý cấu trúc chuẩn mực (Draft Skeleton - Sẵn sàng biên soạn chi tiết tại Batch 2)  

---

## MỤC LỤC
1. [Header Metadata & Tài Liệu Tham Chiếu Quốc Tế](#1-header-metadata--tài-liệu-tham-chiếu-quốc-tế)
2. [Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)](#2-triết-lý-kiến-trúc--sơ-đồ-tư-duy-visual-mental-model)
3. [Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn PERF-001 đến PERF-010)](#3-đặc-tả-kỹ-thuật-chi-tiết-bộ-quy-chuẩn-perf-001-đến-perf-010)
4. [Thực Chiến Do's & Don'ts & Case Studies](#4-thực-chiến-dos--donts--case-studies)
5. [Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)](#5-ánh-xạ-tooling-kiểm-toán-ci-automation-integration)
6. [Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)](#6-bảng-checklist-định-lượng-trước-khi-mở-pr-review-gate)

---

## 1. Header Metadata & Tài Liệu Tham Chiếu Quốc Tế

Hiệu năng là tính năng cốt lõi của phần mềm doanh nghiệp, ảnh hưởng trực tiếp đến năng suất làm việc của người dùng và tỷ lệ chuyển đổi. Chuyên đề này thiết lập các chỉ số định lượng cụ thể:
- **Core Web Vitals:** Chuẩn mực toàn cầu của Google đo lường trải nghiệm tải trang (LCP), phản hồi tương tác (INP), và ổn định thị giác (CLS).
- **Bundle Budget:** Ngân sách kích thước gói tải ban đầu nghiêm ngặt nhằm đảm bảo tải mượt trên mạng 3G/4G.
- **Virtualization:** Chiến lược ảo hóa DOM khi hiển thị tập dữ liệu lớn.

---

## 2. Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)

Triết lý cốt lõi: *"Chỉ tải những gì cần thiết và chỉ render những gì hiển thị trên màn hình (Render on Demand)"*. Chia nhỏ bundle theo tuyến đường, trì hoãn nạp tài nguyên nặng và giải phóng bộ nhớ ngay khi component unmount.

```mermaid
flowchart TD
    classDef optNode fill:#1e293b,stroke:#06c384,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef thrNode fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#ffffff,font-weight:bold,rx:8,ry:8;

    START["YÊU CẦU TRUY CẬP NGƯỜI DÙNG"]:::thrNode

    subgraph OptimizationPipeline ["PIPELINE TỐI ƯU HÓA HIỆU NĂNG"]
        direction TB
        P1["<b>1. BUNDLE BUDGET GATE</b><br/>Initial JS &le; 180KB (gzip)<br/>Route-based Code Splitting"]:::optNode
        P2["<b>2. CRITICAL RENDERING PATH</b><br/>Preload Fonts & CSS Tokens<br/>Tối ưu LCP &le; 2.5s"]:::optNode
        P3["<b>3. RUNTIME VIRTUALIZATION</b><br/>Danh sách &gt; 100 phần tử<br/>@tanstack/react-virtual"]:::optNode
        P4["<b>4. INTERACTION RESPONSIVENESS</b><br/>Debounce tìm kiếm &ge; 300ms<br/>INP &le; 200ms | CLS &le; 0.1"]:::optNode
    end

    START --> OptimizationPipeline
```

---

## 3. Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn PERF-001 đến PERF-010)

| Mã Rule | Tên Quy Chuẩn & Phạm Vi Kiểm Soát | Mức Độ | Ngưỡng Tiêu Chuẩn / Giải Pháp Bắt Buộc |
| :---: | :--- | :---: | :--- |
| **`PERF-001`** | **Bộ Ba Chỉ Số Core Web Vitals** | `ERROR` | LCP $\le 2.5\text{s}$, INP $\le 200\text{ms}$, CLS $\le 0.1$ trên thiết bị chuẩn. |
| **`PERF-002`** | **Ngân Sách Bundle Budget Ban Đầu** | `ERROR` | Initial JS Bundle $\le 180\text{KB}$ (gzip); tổng CSS $\le 50\text{KB}$. |
| **`PERF-003`** | **Phân Tách Mã Nguồn Tuyến Đường (Route-based Splitting)** | `ERROR` | 100% trang nghiệp vụ trong `src/pages/` nạp qua `React.lazy` và `Suspense`. |
| **`PERF-004`** | **Ảo Hóa Danh Sách Lớn (List Virtualization)** | `ERROR` | Bắt buộc dùng `@tanstack/react-virtual` khi render bảng/danh sách vượt quá 100 items. |
| **`PERF-005`** | **Tối Ưu Hóa Tài Nguyên Đa Phương Tiện** | `WARN` | Ảnh nạp định dạng WebP/AVIF; ảnh dưới nếp gấp (Fold) bật `loading="lazy"`. |
| **`PERF-006`** | **Nạp Trước Font Chữ Hệ Thống (Font Preloading)** | `WARN` | Cấu hình `<link rel="preload">` và `font-display: swap` chống chớp layout (FOIT). |
| **`PERF-007`** | **Tỉnh Táo Với `useMemo` & `useCallback`** | `WARN` | Cấm bọc giá trị nguyên thủy đơn giản; chỉ dùng khi tính toán nặng hoặc truyền vào dependency list. |
| **`PERF-008`** | **Giới Hạn Độ Sâu DOM (JSX Depth Limit)** | `WARN` | Độ sâu lồng JSX $\le 4$; tổng số DOM nodes trên màn hình $\le 1500$. |
| **`PERF-009`** | **Debounce / Throttle Tương Tác Tần Suất Cao** | `ERROR` | Bắt buộc debounce $\ge 300\text{ms}$ cho search inputs và throttle cho scroll/resize. |
| **`PERF-010`** | **Dọn Rác Bộ Nhớ (Memory Leak Cleanup)** | `ERROR` | Luôn dọn dẹp timers, listeners, resize observers và hủy request trong cleanup return của `useEffect`. |

---

## 4. Thực Chiến Do's & Don'ts & Case Studies

| Lĩnh vực | ❌ Anti-pattern (Don't) | ✅ Chuẩn Mực Doanh Nghiệp (Do) |
| :--- | :--- | :--- |
| **Render Danh sách** | `items.map(i => <ItemRow key={i.id} />)` với 2,000 dòng dữ liệu | Sử dụng `useVirtualizer` từ `@tanstack/react-virtual` để chỉ render ~15 dòng hiển thị trong viewport. |
| **Nạp Component** | `import HeavyChart from './HeavyChart';` trực tiếp trên trang chủ | `const HeavyChart = React.lazy(() => import('./HeavyChart'));` bọc trong `<Suspense fallback={<Skeleton />}>`. |
| **Memoization** | `const title = useMemo(() => "Bảng Điều Khiển", []);` | Khai báo hằng số trực tiếp `const TITLE = "Bảng Điều Khiển";` ngoài thân component. |
| **Xử lý Tìm kiếm** | Gọi API ngay tại mỗi phím gõ `onChange={(e) => fetchSearch(e.target.value)}` | Sử dụng debounce 300ms: `const debouncedSearch = useDebounce(query, 300);`. |

---

## 5. Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)

- **Bundle Size Gate:** Kịch bản CI tự động so sánh kích thước gói output với `bundlesize` threshold $\le 180\text{KB}$.
- **Vite Visualizer:** Tích hợp `rollup-plugin-visualizer` tạo báo cáo phân bổ kích thước gói `stats.html`.
- **Lighthouse CI:** Chạy bài kiểm tra tự động đánh giá điểm Web Vitals trên môi trường preview PR.

---

## 6. Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)

- [ ] **1. `PERF-002` (Bundle Budget):** Gói build không phát sinh thư viện ngoài nặng làm vượt ngưỡng $180\text{KB}$.
- [ ] **2. `PERF-003` (Code Splitting):** Trang mới tạo được bọc `React.lazy` trong Router.
- [ ] **3. `PERF-004` (Virtualization):** Danh sách dữ liệu lớn (>100 phần tử) được tích hợp ảo hóa DOM.
- [ ] **4. `PERF-009` (Debounced Inputs):** Trường nhập tìm kiếm có cơ chế debounce tối thiểu 300ms.
- [ ] **5. `PERF-010` (Cleanup):** Mọi effect có side-effects (timer, listener) đều có hàm dọn rác.
