# Chuyên Đề 03: 16 Tiêu Chuẩn Coding Standards Doanh Nghiệp

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Tài liệu liên quan:** [`client/docs/01-architecture-and-structure.md`](./01-architecture-and-structure.md) | [`client/docs/02-state-management.md`](./02-state-management.md)  
> **Cơ sở tham chiếu quốc tế:**  
> - [W3C WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)  
> - [Web Content Accessibility Guidelines (WCAG 2.2 AA)](https://www.w3.org/WAI/standards-guidelines/wcag/)  
> - [React.dev - Documentation](https://react.dev)  
> - [TypeScript Handbook](https://www.typescriptlang.org/docs/)  
> **Phiên bản:** 6.0 (Enterprise Quality Standard)  
> **Áp dụng cho:** Toàn bộ kỹ sư và mã nguồn phát triển giao diện trong thư mục `client/src/`  

---

## MỤC LỤC
1. [Triết Lý & Khung Chuẩn Mực 4 Phần](#1-triết-lý--khung-chuẩn-mực-4-phần)
2. [Danh Mục 16 Tiêu Chuẩn Coding Standards Doanh Nghiệp](#2-danh-mục-16-tiêu-chuẩn-coding-standards-doanh-nghiệp)
   - [Tiêu chuẩn 1: Semantic HTML First & Tháp Phân Tầng Ngữ Nghĩa](#tiêu-chuẩn-1-semantic-html-first--tháp-phân-tầng-ngữ-nghĩa)
   - [Tiêu chuẩn 2: Cơ Chế Ngoại Lệ & Cú Pháp Chú Thích Bắt Buộc](#tiêu-chuẩn-2-cơ-chế-ngoại-lệ--cú-pháp-chú-thích-bắt-buộc)
   - [Tiêu chuẩn 3: Primitive Boundary Enforcement](#tiêu-chuẩn-3-primitive-boundary-enforcement)
   - [Tiêu chuẩn 4: Performance & Memoization Tỉnh Táo](#tiêu-chuẩn-4-performance--memoization-tỉnh-táo)
   - [Tiêu chuẩn 5: Server State qua TanStack Query v5 & Query Key Factory](#tiêu-chuẩn-5-server-state-qua-tanstack-query-v5--query-key-factory)
   - [Tiêu chuẩn 6: Global Client State Tối Giản qua Zustand & Atomic Selectors](#tiêu-chuẩn-6-global-client-state-tối-giản-qua-zustand--atomic-selectors)
   - [Tiêu chuẩn 7: URL State First Cho Phân Trang, Lọc & Điều Hướng](#tiêu-chuẩn-7-url-state-first-cho-phân-trang-lọc--điều-hướng)
   - [Tiêu chuẩn 8: Design Tokens & 100% Mã Màu HEX Trong CSS](#tiêu-chuẩn-8-design-tokens--100-mã-màu-hex-trong-css)
   - *(Tiêu chuẩn 9 đến 16 sẽ được hoàn thiện trong Sub-phase 2.4b)*
3. [Bảng Ánh Xạ Toàn Diện 1-1: Native & Nonsemantic sang Primitives & Semantic Tags](#3-bảng-ánh-xạ-toàn-diện-1-1-native--nonsemantic-sang-primitives--semantic-tags)
   - *(Sẽ được tích hợp trong Sub-phase 2.4b)*

---

## 1. Triết Lý & Khung Chuẩn Mực 4 Phần

Bộ quy chuẩn lập trình RoGym được thiết lập để loại bỏ hoàn toàn tính tùy tiện trong viết mã, đảm bảo rằng mã nguồn của mọi kỹ sư trong dự án đều đạt cùng một đẳng cấp chất lượng doanh nghiệp.

Mỗi tiêu chuẩn bắt buộc phải tuân theo **Khung Chuẩn Mực 4 Phần**:
1. 🎯 **Mục Tiêu & Ý Nghĩa Kỹ Thuật:** Giải thích bản chất tại sao quy chuẩn này tồn tại và giá trị mang lại cho hệ thống.
2. ❌ **Anti-Pattern Bị Cấm (Don't Code):** Minh họa cách viết sai lầm phổ biến, phân tích rủi ro kỹ thuật và lỗi phát sinh.
3. ✅ **Chuẩn Mực RoGym Bắt Buộc (Do Code):** Minh họa giải pháp chuẩn hóa 100%, tuân thủ nguyên tắc Clean Code và khả năng mở rộng.
4. 🔍 **Checklist Tự Kiểm Tra:** Bộ câu hỏi kiểm tra nhanh để kỹ sư tự đánh giá trước khi gửi mã nguồn đi review.

---

## 2. Danh Mục 16 Tiêu Chuẩn Coding Standards Doanh Nghiệp

---

### Tiêu chuẩn 1: Semantic HTML First & Tháp Phân Tầng Ngữ Nghĩa

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
HTML Ngữ nghĩa (Semantic HTML) là nền tảng cốt lõi của khả năng tiếp cận (Accessibility - a11y), hiệu năng SEO và tính mạch lạc của cấu trúc DOM. RoGym cấm triệt để việc lạm dụng "Div Soup" (nhồi nhét các thẻ `<div>` vô nghĩa lồng nhau). Thay vào đó, mọi thành phần phải được định vị theo **Tháp Phân Tầng Ngữ Nghĩa (Semantic Hierarchy)**:
- **Tầng 1 (Page Level):** Bọc bằng thẻ `<main>` hoặc primitive `<Page>`.
- **Tầng 2 (Section Level):** Bọc các phân vùng độc lập bằng `<section>` hoặc `<Card as="section">` có tiêu đề nhận diện qua `aria-labelledby`.
- **Tầng 3 (Article / Entity Level):** Mỗi thực thể dữ liệu độc lập (thẻ gói tập, thẻ HLV, hàng hội viên) bọc bằng `<article>` hoặc `<Card as="article">`.
- **Tầng 4 (Header / Footer / Aside Level):** Dùng đúng `<header>`, `<footer>`, `<aside>` cho các khu vực tiêu đề, thanh công cụ, tóm tắt hoặc bảng tính tiền.
- **Tầng 5 (List Level):** Danh sách các thực thể bắt buộc dùng `<ul>`/`<ol>` và `<li>`.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN 1: "Div Soup" lạm dụng thẻ div vô nghĩa, phá vỡ cấu trúc tiếp cận a11y
export function BadTrainerCard({ trainer }: { trainer: TrainerSummary }) {
  return (
    <div className="p-4 bg-gray-900 rounded-lg border border-gray-800">
      <div className="flex justify-between items-center">
        <div className="text-lg font-bold text-white">{trainer.fullName}</div>
        <div className="text-xs text-emerald-400">Đang hoạt động</div>
      </div>
      <div className="mt-2 text-sm text-gray-400">
        <div>Chuyên môn: {trainer.specialties.join(', ')}</div>
      </div>
      <div className="mt-4 flex gap-2">
        <div className="cursor-pointer text-blue-400" onClick={() => console.log('view')}>
          Xem chi tiết
        </div>
      </div>
    </div>
  )
}

// ❌ ANTI-PATTERN 2: Tạo bảng dữ liệu bằng hàng loạt thẻ div lồng nhau
export function BadMemberTable({ members }: { members: Member[] }) {
  return (
    <div className="table-wrapper">
      <div className="table-header">
        <div className="col">Mã hội viên</div>
        <div className="col">Họ và tên</div>
        <div className="col">Trạng thái</div>
      </div>
      {members.map((m) => (
        <div key={m.id} className="table-row">
          <div className="col">{m.code}</div>
          <div className="col">{m.name}</div>
          <div className="col">{m.status}</div>
        </div>
      ))}
    </div>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC 1: Tháp ngữ nghĩa thẻ thực thể (Card as="article", header, footer, Button, Badge)
import { Card, Badge, Button } from '@/components/ui'
import type { TrainerSummary } from '@/services/member.service'

export interface GoodTrainerCardProps {
  trainer: TrainerSummary
  onSelect: (id: number) => void
}

export function GoodTrainerCard({ trainer, onSelect }: GoodTrainerCardProps) {
  const headingId = `trainer-name-${trainer.id}`

  return (
    <Card
      as="article"
      variant="compact"
      aria-labelledby={headingId}
      className="p-4 transition-all duration-200"
    >
      <header className="flex items-center justify-between gap-3">
        <h3 id={headingId} className="text-base font-semibold text-white">
          {trainer.fullName}
        </h3>
        <Badge tone="accent">Đang hoạt động</Badge>
      </header>

      <p className="mt-2 text-sm text-[var(--rogym-text-secondary)]">
        Chuyên môn: {trainer.specialties.join(' • ')}
      </p>

      <footer className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--rogym-border)] pt-3">
        <Button
          variant="outline-white"
          size="compact"
          onClick={() => onSelect(trainer.id)}
        >
          Chọn huấn luyện viên
        </Button>
      </footer>
    </Card>
  )
}

// ✅ CHUẨN MỰC 2: Bảng dữ liệu ngữ nghĩa chuẩn HTML5 & W3C ARIA (table, caption, thead, tbody, th scope="col")
interface MemberRow {
  id: string
  code: string
  name: string
  status: 'active' | 'expired'
}

export function GoodMemberTable({ members }: { members: MemberRow[] }) {
  return (
    <Card as="section" aria-label="Danh sách hội viên phòng tập">
      <table className="w-full text-left text-sm border-collapse">
        <caption className="sr-only">Bảng quản lý danh sách hội viên phòng gym</caption>
        <thead>
          <tr className="border-b border-[var(--rogym-border)] text-[var(--rogym-text-secondary)]">
            <th scope="col" className="py-3 px-4 font-medium">Mã hội viên</th>
            <th scope="col" className="py-3 px-4 font-medium">Họ và tên</th>
            <th scope="col" className="py-3 px-4 font-medium">Trạng thái</th>
            <th scope="col" className="py-3 px-4 font-medium text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--rogym-border)]">
          {members.map((m) => (
            <tr key={m.id} className="hover:bg-white/5 transition-colors">
              <td className="py-3 px-4 font-mono font-medium text-white">{m.code}</td>
              <td className="py-3 px-4 text-white">{m.name}</td>
              <td className="py-3 px-4">
                <Badge tone={m.status === 'active' ? 'accent' : 'neutral'}>
                  {m.status === 'active' ? 'Đang hoạt động' : 'Hết hạn'}
                </Badge>
              </td>
              <td className="py-3 px-4 text-right">
                <Button variant="outline-white" size="compact">
                  Chi tiết
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Thành phần có đại diện cho một thực thể độc lập không? Nếu có, đã dùng `<article>` hoặc `<Card as="article">` chưa?
- [ ] Bảng dữ liệu có dùng đúng thẻ `<table>`, `<thead>`, `<tbody>`, `<th>` kèm `scope="col"` không (tuyệt đối không dùng div giả table)?
- [ ] Tiêu đề của phân vùng có được gắn kết với thẻ cha thông qua `aria-labelledby` hoặc `aria-label` không?
- [ ] Đã loại bỏ hoàn toàn việc dùng `<div>` đóng vai trò nút bấm (`onClick` trên thẻ div) chưa?

---

### Tiêu chuẩn 2: Cơ Chế Ngoại Lệ & Cú Pháp Chú Thích Bắt Buộc

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Trong quá trình xây dựng giao diện thực tế, có một số trường hợp kỹ thuật bắt buộc phải sử dụng thẻ `<div>` hoặc `<span>`. Để đảm bảo tính kỷ luật và phục vụ công cụ quét mã tự động (`client/scripts/audit-conventions.mjs`), RoGym ban hành **Quy Tắc Chú Thích Ngoại Lệ Bắt Buộc**: Mọi thẻ `<div>` hoặc `<span>` xuất hiện trong các component cấp cao hoặc trang nghiệp vụ bắt buộc phải có dòng chú thích theo đúng cú pháp `{/* exception-nonsemantic: [Lý do kỹ thuật cụ thể] */}` ngay trước hoặc tại dòng đó.

#### Danh Mục 4 Trường Hợp Ngoại Lệ Được Chấp Nhận
1. **Thư viện bên thứ ba (Third-party Visualizations):** Recharts (`ResponsiveContainer`), Chart.js yêu cầu thẻ `div` bọc ngoài có kích thước cố định (`w-full h-80`).
2. **Floating UI / Popover Portals:** Các phần tử popup, tooltip, dropdown định vị tọa độ tuyệt đối (`fixed` / `absolute`) render ra ngoài cây DOM chính.
3. **Complex Layout Spacers:** Thẻ `div` thuần túy phân chia layout lưới hoặc flex đa cột responsive (`grid grid-cols-1 lg:grid-cols-3 gap-6`) không thể gán ngữ nghĩa riêng.
4. **Animation / Transition Wrappers:** Thẻ bọc phục vụ hiệu ứng chuyển động của Framer Motion hoặc CSS keyframe.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Dùng thẻ div trần không có chú thích ngoại lệ, script audit sẽ báo lỗi nghiêm trọng
export function BadChartWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full h-80">
      {children}
    </div>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC ROGYM: Bổ sung comment exception-nonsemantic với lý do kỹ thuật rõ ràng
import { ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Card } from '@/components/ui'

export function RevenueAnalyticsChart({ data }: { data: Array<{ month: string; revenue: number }> }) {
  return (
    <Card as="section" aria-labelledby="revenue-chart-title">
      <header className="pb-3 border-b border-[var(--rogym-border)]">
        <h2 id="revenue-chart-title" className="text-lg font-bold text-white">
          Doanh Thu Định Kỳ
        </h2>
      </header>

      {/* exception-nonsemantic: Recharts ResponsiveContainer bắt buộc thẻ div cha có kích thước cố định */}
      <div className="mt-4 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <Bar dataKey="revenue" fill="#42e09e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Thẻ `<div>` hoặc `<span>` này có thực sự cần thiết không, hay có thể thay thế bằng semantic tag (`<section>`, `<article>`, `<p>`)?
- [ ] Nếu bắt buộc phải dùng, đã có dòng `{/* exception-nonsemantic: ... */}` giải thích lý do cụ thể chưa?
- [ ] Lý do ngoại lệ có nằm trong danh mục 4 trường hợp hợp lệ ở trên không?

---

### Tiêu chuẩn 3: Primitive Boundary Enforcement

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
**Ranh giới Primitive (Primitive Boundary)** là nguyên tắc phân định quyền hạn sử dụng thẻ native interactive:
- **Khu vực ĐƯỢC PHÉP dùng thẻ native:** Duy nhất thư mục [`client/src/components/ui/`](../src/components/ui/) và [`client/src/components/shared/`](../src/components/shared/) mới được phép chứa các thẻ HTML native mang tính tương tác (`<button>`, `<input>`, `<select>`, `<textarea>`, `<form>`, `<dialog>`).
- **Khu vực BỊ CẤM:** Toàn bộ thư mục [`client/src/pages/`](../src/pages/), layouts và các feature component cấp cao **TUYỆT ĐỐI KHÔNG ĐƯỢC DÙNG THẺ NATIVE TƯƠNG TÁC TRẦN**. Mọi tương tác bắt buộc phải thông qua các UI Primitives của hệ thống (`Button`, `Input`, `Form`, `Select`, `Dialog`).

#### Bảng Đối Chiếu Nhanh Native Interactive sang Primitive RoGym

| Thẻ Native Interactive Bị Cấm ❌ | Primitive Component Thay Thế Bắt Buộc ✅ | Gói Import Từ Hệ Thống |
| :--- | :--- | :--- |
| `<button type="button">` / `<button type="submit">` | `<Button variant="..." size="...">` / `<SubmitButton>` | `@/components/ui` |
| `<input type="text/password/email">` | `<Input>` (bọc trong `<FormField>`) | `@/components/ui` |
| `<textarea>` | `<Textarea>` (bọc trong `<FormField>`) | `@/components/ui` |
| `<select>` + `<option>` | `<Select>` / `<SegmentedControl>` | `@/components/ui` |
| `<form onSubmit="...">` | `<Form onSubmit="..." preventEnterSubmit>` | `@/components/ui` |
| `<dialog>` | `<Dialog>` / `<Modal>` | `@/components/ui` |
| `<a href="...">` (Điều hướng nội bộ) | `<Link>` (từ `react-router-dom`) hoặc `<Button as={Link}>` | `@/components/ui` & `react-router-dom` |

Lợi ích: Đảm bảo khả năng kiểm soát tập trung giao diện (Design System Tokens), chuẩn hóa hành vi Accessibility (keyboard navigation, focus visible), và triệt tiêu lỗi thiếu ARIA attributes.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Dùng thẻ <button> và <form> native trần trong trang Page
export function BadMemberSearchPage() {
  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
      <input type="text" placeholder="Tìm kiếm hội viên..." className="p-2 bg-gray-900 border" />
      <button type="submit" className="px-4 py-2 bg-emerald-500 text-white rounded">
        Tìm kiếm
      </button>
    </form>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC ROGYM: 100% sử dụng Primitive Components đã được đóng gói chuẩn mực
import { useState, type FormEvent } from 'react'
import { Page, PageHeader, Card, Form, FormField, Input, SubmitButton } from '@/components/ui'

export function GoodMemberSearchPage() {
  const [keyword, setKeyword] = useState('')

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Logic tìm kiếm hội viên...
  }

  return (
    <Page title="Tra Cứu Hội Viên">
      <PageHeader
        title="Quản Lý & Tra Cứu Hội Viên"
        subtitle="Tìm kiếm nhanh thông tin thẻ tập và hồ sơ hội viên theo mã hoặc số điện thoại."
      />

      <Card as="section" aria-labelledby="search-box-heading" variant="compact">
        <header className="pb-3 border-b border-[var(--rogym-border)]">
          <h2 id="search-box-heading" className="text-base font-semibold text-white">
            Bộ Lọc Tìm Kiếm
          </h2>
        </header>

        <Form onSubmit={handleSearch} className="mt-4 space-y-4">
          <FormField label="Từ khóa tìm kiếm" hint="Nhập tên, số điện thoại hoặc mã hội viên">
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Ví dụ: ROGYM-00123"
            />
          </FormField>

          <footer>
            <SubmitButton size="compact">
              Tìm kiếm hồ sơ
            </SubmitButton>
          </footer>
        </Form>
      </Card>
    </Page>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Trong file feature/page có xuất hiện thẻ `<button>` trần không? (Phải thay bằng `<Button>`).
- [ ] Có xuất hiện thẻ `<form>` trần không? (Phải thay bằng primitive `<Form>`).
- [ ] Có xuất hiện thẻ `<input>` trần không? (Phải thay bằng `<Input>` bọc trong `<FormField>`).

---

### Tiêu chuẩn 4: Performance & Memoization Tỉnh Táo

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Memoization là con dao hai lưỡi trong React. Việc lạm dụng bừa bãi `useMemo` và `useCallback` cho các phép tính đơn giản dẫn đến:
- Tăng chi phí cấp phát bộ nhớ RAM để lưu giữ mảng dependency và cache closure.
- Tăng chi phí CPU khi React phải duyệt qua toàn bộ dependency array ở mỗi lần re-render để so sánh nông (`Object.is`).
- Làm mã nguồn trở nên rối rắm, khó đọc và khó bảo trì.

RoGym ban hành quy tắc **Memoization Tỉnh Táo**:
1. **Mặc định tính toán trực tiếp trong render body:** Các phép tính O(1), format ngày tháng, chuỗi họ tên, lọc/tính tổng mảng nhỏ (< 500 phần tử) TUYỆT ĐỐI KHÔNG DÙNG `useMemo`.
2. **Chỉ dùng `useMemo` khi thỏa mãn 1 trong 2 điều kiện:**
   - Dữ liệu mảng lớn (> 500-1.000 phần tử) hoặc thuật toán tốn kém đo được thời gian thực thi > 2ms.
   - Kết quả tính toán là một object/array được truyền làm dependency cho một hook khác hoặc truyền vào Component con đã bọc `React.memo`.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Premature Memoization lãng phí tài nguyên cho phép tính siêu nhỏ
function BadPackageSummary({ pkg, count }: { pkg: Package; count: number }) {
  // Lãng phí CPU/RAM: so sánh boolean đơn giản
  const isVip = useMemo(() => pkg.price > 5000000, [pkg.price])

  // Lãng phí: phép nhân số học cơ bản
  const totalPrice = useMemo(() => pkg.price * count, [pkg.price, count])

  // Lãng phí: format chuỗi hiển thị
  const title = useMemo(() => `Gói tập: ${pkg.name}`, [pkg.name])

  return (
    <div>
      <h3>{title}</h3>
      <p>Tổng: {totalPrice}</p>
      {isVip && <span>VIP</span>}
    </div>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC ROGYM: Tính toán thuần túy trực tiếp trong Render Body (0 overhead)
import { Card, Badge } from '@/components/ui'
import type { Package } from '@/services/package.service'

export interface GoodPackageSummaryProps {
  pkg: Package
  count: number
}

export function GoodPackageSummary({ pkg, count }: GoodPackageSummaryProps) {
  // 1. Derived State tính toán trực tiếp trong render body — cực kỳ nhanh, sạch sẽ
  const isVip = pkg.price >= 5000000
  const totalPrice = pkg.price * count
  const title = `Gói tập: ${pkg.name}`

  return (
    <Card as="article" variant="compact" aria-label={title}>
      <header className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-white">{title}</h3>
        {isVip && <Badge tone="accent">VIP</Badge>}
      </header>

      <p className="mt-2 text-sm text-[var(--rogym-text-secondary)]">
        Thành tiền: <strong className="text-white font-bold">{totalPrice.toLocaleString('vi-VN')} VNĐ</strong>
      </p>
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Phép tính có thực sự tốn kém (> 2ms) không?
- [ ] Dữ liệu đầu vào có vượt quá 500 phần tử không?
- [ ] Đã xóa bỏ các `useMemo` bọc phép tính boolean, phép cộng trừ nhân chia và ghép chuỗi chưa?

---

### Tiêu chuẩn 5: Server State qua TanStack Query v5 & Query Key Factory

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Toàn bộ dữ liệu nghiệp vụ đến từ máy chủ (Backend REST API) bắt buộc phải được định danh là **Server State** và quản lý tập trung thông qua **TanStack Query v5**.
- **Cấm lưu Server State vào Client Store:** Không lưu danh sách dữ liệu API vào Zustand hay `useState`.
- **Query Key Factory tập trung:** 100% `queryKey` phải được khai báo và xuất phát từ [`client/src/lib/query-keys.ts`](../src/lib/query-keys.ts). Cấm tuyệt đối việc tự gõ mảng trần (như `['packages', 'active']`) tại component, nhằm triệt tiêu lỗi chính tả (typo) gây vỡ cache khi invalidate.
- **Biến đổi dữ liệu qua `select`:** Sử dụng thuộc tính `select` của `useQuery` để lọc, sắp xếp hoặc trích xuất dữ liệu, giúp component chỉ re-render khi dữ liệu dẫn xuất thực sự thay đổi (TkDodo Guideline).
- **Cấu hình `staleTime` có chủ đích:** Các dữ liệu danh mục tĩnh hoặc ít biến động bắt buộc cấu hình `staleTime` tối thiểu 5 phút (`5 * 60 * 1000`), không để mặc định `staleTime: 0` gây spam request mạng mỗi khi chuyển tab.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Hardcode query key mảng trần và tự viết logic loading/error thủ công
import { useQuery } from '@tanstack/react-query'
import packageService from '@/services/package.service'

export function useBadPackages() {
  return useQuery({
    // Lỗi: Hardcode query key dạng chuỗi mảng trần, dễ gõ sai chính tả khi invalidate
    queryKey: ['packages', 'active', 'list'],
    queryFn: () => packageService.list({ status: 'active' }),
    // Lỗi: Không cấu hình staleTime, mỗi lần component mount sẽ gọi lại API
  })
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC 1: Khai thác đúng Query Key Factory và tối ưu hóa qua select
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import packageService, { type Package } from '@/services/package.service'
import { queryKeys } from '@/lib/query-keys'

export function useActivePackagesQuery(): UseQueryResult<Package[], Error> {
  return useQuery({
    // 1. Sử dụng đúng Query Key Factory tập trung
    queryKey: queryKeys.packages.active(),
    // 2. Query Function gọi REST Service
    queryFn: async () => {
      const res = await packageService.list({ status: 'active' })
      return res.data
    },
    // 3. Chuyển đổi dữ liệu tối ưu qua select (TkDodo Guideline)
    select: (packages: Package[]) => packages.filter((pkg) => pkg.price > 0),
    // 4. Cấu hình staleTime hợp lý cho dữ liệu danh mục
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })
}

// ✅ CHUẨN MỰC 2: useMutation kết hợp Optimistic Update chuẩn TanStack Query v5
import { useMutation, useQueryClient } from '@tanstack/react-query'
import subscriptionService, { type Subscription } from '@/services/subscription.service'

export function useCancelSubscriptionMutation(memberId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (subscriptionId: string) => subscriptionService.cancel(subscriptionId),
    onMutate: async (subscriptionId: string) => {
      // 1. Hủy bỏ refetch đang bay để bảo vệ snapshot
      await queryClient.cancelQueries({ queryKey: queryKeys.subscription.member(memberId) })

      // 2. Chụp snapshot trạng thái hiện tại trước khi thay đổi
      const previousSubscriptions = queryClient.getQueryData<Subscription[]>(
        queryKeys.subscription.member(memberId)
      )

      // 3. Cập nhật lạc quan (Optimistic Update) cache tức thì cho UX 60fps
      if (previousSubscriptions) {
        queryClient.setQueryData<Subscription[]>(
          queryKeys.subscription.member(memberId),
          previousSubscriptions.map((sub) =>
            sub.subscriptionId === subscriptionId ? { ...sub, status: 'cancelled' } : sub
          )
        )
      }

      // 4. Trả về context chứa snapshot phục hồi nếu có lỗi
      return { previousSubscriptions }
    },
    onError: (_err, _subscriptionId, context) => {
      // 5. Rollback dữ liệu về snapshot ban đầu nếu mutation thất bại
      if (context?.previousSubscriptions) {
        queryClient.setQueryData(
          queryKeys.subscription.member(memberId),
          context.previousSubscriptions
        )
      }
    },
    onSettled: () => {
      // 6. Luôn invalidate để đồng bộ dữ liệu thật từ database
      queryClient.invalidateQueries({ queryKey: queryKeys.subscription.all })
    },
  })
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Truy vấn có dùng đúng hàm trong `queryKeys` từ `@/lib/query-keys.ts` không?
- [ ] Dữ liệu có được cấu hình `staleTime` phù hợp để tránh spam request mạng không?
- [ ] Các thao tác ghi (Mutation) có gọi `queryClient.invalidateQueries` với đúng namespace trong query key factory không?
- [ ] Thao tác Optimistic Update có lưu snapshot trong `onMutate` và rollback đầy đủ trong `onError` không?

---

### Tiêu chuẩn 6: Global Client State Tối Giản qua Zustand & Atomic Selectors

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
**Global Client State** chỉ dành riêng cho các trạng thái phiên làm việc của người dùng (Token xác thực, Thông tin tài khoản đăng nhập, Quyền hạn vai trò, Cấu hình giao diện) cần chia sẻ xuyên suốt toàn bộ ứng dụng.
- **Nguyên tắc Tối giản (Minimalist Store):** Không đưa dữ liệu nghiệp vụ dạng danh sách (danh sách HLV, danh sách gói tập) vào Zustand.
- **Bắt buộc Atomic Selectors:** Khi tiêu thụ store, kỹ sư phải trích xuất từng trường dữ liệu cụ thể (`useAuthStore(s => s.user)`) hoặc dùng `useShallow` khi lấy nhiều trường cùng lúc. TUYỆT ĐỐI CẤM destructure trực tiếp toàn bộ store (`const { user, token } = useAuthStore()`), vì sẽ kích hoạt re-render mỗi khi bất kỳ trường nào trong store thay đổi.
- **Bảo mật & Whitelist với `partialize`:** Middleware `persist` bắt buộc dùng hàm lọc `partialize` để chỉ lưu các trường nhạy cảm/cần thiết vào `localStorage`, loại bỏ các biến cờ UI tạm thời.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Destructure toàn bộ store gây over-rendering cascade cho component
import { useAuthStore } from '@/stores/authStore'

export function BadUserProfileWidget() {
  // Lỗi nghiêm trọng: Component sẽ bị re-render lại mỗi khi token, hasHydrated hay authProvider thay đổi
  const { user } = useAuthStore()

  if (!user) return null
  return <p>{user.fullName}</p>
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC ROGYM: Atomic Selectors kết hợp useShallow giữ tham chiếu ổn định tuyệt đối
import { useAuthStore } from '@/stores/authStore'
import { useShallow } from 'zustand/react/shallow'
import { Badge, Button } from '@/components/ui'

export function GoodUserProfileWidget() {
  // 1. Atomic Selector đọc từng trường riêng biệt — chỉ re-render khi user thực sự thay đổi
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  // 2. Trích xuất nhiều actions qua useShallow
  const { clearAuth } = useAuthStore(
    useShallow((state) => ({
      clearAuth: state.clearAuth,
    }))
  )

  if (!isAuthenticated || !user) return null

  return (
    <aside aria-label="Hồ sơ người dùng thu gọn" className="flex items-center gap-3">
      <p className="text-sm font-medium text-white">{user.fullName}</p>
      {user.roles.includes('owner') && <Badge tone="accent">Chủ phòng</Badge>}
      <Button variant="outline-white" size="compact" onClick={clearAuth}>
        Đăng xuất
      </Button>
    </aside>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Vị trí gọi `useAuthStore` hoặc `useSubscriptionStore` có dùng selector cụ thể không?
- [ ] Có tồn tại câu lệnh destructure trực tiếp từ root store không (phải xóa ngay)?
- [ ] Dữ liệu lưu trong store có phải là Client State thực sự không (không lưu dữ liệu API)?

---

### Tiêu chuẩn 7: URL State First Cho Phân Trang, Lọc & Điều Hướng

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Mọi trạng thái hiển thị của màn hình mà người dùng có nhu cầu **chia sẻ đường dẫn (Shareable link)**, **lưu dấu trang (Bookmark)** hoặc **sử dụng nút Back/Forward của trình duyệt** bắt buộc phải được lưu trữ trên thanh địa chỉ URL (**URL State**) thông qua `useSearchParams` của `react-router-dom`:
- **Phạm vi bắt buộc:** Phân trang (`page=2`), Bộ lọc danh mục (`category=vip`), Từ khóa tìm kiếm (`q=yoga`), Tab đang chọn (`tab=schedule`), Thứ tự sắp xếp (`sort=price_desc`).
- **Lợi ích:** Đảm bảo trải nghiệm người dùng tự nhiên (khi người dùng tải lại trang F5 hoặc gửi link cho đồng nghiệp, giao diện hiển thị chính xác kết quả tương ứng), hỗ trợ SEO và deep-linking.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Giấu bộ lọc và số trang trong useState cục bộ
export function BadTrainerCatalog() {
  // Lỗi: Khi người dùng reload trang (F5) hoặc copy link gửi bạn bè, trang và bộ lọc mất trắng
  const [page, setPage] = useState(1)
  const [specialty, setSpecialty] = useState('all')

  return (
    <div>
      <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
        <option value="all">Tất cả</option>
      </select>
    </div>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC ROGYM: Đồng bộ 100% bộ lọc và phân trang lên URL qua useSearchParams
import { useSearchParams } from 'react-router-dom'
import { useTransition } from 'react'
import { Card, Button } from '@/components/ui'

export function GoodTrainerFilterBar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [, startTransition] = useTransition()

  const currentSpecialty = searchParams.get('specialty') || 'all'

  const handleSelectSpecialty = (spec: string) => {
    startTransition(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (spec === 'all') {
          next.delete('specialty')
        } else {
          next.set('specialty', spec)
        }
        // Luôn reset về trang 1 khi thay đổi bộ lọc
        next.delete('page')
        return next
      })
    })
  }

  return (
    <Card as="section" aria-label="Bộ lọc chuyên môn huấn luyện viên" variant="compact">
      <header className="pb-2 border-b border-[var(--rogym-border)]">
        <h3 className="text-sm font-semibold text-white">Chuyên môn</h3>
      </header>

      {/* exception-nonsemantic: Thanh ngang flex chứa các nút chuyển tab chuyên môn */}
      <div className="mt-3 flex gap-2 flex-wrap">
        <Button
          variant={currentSpecialty === 'all' ? 'primary' : 'outline-white'}
          size="compact"
          onClick={() => handleSelectSpecialty('all')}
        >
          Tất cả
        </Button>
        <Button
          variant={currentSpecialty === 'gym' ? 'primary' : 'outline-white'}
          size="compact"
          onClick={() => handleSelectSpecialty('gym')}
        >
          Thể hình (Gym)
        </Button>
        <Button
          variant={currentSpecialty === 'yoga' ? 'primary' : 'outline-white'}
          size="compact"
          onClick={() => handleSelectSpecialty('yoga')}
        >
          Yoga
        </Button>
      </div>
    </Card>
  )
}

// ✅ CHUẨN MỰC 2: Debounced Search Input đồng bộ mượt mà với useSearchParams
import { useState, useEffect } from 'react'
import { FormField, Input } from '@/components/ui'

export function DebouncedSearchInput() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') || ''
  const [localQuery, setLocalQuery] = useState(urlQuery)

  // Đồng bộ localQuery khi URL thay đổi từ bên ngoài (Back/Forward)
  useEffect(() => {
    setLocalQuery(urlQuery)
  }, [urlQuery])

  // Debounce 300ms đẩy query vào URL mà không làm tràn browser history
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localQuery !== urlQuery) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev)
          if (!localQuery.trim()) {
            next.delete('q')
          } else {
            next.set('q', localQuery.trim())
          }
          next.delete('page') // Reset về trang 1 khi lọc mới
          return next
        }, { replace: true }) // replace: true để không làm tràn nút Back
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [localQuery, urlQuery, setSearchParams])

  return (
    <FormField label="Tìm kiếm nhanh">
      <Input
        value={localQuery}
        onChange={(e) => setLocalQuery(e.target.value)}
        placeholder="Nhập tên gói hoặc huấn luyện viên..."
      />
    </FormField>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Số trang, bộ lọc và tab có được đọc trực tiếp từ `useSearchParams` không?
- [ ] Khi thay đổi bộ lọc, tham số trên URL có được cập nhật đồng thời không?
- [ ] Ô tìm kiếm text có áp dụng cơ chế debounce (300ms) kèm `{ replace: true }` để tránh làm hỏng nút Back của trình duyệt không?
- [ ] Khi copy URL sang tab ẩn danh mới, giao diện có hiển thị đúng trạng thái lọc không?

---

### Tiêu chuẩn 8: Design Tokens & 100% Mã Màu HEX Trong CSS

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Nhằm đảm bảo tính nhất quán tuyệt đối về mặt mỹ thuật và hiệu năng render của trình duyệt, RoGym quy định **100% thuộc tính màu sắc trong toàn bộ các file CSS** (`client/src/styles/**/*.css`) phải tuân thủ chuẩn Design Tokens và định dạng **Mã Màu HEX**:
1. **Ưu tiên hàng đầu:** Sử dụng Design Tokens qua biến CSS đã định nghĩa tại [`client/src/styles/tokens.css`](../src/styles/tokens.css) (ví dụ: `var(--rogym-primary)`, `var(--rogym-bg-surface)`).
2. **Quy chuẩn mã màu HEX:**
   - Màu đục 100% (Solid color): Dùng mã 6-digit HEX viết thường (ví dụ: `#06c384`, `#ffffff`, `#1a2e22`).
   - Màu có độ trong suốt (Transparent color): Bắt buộc dùng mã 8-digit HEX `#RRGGBBAA` (ví dụ: `#42e09e1a`, `#ffffff12`, `#0c1611d1`).
3. **CẤM TUYỆT ĐỐI ❌:** Không sử dụng các hàm màu `rgba(...)`, `rgb(...)`, `hsla(...)`, `hsl(...)` hoặc hàm thử nghiệm `color-mix(...)` trong bất kỳ stylesheet nào.

---

#### Bảng Tra Cứu Alpha sang 2 Ký Tự HEX Chuẩn RoGym (19 Mức Độ)

| Tỷ Lệ Alpha (%) | Ký Hiệu CSS | 2 Ký Tự HEX Cuối | Ví Dụ Chuyển Đổi Thực Tế Trong Tokens |
| :---: | :---: | :---: | :--- |
| **4%** | `0.04` | `0a` | `rgba(255, 255, 255, 0.04)` ➔ `#ffffff0a` |
| **5%** | `0.05` | `0d` | `rgba(255, 255, 255, 0.05)` ➔ `#ffffff0d` |
| **7%** | `0.07` | `12` | `rgba(255, 255, 255, 0.07)` ➔ `#ffffff12` |
| **8%** | `0.08` | `14` | `rgba(255, 255, 255, 0.08)` ➔ `#ffffff14` |
| **10%** | `0.10` | `1a` | `rgba(66, 224, 158, 0.10)` ➔ `#42e09e1a` |
| **12%** | `0.12` | `1f` | `rgba(0, 0, 0, 0.12)` ➔ `#0000001f` |
| **15%** | `0.15` | `26` | `rgba(255, 255, 255, 0.15)` ➔ `#ffffff26` |
| **18%** | `0.18` | `2e` | `rgba(6, 195, 132, 0.18)` ➔ `#06c3842e` |
| **20%** | `0.20` | `33` | `rgba(0, 0, 0, 0.20)` ➔ `#00000033` |
| **25%** | `0.25` | `40` | `rgba(255, 255, 255, 0.25)` ➔ `#ffffff40` |
| **30%** | `0.30` | `4d` | `rgba(6, 195, 132, 0.30)` ➔ `#06c3844d` |
| **35%** | `0.35` | `59` | `rgba(255, 255, 255, 0.35)` ➔ `#ffffff59` |
| **40%** | `0.40` | `66` | `rgba(0, 0, 0, 0.40)` ➔ `#00000066` |
| **45%** | `0.45` | `73` | `rgba(255, 255, 255, 0.45)` ➔ `#ffffff73` |
| **50%** | `0.50` | `80` | `rgba(0, 0, 0, 0.50)` ➔ `#00000080` |
| **55%** | `0.55` | `8c` | `rgba(255, 255, 255, 0.55)` ➔ `#ffffff8c` |
| **60%** | `0.60` | `99` | `rgba(0, 0, 0, 0.60)` ➔ `#00000099` |
| **82%** | `0.82` | `d1` | `rgba(12, 22, 17, 0.82)` ➔ `#0c1611d1` |
| **97%** | `0.97` | `f7` | `rgba(18, 30, 23, 0.97)` ➔ `#121e17f7` |

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```css
/* ❌ ANTI-PATTERN: Sử dụng hàm rgba() và color-mix() trong file CSS */
.rogym-card-bad {
  background: rgba(12, 22, 17, 0.82); /* ❌ CẤM */
  border: 1px solid rgba(255, 255, 255, 0.07); /* ❌ CẤM */
  box-shadow: 0 4px 12px color-mix(in srgb, var(--primary) 20%, transparent); /* ❌ CẤM */
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```css
/* ✅ CHUẨN MỰC 1 (CSS Stylesheet): 100% sử dụng Design Tokens và mã 8-digit HEX */
.rogym-card-good {
  /* Ưu tiên 1: Biến Design Tokens ngữ nghĩa */
  background-color: var(--rogym-bg-surface);
  /* Ưu tiên 2: 8-digit HEX cho lớp viền trong suốt (Alpha 7% ➔ 12) */
  border: 1px solid #ffffff12;
  /* 8-digit HEX cho bóng đổ đổ bóng vi mô (Alpha 18% ➔ 2e) */
  box-shadow: 0 4px 12px #06c3842e;
}
```

```tsx
// ✅ CHUẨN MỰC 2 (Tailwind Arbitrary Values trong TSX): 100% dùng mã HEX hoặc CSS Variable
// ❌ CẤM: className="bg-[rgba(12,22,17,0.82)] border-[color-mix(in_srgb,red,blue)]"
import { Badge } from '@/components/ui'

export function StatusIndicatorBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      tone={isActive ? 'accent' : 'neutral'}
      className="bg-[#0c1611d1] border border-[#42e09e1a] text-[#42e09e]"
    >
      {isActive ? 'Đang hoạt động' : 'Tạm ngừng'}
    </Badge>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Trong file CSS có xuất hiện hàm `rgba(`, `rgb(`, `hsla(`, `color-mix(` nào không? (Phải quét sạch 100%).
- [ ] Các mã màu đục có đúng chuẩn 6 ký tự viết thường (`#06c384`) không?
- [ ] Các mã màu trong suốt có sử dụng đúng 2 ký tự alpha từ bảng tra cứu 19 mức (`#ffffff12`, `#0c1611d1`) không?
- [ ] Khi dùng Tailwind arbitrary value trong TSX (`bg-[...]`, `border-[...]`), có tuân thủ 100% mã HEX thay vì viết hàm `rgba` không?

---

## 3. Bảng Ánh Xạ Toàn Diện 1-1: Native & Nonsemantic sang Primitives & Semantic Tags

*(Sẽ được tích hợp đầy đủ 19 cặp ánh xạ chuẩn trong Sub-phase 2.4b)*

