# Appendix C — Quy Trình Verify & Checklist Visual

> Theo quyết định D10: **không thêm công cụ nặng** (Playwright/Chromatic). Dùng test token computed + audit tĩnh + `vitest-axe` + checklist visual thủ công trước/sau.

## 1. Gate chuẩn cho mọi phase/sub-phase
```
cd client
npm run lint
npm test
npm run build
npm run audit:strict            # + audit:<domain>, audit:contrast khi phase liên quan
node scripts/verify-docs-integrity.mjs    # khi sửa docs
```
Nếu phase đã có: `npx vitest run src/styles/__tests__` (token oracle/semantic) và `npm run audit:deprecated`.

## 2. Quy trình visual "trước/sau"
1. **Trước** khi bắt đầu một sub-phase: chụp ảnh theo checklist §3 cho **module sắp sửa** (desktop 1280×800 và mobile 390×844). Lưu tên: `<module>/<màn hình>__<state>__<viewport>__before.png`. Thư mục: `docs/VI/semantic-design/reports/visual/` (thêm vào `.gitignore` nếu không muốn commit ảnh) hoặc ngoài repo.
2. Sau khi sửa, chụp lại cùng trạng thái → `__after.png`.
3. So sánh bằng mắt (hoặc công cụ so ảnh bất kỳ người dùng có sẵn). Ghi kết quả vào `progress.md`: ✔ giống / ⚠ khác biệt chấp nhận (mô tả) / ✖ sửa.
4. Dữ liệu cố định để ảnh so sánh được: dùng cùng tài khoản/seed; tắt hiệu ứng động khi chụp (hoặc chụp khi trạng thái ổn định).

## 3. Danh sách màn hình theo vai trò (khung — Phase 0 P0-05 hoàn thiện)
| Vai trò | Màn hình | State cần chụp |
|---|---|---|
| Public / Auth | Home, Login, Register, ForgotPassword, NewPassword | default, lỗi validate, loading |
| Member | Dashboard, Workout (schedule, create session, BookPtSession modal, PlanBuilder), Subscription (chọn gói, checkout), Feedback (gửi, của tôi), Chat, Check-in, Attendance, Progress | default, empty, error, modal mở |
| Trainer | Dashboard, Students (list, detail), Plans, Profile | default, empty, modal |
| Staff | Renewal, Feedback, Check-in, các màn quản lý | default, bảng nhiều dòng, modal |
| Owner | Dashboard, Reports (Revenue, EmployeePerformance, biểu đồ), RBAC (Groups…), Staff management (Schedule), Profile | default, biểu đồ, bảng |
| Chung | Sidebar (mỗi vai trò), BottomNav (mobile), Notification (toast 4 tone, bell panel), Badge/Status ở các list, Date picker, Form lỗi | tất cả tone |
| LIFF | Luồng LIFF chính (mobile 390, safe area) | default |
| Dev (Phase 5 cuối) | Showcase, LineMockInbox | tuỳ chọn |

> Trang Showcase (`pages/dev/showcase/*`) là **nơi chụp nhanh toàn bộ primitive** (Button, Badge, Alert, Card…) — dùng làm checklist chính cho Phase 5 P5-08 và Phase 6. Nên đảm bảo showcase bao phủ mọi tone × emphasis × size.

## 4. Smoke theo phase
| Phase | Smoke tối thiểu |
|---|---|
| 3 (Tailwind v4) | 1 màn hình mỗi vai trò + modal + table + form + date picker + LIFF chính; kiểm hover/focus/disabled; mobile 390 |
| 4 (tokens) | 5 màn hình tổng hợp + thử `data-theme="light"` (token đổi giá trị) |
| 5 (migrate) | Toàn bộ checklist của **module** vừa sửa |
| 6 (props) | Showcase + mọi nơi dùng variant/tone bị đổi |
| 7 (a11y) | Bàn phím, screen reader cơ bản, zoom 200%, reduced-motion, contrast (so ảnh sau chỉnh màu) |
| 8 (khóa) | Toàn bộ checklist so với ảnh "trước" Phase 0 |

## 5. A11y thủ công (Phase 7)
- [ ] Chỉ dùng bàn phím: Tab/Shift+Tab đi hết trang chính, thứ tự hợp lý, thấy rõ focus ở mọi control.
- [ ] Modal/Sheet: Tab bị giữ trong dialog; `Esc` đóng; focus trở lại nút mở.
- [ ] Form: lỗi được đọc (screen reader: VoiceOver/NVDA/TalkBack) khi focus vào control; label rõ ràng.
- [ ] Zoom 200% và 320px width: không mất nội dung/cuộn ngang bất thường.
- [ ] `prefers-reduced-motion` (DevTools → Rendering → Emulate): animation lặp dừng.
- [ ] LIFF: touch target ≥ 44px, safe-area không che nút.
- [ ] Không có thông tin chỉ truyền bằng màu (trạng thái có text/icon).

## 6. Công cụ đo/ghi nhận
| Công cụ | Dùng khi | Lệnh |
|---|---|---|
| Token oracle | Mọi phase từ 3 | `npx vitest run src/styles/__tests__` |
| Audit ratchet | Phase 2–8 | `npm run audit:<domain>` |
| Contrast | Phase 4, 7, 8 | `npm run audit:contrast` |
| Deprecated usage | Phase 4–8 | `npm run audit:deprecated` |
| Đo style | Đầu/cuối phase | `npm run measure:styles` |
| Bundle size | Phase 3, 8 | `npm run build` (đọc kích thước CSS/JS) |
