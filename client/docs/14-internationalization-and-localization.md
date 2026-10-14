# Chuyên Đề 14: Quốc Tế Hóa & Bản Địa Hóa (Internationalization - i18n & Localization - l10n)

> **Dự án:** Doanh nghiệp Phổ quát & RoGym Management System  
> **Phạm vi kỹ thuật:** Đa ngôn ngữ, Zero Hardcoded Strings, Chuẩn hóa `Intl` API, Bố cục hai chiều LTR/RTL  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản Đồ Tài Liệu](./README.md)  
> **Cơ sở tham chiếu quốc tế:** [i18next Official Documentation](https://www.i18next.com/), [MDN JavaScript Internationalization API (Intl)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl), [W3C Internationalization (i18n) Activity](https://www.w3.org/International/)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Trạng thái:** Dàn ý cấu trúc chuẩn mực (Draft Skeleton - Sẵn sàng biên soạn chi tiết tại Batch 2)  

---

## MỤC LỤC
1. [Header Metadata & Tài Liệu Tham Chiếu Quốc Tế](#1-header-metadata--tài-liệu-tham-chiếu-quốc-tế)
2. [Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)](#2-triết-lý-kiến-trúc--sơ-đồ-tư-duy-visual-mental-model)
3. [Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn I18N-001 đến I18N-008)](#3-đặc-tả-kỹ-thuật-chi-tiết-bộ-quy-chuẩn-i18n-001-đến-i18n-008)
4. [Thực Chiến Do's & Don'ts & Case Studies](#4-thực-chiến-dos--donts--case-studies)
5. [Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)](#5-ánh-xạ-tooling-kiểm-toán-ci-automation-integration)
6. [Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)](#6-bảng-checklist-định-lượng-trước-khi-mở-pr-review-gate)

---

## 1. Header Metadata & Tài Liệu Tham Chiếu Quốc Tế

Ứng dụng doanh nghiệp hiện đại cần sẵn sàng vươn ra thị trường toàn cầu hoặc hỗ trợ đa ngôn ngữ tại bản địa (ví dụ: Tiếng Việt, Tiếng Anh, Tiếng Nhật):
- **Nguyên tắc Zero Hardcoded Strings:** Không bao giờ gõ chữ hiển thị cứng trực tiếp trong component.
- **JavaScript `Intl` Standard APIs:** Tận dụng tối đa các API bản địa có sẵn của trình duyệt thay vì nạp thư viện ngoài nặng nề.
- **Bố cục hai chiều (Bidirectional Layout):** Sử dụng thuộc tính CSS Logical Properties hỗ trợ cả văn bản viết từ trái sang phải (LTR) và từ phải sang trái (RTL).

---

## 2. Triết Lý Kiến Trúc & Sơ Đồ Tư Duy (Visual Mental Model)

Triết lý cốt lõi: *"Tách biệt hoàn toàn ngôn ngữ hiển thị khỏi logic giao diện (Separation of Presentation & Localization)"*. Mọi đoạn văn bản, ngày tháng, tiền tệ đều đi qua tầng chuyển đổi bản địa hóa trước khi chạm tới DOM.

```mermaid
flowchart TD
    classDef compNode fill:#1e293b,stroke:#3b82f6,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef intlNode fill:#1e293b,stroke:#06c384,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef domNode fill:#0f172a,stroke:#22c55e,stroke-width:2px,color:#ffffff,font-weight:bold,rx:8,ry:8;

    subgraph ComponentLayer ["REACT UI COMPONENT"]
        STR["Khóa Dịch Thuật: t('billing.invoice.total')"]:::compNode
        RAW["Dữ liệu thô: amount = 1500000, date = ISOString"]:::compNode
    end

    subgraph LocalizationEngine ["HỆ THỐNG BẢN ĐỊA HÓA (I18N ENGINE)"]
        direction TB
        T1["<b>i18next Dictionary</b><br/>Phân giải theo ngôn ngữ hiện tại<br/>(vi / en / ja)"]:::intlNode
        T2["<b>Intl.NumberFormat</b><br/>1.500.000 ₫ hoặc $1,500.00"]:::intlNode
        T3["<b>Intl.DateTimeFormat</b><br/>Định dạng theo Locale"]:::intlNode
        T4["<b>CSS Logical Properties</b><br/>margin-inline-start / inset-inline"]:::intlNode
    end

    subgraph RenderedDOM ["DOM HIỂN THỊ CHUẨN XÁC"]
        DOM["Giao diện chuẩn bản địa, không hardcode"]:::domNode
    end

    STR --> T1 --> DOM
    RAW --> T2 & T3 --> DOM
    T4 --> DOM
```

---

## 3. Đặc Tả Kỹ Thuật Chi Tiết (Bộ Quy Chuẩn I18N-001 đến I18N-008)

| Mã Rule | Tên Quy Chuẩn & Phạm Vi Kiểm Soát | Mức Độ | Yêu Cầu Kỹ Thuật Bắt Buộc |
| :---: | :--- | :---: | :--- |
| **`I18N-001`** | **Nguyên Tắc Zero Hardcoded Strings** | `ERROR` | 100% văn bản giao diện người dùng phải đi qua hàm dịch `t('namespace.key')`. |
| **`I18N-002`** | **Quy Ước Đặt Khóa Dịch Phân Cấp** | `WARN` | Khóa dịch đặt tên theo cấu trúc: `[module].[screen].[section].[element]`. |
| **`I18N-003`** | **Định Dạng Tiền Tệ & Số Qua `Intl.NumberFormat`** | `ERROR` | Cấm format chuỗi tiền thủ công (như `.toLocaleString()` không locale); dùng `Intl.NumberFormat`. |
| **`I18N-004`** | **Định Dạng Ngày Giờ Qua `Intl.DateTimeFormat`** | `ERROR` | Dùng `Intl.DateTimeFormat` hoặc helper chuẩn từ `@/lib/date` đồng bộ theo múi giờ. |
| **`I18N-005`** | **Bố Cục Hỗ Trợ Đảo Chiều (CSS Logical Properties)** | `WARN` | Dùng `margin-inline-start`, `padding-inline` thay thế cho `margin-left`, `padding-right`. |
| **`I18N-006`** | **Xử Lý Số Nhiều & Nội Suy An Toàn (Pluralization)** | `WARN` | Sử dụng cú pháp số nhiều của `i18next` (`key_one`, `key_other`), nội suy biến an toàn. |
| **`I18N-007`** | **Nạp Động Namespace Ngôn Ngữ (Lazy Loading)** | `WARN` | Tách file từ điển theo tính năng và nạp bất đồng bộ khi chuyển màn hình để giảm bundle ban đầu. |
| **`I18N-008`** | **Dự Phòng Khóa Dịch (Fallback Discipline)** | `WARN` | Thiết lập ngôn ngữ dự phòng mặc định khi thiếu khóa dịch, không để hiển thị chuỗi rỗng. |

---

## 4. Thực Chiến Do's & Don'ts & Case Studies

| Lĩnh vực | ❌ Anti-pattern (Don't) | ✅ Chuẩn Mực Doanh Nghiệp (Do) |
| :--- | :--- | :--- |
| **Hiển thị Text** | `<p>Xin chào quý khách</p>` | `<p>{t('common.greeting')}</p>` |
| **Format Tiền** | `<span>{amount + " VND"}</span>` | `<span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)}</span>` |
| **Format Ngày** | `date.substring(0, 10)` | `formatDate(date, 'vi-VN')` qua helper tập trung. |
| **CSS Margins** | `ml-4` (luôn lệch về bên trái kể cả khi đọc tiếng Ả Rập RTL) | `ms-4` (Margin Inline Start tự động lật chiều khi đổi hướng văn bản). |

---

## 5. Ánh Xạ Tooling Kiểm Toán CI (Automation Integration)

- **`i18next-parser`:** Script quét tự động phát hiện văn bản thô chưa bọc `t()` và tự động sinh khóa dịch còn thiếu.
- **ESLint i18n Rule:** Cảnh báo các chuỗi ký tự JSX dạng plain string nằm ngoài các component dịch.

---

## 6. Bảng Checklist Định Lượng Trước Khi Mở PR (Review Gate)

- [ ] **1. `I18N-001` (Zero Hardcoded Strings):** Trang mới không chứa bất kỳ chuỗi văn bản cứng nào trong JSX.
- [ ] **2. `I18N-003` (Currency):** Giá tiền và số lượng được định dạng bằng `Intl.NumberFormat`.
- [ ] **3. `I18N-004` (DateTime):** Ngày giờ được định dạng qua `Intl.DateTimeFormat` hoặc `@/lib/date`.
- [ ] **4. `I18N-005` (Logical CSS):** Spacing ngang sử dụng CSS logical classes (`ms-`, `me-`, `ps-`, `pe-`).
