# Danh mục Tính năng Sản phẩm — RoGym

> **Tài liệu Tổng quan Tính năng Nghiệp vụ & Sản phẩm (Product Feature Catalog)**
> *Phiên bản:* 1.0.0
> *Phạm vi:* Toàn bộ các tính năng người dùng và năng lực tự động hóa nền đã triển khai thực tế trong hệ thống RoGym (Web Application, LINE LIFF & LINE Official Account).

---

## Mục lục

1. [Tổng quan sản phẩm RoGym](#1-tổng-quan-sản-phẩm-rogym)
2. [Bảng ma trận tính năng theo vai trò](#2-bảng-ma-trận-tính-năng-theo-vai-trò)
3. [Khách vãng lai và Giới thiệu thương hiệu](#3-khách-vãng-lai-và-giới-thiệu-thương-hiệu)
4. [Hội viên (Cổng Web và Ứng dụng di động LINE LIFF)](#4-hội-viên-cổng-web-và-ứng-dụng-di-động-line-liff)
5. [Huấn luyện viên cá nhân (PT)](#5-huấn-luyện-viên-cá-nhân-pt)
6. [Nhân viên vận hành và Lễ tân](#6-nhân-viên-vận-hành-và-lễ-tân)
7. [Chủ phòng gym và Quản trị hệ thống](#7-chủ-phòng-gym-và-quản-trị-hệ-thống)
8. [Năng lực nền tảng, Tự động hóa và Tích hợp hệ sinh thái](#8-năng-lực-nền-tảng-tự-động-hóa-và-tích-hợp-hệ-sinh-thái)

---

## 1. Tổng quan sản phẩm RoGym

**RoGym** là nền tảng quản lý vận hành phòng gym và chăm sóc hội viên toàn diện, kết nối liền mạch giữa trải nghiệm tập luyện cá nhân hóa của hội viên với quy trình vận hành hàng ngày tại quầy lễ tân, công tác huấn luyện của huấn luyện viên cá nhân (PT) và hoạt động điều hành kinh doanh của chủ phòng gym.

### Giá trị cốt lõi của sản phẩm

- **Trải nghiệm hội viên xuyên suốt đa kênh:** Hội viên có thể sử dụng trực tiếp trên trình duyệt Web hoặc mở nhanh ngay trong ứng dụng **LINE (LINE LIFF)** với đăng nhập một chạm, nhận thông báo trực quan bằng thẻ **LINE Flex Message** cho lịch tập, check-in, giáo án, thực đơn dinh dưỡng và bản tin phòng gym.
- **Cá nhân hóa hành trình tập luyện và dinh dưỡng:** Kết hợp giữa tự đặt lịch PT theo khung giờ trống thực tế, giáo án tập luyện có đồng hồ bấm giờ trực tiếp, thực đơn dinh dưỡng theo ngày/tuần, nhật ký chỉ số hình thể và nhắn tin 1-1 thời gian thực với PT.
- **Chuẩn hóa vận hành tại quầy và cơ sở vật chất:** Số hóa hoàn toàn quy trình đăng ký hội viên, gia hạn gói tập, khuyến mãi, check-in bằng mã QR động hàng ngày, bảo trì thiết bị, chấm công theo ca và xử lý phản hồi có thời hạn cam kết (SLA).
- **Quản trị dựa trên dữ liệu và phân quyền linh hoạt:** Chủ phòng gym theo dõi doanh thu theo ngày, tỷ lệ gia hạn, hiệu suất nhân sự/PT, xuất danh sách giao dịch ra tệp Excel và tùy biến nhóm quyền linh hoạt (RBAC).
- **Hỗ trợ song ngữ Việt – Nhật:** Toàn bộ giao diện người dùng và hệ thống tin nhắn LINE tự động hỗ trợ đầy đủ Tiếng Việt và Tiếng Nhật, phù hợp cho cả phòng gym nội địa lẫn mô hình phục vụ khách hàng Nhật Bản.

### Sơ đồ hệ sinh thái vai trò và kênh tương tác

```mermaid
flowchart TD
    Guest(["Khách vãng lai"]) -->|"Tìm hiểu dịch vụ & đăng ký"| WebPublic["Cổng giới thiệu công khai (Web)"]
    Member(["Hội viên"]) -->|"Truy cập trình duyệt"| MemberWeb["Cổng Hội viên (Web)"]
    Member -->|"Đăng nhập 1 chạm trong LINE"| LineLiff["Ứng dụng di động (LINE LIFF)"]
    Member <-->|"Nhận thẻ thông báo & Rich Menu"| LineOA["LINE Official Account"]

    PT(["Huấn luyện viên cá nhân (PT)"]) -->|"Quản lý học viên, lịch dạy, giáo án & dinh dưỡng"| TrainerPortal["Cổng Huấn luyện viên (Web)"]
    Staff(["Nhân viên vận hành / Lễ tân"]) -->|"Check-in QR, đăng ký/gia hạn, thiết bị, phản hồi"| StaffPortal["Cổng Nhân viên (Web)"]
    Owner(["Chủ phòng gym"]) -->|"Báo cáo doanh thu, nhân sự, gói tập & RBAC"| OwnerPortal["Cổng Chủ phòng gym (Web)"]
    Owner -.->|"Chuyển nhanh 1 chạm"| StaffPortal

    MemberWeb <-->|"Chat 1-1 thời gian thực"| TrainerPortal
    LineLiff <-->|"Chat 1-1 & Thẻ tư vấn dinh dưỡng"| TrainerPortal
    Core["Nền tảng vận hành & Tự động hóa RoGym"] --> LineOA
    MemberWeb --- Core
    LineLiff --- Core
    TrainerPortal --- Core
    StaffPortal --- Core
    OwnerPortal --- Core
    Gate["Cổng kiểm soát ra vào (Thiết bị phần cứng)"] -->|"Check-in tự động"| Core
```

---

## 2. Bảng ma trận tính năng theo vai trò

| Phân hệ nghiệp vụ | Khách vãng lai | Hội viên (Web & LIFF) | Huấn luyện viên (PT) | Nhân viên / Lễ tân | Chủ phòng gym |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Trang giới thiệu dịch vụ, gói tập, đội ngũ PT & liên hệ | Có | Có | - | - | - |
| Đăng ký tài khoản trực tuyến & xác thực OTP email | Có | - | - | - | - |
| Đăng nhập 1 chạm bằng LINE LIFF & liên kết LINE | - | Có | - | - | - |
| Đăng ký gói tập, gia hạn, áp dụng ưu đãi & thanh toán | - | Tự thao tác | - | Hỗ trợ tại quầy | Hỗ trợ (qua chế độ Staff) |
| Giới thiệu bạn bè & nhận voucher ưu đãi tự động | - | Có | - | - | - |
| Check-in mã QR hằng ngày & lịch sử điểm danh | - | Tự quét QR | - | Phát QR & check-in thủ công | Xem & hỗ trợ |
| Tự chọn PT & xem đánh giá của hội viên khác | - | Có | Xem hồ sơ bản thân | - | Xem danh sách |
| Đặt lịch tập PT 1-1 & quản lý trạng thái buổi tập | - | Tự đặt / Tự hủy | Tạo / Sửa / Hoàn thành / Hủy | - | - |
| Giáo án tập luyện, thư viện bài tập & bấm giờ tập | - | Xem, tự tạo & bấm giờ tập | Tạo, gán & quản lý bài tập | - | - |
| Thực đơn dinh dưỡng & nhắc bữa ăn tự động | - | Xem thực đơn & nhận nhắc | Tạo, gán & gửi thẻ tư vấn | - | - |
| Theo dõi chỉ số hình thể (cân nặng, chiều cao, BMI) | - | Tự ghi nhận & xem biểu đồ | Ghi nhận & theo dõi học viên | - | - |
| Chat 1-1 thời gian thực (tin nhắn, ảnh, thẻ Flex) | - | Chat với PT phụ trách | Chat & gửi thẻ tư vấn học viên | - | - |
| Phản hồi, đánh giá 5 sao & xử lý theo SLA | - | Gửi & theo dõi phản hồi | Xem đánh giá nhận được | Tiếp nhận & phản hồi | Tiếp nhận & phản hồi |
| Quản lý phòng tập, thiết bị & lịch sử bảo trì | - | - | Chọn phòng khi tạo lịch | Quản lý phòng & bảo trì | Quản lý toàn diện danh mục |
| Quản lý chương trình khuyến mãi & bản tin (kèm gửi LINE) | - | Nhận & xem | - | Tạo, phát hành & quản lý | Tạo, phát hành & quản lý |
| Lịch trực ca & chấm công nhân sự | - | - | - | Xem lịch & chấm công ca | Phân ca toàn bộ nhân sự |
| Quản lý danh mục gói tập, nhân sự & phân quyền RBAC | - | - | - | - | Toàn quyền |
| Báo cáo doanh thu, hiệu suất nhân sự & xuất Excel hóa đơn | - | - | - | - | Toàn quyền |

*Lưu ý:* Trong hệ thống thực tế không tách riêng cổng Quản trị viên độc lập; **Chủ phòng gym** sở hữu toàn quyền quản trị cấu hình, phân quyền RBAC, báo cáo và có thể chuyển nhanh sang chế độ tác nghiệp của **Nhân viên** bất cứ lúc nào.

---

## 3. Khách vãng lai và Giới thiệu thương hiệu

Phân hệ công khai giúp phòng gym thu hút khách hàng tiềm năng, truyền tải rõ dịch vụ cốt lõi và chuyển đổi trực tiếp sang bước tạo tài khoản hội viên.

### 3.1. Bộ trang giới thiệu phòng gym

- **Trang chủ giới thiệu tổng quan:** Trình bày thông điệp thương hiệu, thanh điểm nổi bật của phòng tập, khu vực giới thiệu nhanh các chương trình tập, huấn luyện viên tiêu biểu, gói hội viên tham khảo và các nút kêu gọi đăng ký.
- **Trang Chương trình tập luyện:** Giới thiệu các nhóm chương trình tập tiêu biểu (như Powerlifting, HIIT, Yoga) kèm định hướng chuyển sang đăng ký hoặc liên hệ tư vấn.
- **Trang Đội ngũ Huấn luyện viên:** Giới thiệu hình ảnh, tiểu sử ngắn của các huấn luyện viên tiêu biểu kèm đường dẫn tới trải nghiệm chọn PT sau khi đăng ký.
- **Trang Bảng giá Gói tập:** Trình bày các hạng gói tập tham khảo (Cơ bản, Phổ biến, Cao cấp) giúp khách hàng hình dung nhanh quyền lợi trước khi đăng ký gói chính thức.
- **Trang Thông tin Liên hệ:** Hiển thị địa chỉ, đường dây nóng, email và khung giờ hoạt động của phòng gym (đi kèm biểu mẫu liên hệ minh họa trên giao diện).
- **Tùy chỉnh trực tiếp trên thanh điều hướng:** Cho phép khách vãng lai chuyển đổi ngôn ngữ (Tiếng Việt / Tiếng Nhật) và chế độ hiển thị Sáng/Tối ngay trước khi đăng nhập.

### 3.2. Đăng ký hội viên trực tuyến & Xác thực tài khoản

- **Biểu mẫu tự đăng ký:** Thu thập đầy đủ họ tên, email, số điện thoại (kiểm tra định dạng số Việt Nam), ngày sinh (kiểm tra độ tuổi hợp lệ từ 14 đến 120), địa chỉ tùy chọn, mã giới thiệu từ hội viên khác (nếu có) và mật khẩu.
- **Xác thực email bằng mã OTP 6 số:** Sau khi đăng ký, tài khoản ở trạng thái chờ xác thực và hệ thống gửi mã OTP 6 chữ số qua email. Người dùng nhập OTP để kích hoạt tài khoản hoặc yêu cầu gửi lại mã khi cần.
- **Điều hướng thông minh sau đăng ký:** Ngay khi kích hoạt và đăng nhập lần đầu, hệ thống tự động dẫn hội viên vào quy trình chọn gói tập và thanh toán để bắt đầu sử dụng đầy đủ tiện ích.

---

## 4. Hội viên (Cổng Web và Ứng dụng di động LINE LIFF)

Hội viên là trung tâm trải nghiệm của RoGym, được phục vụ đồng nhất trên trình duyệt Web lẫn ứng dụng di động nhúng trong **LINE (LINE LIFF)**. Khi chưa có gói tập đang hoạt động, hội viên vẫn có thể quản lý hồ sơ, tài khoản thanh toán, mua gói tập và đọc bản tin phòng gym; ngay khi kích hoạt gói tập, toàn bộ tính năng tập luyện, check-in, dinh dưỡng và tương tác PT được mở khóa.

### Sơ đồ hành trình Hội viên

```mermaid
flowchart LR
    A(["Đăng ký / Đăng nhập LINE LIFF"]) --> B["Chọn gói tập & PT (nếu có)"]
    B --> C["Áp dụng ưu đãi & Ghi nhận thanh toán"]
    C --> D["Kích hoạt gói tập & Mở khóa tiện ích"]
    D --> E["Quét QR Check-in tại phòng tập"]
    D --> F["Đặt lịch PT 1-1 & Chat thời gian thực"]
    D --> G["Tập theo giáo án & Bấm giờ trực tiếp"]
    D --> H["Theo dõi thực đơn dinh dưỡng & Chỉ số BMI"]
    E & F & G & H --> I["Nhận nhắc nhở tự động qua Web & LINE"]
    I --> J["Gia hạn gói tập & Giới thiệu bạn bè nhận thưởng"]
```

### 4.1. Đăng nhập, Bảo mật tài khoản & Kết nối LINE

- **Đăng nhập bằng Email và Mật khẩu:** Tự động nhận diện trạng thái tài khoản (chưa xác thực email sẽ chuyển sang bước nhập OTP; tài khoản bị khóa sẽ thông báo rõ ràng) và điều hướng thông minh dựa trên tình trạng gói tập (vào Bảng điều khiển nếu gói còn hiệu lực, vào bước Thanh toán nếu đang có đơn chờ thanh toán, hoặc vào bước Chọn gói tập nếu chưa có gói).
- **Khôi phục mật khẩu qua OTP 6 số:** Quy trình 3 bước an toàn: yêu cầu gửi mã OTP về email, xác thực OTP (có bộ đếm thời gian gửi lại và giới hạn số lần thử) và đặt mật khẩu mới.
- **Đăng nhập một chạm qua LINE LIFF:** Dành riêng cho vai trò Hội viên. Khi mở ứng dụng từ LINE, hệ thống tự động nhận diện ngôn ngữ ứng dụng LINE (Việt/Nhật), tự động liên kết với tài khoản hội viên sẵn có theo email hoặc tự tạo tài khoản hội viên mới kèm ảnh đại diện LINE.
- **Liên kết / Gỡ liên kết tài khoản LINE:** Hội viên đăng ký bằng email có thể chủ động liên kết hoặc gỡ liên kết tài khoản LINE trong trang Hồ sơ cá nhân để nhận thông báo LINE tự động.

### 4.2. Bảng điều khiển cá nhân

- **Thẻ trạng thái gói tập:** Hiển thị tên gói hiện tại, tiến độ sử dụng, ngày hết hạn và số ngày còn lại.
- **Thống kê nhanh hằng tháng:** Tổng số buổi check-in trong tháng và tóm tắt chỉ số hình thể mới nhất.
- **Khối Ưu đãi & Giới thiệu bạn bè:** Xem nhanh mã giới thiệu cá nhân và các ưu đãi khả dụng.
- **Bản tin phòng gym mới nhất:** Hiển thị các bài viết, thông báo và sự kiện nổi bật từ phòng gym.
- **Lịch tập, Giáo án & Phản hồi:** Lối tắt theo dõi buổi tập PT sắp tới, giáo án đang áp dụng và trạng thái các phản hồi đã gửi.
- **Thẻ Huấn luyện viên cá nhân (PT):** Hiển thị PT đang phụ trách cùng nút mở nhanh khung Chat 1-1, chọn hoặc thay đổi PT.

### 4.3. Đăng ký, Quản lý, Gia hạn gói tập & Chương trình giới thiệu

- **Mua gói tập mới:** Xem danh sách gói tập đang mở bán kèm quyền lợi chi tiết; với gói có kèm PT, hội viên chọn PT phụ trách ngay trong quy trình đăng ký.
- **Thanh toán & Áp dụng khuyến mãi:** Hiển thị tóm tắt đơn hàng, khoảng thời gian hiệu lực, ô nhập mã khuyến mãi 6 ký tự và xem trước tự động mức giảm giá tốt nhất (khuyến mãi theo thời gian, ưu đãi giới thiệu 50% cho lần thanh toán đầu tiên, hoặc mã voucher giảm 100%). Hỗ trợ chọn 3 phương thức thanh toán (**Tiền mặt**, **Thẻ ngân hàng**, **Ví điện tử**).
- **Quản lý tài khoản thanh toán đã lưu:** Thêm, xóa và đặt mặc định thông tin tài khoản thẻ ngân hàng hoặc ví điện tử để điền nhanh trong các lần thanh toán sau.
- **Quản lý gói tập hiện tại:** Xem chi tiết quyền lợi gói đang dùng, thanh tiến độ ngày sử dụng, tham khảo các gói khác của phòng gym, thực hiện **Gia hạn gói hiện tại** (xem trước ngày hết hạn mới trước khi thanh toán) hoặc **Hủy gói tập**.
- **Lịch sử gói tập & Thanh toán:** Tra cứu phân trang riêng biệt cho lịch sử các gói đã đăng ký và lịch sử giao dịch thanh toán, hỗ trợ lọc theo phương thức thanh toán, trạng thái và sắp xếp theo ngày.
- **Chương trình Giới thiệu bạn bè:** Mỗi hội viên sở hữu mã hội viên cá nhân đóng vai trò mã giới thiệu (có nút sao chép nhanh). Khi bạn mới đăng ký bằng mã này, bạn mới được **giảm 50% ở lần thanh toán gói đầu tiên**; ngay khi bạn mới thanh toán thành công, người giới thiệu **tự động nhận 01 mã ưu đãi giảm 100%** (dùng 1 lần) hiển thị ngay trong mục Ưu đãi cá nhân.

### 4.4. Tự chọn Huấn luyện viên cá nhân (PT) & Đặt lịch tập 1-1

- **Khám phá và chọn PT:** Tìm kiếm và sắp xếp danh sách PT theo điểm đánh giá trung bình, số lượt đánh giá hoặc tên; mở cửa sổ xem chi tiết đánh giá từ hội viên khác gồm biểu đồ phân bố 1–5 sao và các thẻ nhận xét nổi bật. Hội viên sở hữu gói kèm PT có thể tự chọn hoặc thay đổi PT phụ trách.
- **Tự đặt lịch tập PT 1-1:**
  - Chọn ngày trong vòng **7 ngày tới** và xem trực quan **15 khung giờ mỗi ngày (06:00 – 21:00)** với trạng thái trống hoặc bận (quá giờ, PT bận, hội viên trùng lịch).
  - Gắn buổi tập với một ngày tập chưa hoàn thành trong giáo án do PT giao.
  - Hệ thống tự động chọn phòng tập còn trống, tạo buổi tập kéo dài **60 phút**, áp dụng giới hạn tối đa **3 buổi tập sắp tới** cùng lúc và tự động thông báo đồng thời tới PT.
- **Quản lý & Hủy lịch tập:** Xem lịch dạng lịch tháng kết hợp danh sách buổi tập sắp tới và đã qua; hỗ trợ tự hủy lịch đã đặt trước giờ tập tối thiểu **2 tiếng**.

### 4.5. Giáo án tập luyện, Thư viện bài tập & Tập luyện trực tiếp

- **Quản lý Giáo án của tôi:** Phân tách rõ giữa **Giáo án do PT giao** (chỉ đọc, đồng bộ trực tiếp từ PT) và **Giáo án tự xây dựng** (có thể tạo mới, chỉnh sửa, áp dụng làm giáo án chính, lưu trữ hoặc xóa).
- **Trình xây dựng Giáo án cá nhân:** Thiết lập tên, mục tiêu hoặc chọn từ mẫu gợi ý; thêm các ngày tập và chọn bài tập từ thư viện với thông số mục tiêu (số hiệp, số lần lặp, mức tạ, thời lượng, thời gian nghỉ).
- **Thư viện bài tập tra cứu:** Tìm kiếm và lọc bài tập theo bộ phận cơ thể, nhóm cơ mục tiêu và dụng cụ tập, xem chi tiết hướng dẫn bài tập và đưa nhanh vào trình tạo giáo án.
- **Chế độ Tập luyện trực tiếp (Live Workout Timer & Focus Mode):**
  - Chọn một ngày tập trong giáo án đang dùng và tùy chỉnh nhanh mức tạ, số hiệp, số lần lặp hoặc thời gian nghỉ cho buổi tập hôm nay.
  - Bấm giờ tập luyện và đếm ngược thời gian nghỉ theo thời gian thực, tự động lưu trạng thái buổi tập đang chạy để không mất dữ liệu giữa chừng.
  - Chế độ tập trung toàn màn hình hỗ trợ bỏ qua giờ nghỉ và hiển thị thông báo chúc mừng khi hoàn tất.
  - Trên điện thoại, nút trung tâm của thanh điều hướng đáy tự động biến thành nút **Phát / Tạm dừng / Lưu buổi tập** tiện thao tác một tay.
- **Ghi nhận Nhật ký tập thủ công & Lịch sử tập luyện:** Cho phép nhập nhanh kết quả thực tế (số lần, mức tạ, đánh dấu hoàn thành từng hiệp) cho buổi tập; xem thống kê KPI (tổng số buổi, số buổi tháng này, bài tập thực hiện nhiều nhất, tổng số hiệp) và danh sách lịch sử tập luyện lọc theo tháng.

### 4.6. Thực đơn dinh dưỡng, Theo dõi hình thể & Chat 1-1 với PT

- **Thực đơn dinh dưỡng cá nhân:** Hiển thị chế độ dinh dưỡng đang áp dụng do PT gán, gồm các chỉ tiêu mục tiêu (**Kcal, Protein, Carbs, Chất béo, lượng nước**), chi tiết thực đơn theo chế độ Hằng ngày hoặc theo 7 ngày trong tuần (Thứ 2 – Chủ nhật) với đầy đủ định lượng từng món ăn. Khi chưa có thực đơn, giao diện gợi ý lối tắt nhắn tin cho PT, chọn PT hoặc nâng cấp gói kèm PT.
- **Chat 1-1 thời gian thực với PT:**
  - Nhắn tin trực tiếp với PT phụ trách hiện tại kèm chỉ báo đang nhập, trạng thái đã xem, gửi hình ảnh, chọn biểu tượng cảm xúc, âm báo tin nhắn mới, thử gửi lại khi mất mạng và thu hồi tin nhắn đã gửi.
  - Hiển thị trực quan các **thẻ thông tin (Flex Card)** ngay trong dòng chat khi PT tạo/cập nhật/hoàn thành lịch tập, gán giáo án tập luyện, gán thực đơn hoặc gửi tư vấn dinh dưỡng.
  - Ngăn kéo **Lịch sử hội thoại đã lưu trữ** cho phép xem lại các cuộc trò chuyện cũ (chỉ đọc) nếu hội viên từng đổi PT.
- **Theo dõi tiến độ hình thể:** Xem tỷ lệ hoàn thành giáo án hiện tại, các chỉ số cơ thể chính, biểu đồ xu hướng cân nặng (lọc theo 1 tháng, 3 tháng, 6 tháng hoặc toàn bộ), lịch sử đo chi tiết và biểu mẫu tự cập nhật cân nặng, chiều cao (tự động tính chỉ số BMI).

### 4.7. Check-in QR, Phản hồi dịch vụ, Bản tin & Hồ sơ cá nhân

- **Tự Check-in bằng mã QR:** Mở camera trực tiếp trên điện thoại/trình duyệt để quét mã QR hằng ngày tại quầy lễ tân. Hệ thống xác thực mã QR hợp lệ trong ngày, kiểm tra hiệu lực gói tập, ngăn chặn quét trùng trong cùng một ngày và hiển thị thẻ xác nhận thành công.
- **Lịch sử điểm danh:** Xem tổng hợp các ngày đã tập trên lịch tháng và danh sách chi tiết lọc theo khoảng thời gian.
- **Gửi và theo dõi Phản hồi / Đánh giá:**
  - Gửi đánh giá 5 sao theo từng đối tượng: **Nhân viên / PT**, **Cơ sở vật chất / Phòng tập & Thiết bị** hoặc **Dịch vụ chung**.
  - Chọn nhanh thẻ nhận xét (tích cực hoặc cần cải thiện tùy mức sao), nhập nội dung chi tiết, đính kèm tối đa **3 hình ảnh** và tùy chọn **Ẩn danh** khi đánh giá PT.
  - Theo dõi trạng thái tiếp nhận, xem câu trả lời chính thức từ phòng gym, phóng to ảnh đã gửi hoặc xóa phản hồi.
- **Đọc Bản tin phòng gym:** Tìm kiếm và lọc bài viết theo chuyên mục (Khuyến mãi, Thông báo phòng gym, Tin tức thể hình, Tập luyện & Dinh dưỡng, Sự kiện), xem chi tiết bài viết có ảnh bìa và nội dung định dạng đầy đủ.
- **Hồ sơ cá nhân:** Cập nhật họ tên, ngày sinh, số điện thoại, địa chỉ; đổi mật khẩu; quản lý kết nối LINE; thiết lập giao diện Sáng/Tối và đăng xuất an toàn.

---

## 5. Huấn luyện viên cá nhân (PT)

Cổng Huấn luyện viên cung cấp không gian làm việc tập trung giúp PT quản lý toàn bộ vòng đời huấn luyện học viên, từ lên lịch dạy, xây dựng giáo án tập luyện và thực đơn dinh dưỡng đến chăm sóc trực tiếp qua Chat và LINE.

### Sơ đồ luồng Đặt lịch PT & Đồng bộ Thông báo Đa kênh

```mermaid
sequenceDiagram
    participant M as "Hội viên (Web / LINE LIFF)"
    participant S as "Hệ thống RoGym"
    participant T as "Huấn luyện viên (PT)"
    participant L as "LINE Official Account"

    M->>S: "Xem khung giờ trống PT (06:00-21:00) & Đặt buổi tập gắn ngày giáo án"
    S->>S: "Kiểm tra gói PT, hạn mức 3 buổi, trùng lịch & tự chọn phòng trống"
    S-->>M: "Xác nhận lịch tập trên Web & Chuông thông báo"
    S-->>T: "Thông báo lịch dạy mới trên Cổng PT"
    S-->>M: "Gửi thẻ lịch tập trong khung Chat 1-1"
    S-->>L: "Đẩy thẻ LINE Flex xác nhận lịch tập"

    Note over S,L: "Tự động nhắc trước 30 phút & đúng giờ bắt đầu"
    S-->>L: "Đẩy thẻ nhắc giờ tập qua LINE"

    T->>S: "Bắt đầu & xác nhận hoàn thành buổi tập"
    S-->>M: "Cập nhật tiến độ & gửi thẻ hoàn thành qua Chat + LINE"
```

### 5.1. Bảng điều khiển PT

- **4 chỉ số vận hành cốt lõi:** Tổng số học viên đang phụ trách, số buổi dạy trong ngày hôm nay, số buổi đã hoàn thành trong tháng và thông tin buổi tập tiếp theo.
- **Quản lý nhanh buổi dạy trong ngày:** Xem danh sách buổi tập hôm nay, mở chi tiết buổi tập, thao tác nhanh chuyển sang **Đang diễn ra** hoặc **Hoàn thành**.
- **Lịch sắp tới & Cảnh báo giữ chân học viên:** Nhóm các buổi tập sắp diễn ra theo ngày và hiển thị danh sách học viên sắp hết hạn gói tập để PT chủ động trao đổi nhắc gia hạn.

### 5.2. Quản lý Học viên & Chỉ số hình thể

- **Danh sách học viên phụ trách:** Tìm kiếm và lọc học viên theo trạng thái hoạt động.
- **Hồ sơ học viên 360 độ (4 phân vùng):**
  - **Tổng quan:** Thông tin cá nhân, tình trạng gói tập hiện tại và biểu đồ xu hướng cân nặng/BMI.
  - **Buổi tập:** Lịch sử và danh sách các buổi tập PT của học viên.
  - **Giáo án tập luyện:** Xem giáo án đang áp dụng, gán giáo án mới hoặc gỡ giáo án.
  - **Thực đơn dinh dưỡng:** Xem thực đơn đang áp dụng, gán thực đơn mới hoặc gỡ thực đơn.
- **Ghi nhận tiến độ hình thể:** Nhập cân nặng, chiều cao (tự động tính chỉ số BMI), mục tiêu và ghi chú theo ngày cho học viên; xem bảng lịch sử đo và xóa bản ghi sai sót do mình tạo.

### 5.3. Lịch dạy & Quản lý Buổi tập PT

- **Lịch trực quan đa chế độ:** Xem lịch dạy theo **Ngày**, **Tuần**, **Tháng** kết hợp danh sách lọc chi tiết.
- **Tạo & điều chỉnh buổi tập:** Chọn học viên, liên kết giáo án và ngày tập tương ứng, chọn phòng tập theo sức chứa, chọn ngày và khung giờ còn trống.
- **Điều phối trạng thái buổi tập:** Đổi giờ/phòng tập, bắt đầu buổi tập, xác nhận hoàn thành hoặc hủy lịch kèm lý do. Mọi thay đổi đều tự động đồng bộ thông báo tới học viên qua chuông thông báo, khung Chat 1-1 và thẻ LINE Flex.

### 5.4. Xây dựng Giáo án tập luyện, Thực đơn dinh dưỡng & Thư viện bài tập

- **Quản lý & Biên soạn Giáo án tập luyện:**
  - Tạo giáo án đa tuần, thêm/sửa/xóa từng tuần và ngày tập, gán bài tập kèm thông số mục tiêu (số hiệp, số lần lặp, mức tạ, thời lượng, thời gian nghỉ, ghi chú kỹ thuật).
  - Quản lý vòng đời giáo án (đang hoạt động / lưu trữ), theo dõi danh sách học viên đang áp dụng và gán/gỡ hàng loạt. Khi gán giáo án, hệ thống tự động gửi thẻ thông báo tới học viên qua ứng dụng, khung Chat và LINE.
- **Quản lý & Biên soạn Thực đơn dinh dưỡng:**
  - Tạo thực đơn theo chế độ **Hằng ngày** hoặc **Theo tuần (7 ngày)** với chỉ tiêu Kcal, Protein, Carbs, Chất béo và nước uống.
  - Biên soạn chi tiết 6 khung bữa ăn (**Bữa sáng, Bữa phụ, Bữa trưa, Trước tập, Sau tập, Bữa tối**) cùng danh sách thực phẩm và định lượng cụ thể.
  - Hỗ trợ **Sao chép thực đơn giữa các ngày trong tuần**, **Nhân bản thực đơn** đã kích hoạt/lưu trữ thành bản nháp mới để chỉnh sửa nhanh, kích hoạt và gán cho học viên (tự động thay thế thực đơn cũ đang dùng).
- **Quản lý Thư viện bài tập:** Tìm kiếm, lọc, thêm mới và cập nhật thông tin bài tập dùng chung.

### 5.5. Chat 1-1 & Công cụ Tư vấn Dinh dưỡng trực tiếp

- **Quản lý hội thoại học viên:** Bố cục chia hai cột gồm danh sách học viên có thể tìm kiếm theo tên/mã học viên kèm số tin nhắn chưa đọc, và khung chat thời gian thực (tin nhắn văn bản, hình ảnh, biểu tượng cảm xúc, trạng thái đang nhập/đã xem, thu hồi tin nhắn).
- **Tư vấn dinh dưỡng trực tiếp trong khung Chat:** Mở nhanh bảng tư vấn để xem ngay cân nặng, BMI, mục tiêu và thực đơn hiện tại của học viên, sau đó gửi **thẻ tư vấn trực quan** (tùy chọn ngôn ngữ Tiếng Việt hoặc Tiếng Nhật) theo **3 chế độ**:
  1. **Gửi lời khuyên dinh dưỡng tùy chỉnh** kèm chỉ tiêu Kcal và dinh dưỡng đa lượng (Macro).
  2. **Chia sẻ hoặc gán trực tiếp thực đơn dinh dưỡng** cho học viên.
  3. **Gửi gợi ý một bữa ăn cụ thể** ngay trong ngày.
  Mỗi thẻ tư vấn được đẩy đồng thời vào **khung Chat 1-1**, **Chuông thông báo** và **tin nhắn LINE** của học viên.

### 5.6. Hồ sơ chuyên môn PT

- Cập nhật thông tin cá nhân, chuyên môn huấn luyện, số năm kinh nghiệm và phần giới thiệu bản thân.
- Tải lên hoặc gỡ ảnh đại diện và **xem trước trực tiếp thẻ hồ sơ PT** đúng như giao diện hội viên nhìn thấy khi chọn huấn luyện viên.
- Đổi mật khẩu và tùy chỉnh giao diện Sáng/Tối.

---

## 6. Nhân viên vận hành và Lễ tân

Cổng Nhân viên tập trung tối ưu tốc độ tác nghiệp tại quầy lễ tân, kiểm soát ra vào, bảo trì cơ sở vật chất, chăm sóc khách hàng và quản lý nội dung truyền thông.

### 6.1. Bảng điều khiển lễ tân

- **Chỉ số vận hành nhanh:** Tổng số hội viên, lượt check-in trong ngày và số lượng phản hồi đang chờ xử lý.
- **Chấm công ca trực ngay tại trang chủ:** Thực hiện chấm công vào ca / ra ca thuận tiện ngay khi bắt đầu hoặc kết thúc buổi làm việc.
- **Luồng sự kiện trực tiếp:** Theo dõi danh sách hội viên vừa check-in trong ngày và hàng đợi phản hồi cần tiếp nhận.

### 6.2. Quản lý Hội viên, Đăng ký & Gia hạn tại quầy

- **Tra cứu danh bạ hội viên:** Tìm kiếm và lọc hội viên theo trạng thái tài khoản và tình trạng gói tập; xem chi tiết hồ sơ, PT phụ trách, gói tập đang dùng và lịch sử đăng ký.
- **Quy trình Đăng ký hội viên mới tại quầy (3 bước):**
  1. Nhập thông tin cá nhân hội viên và mã giới thiệu (nếu có).
  2. Chọn gói tập phù hợp.
  3. Áp dụng mã khuyến mãi/ưu đãi, chọn phương thức thanh toán (Tiền mặt, Thẻ ngân hàng, Ví điện tử) kèm mã tham chiếu giao dịch và kích hoạt ngay tài khoản cùng gói tập.
- **Quy trình Gia hạn & Đăng ký gói tiếp theo tại quầy:** Tra cứu nhanh hội viên, xem tình trạng gói hiện tại, chọn gia hạn gói đang dùng hoặc mua gói mới (kèm chọn PT nếu gói bao gồm PT), hoàn tất thanh toán và hiển thị màn hình xác nhận.

### 6.3. Quầy Check-in & Hệ thống mã QR hằng ngày

- **Hiển thị mã QR động hằng ngày:** Tự động sinh mã QR check-in riêng cho từng ngày (có cơ chế xác thực chống giả mạo), hiển thị đồng hồ đếm ngược thời gian hiệu lực và nút làm mới để đặt tại quầy cho hội viên tự quét.
- **Check-in thủ công & Check-out:** Nhập mã hội viên để kiểm tra hiệu lực gói tập và ghi nhận check-in ngay tại quầy; ghi nhận giờ ra (check-out) khi cần.
- **Theo dõi tức thời:** Hiển thị thẻ kết quả lượt check-in gần nhất và danh sách toàn bộ lượt vào/ra trong ngày.

### 6.4. Quản lý Phòng tập, Thiết bị & Quy trình Bảo trì

- **Quản lý Phòng tập:** Xem danh sách phòng tập (mã phòng, loại phòng, sức chứa, mô tả), tạo mới hoặc chỉnh sửa thông tin phòng và chuyển nhanh sang danh sách thiết bị trong phòng đó.
- **Quản lý Thiết bị & Bảo trì:**
  - Tìm kiếm, lọc thiết bị theo phòng tập và trạng thái (**Đang hoạt động, Hỏng, Đang sửa chữa, Ngừng sử dụng**).
  - Xem chi tiết thiết bị kèm toàn bộ lịch sử bảo trì.
  - Vận hành đầy đủ vòng đời sự cố: **Báo hỏng thiết bị** (tự động chuyển trạng thái sang Hỏng) -> **Bắt đầu sửa chữa** -> **Hoàn tất sửa chữa** (khôi phục trạng thái Đang hoạt động) hoặc **Ngừng sử dụng** nếu không thể khắc phục.

### 6.5. Tiếp nhận & Xử lý Phản hồi khách hàng (SLA)

- **Lọc và ưu tiên xử lý:** Lọc phản hồi theo trạng thái (Mới mở, Đang xử lý, Đã giải quyết, Từ chối), loại phản hồi và số sao đánh giá.
- **Tự động phân mức nghiêm trọng và thời hạn SLA:**
  - Đánh giá **4–5 sao:** Tự động ghi nhận mức độ thấp và hoàn tất.
  - Đánh giá **3 sao:** Mức độ trung bình, thời hạn xử lý cam kết **3 ngày**.
  - Đánh giá **1–2 sao:** Mức độ cao, thời hạn xử lý cam kết **1 ngày**.
- **Xem chi tiết & Phản hồi chính thức:** Xem nội dung, phóng to hình ảnh hội viên đính kèm, cập nhật trạng thái xử lý và gửi nội dung giải đáp. Khi chuyển sang Đã giải quyết hoặc Từ chối, hệ thống tự động gửi thông báo tới hội viên qua ứng dụng và LINE.

### 6.6. Quản lý Khuyến mãi & Bản tin phòng gym

- **Quản lý Chương trình khuyến mãi:**
  - Tạo, chỉnh sửa, bật/tắt trạng thái và xóa 2 loại chương trình: **Khuyến mãi theo thời gian** (giảm theo % hoặc số tiền cố định cho toàn bộ hoặc từng gói tập) và **Mã ưu đãi 6 ký tự** (tự sinh hoặc tự nhập, giới hạn số lượt dùng, có thể cấp riêng cho một hội viên cụ thể).
  - Lọc theo loại chương trình, nguồn tạo (tạo thủ công hay tự động phát thưởng giới thiệu) và trạng thái; sao chép nhanh mã ưu đãi; tự động khóa chỉnh sửa các trường nhạy cảm khi chương trình đã phát sinh lượt sử dụng.
- **Quản lý Bản tin & Phát hành thông báo LINE:**
  - Biên soạn bài viết với trình soạn thảo định dạng văn bản có chế độ xem trước trực tiếp, tải lên ảnh bìa hoặc dùng đường dẫn ảnh, phân loại theo 5 chuyên mục và **Ghim bài viết nổi bật**.
  - Quản lý trạng thái (**Bản nháp, Đã xuất bản, Lưu trữ**). Ngay khi bài viết được xuất bản lần đầu, hệ thống tự động đẩy thông báo trong ứng dụng và gửi **thẻ LINE Flex hàng loạt** tới toàn bộ hội viên đang kết nối LINE; hỗ trợ nút gửi lại thông báo LINE có thời gian chờ chống gửi trùng.

### 6.7. Lịch trực ca & Chấm công cá nhân

- Xem lịch ca trực được phân công theo giao diện lịch tháng.
- Chấm công vào ca và ra ca hằng ngày (tự động xử lý tránh ghi nhận lệch sang ngày hôm sau nếu quên check-out).
- Xem lịch sử chấm công cá nhân trên lịch tháng và quản lý thông tin tài khoản, đổi mật khẩu.

---

## 7. Chủ phòng gym và Quản trị hệ thống

Cổng Chủ phòng gym mang lại góc nhìn điều hành tổng thể về doanh thu, giữ chân hội viên, hiệu suất đội ngũ, tài sản phòng tập và kiểm soát phân quyền toàn hệ thống.

### 7.1. Bảng điều khiển điều hành & Chuyển chế độ linh hoạt

- **Tổng quan sức khỏe phòng gym:** Các thẻ chỉ số tổng hội viên, gói tập đang hoạt động, phản hồi đang mở và cảnh báo số lượng thiết bị đang hỏng hoặc bảo trì, kèm lối tắt truy cập nhanh báo cáo doanh thu.
- **Chuyển đổi chế độ 1 chạm:** Thanh điều hướng tích hợp nút chuyển nhanh giữa **Chế độ Chủ phòng gym** và **Chế độ Vận hành Nhân viên**, giúp chủ phòng gym trực tiếp hỗ trợ check-in, đăng ký/gia hạn tại quầy hoặc quản lý phòng tập khi cần.

### 7.2. Quản lý Người dùng, Nhân sự & Phân ca làm việc

- **Danh bạ tổng hợp Người dùng:** Xem song song danh sách Hội viên và Nhân sự với bộ lọc theo trạng thái tài khoản, gói tập hoặc vị trí công việc.
- **Quản lý Hồ sơ Nhân sự:** Tạo tài khoản nhân viên/PT mới, chỉnh sửa thông tin, theo dõi vị trí, trạng thái hoạt động, lịch làm việc sắp tới và khóa hoặc chấm dứt tài khoản nhân sự.
- **Xếp lịch trực ca theo tháng:** Lịch phân ca đa nhân viên trực quan cho phép chủ phòng gym thêm hoặc gỡ các ca làm việc (**Ca Sáng, Ca Chiều, Ca Tối**) cho từng nhân viên vận hành.

### 7.3. Quản trị Danh mục Gói tập, Thiết bị & Nội dung

- **Quản lý Gói tập hội viên:** Tạo mới, chỉnh sửa, lọc theo trạng thái và ngừng kinh doanh/xóa gói tập. Hệ thống tích hợp quy tắc bảo vệ dữ liệu nghiệp vụ: không cho phép thay đổi giá, thời hạn hoặc xóa những gói tập đang có hội viên sử dụng hoặc chờ thanh toán.
- **Quản lý Danh mục Thiết bị:** Toàn quyền thêm mới thiết bị, gán vào phòng tập, cập nhật thông số, theo dõi danh sách thiết bị sắp hết hạn bảo hành (trong vòng 30 ngày) và xóa/thanh lý thiết bị.
- **Quản lý Khuyến mãi, Bản tin & Phản hồi:** Sử dụng đồng bộ toàn bộ công cụ quản trị khuyến mãi, bản tin (kèm gửi LINE) và xử lý phản hồi tương tự cổng Nhân viên.

### 7.4. Báo cáo Doanh thu, Hiệu suất Nhân sự & Xuất hóa đơn Excel

- **Báo cáo Doanh thu & Tăng trưởng:**
  - Lọc linh hoạt theo **Tuần, Tháng, Quý hoặc khoảng ngày tùy chọn** và lọc theo từng phương thức thanh toán.
  - Hiển thị các chỉ số kinh doanh cốt lõi: **Tổng doanh thu**, **tỷ lệ tăng trưởng so với kỳ trước**, số ngày phát sinh giao dịch, lượng **hội viên đăng ký mới**, số lượt **gia hạn / tỷ lệ gia hạn và rời bỏ**.
  - **Biểu đồ nhiệt doanh thu từng ngày** (có chú giải chi tiết khi di chuột) và bảng **Xếp hạng các gói tập được đăng ký nhiều nhất**.
- **Báo cáo Hiệu suất Nhân viên & PT:**
  - Lọc theo Tháng, Quý hoặc khoảng thời gian tùy chọn, trực quan hóa bằng biểu đồ tròn cho từng nhân sự kèm cửa sổ xem chi tiết.
  - Đối với **Nhân viên vận hành:** So sánh tổng giờ chấm công thực tế với tổng giờ ca được phân công (tỷ lệ hoàn thành hiệu suất) kèm thống kê điểm đánh giá và mức độ phản hồi từ hội viên.
  - Đối với **Huấn luyện viên (PT):** Thống kê số lượng buổi tập đã hoàn thành kèm điểm đánh giá trung bình và mức độ phản hồi từ học viên.
- **Quản lý Lịch sử Giao dịch & Xuất Excel:**
  - Bảng tra cứu toàn bộ giao dịch thanh toán có lọc, sắp xếp và phân trang, đi kèm chỉ số tổng hợp.
  - Xem chi tiết từng hóa đơn giao dịch bao gồm gói tập, giá gốc, loại ưu đãi/mã khuyến mãi đã khấu trừ, số tiền thực thu và nhân viên thực hiện.
  - **Xuất tệp Excel (`.xls`)** danh sách giao dịch phục vụ đối soát kế toán và lưu trữ báo cáo.

### 7.5. Quản trị Phân quyền động (RBAC)

- **Quản lý Nhóm quyền:** Tạo nhóm quyền tùy chỉnh bên cạnh các nhóm mặc định hệ thống, chỉnh sửa, xóa nhóm và gán nhóm quyền cho người dùng.
- **Ma trận phân quyền trực quan:** Bật/tắt chi tiết từng quyền hạn được phân nhóm rõ ràng theo từng phân hệ nghiệp vụ.
- **Danh mục quyền toàn hệ thống:** Trang tra cứu và lọc toàn bộ quyền hạn hiện có để kiểm soát minh bạch phạm vi truy cập của từng vị trí.

---

## 8. Năng lực nền tảng, Tự động hóa và Tích hợp hệ sinh thái

Bên cạnh các màn hình tương tác trực tiếp, RoGym vận hành nhiều cơ chế tự động hóa và tích hợp nền giúp giảm tải thao tác thủ công và nâng cao mức độ gắn kết của hội viên.

### 8.1. Hệ sinh thái LINE Official Account & Kịch bản Thông báo tự động

Hệ thống kết nối hai chiều với LINE Official Account (hỗ trợ song ngữ **Tiếng Việt** và **Tiếng Nhật**):

- **Sự kiện theo dõi (Follow):** Tự động gửi thẻ chào mừng (Welcome Flex) và gắn **Rich Menu** để hội viên mở nhanh các tiện ích LIFF ngay trong khung chat LINE.
- **Sự kiện hủy theo dõi (Unfollow):** Tự động gỡ liên kết tài khoản LINE để đảm bảo quyền riêng tư và dữ liệu sạch.
- **Tin nhắn trực tiếp:** Tự động phản hồi thẻ hướng dẫn và đường dẫn mở ứng dụng hội viên khi người dùng nhắn tin trực tiếp vào Official Account.

**Danh mục các kịch bản tự động đẩy thẻ thông báo LINE Flex:**

| Nhóm sự kiện | Kịch bản kích hoạt thực tế | Kênh nhận đồng thời |
| :--- | :--- | :--- |
| **Lịch tập PT** | Tạo lịch, cập nhật lịch, hủy lịch hoặc hoàn thành buổi tập | Chuông thông báo, Chat 1-1, LINE Flex |
| **Nhắc lịch tập tự động** | Trước giờ tập **30 phút** và ngay khi **đến giờ bắt đầu** | Chuông thông báo, LINE Flex |
| **Điểm danh phòng tập** | Khi hội viên quét mã QR check-in hoặc được lễ tân check-in thủ công | Chuông thông báo (Hội viên & PT), LINE Flex |
| **Gói tập sắp hết hạn** | Tự động quét lúc **08:00 hằng ngày** cho gói hết hạn vào ngày hôm sau | Chuông thông báo, LINE Flex |
| **Thanh toán gói tập** | Khi hoàn tất thanh toán gói tập đang chờ kích hoạt | Chuông thông báo, LINE Flex |
| **Phản hồi khách hàng** | Khi phòng gym chuyển trạng thái phản hồi sang Đã giải quyết hoặc Từ chối | Chuông thông báo, LINE Flex |
| **Giáo án tập luyện** | Khi PT hoặc nhân viên gán giáo án tập luyện mới cho hội viên | Chuông thông báo, Chat 1-1, LINE Flex |
| **Thực đơn & Tư vấn dinh dưỡng** | Khi PT gán thực đơn mới hoặc gửi thẻ tư vấn dinh dưỡng trong khung Chat | Chuông thông báo, Chat 1-1, LINE Flex |
| **Nhắc bữa ăn hằng ngày** | Tự động chạy theo **6 khung giờ**: 07:00 (Sáng), 10:00 (Phụ), 12:00 (Trưa), 15:30 (Trước tập), 17:30 (Sau tập), 19:00 (Tối) theo thực đơn đang áp dụng | Chuông thông báo, Chat 1-1, LINE Flex |
| **Bản tin phòng gym** | Khi xuất bản bài viết lần đầu hoặc gửi lại thông báo cho toàn bộ hội viên có liên kết LINE | Chuông thông báo, LINE Flex (gửi hàng loạt) |

### 8.2. Tự động hóa Vòng đời Gói tập & Chính sách Khuyến mãi

- **Quản lý trạng thái gói tập không cần thao tác tay:**
  - Tự động nhắc hội viên có gói sắp hết hạn vào 08:00 mỗi sáng.
  - Tự động chuyển các gói đã quá hạn sang trạng thái **Hết hạn** và giải phóng gắn kết PT phụ trách.
  - Tự động kích hoạt các gói đã thanh toán khi đến ngày bắt đầu hiệu lực.
  - Tự động hủy các đơn đăng ký gói tập chờ thanh toán quá **24 giờ** chưa phát sinh giao dịch thành công.
- **Tối ưu hóa chính sách ưu đãi minh bạch:** Áp dụng nguyên tắc không cộng dồn khuyến mãi — khi không nhập mã ưu đãi riêng, hệ thống tự động so sánh và chọn mức giảm có lợi nhất giữa ưu đãi giới thiệu 50% và khuyến mãi theo thời gian; đồng thời tự động phát thưởng voucher giảm 100% cho người giới thiệu ngay khi bạn mới hoàn tất thanh toán đầu tiên.

### 8.3. Tích hợp Cổng kiểm soát ra vào & Danh mục bài tập mở rộng

- **Hỗ trợ thiết bị kiểm soát ra vào (Cổng/Máy quét phần cứng):** Hệ thống sẵn sàng tiếp nhận sự kiện check-in thời gian thực từ thiết bị kiểm soát vật lý, tự động kiểm tra hiệu lực gói tập, chống ghi nhận trùng lặp liên tiếp, thông báo cho hội viên và PT, đồng thời **tự động chuyển buổi tập PT đúng khung giờ sang trạng thái Đang diễn ra**.
- **Đồng bộ thư viện bài tập ExerciseDB:** Hỗ trợ cơ chế đồng bộ tự động (khi được bật trong cấu hình vận hành) để cập nhật kho bài tập tiêu chuẩn quốc tế bên cạnh các bài tập do đội ngũ PT tự biên soạn.

### 8.4. Trung tâm Thông báo, Đa ngôn ngữ & Trải nghiệm Đa thiết bị

- **Trung tâm thông báo thông minh:** Biểu tượng chuông thông báo trên thanh công cụ cho mọi vai trò, tự động cập nhật định kỳ mỗi 20 giây kèm thông báo nổi tức thời, hỗ trợ đánh dấu đã đọc từng mục hoặc toàn bộ và điều hướng thẳng tới màn hình nghiệp vụ tương ứng khi nhấp vào.
- **Song ngữ Việt – Nhật trọn vẹn:** Chuyển đổi tức thời giữa Tiếng Việt và Tiếng Nhật trên toàn bộ ứng dụng, tự động ghi nhớ lựa chọn và đồng bộ ngôn ngữ khi mở từ ứng dụng LINE.
- **Giao diện Sáng / Tối & Đồng bộ đa tab:** Hỗ trợ chế độ Tối (mặc định) và Sáng, đồng bộ ngay lập tức trạng thái giao diện cũng như thao tác đăng xuất giữa các tab trình duyệt đang mở.
- **Tối ưu cho di động:** Bố cục thích ứng cho cả máy tính và điện thoại với thanh điều hướng đáy riêng theo từng vai trò, hỗ trợ thao tác nhanh một tay cho quét mã QR check-in và điều khiển đồng hồ bấm giờ tập luyện.
- **Bảo mật & Nhật ký kiểm toán:** Kiểm soát truy cập theo vai trò và quyền chi tiết trên toàn hệ thống, kết hợp ghi nhận nhật ký kiểm toán đối với các thao tác nghiệp vụ quan trọng như thanh toán, quản lý gói tập và phân quyền.
