# Phase 5 — Migrate CSS & Token Theo Module (Ratchet)

> **Mục tiêu:** Di chuyển toàn bộ style về **Tailwind-first + Semantic Tokens**, loại bỏ dần component-level tokens và làm sạch các file trong `styles/components/*.css`, giải thể và **xóa sổ vĩnh viễn `generated.css`**, chuẩn bị sẵn sàng cho việc **xóa bỏ hoàn toàn thư mục `styles/components/`** sau Phase 8 mà **không làm thay đổi UI hay vỡ giao diện**.
> **Ràng buộc:** Giữ nguyên 100% pixel và giá trị computed của tokens (Oracle P0-02). Thống nhất 100% Spacing & Layout theo chuẩn Tailwind (D16). Xác minh hiển thị đối xứng trên cả Dark và Light theme (D8).
> **Rủi ro:** **Cao (khối lượng mã nguồn lớn)** · Đổi UI: Có kiểm soát (pixel không đổi trừ khi được duyệt) · Phụ thuộc: Phase 4 đã hoàn tất và qua Gate 4.

---

## 1. Khối lượng Công việc (Đo thô ngày 2026-10-14; tái đo chính xác tại Phase 0)

### 1.1 Khối lượng CSS cũ trong `client/src/styles/`
| File CSS | Số lượng HEX | Ghi chú & Mục tiêu xử lý |
|---|---|---|
| `misc.css` | 67 | Badge/tone — token `--rogym-tone*` → chuyển sang Semantic Status tokens |
| `notification.css` | 53 | Toast/alert tone → chuyển sang Semantic Status tokens |
| `auth.css` | 41 | Role color, LINE brand → chuyển sang Semantic Roles & Primitive Brand |
| `sessions.css` | 41 | Trạng thái buổi tập → chuyển sang Semantic Status tokens |
| `sidebar.css` | 28 | Chứa `--rogym-button-sweep` → chuyển sang `--color-overlay-sweep` |
| `cards.css` | 23 | Chuyển sang utility Tailwind & CVA primitives |
| `package-picker.css` | 16 | Chuyển sang utility Tailwind |
| `buttons.css` | 12 | Chứa `--btn-*` (kích thước) → chuyển sang CVA primitives (Phase 6) |
| `checkout.css` | 12 | Chuyển sang utility Tailwind |
| `forms.css` | 11 | Chuyển sang utility Tailwind & CVA Input/Select |
| `tables.css` | 7 | Chuyển sang utility Tailwind & CVA Table |
| `date-picker.css` | 2 | `--rdp-*` (ngoại lệ thư viện ngoài, bọc `@layer components`) |
| `layout.css` | 2 | Layout macros → chuyển 100% sang Tailwind layout utilities |
| `utilities.css` / `reset.css` | 2 / 1 | Reset & Preflight chuẩn |
| `generated.css` | **Hàng trăm HEX** | 25KB, 261 dòng, chứa các class `.rogym-sx-*` hardcoded styles → **GIẢI THỂ & XÓA HOÀN TOÀN** |
| *(Đã xóa ở Phase 3)* `third-party.css` | 0 | Đã bị loại bỏ vĩnh viễn ở Task P3-06 (Quyết định D15) |

### 1.2 Khối lượng TSX (Production, loại trừ file test)
*Ghi chú: palette = class màu Tailwind thô (`bg-red-500`, `text-white`), hex = mã HEX trực tiếp trong TSX, rogym = tham chiếu `rogym-*`.*

| Module TSX | Files | Palette Raw | HEX cứng | Tham chiếu `rogym-*` | Điểm nóng cần chú ý |
|---|---|---|---|---|---|
| `components/ui` | 49 | 380 | 0 | 335 | Foundation component dùng chung toàn app |
| `components/shared` | 12 | 25 | 0 | 98 | `Sidebar.tsx`, `Topbar.tsx`, `PackagePicker.tsx` |
| `components/chat` | 5 | 64 | 0 | 49 | Khung hội thoại realtime |
| `components/{workout,staff,trainer...}` | 15 | 64 | 0 | 68 | Components nghiệp vụ đặc thù |
| `layouts` | 2 | 3 | 0 | 3 | Khung layout chính |
| `pages/member` | 33 | 578 | 2 | 429 | `workout/*` (266 palette/13 files), `feedback/*` (102 palette) |
| `pages/trainer` | 14 | 224 | 0 | 222 | Màn hình quản lý lịch tập, học viên |
| `pages/staff` | 12 | 194 | 0 | 203 | Màn hình điểm danh, vận hành quầy |
| `pages/owner` | 13 | 145 | **31** | 186 | **31 HEX cứng** tại biểu đồ Recharts & báo cáo doanh thu |
| `pages/auth` · `home` · `liff` | 6·5·1 | 7·47·0 | 3·2·0 | 49·99·0 | Landing page & luồng đăng nhập, Mobile LIFF |
| `pages/dev` | 11 | 575 | 12 | 62 | `LineMockInboxPage.tsx` (190 palette) — Ưu tiên thấp nhất |

---

## 2. Nguyên tắc Chuyển đổi Cốt lõi (Áp dụng cho Toàn bộ Sub-phases)

1. **Pixel-preserving trước, Hợp nhất sau (Quyết định D20)**: Giữ đúng 100% giá trị màu cũ đã được phân giải chính xác qua Semantic Tokens ở Phase 4. Tuyệt đối không tự ý đổi sắc độ hay alpha trong quá trình migrate code. **Khẳng định ranh giới nghiêm ngặt**: Phase 5 chỉ thực hiện Style & Token Migration thuần túy (chuyển class palette thô và HEX sang Semantic Tailwind classes; không tái cấu trúc DOM hay thay đổi component; toàn bộ việc chuyển sang CVA primitives và bộ ba Form Primitives thuộc phạm vi Phase 6).
2. **Quy chuẩn 100% Spacing & Layout theo Tailwind (D16)**:
   - Toàn bộ spacing vi mô (`padding`, `margin`, `gap`) khi migrate phải sử dụng 100% thang đo Tailwind tiêu chuẩn (bội số 4px: `0.5`=2px, `1`=4px, `2`=8px, `3`=12px, `4`=16px, `5`=20px, `6`=24px, `8`=32px...).
   - **Cấm tuyệt đối** arbitrary pixel classes (`p-[15px]`, `gap-[11px]`, `m-[7px]`) thông qua rule `NO_MAGIC_DIMENSIONS` (`SEM-TOKEN-011`).
   - Layout vĩ mô (`container`, `section`, `dashboard`) thống nhất dùng các combo class Tailwind chuẩn hóa: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`, `py-16 sm:py-24 lg:py-32`, `p-4 sm:p-6 lg:p-8`.
3. **Mỗi lượt làm chỉ 1 Sub-phase duy nhất**: Mỗi sub-phase là một đơn vị commit độc lập, kết thúc bằng Sub-Gate đạt 100% (Clean tree, Build, Test, Audit ratchet giảm dần, Visual Smoke).
4. **Chuyển class bán tự động có kiểm duyệt**: Không chạy codemod mù trên toàn repo. Công cụ CLI chỉ đưa ra gợi ý phân tích (diff), lập trình viên / agent trực tiếp xem xét ngữ cảnh nghiệp vụ trước khi áp dụng.
5. **Kiểm soát dung lượng tệp (`STD-SIZE-001`)**: Khi migrate các tệp TSX lớn, chú ý không làm phình tệp vượt quá giới hạn 250 dòng vật lý; tuân thủ quy tắc chia tách component con khi cần thiết.
6. **Quy tắc Cấm trong TSX & CSS**:
   - Cấm dùng modifier `dark:` để gán màu trong TSX (Dual-theme được xử lý tự động qua CSS variables ở `:root` và `[data-theme='light']`).
   - Cấm dùng opacity modifier trực tiếp trên primitive (`bg-primitive-green/50`).
   - Cấm thêm mới bất kỳ mã HEX hoặc `rgb()` trần nào vào TSX và CSS component.
7. **Kiểm tra Xác minh Dual-Theme**: Mỗi màn hình/component sau khi migrate phải được kiểm tra hiển thị trên cả 2 chế độ: **Dark** (mặc định) và **Light** (thông qua `themeStore.ts` hoặc `document.documentElement.setAttribute('data-theme', 'light')`), đảm bảo không có hiện tượng nuốt chữ hay tương phản kém.
8. **Lộ trình 3 Giai đoạn Xử lý Thư mục `styles/components/` (Phương án 1 - Bảo toàn & Vệ sinh cuốn chiếu)**:
   - **Giai đoạn 1 (Phase 5 - Dọn sạch 100% màu sắc, giữ vỏ non-color)**:
     - Khử sạch 100% mã màu HEX và component-level tokens (`--rogym-tone*`, `--rogym-session-*`...) ra khỏi toàn bộ 13 file trong `styles/components/`.
     - Tạm thời **giữ nguyên vỏ non-color** (kích thước `--btn-*`, layout flex/grid, transitions, animation) để đảm bảo không làm vỡ giao diện khi chưa có CVA primitives. **Không xóa vội file .css nào trong 13 file này ở Phase 5**.
     - Ngoại lệ duy nhất: File `generated.css` (ở root `styles/`) được giải thể và **xóa sổ vĩnh viễn** ở P5-13.
   - **Giai đoạn 2 (Phase 6 - Chuyển giao kích thước & layout sang CVA UI Primitives)**:
     - Khi xây dựng CVA cho Button, Card, Badge, Alert, Form, Table... tại `src/components/ui/*`, chuyển toàn bộ layout, kích thước non-color vào component variants. Các file trong `styles/components/` dần trở thành rỗng.
   - **Giai đoạn 3 (Phase 8 - Tiêu biến và Xóa sổ Vĩnh viễn)**:
     - Khi 100% component và utility đã hoàn toàn độc lập, toàn bộ các file còn lại cùng chính thư mục `src/styles/components/` sẽ bị **xóa bỏ vĩnh viễn**. Tuyệt đối không còn bất kỳ CSS nào của component trong `src/styles/`.

---

## 3. Công cụ Hỗ trợ Triển khai (Task P5-00)

### P5-00 Chuẩn bị Công cụ & Báo cáo Ratchet
- **[NEW] `client/scripts/audit/migrate-suggest.mjs`:**
  - Quét toàn bộ mã nguồn TSX, so khớp với bảng ánh xạ (§4) và in ra danh sách: `file:line old_class → suggested_semantic_class`.
  - Cung cấp flag `--apply --path=<dir>`: Tự động thay thế các ánh xạ 1-1 an toàn tuyệt đối (Bảng 4.A); các ánh xạ cần ngữ cảnh (Bảng 4.B) giữ nguyên để review thủ công.
- **[NEW] `client/scripts/audit/measure-styles.mjs` & Báo cáo `reports/migration-status.md`:**
  - Xuất bảng theo dõi tiến độ chi tiết theo từng module: `[Module | Files | Palette Raw | HEX cứng | Tham chiếu rogym-* | rogym-sx-* | Mục tiêu = 0]`.
- **Chụp ảnh màn hình "Trước" (Before)**: Chụp lại ảnh visual baseline của module sắp migrate theo danh sách kiểm thử tại [Appendix C](./appendix-c-verification-playbook.md).

---

## 4. Bảng Ánh xạ Quy chuẩn (Mapping Reference)

### 4.A Ánh xạ 1-1 An toàn Tuyệt đối (Áp dụng Bán tự động)
*Các tiền tố `bg-`, `text-`, `border-`, `ring-`, `from-`, `to-` được giữ nguyên khi thay thế phần thân tên class:*

| Cú pháp cũ (`tailwind.config.js`) | Utility Semantic mới | Token CSS tương ứng |
|---|---|---|
| `rogym-green` | `action-primary` (hành động nút) hoặc `status-success-fg` (chữ biểu thị thành công) | `--color-action-primary` / `--color-status-success-fg` |
| `rogym-green-hover` | `action-primary-hover` | `--color-action-primary-hover` |
| `rogym-green-dark` | `action-primary-fg` hoặc `status-success-on-solid` | `--color-status-success-on-solid` |
| `rogym-teal` | `action-accent` (tương tác) hoặc `line-focus` (focus ring) | `--color-action-accent` / `--color-line-focus` |
| `rogym-error` | `status-danger-fg` | `--color-status-danger-fg` |
| `rogym-bg-base` | `surface-base` | `--color-surface-base` |
| `rogym-bg-deep` | `surface-deep` | `--color-surface-deep` |
| `rogym-bg-deep-alt` | `surface-deep` | `--color-surface-deep` |
| `rogym-bg-card` | `surface-card` | `--color-surface-card` |
| `rogym-bg-card-hover` | `surface-card-hover` | `--color-surface-card-hover` |
| `rogym-bg-card-darker` | `surface-card` | `--color-surface-card` |
| `rogym-bg-elevated` | `surface-elevated` | `--color-surface-elevated` |
| `rogym-bg-elevated-green` | `surface-elevated` | `--color-surface-elevated` |
| `rogym-bg-glass` | `surface-overlay` | `--color-surface-overlay` |
| `rogym-text-primary` | `fg-primary` | `--color-fg-primary` |
| `rogym-text-secondary` | `fg-secondary` | `--color-fg-secondary` |
| `rogym-text-muted` | `fg-muted` | `--color-fg-muted` |
| `rogym-text-dim` | `fg-dim` | `--color-fg-dim` |
| `rogym-text-faint` | `fg-faint` | `--color-fg-faint` |
| `rogym-border-subtle` | `line-subtle` | `--color-line-subtle` |
| `rogym-border-section` | `line-section` | `--color-line-section` |

### 4.B Ánh xạ Cần Ngữ cảnh Nghiệp vụ (Review Thủ công)
| Mẫu hiện diện trong code | Hướng xử lý theo đúng vai trò Semantic |
|---|---|
| `text-white`, `bg-white`, `bg-black`, `text-black` | Chuyển thành `text-fg-primary` / `bg-surface-card` / `text-fg-on-solid` tùy vai trò; `bg-black/NN` làm overlay → `bg-surface-overlay`. |
| `text-red-*`, `bg-red-*`, `border-red-*` | Chuyển thành `status-danger-{fg,bg,border,solid}` tùy vai trò (chữ / nền nhạt / viền / nền đặc). |
| `*-green-*`, `*-emerald-*`, `*-teal-*` | Nếu là trạng thái thành công → `status-success-*`; nếu là nút hành động → `action-primary`; nếu là điểm nhấn → `action-accent`. |
| `*-amber-*`, `*-yellow-*`, `*-orange-*` | Chuyển thành `status-warning-{fg,bg,border,solid}`. |
| `*-blue-*`, `*-sky-*`, `*-indigo-*` | Chuyển thành `status-info-{fg,bg,border,solid}`. |
| `*-gray-*`, `*-slate-*`, `*-zinc-*`, `*-neutral-*` | Chuyển thành `fg-*` / `surface-*` / `line-*` / `status-neutral-*` theo vai trò. |
| `*-purple-*`, `*-violet-*` | Chuyển thành `status-accent-*` (OQ2) phục vụ các nhãn VIP/Highlight. |
| `bg-white/NN`, `border-white/NN`, `text-white/NN` | Dùng token tương ứng: `line-subtle`, `line-section`, `fg-muted`, `surface-card-hover`... bảo đảm giá trị computed sát nhất. |
| **31 HEX trong TSX** (`pages/owner/*`, biểu đồ Recharts) | Chuyển sang sử dụng `SEMANTIC_TOKEN_COLORS` từ [token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts) hoặc token `chart-1` đến `chart-5`. Tuyệt đối không giữ mã HEX cứng. |

### 4.C Ánh xạ Spacing & Layout sang Tailwind Chuẩn (D16)
| Khai báo cũ / Custom CSS | Utility Tailwind Chuẩn Thay Thế |
|---|---|
| `--rogym-container-width: 1280px` | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` |
| `--rogym-section-padding: 128px` | `py-16 sm:py-24 lg:py-32` |
| `--rogym-dashboard-padding: 16px` | `p-4 sm:p-6 lg:p-8` |
| Custom padding/margin lẻ (`padding: 15px`, `gap: 10px`) | Chuẩn hóa theo bội số 4px: `p-4` (16px), `gap-2.5` (10px), `gap-3` (12px), `m-4` (16px) |
| Arbitrary classes (`p-[15px]`, `w-[320px]`) | Thay bằng thang đo Tailwind: `p-4`, `w-80` |

---

## 5. Danh sách Sub-phase Triển khai Chi tiết

> **Quy ước:** Thực hiện tuần tự theo thứ tự rủi ro tăng dần. Mỗi sub-phase hoàn thành phải qua một **Sub-Gate Review** độc lập (người dùng tự commit). Ký hiệu `⟂` là các task có thể thực hiện song song nếu muốn.

### Nhóm 1: Dọn dẹp & Semantic Hóa các File CSS Cũ (`src/styles/components/`)

> **Quy tắc Bất biến cho Nhóm 1 (Phương án 1):**
> - **Chỉ dọn sạch màu sắc & tokens**: Khử sạch 100% mã màu HEX và component-level tokens (`--rogym-tone*`, `--rogym-session-*`, `--rogym-button-sweep`...), biến toàn bộ thuộc tính màu thành Semantic Tokens (`var(--color-*)`) hoặc utility classes.
> - **Bảo toàn vỏ non-color**: Tạm thời giữ nguyên toàn bộ các định nghĩa kích thước (`--btn-*`), layout flex/grid, animations, keyframes và transitions để không làm gãy giao diện component trước khi CVA được thiết lập ở Phase 6.
> - **KHÔNG xóa file .css nào ở Phase 5**: Cả 13 file trong `styles/components/` vẫn được duy trì trong suốt Phase 5. Chúng sẽ được chuyển giao sang Phase 6 để đưa layout/kích thước vào CVA UI Primitives, và chỉ bị **xóa bỏ vĩnh viễn ở Phase 8**.
> - *(Ngoại lệ: File `generated.css` ở root `styles/` là mã inline tĩnh sinh sẵn sẽ được giải thể và xóa sổ hoàn toàn tại Task P5-13).*

#### P5-01 `misc.css` (Badge/Tone, 67 HEX)
- Thay thế toàn bộ `--rogym-tone*`, `-badge-border`, `-badge-bg` bằng cú pháp ngữ nghĩa `[data-tone='success|warning|danger|info|neutral|accent']` trỏ trực tiếp vào `var(--color-status-<tone>-{fg|bg|border})`.
- Rà soát toàn bộ nơi dùng: `rg "rogym-tone" src/`.
- **DoD Sub-Gate:** Số lượng `--rogym-tone*` trong `misc.css` = 0; không còn mã HEX cứng trong file; test snapshot Oracle P0-02 xanh; test `Badge` và `StatusBadge` pass 100%.

#### P5-02 `notification.css` (Toast/Alert, 53 HEX)
- Chuyển đổi sang `var(--color-status-<tone>-{solid,fg,bg,border})`.
- Giữ nguyên sự phân biệt giữa Toast (`sonner`) và Alert theo Task P5-U3 cho đến khi được phê duyệt hợp nhất.
- **DoD Sub-Gate:** 0 `--rogym-tone*` trong file; Toast và Alert hiển thị sắc nét trên cả Dark và Light theme.

#### P5-03 `sessions.css` (Lịch tập, 41 HEX) ⟂
- Thiết lập bảng ánh xạ trạng thái buổi tập sang Status Tone: `completed → success`, `scheduled/upcoming → info/accent`, `cancelled → neutral/danger`, `no-show → warning`.
- Thay thế các biến `--rogym-session-*` bằng selector ngữ nghĩa `[data-status]` kết hợp Semantic Status tokens.
- **DoD Sub-Gate:** 0 biến `--rogym-session-*` trong file; màn hình lịch tập (Member/Trainer) giữ nguyên bố cục và màu sắc.

#### P5-04 `auth.css` (Xác thực & LINE Brand, 41 HEX) ⟂
- Chuyển đổi `--rogym-role-*` sang Semantic Role tokens hoặc Status tokens tương ứng; chuyển `--line-brand-green*` sang Primitive Brand token `--primitive-brand-line-*`.
- **DoD Sub-Gate:** Không còn mã HEX thô ngoài primitive; trang Login/Register và màn hình LINE LIFF hiển thị chuẩn mực trên thiết bị di động.

#### P5-05 `buttons.css` + `cards.css` + `sidebar.css` (12 + 23 + 28 HEX)
- Thay thế `--rogym-button-sweep` bằng token ngữ nghĩa `--color-overlay-sweep`.
- Giữ các biến kích thước `--btn-*` (không chứa màu) và chuẩn bị chuyển dịch sang CVA primitives ở Phase 6.
- Làm sạch toàn bộ mã màu HEX trong 3 file này.
- **DoD Sub-Gate:** 0 mã HEX trong cả 3 file; Button, Card và Sidebar hoạt động chuẩn xác trên mọi vai trò người dùng (Member, Trainer, Staff, Owner).

#### P5-06 `forms.css` · `tables.css` · `checkout.css` · `package-picker.css` · `layout.css` (11/7/12/16/2 HEX) ⟂
- Chuyển đổi các style màu sang utility Tailwind hoặc CSS variables ngữ nghĩa; chuẩn hóa Spacing & Layout trong `layout.css` theo thang đo Tailwind chuẩn (D16).
- **DoD Sub-Gate:** Dọn sạch toàn bộ mã màu HEX trong các file này; không phát sinh hồi quy giao diện trên Form và Table.

#### P5-07 Chuẩn hóa `date-picker.css`, `utilities.css`, `reset.css`
- Bọc toàn bộ `date-picker.css` trong `@layer components { ... }` (theo kiến trúc Phase 3); ánh xạ các biến `--rdp-*` của thư viện vào Semantic Tokens (`--color-action-primary`, `--color-surface-card`...).
- Giữ nguyên các định nghĩa reset nền tảng. *(Lưu ý: `third-party.css` đã bị xóa sổ vĩnh viễn ở Task P3-06, không xử lý ở đây).*
- **DoD Sub-Gate:** Bộ lịch DatePicker hoạt động trơn tru; không còn bất kỳ CSS nào nằm ngoài `@layer`.

#### P5-07b Thiết lập Lộ trình Giải thể `generated.css`
- Tạo script phân tích và đếm số lượng class `.rogym-sx-*` đang dùng trong codebase.
- Thiết lập quy trình: Khi từng trang TSX trong các sub-phase P5-08 đến P5-13 được migrate, lập trình viên / agent phải thay thế toàn bộ các class `rogym-sx-*` trên trang đó bằng các utility Tailwind Semantic & Spacing chuẩn.
- Đặt mục tiêu: Tại Sub-Gate P5-13, số lượng class `rogym-sx-*` còn lại trong toàn dự án phải bằng **0**, tiến hành xóa vĩnh viễn file `client/src/styles/generated.css`.

---

### Nhóm 2: Di chuyển TSX Sang Tailwind Semantic Utilities theo Từng Module Nghiệp vụ

#### P5-08 `components/ui` + `components/shared` + `layouts` (380+25+3 palette; 335+98+3 rogym)
- **Ưu tiên thực hiện đầu tiên**: Vì đây là tầng linh hồn dùng chung cho toàn bộ ứng dụng; sửa tại gốc giúp giảm tải khối lượng việc ở tất cả các trang.
- Thay thế toàn bộ class màu Tailwind thô (`bg-red-500`, `text-white`) và tham chiếu `rogym-*` bằng class Semantic chuẩn (`bg-surface-card`, `text-fg-primary`, `bg-action-primary`...).
- Cập nhật các bài test Vitest có kiểm tra class DOM (`toHaveClass('...')`) khớp theo class mới (quét qua `rg "toHaveClass" src/components/ui`).
- **DoD Sub-Gate:** Toàn bộ component UI dùng chung sạch bóng class raw palette; bộ test UI pass 100%.

#### P5-09 `pages/member` (33 files, 578 palette / 429 rogym) — Chia 5 Đợt (Batch a → e từ Dễ đến Khó)
> **Chiến lược kiểm soát rủi ro:** Phân rã khối lượng 33 files của module Member thành 5 đợt triển khai độc lập, đi từ các thành phần dùng chung & độc lập đến nghiệp vụ tương tác, cô lập điểm nóng workout và kết thúc bằng trang tổng thể Dashboard. Mỗi đợt đều có checklist kiểm tra và xác nhận visual.

- **P5-09a (Batch 1): Thành phần Dùng chung & Luồng Đăng ký**
  - Phạm vi: `member/components/*` (`MemberHeader.tsx`, `MemberCard.tsx`, v.v.) và `member/register/*` (`RegisterPage.tsx`, `RegisterSuccessPage.tsx`, `VerifyEmailPage.tsx`).
  - Mục tiêu: Chuẩn hóa tầng component nền tảng cho member; xử lý các class `.rogym-sx-*` trong luồng đăng ký.
  - DoD: Các components nội bộ sạch bóng class raw; form đăng ký hoạt động bình thường trên cả Dark và Light mode.

- **P5-09b (Batch 2): Tiện ích Độc lập & Báo cáo Tiến độ**
  - Phạm vi: `member/attendance/*` (`AttendancePage.tsx`), `member/check-in/*` (`CheckInPage.tsx`), `member/progress/*` (`ProgressPage.tsx`), và `PaymentAccountsPage.tsx`.
  - Mục tiêu: Chuyển đổi các màn hình chức năng đơn lẻ, ít phụ thuộc chéo; chuẩn hóa biểu đồ đo đạc tiến độ thể hình sang Semantic Tokens.
  - DoD: Lịch sử điểm danh và đồ thị tiến độ hiển thị sắc nét; test suite liên quan pass 100%.

- **P5-09c (Batch 3): Tương tác Hội viên, Gói cước & Huấn luyện viên**
  - Phạm vi:
    - `member/chat/*` (`ChatPage.tsx`, `ChatConversation.tsx`...)
    - `member/feedback/*` (`FeedbackPage.tsx`, `FeedbackHistoryPage.tsx`...)
    - `member/subscription/*` (10 files: `CurrentPackagePage`, `PackageHistoryPage`, `PaymentPage`, `RenewPackagePage`, `SubscriptionCheckoutPage`, `SubscriptionSetupPage`...)
    - `ChooseTrainerPage.tsx` và `ProfilePage.tsx`.
  - Mục tiêu: Chuyển đổi toàn diện luồng tương tác thời gian thực, giao diện thanh toán gói cước (giải thể các class `.rogym-sx-*` trong checkout/payment) và hồ sơ cá nhân.
  - DoD: Luồng thanh toán và tin nhắn chat hoạt động mượt mà, kiểm tra visual Dark/Light đạt chuẩn.

- **P5-09d (Batch 4): Điểm nóng Kế hoạch & Lịch tập (`member/workout/*`)**
  - Phạm vi: 13 files cốt lõi (`WorkoutSessionPage`, `WorkoutSchedulePage`, `WorkoutHistoryPage`, `PlanBuilderPage`, `MyPlanPage`, `ExercisesPage`, `CreateWorkoutDaySessionPage`, `CreateWorkoutSessionPage`, `BookPtSessionModal`, `CancelPtBookingModal` và thư mục `create-session/*`).
  - Điểm nóng: Chứa tới 266 palette raw và hàng chục class `.rogym-sx-*` hardcoded phức tạp.
  - Mục tiêu: Thay thế toàn bộ mã màu, layout, grid sang Tailwind Semantic & Spacing chuẩn; kiểm soát chặt chẽ các modal đặt lịch và bảng bài tập.
  - DoD: Bộ test workout pass 100%; không còn class `.rogym-sx-*` nào trong `member/workout/`.

- **P5-09e (Batch 5): Trang Tổng quan Trung tâm Hội viên (`member/DashboardPage.tsx`)**
  - Phạm vi: `member/DashboardPage.tsx` và `DashboardPage.test.tsx` (28KB).
  - Mục tiêu: Tổng hòa toàn bộ các thẻ thông tin (lịch tập sắp tới, trạng thái gói cước, thông báo điểm danh, nút tắt hành động nhanh). Xử lý nốt các class `.rogym-sx-*` tại Dashboard.
  - DoD: Dashboard hiển thị hoàn hảo, không giật màn hình; test `DashboardPage.test.tsx` pass.
- **DoD Tổng Sub-Gate P5-09:** Toàn bộ 33 files hội viên sạch bóng raw palette và `rogym-*`; không còn class `.rogym-sx-*` nào; visual smoke test trên cả Dark và Light mode đạt 100%.

#### P5-10 `pages/trainer` (224 palette / 222 rogym)
- Chuyển đổi toàn bộ màn hình của Huấn luyện viên (quản lý lịch dạy, học viên, bài tập).
- **DoD Sub-Gate:** Không còn tham chiếu `rogym-*` trong `pages/trainer`; visual test đạt yêu cầu.

#### P5-11 `pages/staff` (194 palette / 203 rogym)
- Chuyển đổi màn hình Lễ tân / Nhân viên (quản lý quầy, check-in, điểm danh, thanh toán).
- Khử bỏ triệt để các class `.rogym-sx-*` trong `staff/DashboardPage.tsx` và `staff/attendance/AttendancePage.tsx`.
- **DoD Sub-Gate:** Toàn bộ màn hình Staff chuyển sang Semantic classes; quy trình điểm danh hoạt động ổn định.

#### P5-12 `pages/owner` (145 palette / 186 rogym + **31 mã HEX cứng**)
- **Trọng tâm đặc biệt:** Xử lý triệt để **31 mã HEX cứng** tại các biểu đồ Recharts và báo cáo doanh thu (`reports/*`, `RevenuePage.tsx`, `EmployeePerformanceReportPage.tsx`).
- Chuyển toàn bộ mã HEX cứng sang sử dụng `SEMANTIC_TOKEN_COLORS` từ [token-values.ts](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/client/src/styles/token-values.ts) hoặc token `chart-1` đến `chart-5`.
- **DoD Sub-Gate:** **0 mã HEX cứng** trong toàn bộ thư mục `pages/owner`; các biểu đồ Recharts hiển thị màu sắc chính xác, mượt mà trên cả Dark và Light theme.

#### P5-13 Hoàn tất TSX Nghiệp vụ & Xóa sổ Vĩnh viễn `generated.css`
- Chuyển đổi các trang còn lại: `pages/auth/*`, `pages/home/*` (HomePage, Programs, Packages, Trainers, Contact), `pages/liff/*`, và các component nghiệp vụ `components/{chat,workout,staff,trainer,home,profile}`.
- Thay thế các class `.rogym-sx-*` cuối cùng trên các trang Home và Auth.
- **Hành động then chốt (Quyết định D15):**
  - Kiểm tra `rg "rogym-sx-" src/` trả về kết quả rỗng (0 kết quả).
  - Xóa bỏ file: `client/src/styles/generated.css`.
  - Gỡ bỏ dòng `@import "./generated.css";` khỏi `client/src/styles/globals.css`.
- **DoD Sub-Gate:** File `generated.css` bị xóa bỏ hoàn toàn; ứng dụng biên dịch và chạy trơn tru không lỗi.

#### P5-14 `pages/dev/*` (575 palette, 12 HEX) — Ưu tiên thấp nhất
- Xem xét theo Câu hỏi mở `OQ5`: Các trang mock / dev tool (như `LineMockInboxPage.tsx`) cho phép áp dụng cơ chế `@audit-exempt` có thời hạn trong baseline nếu người dùng yêu cầu tiết kiệm thời gian, hoặc chuyển đổi nếu muốn chuẩn hóa 100%.
- **DoD Sub-Gate:** Chốt dứt điểm tình trạng của thư mục `pages/dev/`.

---

## 6. Definition of Done (Cho Từng Sub-phase)
Mỗi Sub-phase chỉ được coi là hoàn thành khi đạt đủ các tiêu chí:
- [ ] Số liệu mục tiêu của Sub-phase (palette raw / rogym / hex / rogym-sx) giảm về 0 (hoặc còn lại là ngoại lệ có chú thích `@audit-exempt` kèm lý do chính đáng).
- [ ] `npm run audit:css` ratchet: **Không có bất kỳ số đếm nào tăng lên**; baseline được cập nhật giảm tự động bằng `--update-baseline --domain=css-tokens`.
- [ ] Token Oracle test snapshot giữ nguyên 100% computed value (không có alias nào bị lệch màu).
- [ ] Toàn bộ chuỗi lệnh `lint`, `type-check`, `test`, `build` đều đạt kết quả PASS xanh 100%.
- [ ] Visual smoke test đạt yêu cầu trên cả hai chế độ **Dark** và **Light** theme.
- [ ] Cập nhật tiến độ vào [progress.md](./progress.md) và báo cáo `reports/migration-status.md`.

---

## 7. Các Task Hợp nhất Giá trị Thị giác (Tách riêng — Cần Người Dùng Duyệt)
*Các task này có thay đổi nhẹ về mặt pixel, bắt buộc chụp ảnh trước/sau và chỉ thực hiện khi có sự đồng ý của người dùng:*

| Task ID | Nội dung Hợp nhất | Điều kiện & Hướng xử lý |
|---|---|---|
| `P5-U1` | Hợp nhất alpha nền nhạt tone (Badge `0x21` vs Alert `0x1a`) | Thực hiện sau khi đã loại bỏ hoàn toàn component-level tokens |
| `P5-U2` | Hợp nhất alpha đường viền (`0x45` / `0x4d` / `0x57`) | Thực hiện cùng lúc với `P5-U1` |
| `P5-U3` | Hợp nhất màu `success-solid`: Badge (`#06c384`) vs Toast (`#42e09e`) | Người dùng chọn 1 trong 2 mã màu để làm chuẩn chung duy nhất |
| `P5-U4` | Gộp nền trũng `surface-deep` nếu không nhận thấy sự khác biệt thị giác | Thực hiện sau khi audit toàn bộ các màn hình |

---

## 8. Quy trình Kiểm thử & Xác minh (Verify)
```bash
cd client

# 1. Đo đạc số liệu styles và kiểm tra token deprecated
npm run measure:styles
npm run audit:deprecated

# 2. Kiểm tra bộ ratchet audit CSS (không được phép tăng vi phạm)
npm run audit:css

# 3. Chạy toàn bộ test suites styles và Token Oracle snapshot
npx vitest run src/styles/__tests__

# 4. Kiểm tra toàn diện hệ thống mã nguồn
npm run type-check
npm run lint
npm test
npm run build
npm run audit:strict

# 5. Xác minh sự tiêu biến của các tiền tố cũ
rg -n "rogym-tone|rogym-session|rogym-button-sweep" src/     # Phải về 0
rg -n "rogym-sx-" src/                                       # Phải về 0 sau P5-13
```

---

## 9. Kế hoạch Phục hồi Sự cố (Rollback Plan)
Vì mỗi Sub-phase đại diện cho đúng **1 commit Git độc lập** do người dùng tự tạo:
1. Nếu phát sinh lỗi hồi quy ở bất kỳ Sub-phase nào:
   ```bash
   git revert <commit-id-cua-subphase>
   ```
2. Do toàn bộ alias cũ trong `tokens/compat.css` vẫn được bảo toàn xuyên suốt Phase 5, việc rollback một module không gây ảnh hưởng đến các module khác. *(Các alias deprecated chỉ bị xóa bỏ hoàn toàn ở Phase 8).*

---

## 10. Bảng Quản trị Rủi ro

| Rủi ro tiềm ẩn | Mức độ | Biện pháp Giảm thiểu & Phòng ngừa |
|---|---|---|
| Sai lệch Specificity/Cascade khi chuyển từ CSS sang Tailwind utilities | **Cao** | Kể từ Phase 3, toàn bộ file CSS cũ đã được bọc trong `@layer components`, do đó các utility classes của Tailwind luôn luôn có độ ưu tiên cao hơn. Kiểm tra kỹ lưỡng các trạng thái `hover`, `focus`, `disabled`. |
| Gán nhầm vai trò ngữ nghĩa khi chuyển đổi màu sắc | **Trung bình** | Nghiêm ngặt tuân thủ Bảng 4.B: Không đoán màu theo sắc thái trực quan mà căn cứ theo chức năng nghiệp vụ của component; review cẩn trọng từng module. |
| Gãy bài test kiểm tra DOM do đổi tên class | **Trung bình** | Quét trước `rg "toHaveClass" src/` trong từng Sub-phase để cập nhật song song bài test tương ứng. |
| Bỏ sót các class hoặc style inline do số lượng file quá lớn | **Trung bình** | Kết hợp chặt chẽ báo cáo `reports/migration-status.md`, lệnh `rg` và công cụ ratchet audit tự động. |
| Màn hình hiển thị lỗi trên Light theme | **Trung bình** | Bắt buộc kiểm tra visual trên cả Dark và Light mode trước khi kết thúc mỗi Sub-phase. |

---

## 11. Tiêu chuẩn Nghiệm thu Toàn diện Gate Review (Gate 5)
Sau khi hoàn thành tất cả các Sub-phases từ P5-01 đến P5-14, Gate 5 sẽ được tổng nghiệm thu theo **5 Tiêu chí Gate Review chuẩn mở rộng** trước khi chuyển sang Phase 6:

1. **Clean Working Tree & Code Quality**: `git status` sạch sẽ 100%, không còn file rác hay file tạm; toàn bộ code được format chuẩn Prettier, 0 debug log (`STD-CLEAN-001`).
2. **TypeScript & Build Budget**: `npm run type-check` và `npm run build` thành công 100% không phát sinh lỗi kiểu; Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
3. **Test Suites & Oracle**:
   - `npm test` pass 100%.
   - Bài test snapshot Token Oracle giữ nguyên 100% giá trị so với baseline.
4. **Audit Conventions Ratchet (Boy Scout Rule)**:
   - Các chỉ số `NO_COMPONENT_COLOR_TOKEN`, `NO_PRIMITIVE_IN_COMPONENT`, `NO_RAW_TAILWIND_PALETTE`, `HEX_COLOR_ONLY_IN_CSS` (ngoài primitive/semantic) đều giảm về **0** (hoặc chỉ còn các trường hợp ngoại lệ có hạn `until: YYYY-MM-DD` được phê duyệt ở `pages/dev` theo OQ5).
   - Baseline audit được cập nhật giảm thành công.
5. **Visual Smoke & 12 DoD Verification**: Toàn bộ các module giao diện đã được kiểm tra đạt chuẩn thị giác trên cả Dark và Light theme theo [Appendix C](./appendix-c-verification-playbook.md); đối soát hoàn thành 12 Tiêu chí Vàng DoD từ Chuyên đề 07.
6. **Nghiệm thu Sản phẩm Đầu ra Đặc thù của Phase 5**:
   - File `client/src/styles/generated.css` đã được **xóa bỏ hoàn toàn** khỏi dự án.
   - Toàn bộ 13 file CSS trong `src/styles/components/*.css` đã được dọn sạch 100% mã màu HEX và token cục bộ (chỉ giữ lại vỏ non-color kích thước/layout để bàn giao cho Phase 6 đưa vào CVA primitives, chuẩn bị xóa sổ hoàn toàn ở Phase 8).
   - Toàn bộ 31 mã HEX cứng tại `pages/owner` (Recharts) đã được chuyển đổi hoàn toàn sang `token-values.ts`.
   - Báo cáo `reports/migration-status.md` ghi nhận toàn bộ các chỉ tiêu đạt mốc hoàn thành.

> **Chuyển Phase**: Sau khi Gate 5 được người dùng phê duyệt và commit, dự án chính thức bước sang **Phase 6: Semantic Props & Chuẩn hóa CVA UI Primitives**.
