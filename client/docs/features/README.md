# Feature Implementation Specs (`client/docs/features/`)

> **Vai trò:** Tầng tài liệu triển khai thực chiến siêu gọn (45–80 dòng/file) — cầu nối trực tiếp giữa 17 chuyên đề quy chuẩn ([`../README.md`](../README.md)) và mã nguồn nghiệp vụ trong `client/src/`.  
> **Phiên bản:** 1.0 (As-Built Living Docs)

---

## 1. Danh Mục Feature Specs Hiện Hành

| Phân hệ | Tài liệu Spec | Trọng tâm hợp đồng & rào chắn |
| :--- | :--- | :--- |
| **Template chuẩn** | [`TEMPLATE.md`](./TEMPLATE.md) | Khung 5 phần bắt buộc khi thêm spec phân hệ mới |
| **Auth, RBAC & LINE LIFF** | [`auth-rbac-liff.md`](./auth-rbac-liff.md) | Đăng nhập, OTP Reset Cookie, RBAC 5 vai trò & LIFF mock |
| **Booking PT & Schedule** | [`booking-schedule.md`](./booking-schedule.md) | Đặt lịch PT, lịch dạy HLV, `BigInt` ID & cache invalidation |
| **Subscription & Payment** | [`subscription-payment.md`](./subscription-payment.md) | Gói tập, hợp đồng hội viên, gia hạn, PII masking & thanh toán |

---

## 2. Quy Ước Vòng Đời (As-Built Living Docs)

1. **Khi nào bắt buộc tạo/cập nhật Feature Spec:** Khi xây mới hoặc thay đổi hợp đồng API của phân hệ có từ 2 endpoints trở lên hoặc có luồng UI đa bước.
2. **Nguyên tắc As-Built (Trung thực 100%):** Chỉ ghi lại endpoints, query keys, routes và hành vi **đang chạy thật** trong codebase — tuyệt đối không ghi ngôn ngữ kế hoạch tạm thời ("Task 1.1", "sẽ làm sau") hay bịa endpoint chưa có.
3. **Ngắn gọn, mật độ tín hiệu cao:** Giữ mỗi file trong khoảng 45–80 dòng, dùng đường dẫn tương đối (`../../src/...`) và đảm bảo pass `npm --prefix client run verify:docs`.
