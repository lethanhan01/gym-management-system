# Báo Cáo Tiến Độ Migrate CSS & Tokens (Phase 5 Ratchet Tracker)

> Tự động tạo bởi `scripts/audit/measure-styles.mjs` vào lúc 2026-10-16T15:26:03.386Z.
> Báo cáo theo dõi tiến độ giải thể CSS cũ, khử raw palette, loại bỏ tham chiếu `rogym-*`, giải thể `generated.css` (`rogym-sx-*`) và làm sạch mã HEX theo từng module.

## 1. Tổng Hợp Tiến Độ Toàn Dự Án

| Hạng mục Đo đạc | Hiện tại | Mục tiêu Gate 5 | Tình trạng |
|---|:---:|:---:|:---:|
| **Class raw palette trong TSX** | **1788** | **0** | Đang triển khai |
| **Tham chiếu `rogym-*` (TSX & CSS)** | **2870** | **0** | Đang triển khai |
| **Mã HEX hardcode (TSX & CSS)** | **501** | **0** | Đang triển khai |
| **Class tĩnh `rogym-sx-*` (TSX)** | **285** | **0** | Chuẩn bị giải thể |
| **Component token declarations** | **24** | **0** | Chuẩn bị dọn sạch |

---

## 2. Bảng Theo Dõi Tiến Độ Theo Từng Module Nghiệp Vụ

| Module / Phân Vùng | Số Files | Raw Palette | HEX Cứng | Tham chiếu `rogym-*` | `rogym-sx-*` | Mục tiêu = 0 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **`styles/components`** | 13 | 18 | 0 | 867 | 0 | ⏳ Chưa migrate |
| **`styles/generated`** | 1 | 0 | 262 | 230 | 225 | ⏳ Chưa migrate |
| **`styles/foundation`** | 10 | 20 | 171 | 187 | 0 | ⏳ Chưa migrate |
| **`components/ui`** | 20 | 22 | 0 | 94 | 0 | ⏳ Chưa migrate |
| **`components/shared`** | 8 | 0 | 0 | 66 | 0 | ⏳ Chưa migrate |
| **`components/business`** | 15 | 126 | 1 | 169 | 1 | ⏳ Chưa migrate |
| **`layouts`** | 1 | 0 | 0 | 2 | 0 | ⏳ Chưa migrate |
| **`pages/member (Batch a - Components/Reg)`** | 4 | 29 | 0 | 37 | 23 | ⏳ Chưa migrate |
| **`pages/member (Batch b - Utilities/Progress)`** | 4 | 31 | 1 | 48 | 18 | ⏳ Chưa migrate |
| **`pages/member (Batch c - Chat/Feedback/Sub)`** | 11 | 207 | 0 | 117 | 29 | ⏳ Chưa migrate |
| **`pages/member (Batch d - Workout Hotspot)`** | 12 | 242 | 0 | 205 | 126 | ⏳ Chưa migrate |
| **`pages/member (Batch e - Dashboard)`** | 1 | 17 | 1 | 22 | 3 | ⏳ Chưa migrate |
| **`pages/member (Other)`** | 0 | 0 | 0 | 0 | 0 | ✅ Hoàn tất |
| **`pages/trainer`** | 14 | 190 | 0 | 222 | 0 | ⏳ Chưa migrate |
| **`pages/staff`** | 12 | 167 | 0 | 203 | 10 | ⏳ Chưa migrate |
| **`pages/owner`** | 13 | 126 | 31 | 186 | 0 | ⏳ Chưa migrate |
| **`pages/auth`** | 6 | 6 | 3 | 48 | 31 | ⏳ Chưa migrate |
| **`pages/home`** | 5 | 39 | 2 | 99 | 59 | ⏳ Chưa migrate |
| **`pages/liff`** | 0 | 0 | 0 | 0 | 0 | ✅ Hoàn tất |
| **`pages/dev`** | 11 | 548 | 12 | 62 | 0 | ⏳ Chưa migrate |
| **`other`** | 5 | 0 | 17 | 6 | 0 | ⏳ Chưa migrate |

---

## 3. Ghi Chú Hành Động Tiếp Theo
- **Sub-phase hiện tại:** P5-00 hoàn tất. Sẵn sàng cho **P5-01 (`misc.css`)**.
- **Sub-Gate Verification:** Chạy `npm run measure:styles` sau mỗi sub-phase để cập nhật tự động bảng này.
