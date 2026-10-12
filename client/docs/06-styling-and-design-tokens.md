# Chuyên Đề 06: Styling, Design Tokens 100% HEX & Mobile-First

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Phiên bản:** 7.0 (Enterprise Quality Standard — V1.2.0 Water-Tight)  
> **Số lượng quy chuẩn cốt lõi:** 19 Coding Standards (Đồng bộ toàn diện hệ thống)  
> **Áp dụng cho:** Toàn bộ CSS Stylesheets (`src/styles/`), UI Primitives (`src/components/ui/`), Shared Shells (`src/components/shared/`), và High-level Page Views (`src/pages/`)  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory) — Nguồn chân lý định hướng styling toàn bộ frontend

---

## MỤC LỤC
1. [Tuyên Ngôn Triết Lý Styling & Kiến Trúc CSS 3 Lớp Của RoGym](#1-tuyên-ngôn-triết-lý-styling--kiến-trúc-css-3-lớp-của-rogym)
2. [Kỷ Luật Tuyệt Đối 100% HEX Tokens Trong CSS](#2-kỷ-luật-tuyệt-đối-100-hex-tokens-trong-css)
   - [Bảng Tra Cứu Toàn Diện 19 Mức Độ Alpha Sang 2 Ký Tự Hex](#bảng-tra-cứu-toàn-diện-19-mức-độ-alpha-sang-2-ký-tự-hex)
   - [Công Thức Chuyển Đổi Alpha Toán Học](#công-thức-chuyển-đổi-alpha-toán-học)
3. [Từ Điển Toàn Diện Hệ Thống Tokens `--rogym-*`](#3-từ-điển-toàn-diện-hệ-thống-tokens---rogym-)
   - [Nhóm 1: Brand Color Palette](#nhóm-1-brand-color-palette)
   - [Nhóm 2: Backgrounds & Surfaces (Bề Mặt Giao Diện)](#nhóm-2-backgrounds--surfaces-bề-mặt-giao-diện)
   - [Nhóm 3: Typography & Text Colors](#nhóm-3-typography--text-colors)
   - [Nhóm 4: Borders & Outlines (Đường Viền)](#nhóm-4-borders--outlines-đường-viền)
   - [Nhóm 5: Shadows & Glow Effects (Độ Đổ Bóng & Hiệu Ứng Phát Sáng)](#nhóm-5-shadows--glow-effects-độ-đổ-bóng--hiệu-ứng-phát-sáng)
   - [Nhóm 6: Typography Fonts, Motion Timing & Layout Metrics](#nhóm-6-typography-fonts-motion-timing--layout-metrics)
   - [Nhóm 7: Semantic Aliases (Ánh Xạ Chuẩn Radix & Shadcn)](#nhóm-7-semantic-aliases-ánh-xạ-chuẩn-radix--shadcn)
   - [3.8. Đồng Bộ Giá Trị Token Cho JavaScript Consumers (`token-values.ts`) & Chống Lệch Màu Tự Động](#38-đồng-bộ-giá-trị-token-cho-javascript-consumers-token-valuests--chống-lệch-màu-tự-động)
4. [Kiến Trúc Đặt Tên BEM (Block Element Modifier) & State Classes](#4-kiến-trúc-đặt-tên-bem-block-element-modifier--state-classes)
   - [Cấu Trúc Cú Pháp BEM Doanh Nghiệp](#cấu-trúc-cú-pháp-bem-doanh-nghiệp)
   - [Phân Tách Modifier Tĩnh vs State Động](#phân-tách-modifier-tĩnh-vs-state-động)
   - [Ranh Giới Khi Nào Dùng BEM CSS vs Tailwind Utilities](#ranh-giới-khi-nào-dùng-bem-css-vs-tailwind-utilities)
5. [Mô Hình Hybrid Semantic Token Utility Với Tailwind CSS 3.4](#5-mô-hình-hybrid-semantic-token-utility-với-tailwind-css-34)
   - [Nguyên Tắc Ánh Xạ Semantic Utilities](#nguyên-tắc-ánh-xạ-semantic-utilities)
   - [Cấm Tuyệt Đối Hardcode Mã Màu Hex Tùy Ý Trong JSX](#cấm-tuyệt-đối-hardcode-mã-màu-hex-tùy-ý-trong-jsx)
   - [5.3. Chuẩn Hóa Thang 5 Tầng Z-Index Hệ Thống (Z-Index Scale)](#53-chuẩn-hóa-thang-5-tầng-z-index-hệ-thống-z-index-scale)
   - [5.4. Đóng Gói UI Primitive `<Icon>` Chuẩn Doanh Nghiệp & Tích Hợp Lucide](#54-đóng-gói-ui-primitive-icon-chuẩn-doanh-nghiệp--tích-hợp-lucide)
   - [5.5. Chuẩn Hóa Transitions & Elevation Shadows Hệ Thống](#55-chuẩn-hóa-transitions--elevation-shadows-hệ-thống)
6. [Phương Pháp Luận Mobile-First & Tối Ưu Cho LINE LIFF](#6-phương-pháp-luận-mobile-first--tối-ưu-cho-line-liff)
   - [Hệ Thống Breakpoints & Tư Duy Mobile-First](#hệ-thống-breakpoints--tư-duy-mobile-first)
   - [Tiêu Chuẩn Touch Target Tối Thiểu 44x44px](#tiêu-chuẩn-touch-target-tối-thiểu-44x44px)
   - [Tối Ưu Trải Nghiệm LINE In-App Browser (Safe Area Insets)](#tối-ưu-trải-nghiệm-line-in-app-browser-safe-area-insets)
   - [Công Thức Dark Glassmorphism Chuẩn RoGym](#công-thức-dark-glassmorphism-chuẩn-rogym)
7. [Bảng Đối Chiếu Anti-Patterns vs Chuẩn Mực Doanh Nghiệp](#7-bảng-đối-chiếu-anti-patterns-vs-chuẩn-mực-doanh-nghiệp)
8. [Bảng Checklist Định Lượng 8 Điểm Review Styling Trước Khi Mở PR](#8-bảng-checklist-định-lượng-8-điểm-review-styling-trước-khi-mở-pr)
9. [Ánh Xạ Tooling Kiểm Toán CI & Static Rules](#9-ánh-xạ-tooling-kiểm-toán-ci--static-rules)

---

## 1. Tuyên Ngôn Triết Lý Styling & Kiến Trúc CSS 3 Lớp Của RoGym

Hệ thống giao diện người dùng của RoGym được định hình bởi phong cách **Modern Athletic Dark Aesthetic** — kết hợp giữa sắc đen sâu thẳm (`#080e0b`), sắc xanh lá thương hiệu giàu năng lượng (`#06c384`, `#42e09e`) và hiệu ứng **Dark Glassmorphism** cao cấp.

Để đảm bảo hiệu năng tối ưu, tính nhất quán trên hơn 30 màn hình nghiệp vụ và khả năng mở rộng lâu dài, kiến trúc CSS của RoGym được phân chia thành **3 lớp cấu trúc rõ ràng**:

```mermaid
flowchart TD
    classDef l1Box fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef l2Box fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef l3Box fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef twBox fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef pvBox fill:#0f172a,stroke:#06c384,stroke-width:2px,color:#ffffff,font-weight:bold,rx:6,ry:6;

    subgraph Layer1 ["LỚP 1: Foundation Tokens (tokens.css)"]
        T1["Biến CSS tùy biến :root (--rogym-*)"]
        T2["Kỷ luật 100% HEX (6 &amp; 8-digit)"]
        T3["Ánh xạ Semantic Aliases (--primary, --card)"]
    end
    Layer1:::l1Box

    subgraph Layer2 ["LỚP 2: Global Base &amp; Utilities"]
        B1["reset.css (Box-sizing, Touch action)"]
        B2["typography.css (Be Vietnam Pro &amp; Anton)"]
        B3["utilities.css (Scrollbar, Safe area)"]
        B4["third-party.css (Radix, DayPicker, Recharts)"]
    end
    Layer2:::l2Box

    subgraph Layer3 ["LỚP 3: Component Stylesheets (components/*.css)"]
        C1["13 BEM Stylesheets (card.css, modal.css, button.css)"]
        C2["Keyframe Animations chuyên biệt"]
        C3["Quy tắc .rogym-* và .is-* state"]
    end
    Layer3:::l3Box

    T3 --> B1
    B4 --> C1
    T3 -. "Ánh xạ qua tailwind.config.js" .-> TW["Tailwind CSS 3.4 Utilities (bg-card, text-primary)"]:::twBox
    TW --> PageViews["Màn hình nghiệp vụ &amp; UI Primitives (JSX/TSX)"]:::pvBox
    C3 --> PageViews
```

1. **Lớp 1 — Foundation Tokens ([`tokens.css`](../src/styles/tokens.css))**: Là nơi duy nhất khai báo toàn bộ thông số màu sắc, khoảng cách, font chữ, độ bóng và chuyển động của ứng dụng. Mọi token đều bắt buộc sử dụng tiền tố `--rogym-*`.
2. **Lớp 2 — Global Base & Utilities ([`reset.css`](../src/styles/reset.css), [`typography.css`](../src/styles/typography.css), [`utilities.css`](../src/styles/utilities.css))**: Thiết lập môi trường hiển thị cơ bản, loại bỏ các sai lệch hiển thị giữa các trình duyệt (Cross-browser resets), tối ưu hóa cảm ứng cho thiết bị di động và khai báo font chữ.
3. **Lớp 3 — Component Stylesheets (`src/styles/components/*.css`)**: Bao gồm 13 stylesheet theo phương pháp luận BEM phục vụ các UI Primitives và hiệu ứng phức tạp mà Tailwind utilities không thể hiện tối ưu hoặc gây rối mã nguồn JSX.

---

## 2. Kỷ Luật Tuyệt Đối 100% HEX Tokens Trong CSS

### 2.1. Quy Tắc Kỷ Luật Màu Sắc Bắt Buộc

Trong toàn bộ hệ thống file `.css` tại thư mục `client/src/styles/`, quy chuẩn kỹ thuật bắt buộc áp dụng:

> [!IMPORTANT]
> **Quy định tuyệt đối về mã màu trong CSS:**  
> - **Chỉ cho phép sử dụng mã màu HEX**:
>   - **6-digit HEX** (`#RRGGBB`, ví dụ `#06c384`) cho toàn bộ màu sắc đặc (solid colors).
>   - **8-digit HEX** (`#RRGGBBAA`, ví dụ `#0c1611d1`, `#ffffff12`) cho toàn bộ màu sắc có độ trong suốt (alpha channel).
>   - Cho phép 2 từ khóa đặc biệt theo chuẩn CSS: `transparent` và `currentColor`.
> - **CẤM TUYỆT ĐỐI**:
>   - Cấm `rgb(...)` và `rgba(...)`.
>   - Cấm `hsl(...)` và `hsla(...)`.
>   - Cấm hàm thử nghiệm `color-mix(...)`.

### Bảng Tra Cứu Toàn Diện 19 Mức Độ Alpha Sang 2 Ký Tự Hex

Hệ màu 8-digit HEX sử dụng 2 ký tự cuối (`AA`) từ `00` (hoàn toàn trong suốt - 0%) đến `ff` (hoàn toàn đặc - 100%). Bảng tra cứu dưới đây là quy chuẩn bắt buộc dùng trong toàn bộ dự án RoGym:

| Alpha Thập Phân | Phần Trăm (%) | Ký Tự Hex Alpha | Ví Dụ Màu Trắng (`#ffffff`) | Ví Dụ Brand Green (`#06c384`) | Mục Đích Sử Dụng Kỹ Thuật Điển Hình |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `0.04` | 4% | `0a` | `#ffffff0a` | `#06c3840a` | Đường viền section siêu mờ (`--rogym-border-section`) |
| `0.05` | 5% | `0d` | `#ffffff0d` | `#06c3840d` | Inset border highlight của Glass Card |
| `0.07` | 7% | `12` | `#ffffff12` | `#06c38412` | Border phân cách mặc định (`--rogym-border-subtle`) |
| `0.08` | 8% | `14` | `#ffffff14` | `#06c38414` | Nền hover cho subtle buttons và icon wrappers |
| `0.10` | 10% | `1a` | `#ffffff1a` | `#06c3841a` | Viền input mờ, surface badge nhạt |
| `0.12` | 12% | `1f` | `#ffffff1f` | `#06c3841f` | State selected của navigation item trên sidebar |
| `0.15` | 15% | `26` | `#ffffff26` | `#06c38426` | Glow nhẹ quanh interactive element khi focus |
| `0.18` | 18% | `2e` | `#ffffff2e` | `#06c3842e` | Viền active của input control khi đang nhập |
| `0.20` | 20% | `33` | `#ffffff33` | `#06c38433` | Shadow tán xạ của primary card (`--rogym-shadow-card`) |
| `0.25` | 25% | `40` | `#ffffff40` | `#06c38440` | Văn bản mờ cấp thấp (`--rogym-text-faint`) |
| `0.30` | 30% | `4d` | `#ffffff4d` | `#06c3844d` | Primary glow shadow (`--rogym-shadow-primary`) |
| `0.35` | 35% | `59` | `#ffffff59` | `#06c38459` | Shadow tone nhỏ (`--rogym-shadow-tone-sm`) |
| `0.40` | 40% | `66` | `#ffffff66` | `#06c38466` | Border focus viền teal, Shadow tone trung bình |
| `0.45` | 45% | `73` | `#ffffff73` | `#06c38473` | Văn bản phụ (`--rogym-text-dim`), Viền button trắng |
| `0.50` | 50% | `80` | `#ffffff80` | `#06c38480` | Overlay nền phụ, Text muted trên nền sáng |
| `0.55` | 55% | `8c` | `#ffffff8c` | `#06c3848c` | Backdrop tán xạ trung bình |
| `0.60` | 60% | `99` | `#ffffff99` | `#06c38499` | Backdrop modal chuẩn khi mở dialog |
| `0.82` | 82% | `d1` | `#ffffffd1` | `#0c1611d1` | **Nền Glassmorphism đặc thù RoGym** (`--rogym-bg-glass`) |
| `0.97` | 97% | `f7` | `#fffffff7` | `#080e0bf7` | Bề mặt gần như đặc tuyệt đối, che phủ nền dưới |

### Công Thức Chuyển Đổi Alpha Toán Học

Khi cần xác định 2 ký tự hex của một mức alpha bất kỳ, công thức tính toán chuẩn:

$$\text{hex\_alpha} = \text{Math.round}(\text{alpha} \times 255).\text{toString}(16).\text{padStart}(2, '0')$$

Ví dụ:
- Alpha $0.82 \rightarrow \text{Math.round}(0.82 \times 255) = 209 \rightarrow 209_{10} = \text{d1}_{16}$.  
  Do đó màu đen xanh có alpha 0.82 chuyển đổi từ `rgba(12, 22, 17, 0.82)` sang `#0c1611d1`.
- Alpha $0.45 \rightarrow \text{Math.round}(0.45 \times 255) = 115 \rightarrow 115_{10} = \text{73}_{16}$.  
  Do đó màu trắng alpha 0.45 chuyển đổi từ `rgba(255, 255, 255, 0.45)` sang `#ffffff73`.

---

## 3. Từ Điển Toàn Diện Hệ Thống Tokens `--rogym-*`

Dưới đây là danh mục toàn bộ **42 CSS Custom Properties** chuẩn đang được định nghĩa trong [`client/src/styles/tokens.css`](../src/styles/tokens.css):

### Nhóm 1: Brand Color Palette
- `--rogym-green: #06c384`: Màu xanh chủ đạo thương hiệu RoGym, đại diện cho năng lượng và sức khỏe thể thao.
- `--rogym-green-hover: #08d891`: Trạng thái hover của các nút bấm và liên kết chính.
- `--rogym-teal: #42e09e`: Màu nhấn phụ trợ (accent highlight), dùng cho các chi tiết cần sự tươi mới.
- `--rogym-green-dark: #00492f`: Màu nền tương phản khi đặt chữ trên nút primary.
- `--rogym-green-deeper: #003d28`: Tông màu xanh đậm nhất, dùng cho gradient chuyển tiếp.

### Nhóm 2: Backgrounds & Surfaces (Bề Mặt Giao Diện)
- `--rogym-bg-base: #080e0b`: Nền ứng dụng chính (App Shell background).
- `--rogym-bg-deep: #030907`: Nền tối sâu thẳm dùng cho các khoang hero hoặc section phân tách.
- `--rogym-bg-deep-alt: #040d08`: Nền tối phụ biến thể.
- `--rogym-bg-card: #0f1c16`: Nền mặc định của thẻ nội dung (`Card`).
- `--rogym-bg-card-hover: #132218`: Nền của thẻ khi người dùng rê chuột tương tác.
- `--rogym-bg-card-darker: #0b1610`: Nền của thẻ phụ trợ hoặc khối con bên trong thẻ lớn.
- `--rogym-bg-elevated: #1a2520`: Bề mặt nâng cấp (Dropdown menu, Popover, Tooltip, Dialog).
- `--rogym-bg-elevated-green: #1a3326`: Bề mặt nâng cấp ánh xanh nhẹ, dùng cho card nổi bật.
- `--rogym-bg-light: #ffffff`: Nền màu trắng tinh khiết (dùng cho modal đối chiếu đặc biệt).
- `--rogym-bg-glass: #0c1611d1`: Bề mặt kính mờ đặc thù RoGym (82% alpha kết hợp backdrop-filter blur).

### Nhóm 3: Typography & Text Colors
- `--rogym-text-primary: #ffffff`: Văn bản chính, tiêu đề cấp 1-6, dữ liệu quan trọng nhất.
- `--rogym-text-secondary: #bbcabf`: Văn bản phụ trợ, nhãn trường, mô tả thẻ.
- `--rogym-text-muted: #8ab89c`: Văn bản gợi ý, chú thích, số liệu phụ.
- `--rogym-text-dim: #ffffff73`: Văn bản mờ nhạt (45% alpha).
- `--rogym-text-faint: #ffffff40`: Văn bản trạng thái vô hiệu hóa (disabled).
- `--rogym-text-on-light: #0a0f0e`: Màu chữ tương phản trên nền sáng.
- `--rogym-text-on-light-muted: #00000080`: Màu chữ phụ trên nền sáng.
- `--rogym-error: #ff6b6b`: Màu cảnh báo lỗi validation và trạng thái nguy hiểm.

### Nhóm 4: Borders & Outlines (Đường Viền)
- `--rogym-border-subtle: #ffffff12`: Đường viền mặc định của toàn bộ các thẻ và khối (7% alpha).
- `--rogym-border-section: #ffffff0a`: Đường viền phân cách giữa các section lớn (4% alpha).
- `--rogym-border-white-dim: #ffffff1a`: Viền trường nhập liệu (`Input`, `Select`) ở trạng thái nghỉ.
- `--rogym-border-white-button: #ffffff73`: Viền nút bấm outline trắng.
- `--rogym-border-white-hover: #ffffff`: Viền khi hover vào nút outline.
- `--rogym-border-teal-dim: #42e09e1a`: Viền ánh xanh ngọc mờ (10% alpha).
- `--rogym-border-teal-hover: #42e09e66`: Viền ánh xanh ngọc khi hover (40% alpha).
- `--rogym-border-teal-focus: var(--rogym-teal)`: Viền ánh xanh ngọc khi trường dữ liệu được focus.

### Nhóm 5: Shadows & Glow Effects (Độ Đổ Bóng & Hiệu Ứng Phát Sáng)
- `--rogym-shadow-primary: 0 8px 24px -4px #06c3844d`: Bóng đổ phát sáng xanh cho nút chính và badge nổi bật.
- `--rogym-shadow-card: 0 24px 56px -12px #06c38433`: Bóng đổ khuếch tán cho thẻ gói tập và huấn luyện viên.
- `--rogym-shadow-glass: 0 24px 64px #0000008c, inset 0 1px 0 #ffffff0d`: Bóng đổ chiều sâu đa tầng kết hợp inset viền trắng trên bề mặt kính.
- `--rogym-shadow-tone-sm: 0 0 12px #06c38459`: Phát sáng kích thước nhỏ.
- `--rogym-shadow-tone-md: 0 0 15px #06c38466`: Phát sáng kích thước trung bình.

### Nhóm 6: Typography Fonts, Motion Timing & Layout Metrics
- `--rogym-font-body: 'Be Vietnam Pro', sans-serif`: Font chữ nội dung và giao diện chính.
- `--rogym-font-display: 'Anton', sans-serif`: Font chữ hiển thị tiêu đề lớn, banner, số đo động lực.
- `--rogym-ease-standard: cubic-bezier(0.4, 0, 0.2, 1)`: Hàm gia tốc chuyển động tự nhiên chuẩn.
- `--rogym-duration-button: 380ms`: Thời lượng hiệu ứng chuyển đổi trạng thái của nút bấm.
- `--rogym-duration-link: 280ms`: Thời lượng hiệu ứng chuyển đổi của liên kết.
- `--rogym-duration-image: 650ms`: Thời lượng hiệu ứng zoom/fade ảnh bìa.
- `--rogym-container-width: 1280px`: Độ rộng tối đa của layout container trung tâm.
- `--rogym-container-padding: 40px`: Khoảng đệm 2 bên của container trên màn hình desktop.
- `--rogym-section-padding: 128px`: Khoảng cách dọc chuẩn giữa các khối nội dung lớn.

### Nhóm 7: Semantic Aliases (Ánh Xạ Chuẩn Radix & Shadcn)
Để tương thích với các UI Primitives của Radix UI và Tailwind theme, các bí danh ngữ nghĩa được gắn trực tiếp vào biến `--rogym-*`:
- `--background: var(--rogym-bg-base)`
- `--foreground: var(--rogym-text-primary)`
- `--card: var(--rogym-bg-card)`
- `--card-foreground: var(--rogym-text-primary)`
- `--popover: var(--rogym-bg-elevated)`
- `--popover-foreground: var(--rogym-text-primary)`
- `--primary: var(--rogym-green)`
- `--primary-foreground: var(--rogym-green-dark)`
- `--secondary: var(--rogym-bg-elevated)`
- `--secondary-foreground: var(--rogym-text-primary)`
- `--muted: var(--rogym-bg-card)`
- `--muted-foreground: var(--rogym-text-muted)`
- `--accent: var(--rogym-teal)`
- `--accent-foreground: var(--rogym-bg-base)`
- `--destructive: var(--rogym-error)`
- `--border: var(--rogym-border-subtle)`
- `--input: var(--rogym-border-white-dim)`
- `--ring: var(--rogym-teal)`
- `--radius: 0.75rem`

### 3.8. Đồng Bộ Giá Trị Token Cho JavaScript Consumers (`token-values.ts`) & Chống Lệch Màu Tự Động

Khi vẽ biểu đồ (Recharts, Canvas 2D) hoặc xử lý tính toán trong JS, không thể truy cập trực tiếp CSS variables nếu canvas render off-screen. Tệp [`client/src/styles/token-values.ts`](../src/styles/token-values.ts) đóng vai trò là **Nguồn Chân Lý Duy Nhất (Single Source of Truth)** cung cấp đối tượng hằng số `TOKEN_COLORS` đồng bộ 100% với CSS variables từ [`client/src/styles/tokens.css`](../src/styles/tokens.css):

```typescript
// Trích xuất từ client/src/styles/token-values.ts
export const TOKEN_COLORS = {
  // Brand
  green: '#06c384',           // --rogym-green
  greenHover: '#08d891',      // --rogym-green-hover
  teal: '#42e09e',            // --rogym-teal
  greenDark: '#00492f',       // --rogym-green-dark
  greenDeeper: '#003d28',     // --rogym-green-deeper

  // Backgrounds
  bgBase: '#080e0b',          // --rogym-bg-base
  bgDeep: '#030907',          // --rogym-bg-deep
  bgDeepAlt: '#040d08',       // --rogym-bg-deep-alt
  bgCard: '#0f1c16',          // --rogym-bg-card
  bgCardHover: '#132218',     // --rogym-bg-card-hover
  bgCardDarker: '#0b1610',    // --rogym-bg-card-darker
  bgElevated: '#1a2520',      // --rogym-bg-elevated
  bgElevatedGreen: '#1a3326', // --rogym-bg-elevated-green
  bgLight: '#ffffff',         // --rogym-bg-light
  bgGlass: '#0c1611d1',       // --rogym-bg-glass

  // Text
  textPrimary: '#ffffff',     // --rogym-text-primary
  textSecondary: '#bbcabf',   // --rogym-text-secondary
  textMuted: '#8ab89c',       // --rogym-text-muted
  textDim: '#ffffff73',       // --rogym-text-dim
  textFaint: '#ffffff40',     // --rogym-text-faint
  textOnLight: '#0a0f0e',     // --rogym-text-on-light
  textOnLightMuted: '#00000080', // --rogym-text-on-light-muted
  error: '#ff6b6b',           // --rogym-error

  // Borders
  borderSubtle: '#ffffff12',  // --rogym-border-subtle
  borderSection: '#ffffff0a', // --rogym-border-section
  borderWhiteDim: '#ffffff1a',// --rogym-border-white-dim
  borderWhiteButton: '#ffffff73', // --rogym-border-white-button
  borderWhiteHover: '#ffffff',// --rogym-border-white-hover
  borderTealDim: '#42e09e1a', // --rogym-border-teal-dim
  borderTealHover: '#42e09e66'// --rogym-border-teal-hover
} as const

export const ROGYM_THEME_TOKENS = TOKEN_COLORS
export type TokenColorKey = keyof typeof TOKEN_COLORS

export function getTokenColor(key: TokenColorKey): string {
  return TOKEN_COLORS[key]
}
```

#### Cơ Chế Chống Lệch Màu Tự Động (Automated Drift Prevention Test)
Để loại bỏ hoàn toàn nguy cơ phân kỳ giá trị màu giữa tệp định kiểu CSS và mã JavaScript, dự án trang bị unit test tự động tại [`client/src/styles/__tests__/token-values.test.ts`](../src/styles/__tests__/token-values.test.ts):
- Test suite tự động đọc nội dung vật lý của `client/src/styles/tokens.css` bằng `fs.readFileSync`.
- Trích xuất toàn bộ biến `--rogym-*` và ánh xạ đối chiếu 1:1 với từng thuộc tính tương ứng trong `TOKEN_COLORS`.
- Bất kỳ sự sai khác nào về mã HEX (dù chỉ 1 ký tự) sẽ làm thất bại test suite ngay lập tức trong CI/CD, bảo vệ tính nhất quán tuyệt đối của hệ màu.

---

## 4. Kiến Trúc Đặt Tên BEM (Block Element Modifier) & State Classes

### Cấu Trúc Cú Pháp BEM Doanh Nghiệp

Đối với các stylesheet độc lập tại `client/src/styles/components/*.css`, RoGym áp dụng chuẩn đặt tên BEM nghiêm ngặt kèm tiền tố thương hiệu `.rogym-`:

```
.rogym-[block]__[element]--[modifier]
```

- **Block**: Khối thành phần logic độc lập (`.rogym-card`, `.rogym-modal`, `.rogym-topbar`, `.rogym-sidebar`).
- **Element**: Phần tử con phụ thuộc vào khối, không tồn tại độc lập (`.rogym-card__header`, `.rogym-card__title`, `.rogym-card__content`, `.rogym-card__footer`).
- **Modifier**: Biến thể giao diện tĩnh của khối hoặc phần tử (`.rogym-card--glass`, `.rogym-card--compact`, `.rogym-button--danger`).

### Phân Tách Modifier Tĩnh vs State Động

Một trong những lỗi phổ biến là nhầm lẫn giữa **Modifier** (thay đổi kiểu dáng cố định) và **State** (thay đổi trạng thái tương tác tạm thời do JavaScript điều khiển):

| Phân Loại | Cú Pháp Chuẩn | Mục Đích & Trường Hợp Sử Dụng | Ví Dụ Minh Họa |
| :--- | :--- | :--- | :--- |
| **Modifier Tĩnh** | `--[modifier]` | Các biến thể thiết kế cố định được chọn thông qua props của component (`variant="glass"`, `size="compact"`). | `.rogym-card--glass`<br>`.rogym-card--compact` |
| **State Động** | `.is-[state]` | Trạng thái tạm thời do người dùng kích hoạt hoặc JavaScript điều phối. | `.is-active`<br>`.is-loading`<br>`.is-open`<br>`.is-disabled` |
| **ARIA State** | `[data-state="..."]` | Trạng thái đồng bộ với Accessibility Tree của Radix UI primitives. | `[data-state="open"]`<br>`[data-state="checked"]` |

#### Ví dụ Thực Thi BEM Chuẩn Mực Trong CSS:

```css
/* Trích xuất cấu trúc BEM chuẩn mực tuân thủ 100% HEX trong components/card.css */
.rogym-card {
  background-color: var(--rogym-bg-card);
  border: 1px solid var(--rogym-border-subtle);
  border-radius: var(--radius);
  transition: all var(--rogym-duration-button) var(--rogym-ease-standard);
}

.rogym-card--glass {
  background-color: var(--rogym-bg-glass);
  backdrop-filter: blur(12px);
  border-color: #ffffff12;
  box-shadow: var(--rogym-shadow-glass);
}

.rogym-card__header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--rogym-border-section);
}

.rogym-card__title {
  color: var(--rogym-text-primary);
  font-family: var(--rogym-font-body);
  font-weight: 600;
}

/* State động do JavaScript kiểm soát */
.rogym-card.is-active {
  border-color: var(--rogym-teal);
  box-shadow: var(--rogym-shadow-tone-sm);
}
```

### Ranh Giới Khi Nào Dùng BEM CSS vs Tailwind Utilities

Để tránh xung đột phong cách và lạm dụng CSS:
1. **Sử dụng Tailwind CSS Utilities trực tiếp trong JSX**:
   - Khi component có bố cục tiêu chuẩn ($\le 6$ utility classes trên mỗi thẻ).
   - Layout phân phối: `flex`, `grid`, `items-center`, `justify-between`, `gap-4`.
   - Khoảng đệm và lề: `p-4`, `px-6`, `my-2`.
2. **Viết Stylesheet BEM riêng tại `src/styles/components/*.css`**:
   - Khi component chứa hiệu ứng animation keyframes phức tạp (như hiệu ứng nhịp tim, sóng radar, thanh tiến độ xoay đa tầng).
   - Khi có nhiều pseudo-elements phức tạp (`::before`, `::after` kết hợp gradient stops và clip-path).
   - Khi cần tùy biến giao diện của thư viện thứ 3 (Recharts tooltip, React Day Picker, Radix ScrollArea).

---

## 5. Mô Hình Hybrid Semantic Token Utility Với Tailwind CSS 3.4

### Nguyên Tắc Ánh Xạ Semantic Utilities

Trong mã nguồn JSX/TSX của các trang và component, lập trình viên bắt buộc phải sử dụng các tiện ích ngữ nghĩa đã được liên kết với hệ thống tokens:

```tsx
// ✅ DO: Sử dụng Semantic Utilities đã được ánh xạ tự động với tokens.css
import { Card, Button, Badge } from '@/components/ui'

export function PricingHeader() {
  return (
    <Card as="header" variant="compact" className="bg-card border-border p-6">
      <Badge tone="accent">Gói Tập Hội Viên</Badge>
      <h1 className="text-2xl font-bold text-foreground mt-2">
        Đăng Ký Tập Luyện RoGym
      </h1>
      <p className="text-sm text-[var(--rogym-text-secondary)] mt-1">
        Lựa chọn gói tập phù hợp với mục tiêu thể lực của bạn.
      </p>
    </Card>
  )
}
```

### Cấm Tuyệt Đối Hardcode Mã Màu Thô (HEX, RGB, RGBA, HSL) Trong JSX

> [!CAUTION]
> **Quy định nghiêm ngặt về màu sắc trong JSX/TSX:**  
> Tuyệt đối **CẤM** việc tự ý hardcode các mã màu thô (HEX, RGB, RGBA, HSL) vào trong className, inline style hoặc props của React component:  
> - ❌ `className="bg-[#0f1c16]"` $\rightarrow$ Phải thay bằng `className="bg-card"` hoặc `className="bg-[var(--rogym-bg-card)]"`.  
> - ❌ `className="text-[#06c384]"` hoặc `text-[rgb(6,195,132)]` $\rightarrow$ Phải thay bằng `className="text-primary"` hoặc `className="text-[var(--rogym-green)]"`.  
> - ❌ `className="border-[#ffffff12]"` hoặc `border-[rgba(255,255,255,0.07)]` $\rightarrow$ Phải thay bằng `className="border-border"` hoặc `className="border-[var(--rogym-border-subtle)]"`.  
> - ❌ `style={{ color: '#06c384' }}` $\rightarrow$ Phải dùng class ngữ nghĩa hoặc CSS variable tone hợp lệ.  
> - ❌ `fill="#06c384"` hoặc `stroke="#ffffff"` (trên SVG / Recharts) $\rightarrow$ Phải import từ `TOKEN_COLORS` (`client/src/styles/token-values.ts`).

> [!IMPORTANT]
> **Kỷ Luật Tái Sử Dụng Mã Màu Sẵn Có (REUSE_EXISTING_COLOR_TOKENS):**  
> Tuyệt đối **CẤM** tạo thêm các class CSS hoặc token mới chỉ để lưu các mã màu đã có sẵn trong hệ thống (`tokens.css`, `token-values.ts`, hoặc các biến toàn cục).  
> - Bắt buộc tái sử dụng các semantic tokens hiện hữu: `primary`, `accent`, `card`, `border`, `success`, `warning`, `destructive`.  
> - Không tạo các utility classes màu cục bộ (như `.rogym-line-badge-*`) khi đã có sẵn semantic tokens hoặc biến màu thương hiệu toàn cục (`--line-brand-green`, token `primary`/`accent`), nhằm tránh làm phình to CSS bundle và gây cảnh báo vi phạm tương phản (WCAG AA Contrast).

#### Quy Chuẩn Màu Cho Thư Viện Biểu Đồ & Đồ Họa (Recharts / Canvas)
Khi truyền props màu cho các thư viện thứ ba không nhận CSS class (ví dụ Recharts `<Line stroke={...} />`, `<Bar fill={...} />`), **BẮT BUỘC** import trực tiếp từ file hằng số màu tập trung:
```tsx
import { TOKEN_COLORS } from '@/styles/token-values'

<Line type="monotone" dataKey="revenue" stroke={TOKEN_COLORS.green} />
<Bar dataKey="sessions" fill={TOKEN_COLORS.teal} />
```

### 5.3. Chuẩn Hóa Thang 5 Tầng Z-Index Hệ Thống (Z-Index Scale)

Để ngăn chặn triệt để tình trạng "Z-Index War" (các component tự ý tranh chấp layer bằng `z-[9999]` hoặc `z-[1000]`), RoGym quy chuẩn hóa nghiêm ngặt **5 Tầng Z-Index Hệ Thống** được giám sát bởi Rule `NO_MAGIC_Z_INDEX`:

| Tầng Z-Index | Tailwind Class | Giá trị CSS | Phạm Vi Áp Dụng Giao Diện (UI Scope) |
| :--- | :--- | :---: | :--- |
| **Tầng 0 (Base)** | `z-0` | `0` | Nội dung văn bản, thẻ card, danh sách, bố cục nền tảng cơ bản của trang. |
| **Tầng 1 (Sticky)** | `z-10` | `10` | Sticky navigation bar, Floating Action Buttons (FAB), sub-headers, sticky filters. |
| **Tầng 2 (Dropdown)** | `z-20` | `20` | Menu dropdown, popovers, autocomplete overlays, datepicker popups. |
| **Tầng 3 (Modal)** | `z-50` | `50` | Modals, dialogs, drawers, bottom sheets, full-screen backdrops. |
| **Tầng 4 (Notification)**| `z-100` | `100` | Global toasts (Sonner), top-level system tooltips, alert banners cảnh báo hệ thống. |

> ❌ **CẤM TUYỆT ĐỐI:** Sử dụng các giá trị arbitrary như `z-[999]`, `z-[1000]`, `z-[9999]`. Bất kỳ xung đột layer nào đều phải được giải quyết bằng cách đưa component về đúng tầng trong 5 mức độ trên.

### 5.4. Đóng Gói UI Primitive `<Icon>` Chuẩn Doanh Nghiệp & Tích Hợp Lucide

Hệ thống cung cấp UI primitive chuẩn mực tại [`client/src/components/ui/Icon.tsx`](../src/components/ui/Icon.tsx) phục vụ nhu cầu render icon đồ họa:

#### 1. Kiến Trúc Type-Safe & Tree-Shakeable
Component `<Icon>` nhận trực tiếp Lucide component làm prop `icon`, cho phép Vite và Rollup bundler loại bỏ mã thừa (tree-shaking) tối đa:

```tsx
import React from 'react'
import type { LucideIcon, LucideProps } from 'lucide-react'

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type IconTone = 'primary' | 'muted' | 'dim' | 'teal' | 'error' | 'inherit'

export interface IconProps extends Omit<LucideProps, 'size'> {
  icon: LucideIcon
  size?: IconSize | number
  tone?: IconTone
  label?: string
}
```

- **Thang kích thước chuẩn (IconSize):**
  - `xs`: 14px
  - `sm`: 16px
  - `md`: 20px (mặc định)
  - `lg`: 24px
  - `xl`: 32px
- **Hệ thống Tone màu chuẩn (IconTone):**
  - `primary`: `text-primary` (`#ffffff`)
  - `muted`: `text-muted-foreground` (`#bbcabf`)
  - `dim`: `text-dim` (`#ffffff73`)
  - `teal`: `text-accent` (`#42e09e`)
  - `error`: `text-destructive` (`#ff6b6b`)
  - `inherit`: Kế thừa màu của phần tử cha

#### 2. Khả Năng Tiếp Cận Trợ Năng Tự Động (ARIA Accessibility)
- Mặc định khi không truyền `label`, component tự động gán `aria-hidden="true"` để ẩn khỏi thiết bị đọc màn hình (Screen Reader), bảo vệ người khiếm thị khỏi các thông báo icon rác.
- Khi truyền `label="Mô tả"`, component tự động gán `aria-label={label}` và bỏ `aria-hidden`.

#### 3. Quy Chuẩn Sử Dụng Trên Pages
- **Cho phép 2 cách dùng chuẩn:**
  1. Dùng UI primitive `<Icon>`:
     ```tsx
     import { Icon } from '@/components/ui'
     import { CheckCircle2 } from 'lucide-react'

     <Icon icon={CheckCircle2} size="md" tone="teal" label="Đã hoàn thành" />
     ```
  2. Import trực tiếp Lucide icon:
     ```tsx
     import { CheckCircle2 } from 'lucide-react'

     <CheckCircle2 className="w-5 h-5 text-accent" aria-hidden="true" />
     ```
- ❌ **CẤM TUYỆT ĐỐI:** Nhúng thẻ `<svg>` HTML trần trực tiếp trên các trang ngoài thư mục `ui/` và `shared/` (được giám sát bởi Rule `NO_RAW_SVG_IN_JSX`).

### 5.5. Chuẩn Hóa Transitions & Elevation Shadows Hệ Thống

Để đảm bảo chuyển động mượt mà và bóng đổ tinh tế:
1. **Thang Motion Timing Chuẩn:**
   - Cấm arbitrary `duration-[350ms]`.
   - Bắt buộc dùng:
     - `duration-150`: Micro-interactions (hover, active tap, button click).
     - `duration-200`: Standard UI transitions (dropdown toggle, card hover, tab switch).
     - `duration-300`: Complex overlays (modal open/close, navigation drawer, sheet transition).
2. **Thang Elevation Shadows Chuẩn:**
   - Cấm arbitrary shadows `shadow-[0_4px_20px_#000]`.
   - Sử dụng các lớp utility chuẩn của RoGym:
     - `shadow-sm`, `shadow-md`, `shadow-lg`
     - `shadow-primary` (ánh sáng xanh thương hiệu)
     - `shadow-card` (độ sâu thẻ card nền tối)
     - `shadow-glass` (hiệu ứng kính mờ glassmorphism)

---

## 6. Phương Pháp Luận Mobile-First & Tối Ưu Cho LINE LIFF

### Hệ Thống Breakpoints & Tư Duy Mobile-First

Phân hệ dành cho Hội viên (`/member/*`, `/liff/*`) của RoGym phục vụ chủ yếu thông qua ứng dụng di động LINE LIFF (LINE Front-end Framework). Do đó, toàn bộ quy trình thiết kế giao diện phải tuân thủ nghiêm ngặt tư duy **Mobile-First**:

1. **Khởi đầu từ màn hình di động nhỏ nhất**: Viết CSS/Tailwind mặc định (không có tiền tố breakpoint) cho màn hình **375px** (tiêu chuẩn iPhone SE / màn hình tiêu chuẩn trong LINE in-app browser).
2. **Mở rộng tăng dần (Progressive Enhancement)**: Chỉ sử dụng các tiền tố `sm:`, `md:`, `lg:`, `xl:` khi màn hình mở rộng lên tablet và desktop:
   - `Mobile (< 640px)`: Mặc định không có prefix (Bố cục 1 cột, full-width, thanh điều hướng dưới đáy).
   - `sm: (>= 640px)`: Tablet nhỏ / Màn hình ngang di động.
   - `md: (>= 768px)`: Tablet chuẩn (iPad dọc), bắt đầu mở rộng sang 2 cột.
   - `lg: (>= 1024px)`: Laptop & Desktop nhỏ, xuất hiện Sidebar cố định.
   - `xl: (>= 1280px)`: Desktop chuẩn 1280px (`--rogym-container-width`).

### Tiêu Chuẩn Touch Target Tối Thiểu 44x44px

Theo tiêu chuẩn Khả năng tiếp cận của W3C WCAG 2.1 AA và Apple Human Interface Guidelines:
- Mọi nút bấm (`Button`, `BackButton`, `SubmitButton`), icon tương tác, checkbox, radio item hoặc tab trigger trên giao diện di động bắt buộc phải có kích thước vùng chạm (Touch Target) **tối thiểu $44 \times 44\text{px}$**.
- Trường hợp icon hiển thị nhỏ ($20\text{px}$ hoặc $24\text{px}$), bắt buộc phải có vùng đệm vô hình (padding) để tổng diện tích nhận cảm ứng đạt tối thiểu $44\text{px}$:

```tsx
// ✅ DO: Đảm bảo Touch Target tối thiểu 44x44px cho nút bấm di động
import { Button } from '@/components/ui'
import { ArrowLeft } from 'lucide-react'

export function MobileBackButton({ onBack }: { onBack: () => void }) {
  return (
    <Button
      variant="outline-white"
      size="compact"
      onClick={onBack}
      className="min-h-[44px] min-w-[44px] p-2.5 inline-flex items-center justify-center"
      aria-label="Quay lại trang trước"
    >
      <ArrowLeft className="w-5 h-5 text-white" aria-hidden="true" />
    </Button>
  )
}
```

### Tối Ưu Trải Nghiệm LINE In-App Browser (Safe Area Insets)

Trình duyệt nội bộ của LINE trên iOS và Android thường chứa thanh tiêu đề (Header bar) và thanh điều hướng cảm ứng phía dưới (Home indicator bar). Nếu không tính toán khoảng đệm an toàn, các nút bấm thao tác ở chân trang sẽ bị che khuất hoặc khó chạm vào.

Quy định bắt buộc trong [`utilities.css`](../src/styles/utilities.css) và các trang hội viên:

```css
/* Tối ưu hóa Safe Area Insets cho LINE LIFF */
.rogym-safe-bottom {
  padding-bottom: max(1rem, env(safe-area-inset-bottom));
}

.rogym-safe-top {
  padding-top: max(1rem, env(safe-area-inset-top));
}
```

Đồng thời, đối với các trường nhập liệu trên di động, bắt buộc cấu hình font-size tối thiểu $16\text{px}$ (`text-base`) để ngăn chặn trình duyệt Safari / LINE in-app browser tự động phóng to màn hình (auto-zoom) khi người dùng chạm vào ô nhập dữ liệu.

### Công Thức Dark Glassmorphism Chuẩn RoGym

Hiệu ứng Dark Glassmorphism là điểm nhấn thị giác quan trọng nhất của RoGym, tạo chiều sâu thể thao hiện đại mà không gây chói mắt. Mọi thành phần kính mờ trong ứng dụng bắt buộc phải tuân theo công thức 4 thành phần dưới đây:

```css
/* ✅ DO: Công thức Dark Glassmorphism 4 thành phần chuẩn mực của RoGym */
.rogym-glass-surface {
  /* 1. Nền tối ánh xanh có độ trong suốt 82% */
  background-color: #0c1611d1;

  /* 2. Làm mờ nội dung phía sau từ 12px đến 16px */
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);

  /* 3. Đường viền siêu mỏng màu trắng có alpha 7% */
  border: 1px solid #ffffff12;

  /* 4. Bóng đổ chiều sâu đa tầng kết hợp inset viền sáng trên đỉnh */
  box-shadow:
    0 24px 64px #0000008c,
    inset 0 1px 0 #ffffff0d;
}
```

---

## 7. Bảng Đối Chiếu Anti-Patterns vs Chuẩn Mực Doanh Nghiệp

| Tiêu Chí | ❌ Anti-Pattern Bị Cấm (Don't) | ✅ Chuẩn Mực Doanh Nghiệp (Do) | Lý Do Kỹ Thuật & Tác Động |
| :--- | :--- | :--- | :--- |
| **Mã màu trong CSS** | `background: rgba(12, 22, 17, 0.82);`<br>`border: color-mix(in srgb, #fff 10%, transparent);` | `background: #0c1611d1;`<br>`border: 1px solid #ffffff1a;` | Đảm bảo 100% mã màu HEX nhất quán, triệt tiêu sai lệch render màu giữa các engine CSS cũ và Canvas JS. |
| **Mã màu trong JSX** | `<div className="bg-[#0f1c16] text-[#06c384]">` | `<Card className="bg-card text-primary">` | Tránh phân mảnh màu sắc hardcode tự do, đảm bảo theme đồng bộ qua tokens. |
| **Style Inline** | `<span style={{ color: '#06c384', fontSize: 14 }}>` | `<strong className="text-primary text-sm font-semibold">` | Inline style bypass toàn bộ tối ưu hóa của Tailwind, gây khó bảo trì và vi phạm CSP. |
| **Touch Target** | `<button className="w-6 h-6 p-0">` | `<Button size="compact" className="min-w-[44px] min-h-[44px]">` | Đảm bảo tiêu chuẩn tiếp cận WCAG 2.1 AA, không gây khó khăn khi bấm trên màn hình điện thoại. |
| **Responsive** | Thiết kế desktop trước, dùng `max-md:...` để ghi đè co cụm | Bắt đầu từ 375px, dùng `md:...` và `lg:...` mở rộng dần | Tư duy Mobile-First giảm tối đa dung lượng CSS tải ban đầu trên thiết bị di động. |
| **Safe Area LIFF** | Đặt nút submit cố định ở `bottom-0` mà không có padding an toàn | Sử dụng `bottom-0 pb-[max(1rem,env(safe-area-inset-bottom))]` | Tránh việc nút bấm bị thanh điều hướng Home bar của iOS che mất trên LINE LIFF. |

---

## 8. Bảng Checklist Định Lượng 8 Điểm Review Styling Trước Khi Mở PR

Trước khi tạo Pull Request liên quan đến giao diện người dùng, lập trình viên và người đánh giá bắt buộc phải kiểm tra đối soát đủ 8 tiêu chí định lượng sau:

| STT | Tiêu Chí Kiểm Tra (Checklist Item) | Quy Chuẩn Tham Chiếu | Ngưỡng Định Lượng / Yêu Cầu Kỹ Thuật | Phương Thức Kiểm Tra & Mã Lệnh | Trạng Thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **1** | **Kỷ Luật 100% HEX Trong CSS** | Rule 01: `NO_NON_HEX_CSS` | 100% thuộc tính màu sắc dùng HEX 6 hoặc 8 ký tự; 0 `rgba`, `hsla`, `color-mix`. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **2** | **Tra Cứu Đúng Biến `--rogym-*`** | [`tokens.css`](../src/styles/tokens.css) | 100% màu sắc, bán kính viền, font chữ đều dùng biến CSS token chuẩn. | Code review & VS Code CSS intellisense | Bắt buộc |
| **3** | **Cấm Hardcode HEX Trong JSX** | Rule 06: `NO_RAW_HEX_IN_JSX` | Tuyệt đối 0 class dạng `bg-[#...]` hay `text-[#...]` hardcode tùy ý trong `.tsx`. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **4** | **Tuân Thủ Tháp Ngữ Nghĩa Semantic** | Rule 03: `NO_NONSEMANTIC_TAGS` | Dùng UI Primitives (`Card`, `Page`) hoặc thẻ HTML5. Mọi `<div>`/`<span>` có comment `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do] */}`. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **5** | **Touch Target Đạt Chuẩn $\ge 44\text{px}$** | WCAG 2.1 AA Touch Target | Mọi nút bấm, icon bấm được trên di động có kích thước tối thiểu $44 \times 44\text{px}$. | Chrome DevTools Device Mode inspect | Bắt buộc |
| **6** | **Chuẩn Mobile-First Cho LINE LIFF** | Mobile-First Breakpoints | Hiển thị hoàn hảo ở viewport 375px không tràn ngang; có `safe-area-inset-bottom`. | DevTools responsive testing 375px | Bắt buộc |
| **7** | **Chuẩn BEM Trong Stylesheet** | BEM Naming Convention | Stylesheets tại `src/styles/components/` tuân thủ `.rogym-[block]__[elem]--[mod]` và `.is-[state]`. | Linter & Code review | Bắt buộc |
| **8** | **Đồng Bộ Hóa TypeScript** | [`token-values.ts`](../src/styles/token-values.ts) | Màu cho Recharts / Canvas 2D bắt buộc import từ `TOKEN_COLORS`; test chống lệch màu pass. | `npm --prefix client test -- token-values.test.ts --run` | Bắt buộc |

---

## 9. Ánh Xạ Tooling Kiểm Toán CI & Static Rules

Hệ thống CI tự động kiểm soát chất lượng styling và token thông qua `node client/scripts/audit-conventions.mjs`:

| Mã Rule Kiểm Toán | Mức Độ | Tên Quy Tắc | Mô Tả & Điều Kiện Bắt Lỗi | Giải Pháp Khắc Phục Chuẩn |
| :--- | :---: | :--- | :--- | :--- |
| `NO_NON_HEX_CSS` | 🔴 **ERROR** | Rule 01: 100% Mã Màu HEX Trong CSS | Bắt lỗi bất kỳ file `.css` nào chứa `rgb()`, `rgba()`, `hsl()`, `hsla()`, hoặc `color-mix()`. | Chuyển đổi sang mã HEX 6 ký tự hoặc 8 ký tự theo bảng tra cứu alpha tại Mục 2. |
| `NO_RAW_HEX_IN_JSX` | 🟡 **WARNING** | Rule 06: Cấm Hardcode HEX Trong JSX | Bắt lỗi các class Tailwind có chứa mã màu hardcode tự ý như `bg-[#...]`, `text-[#...]`, `border-[#...]`. | Thay bằng semantic utility class (`bg-card`, `text-primary`, `border-border`) hoặc biến token. |
| `NO_MAGIC_Z_INDEX` | 🟡 **WARNING** | Rule 12: Thang Z-Index Hệ Thống | Bắt lỗi các class Z-index tùy ý như `z-[999]`, `z-[1000]`, `z-[9999]`. | Đưa về thang 5 tầng chuẩn: `z-0`, `z-10`, `z-20`, `z-50`, `z-100` (Mục 5.3). |
| `NO_RAW_SVG_IN_JSX` | 🟡 **WARNING** | Rule 13: Cấm Raw `<svg>` Trên Pages | Bắt lỗi việc nhúng thẻ `<svg>` trực tiếp trong các component thuộc `src/pages/`. | Sử dụng UI Primitive `<Icon>` hoặc Lucide component có `aria-hidden="true"` (Mục 5.4). |
| `NO_NONSEMANTIC_TAGS` | 🟡 **WARNING** | Rule 03: Kiểm Soát Nonsemantic Tags | Bắt lỗi thẻ `<div>` hoặc `<span>` không có comment miễn trừ chuẩn. | Dùng Primitives hoặc bổ sung `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do] */}`. |

```bash
# Lệnh kiểm toán tĩnh hệ thống styling & token
node client/scripts/audit-conventions.mjs

# Lệnh kiểm tra tính nhất quán giữa tokens.css và token-values.ts
npm --prefix client test -- src/styles/__tests__/token-values.test.ts --run
```
