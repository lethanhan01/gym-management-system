# Danh Mục Kiểm Thử Thị Giác Trước & Sau (Visual Checklist — Phase 0)

> **Mục tiêu:** Thiết lập ma trận nghiệm thu thị giác toàn diện đối với các màn hình trọng yếu trong hệ thống RoGym Frontend theo chuẩn [Appendix C](../appendix-c-verification-playbook.md).
> **Phạm vi đối chứng:** Lưu vết hiện trạng giao diện trước khi triển khai Tailwind v4 (Phase 3), đổi Semantic Tokens (Phase 4), xóa CSS cũ (Phase 5), và chuẩn hóa CVA components (Phase 6).

---

## 1. Hướng Dẫn Chuẩn Chụp Ảnh Đối Chứng

1. **Độ phân giải chuẩn**:
   - **Desktop**: $1280 \times 800\text{ px}$ (chuẩn laptop 13-inch).
   - **Mobile / LINE LIFF**: $390 \times 844\text{ px}$ (chuẩn iPhone 12/13/14 và LINE in-app WebView).
2. **Cố định dữ liệu mẫu**:
   - Member: `member@gym.vn`
   - Trainer: `trainer@gym.vn`
   - Staff: `staff@gym.vn`
   - Owner: `owner@gym.vn`
3. **Đóng băng chuyển động**:
   Trước khi chụp, dán mã sau vào DevTools Console để triệt tiêu animation/transitions:
   ```javascript
   const style = document.createElement('style');
   style.textContent = '* { transition: none !important; animation: none !important; }';
   document.head.appendChild(style);
   ```
4. **Quy ước đặt tên ảnh**:
   `<role-or-module>/<screen-id>__<state>__<viewport>__before.png`
   *(Ví dụ: `owner/revenue-report__default__desktop__before.png`)*

---

## 2. Ma Trận Màn Hình & Trạng Thái Nghiệm Thu

| # | Nhóm / Vai Trò | Màn Hình Trọng Yếu | Tuyến Đường (Route) | Trạng Thái Cần Kiểm Tra (States) | Desktop (1280px) | Mobile (390px) |
|---|---|---|---|---|:---:|:---:|
| **1** | **Public & Auth** | Home Landing Page | `/` | Hero section, Package cards, Footer, Mobile drawer | [ ] | [ ] |
| **2** | | Đăng nhập (Login) | `/login` | Form mặc định, Validation errors, Focus rings | [ ] | [ ] |
| **3** | | Quên mật khẩu | `/forgot-password` | Form nhập email, Trạng thái đã gửi link thành công | [ ] | [ ] |
| **4** | | Quy trình Đăng ký Hội viên | `/register` | Stepper progress, Form nhập liệu cá nhân, Dropdown gói tập | [ ] | [ ] |
| **5** | | Xác nhận & Thanh toán | `/payment` | QR code VietQR/MoMo modal, Trạng thái chờ thanh toán | [ ] | [ ] |
| **6** | **Member** | Member Dashboard | `/member/dashboard` | Thẻ thành viên QR, Lịch tập hôm nay, Stats counter, Bottom nav | [ ] | [ ] |
| **7** | | Lịch tập & Đặt lịch PT | `/member/workout/schedule` | Lịch tuần, `BookPtSessionModal`, Hủy lịch modal | [ ] | [ ] |
| **8** | | Quản lý Gói tập | `/member/packages/current` | Thông tin gói hiện tại, Nút gia hạn, Lịch sử hóa đơn | [ ] | [ ] |
| **9** | | Theo dõi Tiến độ tập | `/member/progress` | Biểu đồ cân nặng (`MemberWeightChart`), Form cập nhật số đo | [ ] | [ ] |
| **10** | | Đánh giá & Phản hồi | `/member/feedback` | Form đánh giá sao, Feedback history list, Badge trạng thái | [ ] | [ ] |
| **11** | | Check-in Hội viên | `/member/check-in` | Mã QR động của hội viên, Thông báo check-in | [ ] | [ ] |
| **12** | **Trainer** | Trainer Dashboard | `/trainer/dashboard` | Lịch dạy hôm nay, Danh sách học viên đang hoạt động | [ ] | [ ] |
| **13** | | Quản lý Học viên & Giáo án | `/trainer/students`, `/trainer/plans` | Bảng học viên, `PlanBuilderModal`, Tab filter bài tập | [ ] | [ ] |
| **14** | | Lịch dạy Huấn luyện viên | `/trainer/schedule` | Lịch dạy tuần, Modal xác nhận buổi tập, Slot rảnh/bận | [ ] | [ ] |
| **15** | **Staff** | Staff Dashboard | `/staff/dashboard` | Thống kê lượt check-in hôm nay, Hội viên sắp hết hạn | [ ] | [ ] |
| **16** | | Quầy Lễ Tân Check-in | `/staff/check-in` | Giao diện camera quét QR, Nhập mã thủ công, Toast thông báo | [ ] | [ ] |
| **17** | | Quản lý Gia hạn | `/staff/renewals` | Bảng hội viên cần gia hạn, Bộ lọc trạng thái, Nút liên hệ | [ ] | [ ] |
| **18** | **Owner** | Owner Dashboard | `/owner/dashboard` | Thẻ doanh thu tổng, Biểu đồ tăng trưởng, Cảnh báo thiết bị | [ ] | [ ] |
| **19** | | Báo cáo Doanh thu & Hiệu suất | `/owner/reports/revenue` | Biểu đồ Recharts (`Bar`, `Area`, `Line`), Tooltip hover, Bộ lọc ngày | [ ] | [ ] |
| **20** | | Quản lý Người dùng & RBAC | `/owner/users`, `/owner/rbac/groups` | Bảng phân quyền, Modal tạo nhóm quyền, Badge vai trò | [ ] | [ ] |
| **21** | | Lịch làm việc & Thiết bị | `/owner/staff/schedule`, `/equipment` | Lịch ca làm việc, Bảng bảo trì thiết bị | [ ] | [ ] |
| **22** | **LINE LIFF** | Giao diện Nhúng LINE | `/liff` | Header LINE, Safe area notch (iOS), Nút bấm touch target $\ge 44\text{px}$ | – | [ ] |
| **23** | **Dev Showcase** | Design System Showcase | `/dev/showcase` | **Nơi kiểm tra 100% primitives**: Buttons, Badges, Alerts, Chips, Modals | [ ] | [ ] |

---

## 3. Tiêu Chí Nghiệm Thu Thị Giác Cho Từng Phase Sau

- **Phase 3 (Tailwind v4 Upgrade)**: 0 pixel drift. Giữ nguyên 100% layout, viền, bóng, và font chữ.
- **Phase 4 (Semantic Tokens)**: Dark theme giữ nguyên mã màu 100%. Light theme (`data-theme="light"`) hiển thị sắc nét, không có chữ trắng trên nền sáng.
- **Phase 5 (CSS Migration)**: Sai lệch biên $\le 2\text{px}$ do chuẩn hóa thang đo Tailwind 4px.
- **Phase 6 (Semantic Props)**: Ma trận 6 Tones $\times$ 3 Emphases (`solid`, `subtle`, `outline`) đồng nhất 100%.
- **Phase 7 (Accessibility)**: Đạt WCAG AA contrast $\ge 4.5:1$, viền `focus-visible` xanh ngọc hiển thị khi bấm `Tab`.
- **Phase 8 (Final Lockdown)**: Đối chiếu toàn bộ 23 màn hình với ảnh baseline: Không có bất kỳ lỗi hiển thị hay thoái lui nào.
