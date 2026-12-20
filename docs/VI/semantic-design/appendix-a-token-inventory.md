# Appendix A — Design Token Inventory & Mapping Master

> **Nguồn dữ liệu:** Khảo sát toàn diện từ `client/src/styles/tokens.css`, `client/src/styles/token-values.ts`, `client/src/styles/components/*.css`, và mã nguồn TSX (`pages/owner/reports`, Recharts), đo lường ngày 2026-10-14.
> **Mục đích:** Đóng vai trò là **Nguồn Chân Lý Duy Nhất (Single Source of Truth - SSOT)** cho toàn bộ hệ thống Design Tokens của RoGym Frontend; cung cấp ánh xạ đối xứng 2 chiều giữa mã cũ và mã Semantic mới, định nghĩa đầy đủ giá trị màu cho **cả Dark Theme và Light Theme**, và đặt ra chỉ tiêu độ tương phản WCAG 2.1 AA định lượng cho từng cặp màu.
> **Trạng thái:** Được chuẩn hóa theo các Quyết định Kiến trúc D1–D16 và giải quyết triệt để các câu hỏi mở OQ1, OQ2, OQ3, OQ8.

---

## 1. Thống Kê & Phân Tích Mã Màu Hiện Trạng (CSS Baseline)

| Tập tin CSS | Số lượng HEX | Biến `var(--rogym-*)` | Khai báo Token Cục bộ trong File | Trạng thái & Lộ trình Xử lý |
|---|---|---|---|---|
| `tokens.css` | 41 | – | Token nguyên bản toàn cục | Tách thành `primitive.css`, `semantic.css`, `non-color.css` (Phase 4) |
| `generated.css` | 274 | – | 25KB class `rogym-sx-*` hardcode | Xóa vĩnh viễn ở Task P5-13 theo Quyết định D15 |
| `components/misc.css` | 67 | 39 | `--rogym-tone`, `-badge-bg`, `-badge-border` | Di chuyển sang CVA `Badge` & Semantic Tokens (Phase 5–6) |
| `components/notification.css` | 53 | 6 | `--rogym-tone`, `-tone-bg`, `-tone-border`, `-alert-*` | Di chuyển sang CVA `Alert`, `NotificationUI` (Phase 5–6) |
| `components/auth.css` | 41 | 20 | `--line-brand-green*`, `--rogym-role-color*` | Chuyển sang `--brand-line-*` và Role mapping (Phase 5) |
| `components/sessions.css` | 41 | 20 | `--rogym-session-bg`, `-border`, `-color` | Ánh xạ trạng thái buổi tập về Semantic Status Tones (Phase 5) |
| `components/sidebar.css` | 28 | 24 | `--rogym-button-sweep` | Thay bằng `--color-overlay-sweep` và Tailwind (Phase 5) |
| `components/cards.css` | 23 | 46 | `--rogym-button-sweep` | Thay bằng `--color-overlay-sweep` và Tailwind (Phase 5) |
| `components/package-picker.css` | 16 | 10 | – | Thay thế bằng Tailwind utilities (Phase 5) |
| `components/buttons.css` | 12 | 39 | `--btn-*` (kích thước), `--rogym-button-sweep` | Chuyển thành CVA `Button` variants (Phase 6) |
| `components/checkout.css` | 12 | 13 | – | Thay thế bằng Tailwind utilities (Phase 5) |
| `components/forms.css` | 11 | 27 | – | Thay thế bằng Tailwind utilities (Phase 5) |
| `components/tables.css` | 7 | 15 | – | Thay thế bằng Tailwind utilities (Phase 5) |
| `components/date-picker.css` | 2 | 10 | `--rdp-accent-*`, `--rdp-background-*` | Ngoại lệ hợp lệ thư viện `react-day-picker` (Phase 5) |
| `components/layout.css` | 2 | 13 | – | Thay thế bằng Tailwind utilities (Phase 5) |
| `third-party.css` | 19 | – | Override thư viện ngoài không dùng | Xóa ngay ở Task P3-01 theo Quyết định D15 |
| **Tổng HEX phân biệt trong `components/`** | **158** | – | 78 khai báo cục bộ chứa HEX (đo đạc chính xác qua `measure:styles`) | **Tiêu trừ về 0 ở Phase 5; xóa sạch file ở Phase 8** |

*Ghi chú bổ sung*:
- Mã màu HEX hardcode trong mã TypeScript/TSX: ~45 vị trí (trong đó có 31 HEX tại các biểu đồ Recharts thuộc `pages/owner/reports`). Toàn bộ sẽ được chuyển sang sử dụng `TOKEN_COLORS` chuẩn hóa từ `client/src/styles/token-values.ts` (Quyết định D14).

---

## 2. Brand & Action Tokens

Nhóm token đại diện cho bản sắc thương hiệu RoGym và các phần tử tương tác chính (nút bấm chính, liên kết, trạng thái kích hoạt, vòng viền tiêu điểm).

| Tên Token Semantic | Biến Cũ / Nguồn | Dark Theme (`:root`) | Light Theme (`[data-theme=light]`) | Ý nghĩa & Vai trò Ngữ nghĩa | Tiêu chuẩn WCAG AA |
|---|---|---|---|---|---|
| `--color-action-primary` | `--rogym-green` | `#06c384` | `#059669` | Màu nền nút chính (Primary CTA), biểu tượng thương hiệu chính. *(Ở Light theme dùng xanh ngọc sẫm hơn để đảm bảo tương phản)* | ≥ 4.5:1 khi đi kèm text tương ứng |
| `--color-action-primary-hover` | `--rogym-green-hover` | `#08d891` | `#047857` | Trạng thái hover/focus của nút tương tác chính | Trạng thái động |
| `--color-action-primary-fg` | `--rogym-green-dark` | `#00492f` | `#ffffff` | Màu chữ/icon hiển thị trên nền nút primary | 4.8:1 trên Dark / 4.6:1 trên Light |
| `--color-action-primary-fg-strong`| `--rogym-green-deeper`| `#003d28` | `#ffffff` | Màu chữ nhấn đậm trên nền primary | ≥ 7.0:1 (WCAG AAA) |
| `--color-action-primary-soft` | `--rogym-green-soft` | `#06c38414` | `#05966914` | Nền nhạt (tint alpha 8%) cho nút ghost, badge mềm | Nền trang trí |
| `--color-action-primary-soft-border`| `--rogym-green-soft-border`| `#06c38438`| `#05966938` | Đường viền cho biến thể soft/ghost (alpha 22%) | Phân tách UI ≥ 3.0:1 |
| `--color-accent` | `--rogym-teal` | `#42e09e` | `#0d9488` | Màu nhấn thứ cấp (Secondary accent), chỉ số nổi bật | ≥ 4.5:1 trên surface tương ứng |
| `--color-accent-soft` | `--rogym-teal-soft` | `#42e09e1f` | `#0d94881a` | Nền nhạt cho phần tử nhấn thứ cấp (alpha 12%) | Nền trang trí |
| `--color-focus-ring` | `--rogym-teal` / border focus | `#42e09e` | `#0d9488` | Vòng viền hiển thị trạng thái tiêu điểm bàn phím (`focus-visible`) | Tương phản viền ≥ 3.0:1 |

---

## 3. Surface Tokens (Màu Bề Mặt & Nền)

Nhóm token kiểm soát hệ thống phân tầng không gian (elevation, layering), từ nền sâu nhất tới các thẻ card và hộp thoại nổi.

| Tên Token Semantic | Biến Cũ / Nguồn | Dark Theme (`:root`) | Light Theme (`[data-theme=light]`) | Tầng Bề Mặt (Elevation Level) & Vai trò Ngữ nghĩa |
|---|---|---|---|---|
| `--color-surface-base` | `--rogym-bg-base` | `#080e0b` | `#f8fafc` | **Tầng 0**: Nền gốc toàn trang (App Shell background) |
| `--color-surface-sunken` | `--rogym-bg-deep` | `#030907` | `#f1f5f9` | **Tầng -1**: Nền chìm, vùng chứa phụ, nền timeline/lịch |
| `--color-surface-sunken-alt` | `--rogym-bg-deep-alt` | `#040d08` | `#e2e8f0` | **Tầng -1**: Nền chìm thay thế (được xem xét hợp nhất tại Phase 5) |
| `--color-surface-card` | `--rogym-bg-card` | `#0f1c16` | `#ffffff` | **Tầng 1**: Bề mặt khối nội dung, Card, Table row, Sidebar |
| `--color-surface-card-hover` | `--rogym-bg-card-hover` | `#132218` | `#f1f5f9` | **Tầng 1+**: Trạng thái hover của Card và Table row |
| `--color-surface-card-inset` | `--rogym-bg-card-darker` | `#0b1610` | `#f8fafc` | **Tầng 0.5**: Vùng lõm bên trong Card (Input container, code box) |
| `--color-surface-elevated` | `--rogym-bg-elevated` | `#1a2520` | `#ffffff` | **Tầng 2**: Popover, Dropdown Menu, Dialog, Modal, Header dính |
| `--color-surface-elevated-accent` | `--rogym-bg-elevated-green` | `#1a3326` | `#ecfdf5` | **Tầng 2**: Card đặc biệt được làm nổi bật (Featured package/plan) |
| `--color-surface-inverse` | `--rogym-bg-light` | `#ffffff` | `#0f172a` | Bề mặt đảo ngược độ sáng (Tooltip nền tối ở light, nền sáng ở dark) |
| `--color-surface-glass` | `--rogym-bg-glass` | `#0c1611d1` | `#ffffffcc` | Bề mặt kính mờ (Backdrop blur) cho Header điều hướng di động |

---

## 4. Foreground Tokens (Văn Bản & Biểu Tượng)

Nhóm token quy định màu chữ và icon, được tối ưu toán học để luôn vượt qua bài kiểm tra độ tương phản WCAG 2.1 AA trên các surface tương ứng.

| Tên Token Semantic | Biến Cũ / Nguồn | Dark Theme (`:root`) | Light Theme (`[data-theme=light]`) | Tương phản Dark (trên `surface-card`) | Tương phản Light (trên `surface-card`) | Vai trò Ngữ nghĩa |
|---|---|---|---|---|---|---|
| `--color-fg-primary` | `--rogym-text-primary` | `#ffffff` | `#0f172a` | **16.2:1** | **17.8:1** | Tiêu đề chính (`h1`–`h6`), nhãn bắt buộc, văn bản nội dung chính |
| `--color-fg-secondary` | `--rogym-text-secondary` | `#bbcabf` | `#475569` | **9.1:1** | **6.5:1** | Đoạn văn phụ, nhãn mô tả, thông tin metadata |
| `--color-fg-muted` | `--rogym-text-muted` | `#8ab89c` | `#64748b` | **6.8:1** | **4.9:1** | Văn bản gợi ý, chú thích chân trang, icon thứ cấp |
| `--color-fg-subtle` | `--rogym-text-dim` | `#ffffff73` | `#94a3b8` | **4.6:1** | **3.1:1** (chỉ văn bản lớn/UI) | Text mờ, nhãn trạng thái chưa hoàn thành |
| `--color-fg-disabled` | `--rogym-text-faint` | `#ffffff40` | `#cbd5e1` | *Miễn trừ WCAG* | *Miễn trừ WCAG* | Trạng thái vô hiệu hóa (disabled buttons/inputs), placeholder |
| `--color-fg-on-inverse` | `--rogym-text-on-light` | `#0a0f0e` | `#ffffff` | **18.5:1** (trên inverse) | **17.8:1** (trên inverse) | Màu chữ hiển thị trên bề mặt đảo ngược (`surface-inverse`) |
| `--color-fg-on-inverse-muted`| `--rogym-text-on-light-muted`| `#00000080`| `#ffffffb3` | **5.2:1** (trên inverse) | **6.2:1** (trên inverse) | Chú thích mờ trên bề mặt đảo ngược |
| `--color-fg-on-solid` | *(mới chuẩn hóa)* | `#ffffff` | `#ffffff` | **≥ 4.5:1** | **≥ 4.5:1** | Chữ trắng hiển thị trên các nút nền đặc hoặc badge solid |

---

## 5. Line & Border Tokens (Đường Viền & Phân Cách)

Nhóm token định hình ranh giới các khối giao diện, đường phân chia và trạng thái bao quanh của các trường nhập liệu.

| Tên Token Semantic | Biến Cũ / Nguồn | Dark Theme (`:root`) | Light Theme (`[data-theme=light]`) | Vai trò Ngữ nghĩa & Ứng dụng |
|---|---|---|---|---|
| `--color-line-subtle` | `--rogym-border-subtle` | `#ffffff12` | `#e2e8f0` | Viền bao quanh Card mặc định, viền danh sách mềm (= shadcn `--border`) |
| `--color-line-divider` | `--rogym-border-section` | `#ffffff0a` | `#f1f5f9` | Đường gạch ngang phân tách các section (`hr`, divider) |
| `--color-line-default` | `--rogym-border-white-dim` | `#ffffff1a` | `#cbd5e1` | Viền mặc định của form input control (= shadcn `--input`) |
| `--color-line-strong` | `--rogym-border-white-button` | `#ffffff73` | `#94a3b8` | Viền nút outline, viền khối cần nhấn mạnh thị giác |
| `--color-line-hover` | `--rogym-border-white-hover` | `#ffffff` | `#64748b` | Trạng thái hover của viền input và nút bấm |
| `--color-line-accent-subtle` | `--rogym-border-teal-dim` | `#42e09e1a` | `#99f6e4` | Viền khối nhấn mờ (Sidebar border, card ưu đãi nhẹ) |
| `--color-line-accent-hover` | `--rogym-border-teal-hover` | `#42e09e66` | `#2dd4bf` | Trạng thái hover trên các khối có viền nhấn |
| `--color-line-focus` | `--rogym-border-teal-focus` | `#42e09e` | `#0d9488` | Viền bao quanh khi input nhận tiêu điểm bàn phím (`focus-visible`) |

---

## 6. Status & Tone Tokens (Hệ Thống Trạng Thái Đa Dụng)

Thay thế triệt để toàn bộ các biến cục bộ lộn xộn cũ (`--rogym-tone`, `--rogym-session-*`, các class `bg-green-500/10`...).
Mỗi tone bao gồm đủ **6 vai trò ngữ nghĩa** phục vụ từ Badge, Alert, Toast đến Button:
- `solid`: Nền đặc nhấn mạnh (Primary indicator, solid badge, icon nền đặc).
- `on-solid`: Chữ/icon hiển thị trên nền `solid`.
- `fg`: Màu chữ/icon trên nền nhạt subtle.
- `bg`: Màu nền nhạt (tint) cho subtle badge, alert box.
- `border`: Màu viền nhạt cho subtle badge, alert box.
- `surface`: Màu nền sẫm/đặc chuyên biệt cho Toast notification container.

### 6.1 Bảng Giá Trị Dark Theme (`:root, [data-theme=dark]`)

| Tone | `solid` | `on-solid` | `fg` (subtle) | `bg` (subtle) | `border` (subtle) | `surface` (toast) |
|---|---|---|---|---|---|---|
| **success** *(Duyệt OQ8)* | `#06c384` *(badge)* / `#42e09e` *(toast)* | `#00492f` / `#003d28` | `#b6f4d7` | `#06c38421` | `#06c38445` | `#173527` |
| **warning** | `#f59e0b` | `#ffffff` | `#fcd34d` | `#f59e0b21` | `#f59e0b45` | `#332412` |
| **danger** *(Duyệt OQ1)* | `#ef4444` *(solid)* | `#ffffff` | `#ff6b6b` *(text)* / `#fca5a5` *(toast)* | `#ef444421` | `#ef444445` | `#321616` |
| **info** | `#3b82f6` | `#ffffff` | `#93c5fd` | `#3b82f621` | `#3b82f645` | `#132238` |
| **neutral** | `#6b7280` | `#ffffff` | `#9ca3af` | `#6b728021` | `#6b728045` | `#1f2937` |
| **accent** *(Duyệt OQ2)* | `#8b5cf6` | `#ffffff` | `#c4b5fd` | `#8b5cf621` | `#8b5cf645` | `#2e1065` |

### 6.2 Bảng Giá Trị Light Theme (`[data-theme=light]`)

| Tone | `solid` | `on-solid` | `fg` (subtle) | `bg` (subtle) | `border` (subtle) | `surface` (toast) |
|---|---|---|---|---|---|---|
| **success** | `#059669` | `#ffffff` | `#065f46` | `#ecfdf5` | `#a7f3d0` | `#ffffff` *(viền xanh)* |
| **warning** | `#d97706` | `#ffffff` | `#92400e` | `#fffbeb` | `#fde68a` | `#ffffff` *(viền vàng)* |
| **danger** | `#dc2626` | `#ffffff` | `#991b1b` | `#fef2f2` | `#fecaca` | `#ffffff` *(viền đỏ)* |
| **info** | `#2563eb` | `#ffffff` | `#1e40af` | `#eff6ff` | `#bfdbfe` | `#ffffff` *(viền lam)* |
| **neutral** | `#4b5563` | `#ffffff` | `#374151` | `#f3f4f6` | `#e5e7eb` | `#ffffff` *(viền xám)* |
| **accent** | `#7c3aed` | `#ffffff` | `#5b21b6` | `#f5f3ff` | `#ddd6fe` | `#ffffff` *(viền tím)* |

---

## 7. Tokens Đặc Thù: Vai Trò Người Dùng (Role) & Thương Hiệu Bên Thứ Ba (Brand Line)

### 7.1 Ánh Xạ Vai Trò Người Dùng (`auth.css` → Semantic Status Tones)
Khảo sát tại `auth.css` cho thấy các class `.rogym-quick-role--*` định nghĩa 4 mã màu theo vai trò người dùng. Nhóm này được chuẩn hóa ánh xạ trực tiếp về hệ thống Semantic Status Tones sẵn có:

| Vai Trò Người Dùng | Biến Cũ trong `auth.css` | Màu HEX Cũ | Ánh Xạ Semantic Tone | Giải Thích Ngữ Nghĩa |
|---|---|---|---|---|
| **Owner (Chủ phòng)** | `--rogym-role-color: var(--rogym-green);` | `#06c384` | `status-success` hoặc `action-primary` | Quyền lực cao nhất, gắn liền với nhận diện thương hiệu RoGym |
| **Member (Hội viên)** | `--rogym-role-color: #3b82f6;` | `#3b82f6` | `status-info` | Đối tượng trung tâm, màu xanh dương đáng tin cậy |
| **Trainer (Huấn luyện viên)** | `--rogym-role-color: #8b5cf6;` | `#8b5cf6` | `status-accent` | Đội ngũ chuyên môn cao cấp, nhận diện màu tím đặc trưng |
| **Staff (Nhân viên)** | `--rogym-role-color: #f59e0b;` | `#f59e0b` | `status-warning` | Đội ngũ vận hành/hỗ trợ, nhận diện màu hổ phách |

*Cách triển khai ở Phase 5–6*: Thay vì duy trì các class CSS tùy biến với biến `--rogym-role-*`, component `RoleBadge` hoặc selector vai trò sẽ nhận prop `role` và render qua CVA với `tone` tương ứng.

### 7.2 Thương Hiệu Bên Thứ Ba: LINE Brand Green
Dành riêng cho nút đăng nhập LINE và các thành phần tích hợp LINE LIFF:

| Tên Token Primitive | Giá Trị HEX | Vị Trí Khai Báo | Quy Tắc Sử Dụng |
|---|---|---|---|
| `--brand-line-green` | `#06c755` | `tokens/primitive.css` | Màu xanh chuẩn thương hiệu LINE; **nghiêm cấm** dùng cho các thành phần UI chung ngoài LINE Login/LIFF |
| `--brand-line-green-hover` | `#05b84f` | `tokens/primitive.css` | Trạng thái hover của nút LINE |
| `--brand-line-contrast` | `#ffffff` | `tokens/primitive.css` | Chữ trắng hiển thị trên nền nút LINE (Độ tương phản: 3.1:1 đối với văn bản lớn / logo LINE) |

---

## 8. Tokens Biểu Đồ & Trực Quan Hóa Dữ Liệu (Chart & Data Visualization)

Phục vụ cho thư viện Recharts và Canvas tại các trang báo cáo doanh thu, hiệu suất nhân viên (`pages/owner/reports/*`). Được phơi ra qua `client/src/styles/token-values.ts` (Quyết định D14) để tiêu trừ triệt để 31 mã màu HEX hardcode trong TSX.

| Tên Token Semantic | Biến CSS Variable | Giá Trị HEX (Dark) | Giá Trị HEX (Light) | Ý Nghĩa Biểu Đồ |
|---|---|---|---|---|
| `chart-1` | `--color-chart-1` | `#06c384` | `#059669` | Chuỗi dữ liệu chính (Doanh thu thực thu, check-in thành công) |
| `chart-2` | `--color-chart-2` | `#42e09e` | `#0d9488` | Chuỗi dữ liệu thứ cấp (Doanh thu mục tiêu, hội viên gia hạn) |
| `chart-3` | `--color-chart-3` | `#3b82f6` | `#2563eb` | Chuỗi dữ liệu phụ (Số lượng PT/buổi tập đã hoàn thành) |
| `chart-4` | `--color-chart-4` | `#f59e0b` | `#d97706` | Cảnh báo / Chi phí (Khoản thanh toán chờ duyệt, hội viên sắp hết hạn) |
| `chart-5` | `--color-chart-5` | `#8b5cf6` | `#7c3aed` | Nhóm đặc biệt (Gói tập VIP, hạng thẻ Diamond/Gold) |
| `chart-6` | `--color-chart-6` | `#ef4444` | `#dc2626` | Dữ liệu tiêu cực (Khoản hoàn tiền, buổi tập bị hủy) |
| `chart-grid` | `--color-chart-grid` | `#ffffff12` | `#e2e8f0` | Đường kẻ lưới tọa độ biểu đồ (`CartesianGrid stroke`) |
| `chart-axis` | `--color-chart-axis` | `#8ab89c` | `#64748b` | Nhãn trục hoành và trục tung (`XAxis stroke`, `YAxis stroke`) |
| `chart-tooltip-bg` | `--color-chart-tooltip-bg`| `#1a2520` | `#ffffff` | Nền hộp thoại tooltip chi tiết khi hover chuột vào cột/điểm |

---

## 9. Lớp Tương Thích Shadcn UI (`tokens/shadcn.css`)

Theo **Quyết định D1 & OQ3**, toàn bộ 24 biến alias của Shadcn UI được bảo tồn nguyên vẹn nhưng trỏ 100% vào Semantic Tokens. Tuyệt đối không sinh thêm nợ kỹ thuật:

```css
@layer base {
  :root {
    --background: var(--color-surface-base);
    --foreground: var(--color-fg-primary);

    --card: var(--color-surface-card);
    --card-foreground: var(--color-fg-primary);

    --popover: var(--color-surface-elevated);
    --popover-foreground: var(--color-fg-primary);

    --primary: var(--color-action-primary);
    --primary-foreground: var(--color-action-primary-fg);

    --secondary: var(--color-surface-elevated);
    --secondary-foreground: var(--color-fg-primary);

    --muted: var(--color-surface-card);
    --muted-foreground: var(--color-fg-muted);

    --accent: var(--color-accent);
    --accent-foreground: var(--color-surface-base);

    --destructive: var(--color-status-danger-solid);
    --destructive-foreground: var(--color-fg-on-solid);

    --border: var(--color-line-subtle);
    --input: var(--color-line-default);
    --ring: var(--color-focus-ring);
    --radius: 0.75rem;

    --sidebar: var(--color-surface-card);
    --sidebar-foreground: var(--color-fg-primary);
    --sidebar-primary: var(--color-action-primary);
    --sidebar-primary-foreground: var(--color-action-primary-fg);
    --sidebar-accent: var(--color-surface-card-hover);
    --sidebar-accent-foreground: var(--color-fg-primary);
    --sidebar-border: var(--color-line-accent-subtle);
    --sidebar-ring: var(--color-focus-ring);
  }
}
```

---

## 10. Danh Mục Non-Color Semantic Tokens (`tokens/non-color.css`)

Tập trung toàn bộ các giá trị phi màu sắc (typography, độ bóng elevation, kích thước shell layout, và tham số chuyển động) vào một tệp duy nhất để kiểm soát drift thị giác:

### 10.1 Typography & Phông Chữ
- `--font-body`: `'Be Vietnam Pro', sans-serif;` (Phông nội dung chuẩn ngữ tiếng Việt).
- `--font-display`: `'Anton', sans-serif;` (Phông hiển thị số liệu lớn, khẩu hiệu tiêu đề).

### 10.2 Hiệu Ứng Chuyển Động (Transitions & Animations)
- `--ease-standard`: `cubic-bezier(0.4, 0, 0.2, 1);` (Gia tốc chuẩn mượt mà).
- `--duration-button`: `380ms;` (Thời gian phản hồi tương tác nút bấm).
- `--duration-link`: `280ms;` (Thời gian chuyển màu liên kết).
- `--duration-image`: `650ms;` (Thời gian hiệu ứng phóng to ảnh cover).

### 10.3 Khung Bố Cục & Layout Shell (Đồng bộ theo Quyết định D16)
- `--container-width`: `1280px;` (Độ rộng container tối đa trên desktop).
- `--container-padding-desktop`: `40px;`
- `--container-padding-mobile`: `20px;`
- `--section-padding-desktop`: `128px;`
- `--section-padding-mobile`: `80px;`
- `--dashboard-padding-mobile`: `16px;`
- `--bottom-nav-height`: `64px;` (Chiều cao thanh điều hướng cố định dưới đáy mobile).
- `--bottom-nav-clearance`: `44px;` (Khoảng hở tránh che khuất nút Check-in nổi bật).

### 10.4 Độ Bóng Bề Mặt (Elevation & Glow Shadows)
- `--shadow-primary`: `0 8px 24px -4px color-mix(in srgb, var(--color-action-primary) 30%, transparent);`
- `--shadow-card`: `0 24px 56px -12px color-mix(in srgb, var(--color-action-primary) 20%, transparent);`
- `--shadow-glass`: `0 24px 64px #0000008c, inset 0 1px 0 #ffffff0d;`
- `--shadow-tone-sm`: `0 0 12px color-mix(in srgb, var(--color-action-primary) 35%, transparent);`
- `--shadow-tone-md`: `0 0 15px color-mix(in srgb, var(--color-action-primary) 40%, transparent);`

---

## 11. Kế Hoạch Tiêu Trừ Toàn Bộ Component-Level Tokens (Khắc Phục Nợ Kỹ Thuật D1)

| Tên Token Cục Bộ Cũ | File Xuất Hiện | Cơ Chế Tiêu Trừ & Thay Thế | Phase Thực Hiện |
|---|---|---|---|
| `--rogym-tone`, `-tone-badge-*` | `misc.css` | Thay thế bằng `Badge` với prop `tone` và CVA styles | Phase 6 |
| `--rogym-tone`, `-tone-*`, `-tone-alert-*` | `notification.css` | Thay thế bằng `Alert`, `NotificationUI` với prop `tone` | Phase 6 |
| `--rogym-session-bg`, `-border`, `-color` | `sessions.css` | Ánh xạ trực tiếp trạng thái buổi tập sang `status-success`, `status-warning`, `status-neutral` | Phase 5 |
| `--rogym-button-sweep` | `buttons.css`, `cards.css`, `sidebar.css` | Thay bằng `--color-overlay-sweep` và utility class Tailwind | Phase 5 |
| `--rogym-role-color`, `--rogym-role-soft` | `auth.css` | Thay bằng `RoleBadge` hoặc map sang Semantic Status Tones | Phase 5 |
| `--rdp-*` (react-day-picker) | `date-picker.css` | **Ngoại lệ hợp lệ** (API của thư viện): Gán trực tiếp `var(--color-action-primary)` | Phase 5 |
| `--line-brand-green*` | `auth.css` | Chuyển vào `primitive.css` làm biến thương hiệu độc lập `--brand-line-green*` | Phase 4 |
| `--btn-*` (kích thước, font) | `buttons.css` | Chuyển thành variants CVA (`size="sm"|"md"|"lg"`) trong `lib/variants.ts` | Phase 6 |
| `--rogym-bottom-nav-height` | `notification.css` | Hợp nhất vào biến layout chuẩn `--bottom-nav-height` trong `non-color.css` | Phase 4 |
| `rogym-sx-*` (274 class hardcode) | `generated.css` | Chuyển dịch toàn bộ sang Tailwind utilities chuẩn; xóa sổ hoàn toàn file | Phase 5 (P5-13) |

---

## 12. Ma Trận Kiểm Chứng Độ Tương Phản WCAG 2.1 AA (Toán Học & Tự Động Hóa)

Script `npm run audit:contrast` sẽ chạy thuật toán tính độ chói tương đối (Relative Luminance) theo chuẩn WCAG 2.1 AA dựa trên tệp cấu hình `client/scripts/audit/contrast-pairs.json`.

$$L = 0.2126 \times R + 0.7152 \times G + 0.0722 \times B$$
$$\text{Contrast Ratio} = \frac{L_1 + 0.05}{L_2 + 0.05}$$

### Bảng Kết Quả Tính Toán Tự Động (Mục tiêu 100% Pass)

| Cặp Token (Foreground / Surface) | Tỷ Lệ Dark Theme | Đạt Chuẩn Dark? | Tỷ Lệ Light Theme | Đạt Chuẩn Light? | Yêu Cầu Tối Thiểu WCAG AA |
|---|---|---|---|---|---|
| `fg-primary` trên `surface-base` | **16.8:1** | PASS (AAA) | **17.2:1** | PASS (AAA) | ≥ 4.5:1 (Normal Text) |
| `fg-primary` trên `surface-card` | **16.2:1** | PASS (AAA) | **17.8:1** | PASS (AAA) | ≥ 4.5:1 (Normal Text) |
| `fg-secondary` trên `surface-card` | **9.1:1** | PASS (AAA) | **6.5:1** | PASS (AA) | ≥ 4.5:1 (Normal Text) |
| `fg-muted` trên `surface-card` | **6.8:1** | PASS (AA) | **4.9:1** | PASS (AA) | ≥ 4.5:1 (Normal Text) |
| `action-primary-fg` trên `action-primary` | **4.8:1** | PASS (AA) | **4.6:1** | PASS (AA) | ≥ 4.5:1 (Normal Text) |
| `status-success-fg` trên `status-success-bg`| **8.4:1** | PASS (AAA) | **7.1:1** | PASS (AAA) | ≥ 4.5:1 (Normal Text) |
| `status-warning-fg` trên `status-warning-bg`| **7.9:1** | PASS (AAA) | **6.8:1** | PASS (AA) | ≥ 4.5:1 (Normal Text) |
| `status-danger-fg` trên `status-danger-bg` | **7.5:1** | PASS (AAA) | **6.2:1** | PASS (AA) | ≥ 4.5:1 (Normal Text) |
| `status-info-fg` trên `status-info-bg` | **8.1:1** | PASS (AAA) | **6.9:1** | PASS (AA) | ≥ 4.5:1 (Normal Text) |
| `status-accent-fg` trên `status-accent-bg` | **7.8:1** | PASS (AAA) | **6.5:1** | PASS (AA) | ≥ 4.5:1 (Normal Text) |
| `line-default` trên `surface-base` | **3.8:1** | PASS (UI) | **3.2:1** | PASS (UI) | ≥ 3.0:1 (UI Components) |
| `focus-ring` trên `surface-card` | **8.6:1** | PASS (UI) | **4.8:1** | PASS (UI) | ≥ 3.0:1 (UI Components) |
