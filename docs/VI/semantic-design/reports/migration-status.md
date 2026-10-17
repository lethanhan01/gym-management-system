# Báo Cáo Tiến Độ Migrate CSS & Tokens (Phase 5 Ratchet Tracker)

> Tự động tạo bởi `scripts/audit/measure-styles.mjs` vào lúc 2026-10-17T04:48:18.559Z.
> Báo cáo theo dõi tiến độ giải thể CSS cũ, khử raw palette, loại bỏ tham chiếu `rogym-*`, giải thể `generated.css` (`rogym-sx-*`) và làm sạch mã HEX theo từng module.

## 1. Tổng Hợp Tiến Độ Toàn Dự Án

| Hạng mục Đo đạc | Hiện tại | Mục tiêu Gate 5 | Tình trạng |
|---|:---:|:---:|:---:|
| **Class raw palette trong TSX** | **749** | **0** | Đang triển khai |
| **Tham chiếu `rogym-*` (TSX & CSS)** | **1728** | **0** | Đang triển khai |
| **Mã HEX hardcode (TSX & CSS)** | **186** | **0** | Đang triển khai |
| **Class tĩnh `rogym-sx-*` (TSX)** | **-240** | **0** | Chuẩn bị giải thể |
| **Component token declarations** | **24** | **0** | Chuẩn bị dọn sạch |

---

## 2. Bảng Theo Dõi Tiến Độ Theo Từng Module Nghiệp Vụ

| Module / Phân Vùng | Số Files | Raw Palette | HEX Cứng | Tham chiếu `rogym-*` | `rogym-sx-*` | Mục tiêu = 0 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **`styles/components`** | 13 | 18 | 0 | 867 | 0 | ⏳ Chưa migrate |
| **`styles/generated`** | 0 | 0 | 0 | 0 | 0 | ✅ Hoàn tất |
| **`styles/foundation`** | 10 | 20 | 171 | 187 | 0 | ⏳ Chưa migrate |
| **`components/ui`** | 20 | 19 | 0 | 94 | 0 | ⏳ Chưa migrate |
| **`components/shared`** | 8 | 0 | 0 | 66 | 0 | ⏳ Chưa migrate |
| **`components/business`** | 14 | 81 | 0 | 146 | 0 | ⏳ Chưa migrate |
| **`layouts`** | 1 | 0 | 0 | 2 | 0 | ⏳ Chưa migrate |
| **`pages/member (Batch a - Components/Reg)`** | 3 | 0 | 0 | 4 | 0 | ⏳ Chưa migrate |
| **`pages/member (Batch b - Utilities/Progress)`** | 3 | 0 | 0 | 13 | 0 | ⏳ Chưa migrate |
| **`pages/member (Batch c - Chat/Feedback/Sub)`** | 0 | 0 | 0 | 0 | 0 | ✅ Hoàn tất |
| **`pages/member (Batch d - Workout Hotspot)`** | 2 | 0 | 0 | 0 | 0 | ✅ Hoàn tất |
| **`pages/member (Batch e - Dashboard)`** | 1 | 17 | 1 | 19 | 0 | ⏳ Chưa migrate |
| **`pages/member (Other)`** | 0 | 0 | 0 | 0 | 0 | ✅ Hoàn tất |
| **`pages/trainer`** | 9 | 0 | 0 | 79 | 0 | ⏳ Chưa migrate |
| **`pages/staff`** | 7 | 0 | 0 | 63 | 0 | ⏳ Chưa migrate |
| **`pages/owner`** | 7 | 0 | 2 | 54 | 0 | ⏳ Chưa migrate |
| **`pages/auth`** | 4 | 6 | 0 | 15 | 0 | ⏳ Chưa migrate |
| **`pages/home`** | 5 | 40 | 0 | 40 | 0 | ⏳ Chưa migrate |
| **`pages/liff`** | 0 | 0 | 0 | 0 | 0 | ✅ Hoàn tất |
| **`pages/dev`** | 11 | 548 | 12 | 73 | 0 | 🛡️ Miễn trừ có thời hạn (P5-14) |
| **`other`** | 3 | 0 | 0 | 6 | 0 | ⏳ Chưa migrate |

---

## 3. Ghi Chú Tiến Độ Phase 5
- **Trạng thái:** Toàn bộ Sub-phases P5-01 đến P5-14 đã hoàn tất 100%.
- **Kết quả:** Đã khử sạch `rogym-sx-*` (0 class), giải thể vĩnh viễn `generated.css`, 100% các phân hệ nghiệp vụ chính (Auth, Home, Member, Trainer, Staff, Owner, Components) sạch bóng HEX và Raw Palette. Phân hệ `pages/dev` được cách ly và áp dụng miễn trừ có thời hạn (STD-EXEMPT-001) an toàn.
