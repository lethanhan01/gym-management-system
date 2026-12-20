# Appendix C — Playbook Kiểm Chứng & Checklist Visual Smoke Test

> **Triết lý kiểm chứng (Quyết định D10, D19):** Xây dựng hệ sinh thái kiểm thử đa tầng tối ưu: **Token Oracle Snapshot (Vitest) + Engine Kiểm toán Tĩnh (Audit Orchestrator) + DOM Testing (`vitest-axe`) + Checklist 12 Tiêu Chí Vàng DoD (Chuyên đề 07) + Quy trình So sánh Thị giác (Visual Smoke Test) + Storybook 8 Living Catalog**.
> **Mục tiêu:** Cung cấp quy trình thao tác chuẩn (SOP) để bất kỳ lập trình viên hoặc AI Agent nào khi hoàn tất một Phase/Sub-phase đều có thể tự tin nghiệm thu đạt chuẩn **5 Tiêu Chí Gate Review Mở Rộng**.

---

## 1. Chuỗi Lệnh Gate Review Chuẩn Mở Rộng (Standard Verification Chain)

Trước khi đề xuất người dùng duyệt Gate Review ở bất kỳ phase nào, bắt buộc phải thực thi tuần tự chuỗi 7 bước kiểm thử sau trong thư mục `client/`:

```powershell
cd client

# Bước 1: Kiểm tra an toàn kiểu tĩnh TypeScript Strict (0 any, 0 as unknown as - STD-TS-001)
npm run type-check

# Bước 2: Kiểm tra cú pháp và quy chuẩn mã nguồn ESLint
npm run lint

# Bước 3: Chạy toàn bộ Test Suites của dự án (Vitest 2.1)
npm test

# Bước 4: Kiểm tra tính toán giá trị token CSS (Token Oracle Snapshot)
npx vitest run src/styles/__tests__

# Bước 5: Kiểm tra các quy tắc kiến trúc & ratchet nợ kỹ thuật (Boy Scout Rule)
npm run audit:strict

# Bước 6: Kiểm tra tính toàn vẹn của hệ thống tài liệu Markdown & Rule IDs
node scripts/verify-docs-integrity.mjs

# Bước 7: Kiểm tra Build Production & Ngân sách Bundle (Initial JS Bundle <= 180KB gzip - PERF-002)
npm run build
```

> [!IMPORTANT]
> **Quy tắc Bất biến:** Nếu bất kỳ bước nào trong chuỗi 7 lệnh trên bị FAIL (exit code khác 0), phase đó **chưa đủ điều kiện hoàn thành**. Nghiêm cấm gán nhãn `[x]` Gate duyệt khi chưa giải quyết triệt để lỗi kỹ thuật.

---

## 2. Checklist Nghiệm Thu 12 Tiêu Chí Vàng DoD (Chuyên Đề 07 / Quick Reference)

Trước khi tạo Pull Request hoặc trình duyệt Gate Review, kỹ sư hoặc AI Agent bắt buộc phải rà soát mã nguồn đối chiếu với 12 tiêu chí DoD chuẩn mực doanh nghiệp:

```markdown
### PR Verification Checklist (12 Tiêu Chí Chuẩn Doanh Nghiệp)
- [ ] **1. Type Safety:** 100% code mới không dùng kiểu `any`; không ép kiểu cưỡng bức `as unknown as` (STD-TS-001).
- [ ] **2. Request Cancellation:** Mọi API fetch/search bất đồng bộ đều nhận và liên kết `signal: AbortSignal` (STD-ASYNC-001).
- [ ] **3. UTC Time:** Mọi mốc thời gian giao tiếp API đều là ISO-8601 UTC; hiển thị người dùng qua `formatDate` (STD-TIME-001).
- [ ] **4. Error Handling:** Xử lý lỗi theo mô hình RFC 9457/RFC 7807 (`ProblemDetailsError`), không throw string thô (STD-ERR-001).
- [ ] **5. File Size Limit:** Không có tệp `.tsx` nào vượt quá 250 dòng code (Single Responsibility) (STD-SIZE-001).
- [ ] **6. DisplayName:** 100% component sử dụng `forwardRef` đều khai báo tường minh `displayName` (STD-REF-001).
- [ ] **7. Pure Render:** Không mutate trực tiếp state/props; không tạo side-effect trong hàm render body (STD-PURE-001).
- [ ] **8. Debugging Clean:** Đã dọn sạch toàn bộ `console.log`, `debugger` và code rác thử nghiệm (STD-CLEAN-001).
- [ ] **9. Naming Symmetry:** Đặt tên đúng chuẩn: boolean (`is/has`), handler (`handle...`), prop callback (`on...`).
- [ ] **10. Primitive Boundary:** 100% tương tác giao diện thông qua UI Primitives (`<Button>`, `<Input>`, `<Form>`) (SEM-HTML-001).
- [ ] **11. Boy Scout Audit:** Lệnh `npm run audit:strict` đạt Exit Code 0, không làm tăng cảnh báo so với baseline snapshot.
- [ ] **12. Zero Regression:** Lệnh `npm run type-check` và `npm test` vượt qua 100% không phát sinh lỗi hồi quy.
```

---

## 3. Quy Trình So Sánh Thị Giác "Trước / Sau" (Visual Smoke Test SOP)

Nhằm ngăn ngừa hiện tượng sai lệch hiển thị (visual drift/regression) khi nâng cấp Tailwind v4 (Phase 3), thay thế token (Phase 4), xóa bỏ stylesheets cũ (Phase 5), và chuẩn hóa CVA props (Phase 6), quy trình so sánh ảnh chụp màn hình được áp dụng như sau:

```mermaid
flowchart LR
    A["Bắt đầu Sub-phase"] --> B["Chụp ảnh BEFORE\n(Desktop + Mobile)"]
    B --> C["Thực hiện Refactor Mã"]
    C --> D["Chạy Chuỗi Gate Lệnh"]
    D --> E["Chụp ảnh AFTER\n(Cùng URL & State)"]
    E --> F["Đối chiếu Thị giác\n(Pixel-diff / By-eye)"]
    F --> G{"Đạt Tiêu Chuẩn?"}
    G -- "Có" --> H["Ghi nhận progress.md\n& Người dùng duyệt"]
    G -- "Không" --> C
```

### 3.1 Tiêu Chuẩn Môi Trường Chụp Ảnh
1. **Độ phân giải chuẩn (Standard Viewports)**:
   - **Desktop**: $1280 \times 800\text{ px}$ (chuẩn laptop 13-inch tiêu chuẩn).
   - **Mobile / LINE LIFF**: $390 \times 844\text{ px}$ (chuẩn viewport iPhone 12/13/14 và môi trường nhúng LINE in-app browser).
2. **Cố định dữ liệu mẫu (Seed Data Consistency)**:
   - Sử dụng tài khoản thử nghiệm cố định theo từng vai trò:
     - `owner@gym.vn` (Mật khẩu: seed mặc định).
     - `trainer@gym.vn`.
     - `staff@gym.vn`.
     - `member@gym.vn`.
3. **Triệt tiêu sai lệch chuyển động (Freeze Animations)**:
   - Khi chụp ảnh, bật DevTools Console và chèn đoạn CSS tạm thời để dừng toàn bộ hiệu ứng động, tránh hiện tượng ảnh chụp bị lệch frame:
     ```javascript
     const style = document.createElement('style');
     style.textContent = '* { transition: none !important; animation: none !important; }';
     document.head.appendChild(style);
     ```
4. **Quy ước đặt tên & Lưu trữ tập tin**:
   - Định dạng tên file: `<role-or-module>/<screen-id>__<state>__<viewport>__<before|after>.png`.
   - Ví dụ: `owner/revenue-report__default__desktop__before.png`.
   - Vị trí lưu: Thư mục tạm `docs/VI/semantic-design/reports/visual/` (đã nằm trong `.gitignore` để tránh phình to Git history).

### 3.2 Tiêu Chí Chấp Nhận Sai Lệch Thị Giác Theo Từng Phase
- **Phase 3 (Tailwind v4 Upgrade)**: **Mục tiêu 0 pixel drift**. Giao diện phải giống hệt 100% so với bản Tailwind v3 (giữ nguyên layout, border, shadow, và fonts). Initial JS Bundle $\le 180\text{KB}$ gzip (`PERF-002`).
- **Phase 4 (Semantic Tokens)**: Dark theme giữ nguyên 100% mã màu hiện có. Thử nghiệm Light theme (`data-theme="light"`) phải đọc được nội dung rõ ràng, không có chữ trắng trên nền trắng.
- **Phase 5 (CSS Migration)**: Sai lệch biên (margin/padding) được chấp nhận ở mức $\le 2\text{px}$ do việc quy chuẩn về thang đo bội số 4px của Tailwind (Quyết định D16).
- **Phase 6 (Semantic Props & Living Catalog)**: Các biến thể (`solid`, `subtle`, `outline`) phải đồng nhất về màu sắc và kích thước theo đúng CVA Design System. 3 Enterprise Layout Archetypes và Storybook 8 hiển thị hoàn chỉnh, đạt 0 vi phạm `@storybook/addon-a11y`.
- **Phase 7 (Accessibility)**: Chấp nhận thay đổi thị giác có kiểm soát: Một số màu chữ/viền được tăng độ sáng nhẹ để vượt qua bài kiểm tra WCAG AA (≥ 4.5:1), và viền `focus-visible` xanh ngọc hiển thị rõ ràng khi bấm phím `Tab`.
- **Phase 8 (Final Lockdown)**: Đối chiếu tổng thể với ảnh Phase 0: Toàn bộ hệ thống hoạt động ổn định, bóng bẩy, hiện đại và chuẩn mực.

---

## 4. Danh Mục Màn Hình & Trạng Thái Nghiệm Thu Theo Vai Trò

Bảng tổng hợp toàn bộ các màn hình trọng yếu trong hệ thống RoGym cần thực hiện Visual Smoke Test:

| Nhóm / Vai Trò | Màn Hình Trọng Yếu | Đường Dẫn Tuyến Đường (Route Path) | Các Trạng Thái (States) Cần Kiểm Tra |
|---|---|---|---|
| **Public & Auth** | Home Page | `/` | Default Hero, Package Cards, Footer, Menu di động |
| | Login / Forgot Password | `/login`, `/forgot-password` | Default form, validation errors, loading state, focus rings |
| | Registration Flow | `/register`, `/register/verify`, `/payment` | Stepper progress, form nhập liệu, QR payment modal |
| **Member** | Member Dashboard | `/member/dashboard` | Thẻ thành viên QR, lịch tập hôm nay, workout stats, bottom nav |
| | Workout Management | `/member/workout/schedule`, `/plans` | Lịch tập tuần, modal đặt lịch PT (`BookPtSessionModal`), pill status |
| | Package & Subscription | `/member/packages/current`, `/renew` | Thẻ gói tập hiện tại, danh sách chọn gói, hóa đơn thanh toán |
| | Feedback & Check-in | `/member/feedback`, `/member/check-in` | Biểu mẫu đánh giá sao, camera quét mã QR, feedback history |
| **Trainer** | Trainer Dashboard | `/trainer/dashboard` | Lịch dạy hôm nay, danh sách học viên active, thẻ chỉ số |
| | Students & Plans | `/trainer/students`, `/trainer/plans` | Bảng học viên, modal tạo giáo án (`PlanBuilderModal`), tab filter |
| | Trainer Schedule | `/trainer/schedule` | Lịch dạy tuần, modal xác nhận buổi tập, slot rảnh/bận |
| **Staff** | Staff Dashboard | `/staff/dashboard` | Thẻ thống kê check-in, danh sách hội viên sắp hết hạn |
| | Check-in Counter | `/staff/check-in` | Giao diện lễ tân quét mã QR, thông báo check-in thành công/thất bại |
| | Renewal Management | `/staff/renewals` | Bảng quản lý gia hạn, nút liên hệ LINE/Call, filter trạng thái |
| **Owner** | Owner Dashboard | `/owner/dashboard` | Thẻ doanh thu tổng, biểu đồ tăng trưởng, cảnh báo hệ thống |
| | Reports & Analytics | `/owner/reports/revenue`, `/employee` | Biểu đồ Recharts (`Bar`, `Area`, `Line`), Tooltip hover, bộ lọc ngày |
| | Users & RBAC | `/owner/users`, `/owner/rbac/groups` | Bảng phân quyền, modal tạo nhóm quyền, trạng thái hoạt động |
| | Staff & Equipment | `/owner/staff/schedule`, `/equipment` | Lịch ca làm việc, bảng thiết bị bảo trì, form tạo nhân viên |
| **LIFF & Mobile** | LINE LIFF Entry | `/liff` | Header LINE, safe area notch (iOS), nút bấm chạm ≥ 44px |
| **Showcase (Dev)** | Design System Showcase | `/dev/showcase` | **Nơi kiểm tra 100% primitives**: Buttons, Badges, Alerts, Chips, Inputs |
| **Living Catalog** | Storybook 8 Living Catalog | `npm run storybook` (Port 6006) | CSF 3.0 Stories, Dual-theme toolbar decorator, Accessibility tab |

---

## 5. Ma Trận Smoke Test Tối Thiểu Theo Từng Phase

| Phase Triển Khai | Phạm Vi Smoke Test Tối Thiểu Bắt Buộc | Điểm Trọng Yếu Cần Soi Kỹ |
|---|---|---|
| **Phase 3 (Tailwind v4)** | 1 màn hình của mỗi vai trò (Auth, Member, Trainer, Staff, Owner) + 1 Modal + 1 Table + 1 Form + LIFF. | Các class `shadow-*`, `rounded-*`, `border` mặc định của Tailwind v4; font hiển thị tiêu đề `font-display`; Initial JS Bundle $\le 180\text{KB}$. |
| **Phase 4 (Semantic Tokens)** | 5 màn hình tổng hợp (`/member/dashboard`, `/owner/reports/revenue`, `/login`, `/trainer/schedule`, Showcase). | Thử bật `data-theme="light"` trên `<html>` trong DevTools: kiểm tra chữ và bề mặt nền có đảo chiều tương phản chuẩn không; runtime `themeStore.ts`. |
| **Phase 5 (CSS Migration)** | Kiểm tra 100% các màn hình thuộc **Module/Sub-phase vừa migrate** (P5-01 đến P5-14). | Kiểm tra các component đã gỡ bỏ class BEM cũ và chuyển sang Tailwind; bảo đảm không bị mất viền hoặc vỡ padding; xóa sổ `generated.css`. |
| **Phase 6 (Semantic Props & Catalog)** | Màn hình Showcase (`/dev/showcase`) + Storybook 8 (`npm run storybook`) + 3 Layout Archetypes. | Kiểm tra đủ ma trận 6 Tones $\times$ 3 Emphases (`solid`, `subtle`, `outline`) và 3 Kích thước (`sm`, `md`, `lg`); kiểm tra tab a11y trong Storybook 8. |
| **Phase 7 (Accessibility)** | Toàn bộ luồng Auth, Member Booking, và Owner Reports. | Bàn phím không chuột, viền `focus-visible`, bẫy tiêu điểm Dialog, touch target $\ge 44\text{px}$, và mô phỏng giảm chuyển động (`prefers-reduced-motion`). |
| **Phase 8 (Final Lockdown)** | Toàn bộ danh mục 19 màn hình đối chiếu với ảnh baseline chụp ở Phase 0. | Khẳng định hệ thống đạt độ ổn định và thẩm mỹ tuyệt đối trước khi đóng chiến lược; CI/CD pipeline xanh 100%. |

---

## 6. Checklist Kiểm Thử Trợ Năng Thủ Công (Manual WCAG 2.1 AA Checklist)

Thực hiện kiểm tra trực tiếp trên trình duyệt ở Phase 7 theo danh mục 8 tiêu chí chuẩn:

- [ ] **1. Điều hướng Bàn phím Hoàn chỉnh (Keyboard Only Navigation)**:
  - Dùng phím `Tab` và `Shift+Tab` di chuyển xuyên suốt các trang: Thứ tự tiêu điểm đi từ trên xuống dưới, từ trái sang phải hợp lý.
  - Phím `Space` và `Enter` kích hoạt được các nút bấm, liên kết và checkbox.
  - Phím mũi tên (`Arrow keys`) hoạt động chuẩn xác trong RadioGroup, Tabs và Select dropdown.
- [ ] **2. Hiển thị Tiêu điểm Rõ ràng (Visible Focus Ring)**:
  - Khi điều hướng bằng bàn phím, mọi nút bấm, trường nhập liệu, thẻ card tương tác đều hiển thị rõ ràng viền xanh ngọc (`--color-line-focus` / `--color-focus-ring`).
  - Tuyệt đối không có phần tử nào bị mất viền do `outline-none` mà không có viền thay thế.
- [ ] **3. Bẫy Tiêu điểm Hộp thoại (Dialog Focus Trap)**:
  - Khi mở Modal/Sheet/Dialog: Phím `Tab` chỉ tuần hoàn bên trong hộp thoại, không bị lọt ra nội dung nền phía sau.
  - Bấm phím `Escape` đóng ngay lập tức hộp thoại.
  - Sau khi hộp thoại đóng lại, tiêu điểm bàn phím tự động trả về đúng nút bấm đã mở nó trước đó.
- [ ] **4. Thông báo Lỗi Biểu Mẫu Trợ Năng (Form Accessibility)**:
  - Khi nhập sai dữ liệu, thông báo lỗi màu đỏ xuất hiện kèm thuộc tính `aria-describedby` nối tới ID của thông báo lỗi.
  - Trường nhập liệu có thuộc tính `aria-invalid="true"`.
  - Trình đọc màn hình (Screen Reader) đọc rõ nhãn (Label), gợi ý (Hint) và lỗi (Error).
- [ ] **5. Khả năng Phóng to & Thích ứng Responsive (Zoom 200% & 320px Reflow)**:
  - Thu phóng trình duyệt lên 200% hoặc chỉnh viewport chiều ngang về 320px: Giao diện tự động co giãn, không bị chồng chéo văn bản, không xuất hiện thanh cuộn ngang trang bất thường.
- [ ] **6. Tôn trọng Giảm chuyển động (Prefers Reduced Motion)**:
  - Bật tính năng giả lập `prefers-reduced-motion: reduce` trong Chrome DevTools (Tab *Rendering*):
  - Toàn bộ animation marquee, hiệu ứng xoay spinner và chuyển cảnh trang phải dừng lại hoặc chuyển sang dạng fade mờ êm dịu.
- [ ] **7. Vùng Bấm Tương tác Di động (Touch Target Size ≥ 44×44px)**:
  - Trên giao diện di động và môi trường LINE LIFF: Mọi nút bấm, icon đóng mở, và tab điều hướng có diện tích chạm tối thiểu $44 \times 44\text{ px}$.
  - Thanh Bottom Navigation có khoảng hở an toàn với thanh gạt Home của iOS (`safe-area-inset-bottom`).
- [ ] **8. Không Phụ thuộc Duy nhất vào Màu sắc (Non-color Status Indicator)**:
  - Toàn bộ các trạng thái thành công, cảnh báo, nguy hiểm, thông tin trên `StatusBadge` và `Alert` đều đi kèm icon phân biệt rõ ràng hoặc chữ diễn giải, người mù màu vẫn hiểu 100% ngữ cảnh.

---

## 7. Sổ Tra Cứu Nhanh Công Cụ Đo Đạc & Kiểm Tra (Tooling Quick Reference)

| Mục Đích Kiểm Tra | Lệnh Thực Thi | Khi Nào Sử Dụng? | Tiêu Chí Đạt Chuẩn |
|---|---|---|---|
| **Kiểm tra TypeScript** | `npm run type-check` | Mọi lần commit / Gate | 0 error, 0 warning (STD-TS-001) |
| **Kiểm tra Unit Test** | `npm test` | Mọi lần commit / Gate | Pass 100% |
| **Token Oracle Snapshot** | `npx vitest run src/styles/__tests__` | Phase 0, 3, 4, 8 | Snapshot giữ nguyên (hoặc update có chủ đích ở P8) |
| **Audit Chặn Cứng** | `npm run audit:strict` | Mọi lần commit / Gate | 0 vi phạm mới, exit code 0 |
| **Audit Từng Domain** | `npm run audit:<domain>` *(vd: `audit:css`)* | Trong quá trình migrate | Theo dõi tiến độ giảm lỗi |
| **Độ Tương Phản Màu** | `npm run audit:contrast` | Phase 2, 4, 7, 8 | 0 lỗi contrast trên cả Dark & Light |
| **Quét Token Cũ** | `npm run audit:deprecated` | Phase 4, 5, 8 | Giảm dần về 0 nơi sử dụng |
| **Đo Đạc Style Codebase** | `npm run measure:styles` | Đầu & cuối mỗi Phase | Báo cáo số liệu HEX/Palette/Rogym |
| **Toàn Vẹn Tài Liệu** | `node scripts/verify-docs-integrity.mjs` | Phase 1, 2, 8 | 100% ID duy nhất, không broken links |
| **Kiểm tra DOM Trợ năng** | `npx vitest run src/components/ui/__tests__` | Phase 7 | 0 vi phạm `vitest-axe` (A11Y-012) |
| **Kiểm tra Living Catalog** | `npm run build-storybook` | Phase 6 | Build Storybook 8 thành công không lỗi |
| **Kích thước Bundle JS/CSS** | `npm run build` | Mọi Gate (P3, P5, P8) | Initial JS Bundle $\le 180\text{KB}$ gzip (PERF-002) |
