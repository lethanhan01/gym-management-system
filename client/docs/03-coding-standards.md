# Chuyên Đề 03: 22 Tiêu Chuẩn Coding Standards Doanh Nghiệp (Enterprise Coding Standards & TypeScript Strict)

> **Dự án:** Doanh Nghiệp Phổ Quát & RoGym Management System Profile  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản Đồ Tài Liệu](./README.md)  
> **Tài liệu liên quan:** [`client/docs/01-architecture-and-structure.md`](./01-architecture-and-structure.md) | [`client/docs/02-state-management.md`](./02-state-management.md) | [`client/docs/08-semantic-design-system.md`](./08-semantic-design-system.md) | [`client/docs/09-accessibility.md`](./09-accessibility.md)  
> **Cơ sở tham chiếu quốc tế:**  
> - [MDN Web Docs - AbortController & AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)  
> - [MDN Web Docs - Intl.DateTimeFormat Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)  
> - [RFC 9457 - Problem Details for HTTP APIs (Thay thế RFC 7807)](https://datatracker.ietf.org/doc/html/rfc9457)  
> - [TypeScript 5.x Handbook - Narrowing & Discriminated Unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)  
> - [W3C WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)  
> - [Web Content Accessibility Guidelines (WCAG 2.2 AA)](https://www.w3.org/WAI/standards-guidelines/wcag/)  
> - [React.dev - Documentation](https://react.dev)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard — 15 Spokes & Universal Decoupling)  
> **Áp dụng cho:** Toàn bộ kỹ sư và mã nguồn phát triển giao diện trong thư mục `client/src/`  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory Enforcement)

---

## MỤC LỤC
1. [Triết Lý & Khung Chuẩn Mực 4 Phần](#1-triết-lý--khung-chuẩn-mực-4-phần)
2. [Danh Mục 22 Tiêu Chuẩn Coding Standards Doanh Nghiệp](#2-danh-mục-19-tiêu-chuẩn-coding-standards-doanh-nghiệp)
   - [Tiêu chuẩn 1: Semantic HTML First & Tháp Phân Tầng Ngữ Nghĩa](#tiêu-chuẩn-1-semantic-html-first--tháp-phân-tầng-ngữ-nghĩa)
   - [Tiêu chuẩn 2: Quản Trị Ngoại Lệ Có Cấu Trúc (Structured rogym-convention-exempt)](#tiêu-chuẩn-2-quản-trị-ngoại-lệ-có-cấu-trúc-structured-rogym-convention-exempt)
   - [Tiêu chuẩn 3: Primitive Boundary Enforcement](#tiêu-chuẩn-3-primitive-boundary-enforcement)
   - [Tiêu chuẩn 4: Performance & Memoization Tỉnh Táo](#tiêu-chuẩn-4-performance--memoization-tỉnh-táo)
   - [Tiêu chuẩn 5: Server State qua TanStack Query v5 & Query Key Factory](#tiêu-chuẩn-5-server-state-qua-tanstack-query-v5--query-key-factory)
   - [Tiêu chuẩn 6: Global Client State Tối Giản qua Zustand & Atomic Selectors](#tiêu-chuẩn-6-global-client-state-tối-giản-qua-zustand--atomic-selectors)
   - [Tiêu chuẩn 7: URL State First Cho Phân Trang, Lọc & Điều Hướng](#tiêu-chuẩn-7-url-state-first-cho-phân-trang-lọc--điều-hướng)
   - [Tiêu chuẩn 8: Design Tokens & 100% Mã Màu HEX Trong CSS](#tiêu-chuẩn-8-design-tokens--100-mã-màu-hex-trong-css)
   - [Tiêu chuẩn 9: Kỷ Luật Sử Dụng Tailwind CSS Utility Classes & BEM Stylesheet Boundaries](#tiêu-chuẩn-9-kỷ-luật-sử-dụng-tailwind-css-utility-classes--bem-stylesheet-boundaries)
   - [Tiêu chuẩn 10: Form Architecture Chuẩn Mực Tầng 1 & Tầng 2](#tiêu-chuẩn-10-form-architecture-chuẩn-mực-tầng-1--tầng-2)
   - [Tiêu chuẩn 11: Type Safety & Kỷ Luật TypeScript Tuyệt Đối (Cấm any)](#tiêu-chuẩn-11-type-safety--kỷ-luật-typescript-tuyệt-đối-cấm-any)
   - [Tiêu chuẩn 12: Khả Năng Tiếp Cận Tự Nhiên (Accessibility First - a11y)](#tiêu-chuẩn-12-khả-năng-tiếp-cận-tự-nhiên-accessibility-first---a11y)
   - [Tiêu chuẩn 13: Xử Lý Lỗi Tập Trung & Error Boundaries Phân Cấp](#tiêu-chuẩn-13-xử-lý-lỗi-tập-trung--error-boundaries-phân-cấp)
   - [Tiêu chuẩn 14: Clean Code & Khử Rác Debugging](#tiêu-chuẩn-14-clean-code--khử-rác-debugging)
   - [Tiêu chuẩn 15: Bắt Buộc ForwardRef & DisplayName Trên UI Primitives](#tiêu-chuẩn-15-bắt-buộc-forwardref--displayname-trên-ui-primitives)
   - [Tiêu chuẩn 16: Kiểm Thử Khả Dụng & Test-Driven Accessibility với Vitest 2.1 + RTL](#tiêu-chuẩn-16-kiểm-thử-khả-dụng--test-driven-accessibility-với-vitest-21--rtl)
   - [Tiêu chuẩn 17: Giới Hạn Kích Thước File (.tsx <= 250 dòng) & Cấu Trúc JSX](#tiêu-chuẩn-17-giới-hạn-kích-thước-file-tsx--250-dòng--cấu-trúc-jsx)
   - [Tiêu chuẩn 18: Anti-Magic Values, Đo Đạc Kích Thước & Thang Spacing Chuẩn](#tiêu-chuẩn-18-anti-magic-values-đo-đạc-kích-thước--thang-spacing-chuẩn)
   - [Tiêu chuẩn 19: Pure Render, Immutability & Naming Symmetry](#tiêu-chuẩn-19-pure-render-immutability--naming-symmetry)
   - [Tiêu chuẩn 20: Kỷ Luật Hủy Yêu Cầu Bất Đồng Bộ (AbortController & Request Cancellation)](#tiêu-chuẩn-20-kỷ-luật-hủy-yêu-cầu-bất-đồng-bộ-abortcontroller--request-cancellation)
   - [Tiêu chuẩn 21: Kỷ Luật Lưu Trữ Thời Gian UTC Server & Hiển Thị Đa Múi Giờ](#tiêu-chuẩn-21-kỷ-luật-lưu-trữ-thời-gian-utc-server--hiển-thị-đa-múi-giờ)
   - [Tiêu chuẩn 22: Cây Phân Cấp Lỗi Miền Doanh Nghiệp (Domain Error Hierarchy & RFC 9457)](#tiêu-chuẩn-22-cây-phân-cấp-lỗi-miền-doanh-nghiệp-domain-error-hierarchy--rfc-9457)
3. [Bảng Ánh Xạ Toàn Diện 1-1: Native & Nonsemantic sang Primitives & Semantic Tags](#3-bảng-ánh-xạ-toàn-diện-1-1-native--nonsemantic-sang-primitives--semantic-tags)
   - [3.1. Bảng Ma Trận Ánh Xạ 19 Cặp Chuẩn Mực](#31-bảng-ma-trận-ánh-xạ-19-cặp-chuẩn-mực)
   - [3.2. Cú Pháp Chú Thích Ngoại Lệ Chuẩn Doanh Nghiệp (rogym-convention-exempt)](#32-cú-pháp-chú-thích-ngoại-lệ-chuẩn-doanh-nghiệp-rogym-convention-exempt)
   - [3.3. Ba Mini Code Snippets Xử Lý Tình Huống Phức Tạp](#33-ba-mini-code-snippets-xử-lý-tình-huống-phức-tạp)
4. [Hệ Thống 19 Rules Kiểm Toán Tĩnh Tự Động & Baseline Snapshot](#4-hệ-thống-19-rules-kiểm-toán-tĩnh-tự-động--baseline-snapshot)
   - [4.1. Bảng Tra Cứu 19 Rules Kiểm Toán Tĩnh (6 Errors & 13 Warnings)](#41-bảng-tra-cứu-19-rules-kiểm-toán-tĩnh-6-errors--13-warnings)
   - [4.2. Bộ Lọc Ngữ Cảnh Bảo Toàn Số Dòng (Line-preserving Masking)](#42-bộ-lọc-ngữ-cảnh-bảo-toàn-số-dòng-line-preserving-masking)
   - [4.3. Cơ Chế Baseline Snapshot & Boy Scout Rule (Per-Rule, Per-File)](#43-cơ-chế-baseline-snapshot--boy-scout-rule-per-rule-per-file)
   - [4.4. Hướng Dẫn Vận Hành CLI & CI Gatekeeper](#44-hướng-dẫn-vận-hành-cli--ci-gatekeeper)
5. [Bảng Checklist Định Lượng 22 Tiêu Chuẩn Trước Khi Mở PR](#5-bảng-checklist-định-lượng-19-tiêu-chuẩn-trước-khi-mở-pr)

---

## 1. Triết Lý & Khung Chuẩn Mực 4 Phần

Bộ quy chuẩn lập trình RoGym được thiết lập để loại bỏ hoàn toàn tính tùy tiện trong viết mã, đảm bảo rằng mã nguồn của mọi kỹ sư trong dự án đều đạt cùng một đẳng cấp chất lượng doanh nghiệp.

Mỗi tiêu chuẩn bắt buộc phải tuân theo **Khung Chuẩn Mực 4 Phần**:
1. 🎯 **Mục Tiêu & Ý Nghĩa Kỹ Thuật:** Giải thích bản chất tại sao quy chuẩn này tồn tại và giá trị mang lại cho hệ thống.
2. ❌ **Anti-Pattern Bị Cấm (Don't Code):** Minh họa cách viết sai lầm phổ biến, phân tích rủi ro kỹ thuật và lỗi phát sinh.
3. ✅ **Chuẩn Mực RoGym Bắt Buộc (Do Code):** Minh họa giải pháp chuẩn hóa 100%, tuân thủ nguyên tắc Clean Code và khả năng mở rộng.
4. 🔍 **Checklist Tự Kiểm Tra:** Bộ câu hỏi kiểm tra nhanh để kỹ sư tự đánh giá trước khi gửi mã nguồn đi review.

---

## 2. Danh Mục 19 Tiêu Chuẩn Coding Standards Doanh Nghiệp

---

### Tiêu chuẩn 1: Semantic HTML First & Tháp Phân Tầng Ngữ Nghĩa

> [!NOTE]
> **Quy chuẩn Semantic Design tương ứng:** `SEM-HTML-001`, `SEM-HTML-002`, `SEM-HTML-003` (Semantic HTML & Primitives Boundary). Xem chi tiết tại [Chuyên Đề 08: Semantic Design System §2](./08-semantic-design-system.md#2-s1--semantic-html--primitives-boundary).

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

### Tiêu chuẩn 2: Quản Trị Ngoại Lệ Có Cấu Trúc (Structured rogym-convention-exempt)

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Trong quá trình xây dựng giao diện thực tế, có một số trường hợp kỹ thuật bắt buộc phải sử dụng thẻ `<div>`, `<span>`, hoặc ngoại lệ màu biểu đồ. Nhằm triệt tiêu sự tùy tiện và quản trị ngoại lệ một cách minh bạch, RoGym chuẩn hóa cơ chế **Quản Trị Ngoại Lệ Có Cấu Trúc (Structured Exemption Governance)**:
- **Cú pháp trong JSX / TSX:** `{/* rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể] */}`
- **Cú pháp trong TS / JS / CSS:** `// rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể]`
- **Hỗ trợ đa Rules:** Phân cách bằng dấu phẩy, ví dụ: `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS, NO_RAW_INTERACTIVE_ELEMENTS [Custom interactive wrapper] */}`
- **Bắt buộc lý do kỹ thuật:** Phần lý do nằm trong cặp ngoặc vuông `[...]` là điều kiện tiên quyết để công cụ kiểm toán và reviewer chấp thuận.
- **Khớp chính xác Rule ID:** Ngoại lệ chỉ miễn trừ duy nhất rule được chỉ định; các vi phạm khác trên cùng một dòng vẫn bị bắt bình thường.

#### Danh Mục 4 Trường Hợp Ngoại Lệ Hợp Lệ Được Chấp Nhận
1. **Thư viện bên thứ ba (Third-party Visualizations):** Recharts (`ResponsiveContainer`), Chart.js yêu cầu thẻ `div` bọc ngoài có kích thước cố định (`w-full h-80`).
2. **Floating UI / Popover Portals:** Các phần tử popup, tooltip, dropdown định vị tọa độ tuyệt đối (`fixed` / `absolute`) render ra ngoài cây DOM chính.
3. **Complex Layout Spacers:** Thẻ `div` thuần túy phân chia layout lưới hoặc flex đa cột responsive (`grid grid-cols-1 lg:grid-cols-3 gap-6`) không thể gán ngữ nghĩa riêng.
4. **Animation / Transition Wrappers:** Thẻ bọc phục vụ hiệu ứng chuyển động của Framer Motion hoặc CSS keyframe.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Dùng thẻ div trần không có chú thích ngoại lệ có cấu trúc, script audit sẽ báo vi phạm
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
// ✅ CHUẨN MỰC ROGYM: Bổ sung comment rogym-convention-exempt với Rule ID và lý do kỹ thuật rõ ràng
import { ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Card } from '@/components/ui'
import { TOKEN_COLORS } from '@/styles/token-values'

export function RevenueAnalyticsChart({ data }: { data: Array<{ month: string; revenue: number }> }) {
  return (
    <Card as="section" aria-labelledby="revenue-chart-title">
      <header className="pb-3 border-b border-[var(--rogym-border)]">
        <h2 id="revenue-chart-title" className="text-lg font-bold text-white">
          Doanh Thu Định Kỳ
        </h2>
      </header>

      {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Recharts ResponsiveContainer bắt buộc thẻ div cha có kích thước cố định] */}
      <div className="mt-4 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <Bar dataKey="revenue" fill={TOKEN_COLORS.teal} radius={[4, 4, 0, 0]} />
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
- [ ] Nếu bắt buộc phải dùng, đã có dòng `{/* rogym-convention-exempt: RULE_ID [Lý do] */}` giải thích lý do cụ thể chưa?
- [ ] Comment ngoại lệ có chỉ định chính xác tên Rule ID (`NO_NONSEMANTIC_TAGS`, `NO_MAGIC_DIMENSIONS`...) và có ngoặc vuông `[...]` chưa?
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
    select: (packages: Package[]) => packages.filter((pkg) => Number(pkg.price) > 0),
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

      {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Thanh ngang flex chứa các nút chuyển tab chuyên môn] */}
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
// ✅ CHUẨN MỰC 2 (Kỷ Luật Màu Sắc Trong JSX/TSX): 100% dùng Semantic Tokens hoặc CSS Variables
// ❌ CẤM TUYỆT ĐỐI: className="bg-[#0c1611d1] border-[#42e09e1a] text-[#42e09e]" hoặc bg-[rgba(...)]
import { Badge } from '@/components/ui'

export function StatusIndicatorBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      tone={isActive ? 'accent' : 'neutral'}
      className="bg-card border border-border text-primary"
    >
      {isActive ? 'Đang hoạt động' : 'Tạm ngừng'}
    </Badge>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Trong file CSS có xuất hiện hàm `rgba(`, `rgb(`, `hsla(`, `color-mix(`, hoặc mã 3-digit shorthand `#fff` nào không? (Phải sạch 100%).
- [ ] Các mã màu đục có đúng chuẩn 6 ký tự viết thường (`#06c384`) không?
- [ ] Các mã màu trong suốt có sử dụng đúng 2 ký tự alpha từ bảng tra cứu 19 mức (`#ffffff12`, `#0c1611d1`) không?
- [ ] Khi định kiểu trong TSX/JSX, có tuyệt đối không hardcode mã màu thô (HEX, RGB, RGBA) và sử dụng 100% Semantic Token (`bg-card`, `text-primary`) hoặc `TOKEN_COLORS` không?

---

### Tiêu chuẩn 9: Kỷ Luật Sử Dụng Tailwind CSS Utility Classes & BEM Stylesheet Boundaries

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Tailwind CSS cung cấp sự linh hoạt và tốc độ phát triển giao diện vượt trội. Tuy nhiên, nếu thiếu kỷ luật kiến trúc, mã nguồn giao diện sẽ nhanh chóng biến thành **"Class Soup"** (chuỗi class dài vô tận hàng chục tokens), gây khó khăn cho việc review, phá vỡ khả năng bảo trì và làm xói mòn hệ thống Design Token.

Để đảm bảo mã nguồn đạt chuẩn doanh nghiệp, RoGym thiết lập hệ thống ranh giới nghiêm ngặt giữa **Tailwind Utility Classes** và **BEM Stylesheets chuyên biệt**:

---

#### 1. Ma Trận Quyết Định Phân Định (Tailwind Utility vs. BEM Stylesheet Matrix)

Kỹ sư bắt buộc dựa vào bảng quyết định dưới đây trước khi lựa chọn phương thức định kiểu:

| Tiêu Chí Phân Định | Sử Dụng Tailwind Utility Classes | Bắt Buộc Tách BEM Stylesheet (`styles/components/*.css`) |
| :--- | :--- | :--- |
| **Quy mô số lượng classes** | Tối đa $\le 6$ utility classes trên một phần tử. | Vượt quá **6 classes** trên một phần tử. |
| **Mục đích định kiểu** | Tinh chỉnh vị trí một chiều (`flex`, `grid-cols-2`), khoảng cách (`mt-4`, `p-3`), căn lề, hiển thị text cơ bản. | Định hình cấu trúc hình khối nền tảng của Component, hệ thống viền, bo góc và bóng đổ nhiều lớp. |
| **Trạng thái & Tương tác** | Trạng thái hover/focus đơn giản (1 class thay đổi màu text/bg). | Tương tác đa trạng thái (`hover`, `active`, `focus-visible`, `disabled`) kèm CSS Transitions, `@keyframes` hoặc Animations. |
| **Pseudo-elements** | Không có hoặc chỉ là decorator đơn giản. | Sử dụng pseudo-elements (`::before`, `::after`), thanh cuộn tùy biến (`::-webkit-scrollbar`). |
| **Phạm vi tái sử dụng** | Các thẻ phụ trợ cục bộ bên trong một Page cụ thể. | Các UI Primitives cốt lõi (`components/ui/`, `components/shared/`) hoặc các Entity Card lặp lại trên nhiều trang. |
| **Quản lý UI State** | Logic ternary đơn giản (`isActive ? 'text-white' : 'text-neutral-400'`). | Quản lý state theo 3 pattern chuyên biệt (`.is-*`, `[data-state]`, `[data-*]`). |

---

#### 2. Quy Tắc Đặt Tên BEM Chuẩn Mực & Phân Định Rạch Ròi Modifier vs. State

Hệ thống CSS của RoGym (tại `client/src/styles/components/*.css`) tuân thủ nghiêm ngặt quy ước **BEM + State Architecture** (tham chiếu [`06-styling-and-design-tokens.md`](./06-styling-and-design-tokens.md)):

```
.rogym-{block}                      ← Khối gốc (Block)
.rogym-{block}__{element}           ← Phần tử cấu thành (Element)
.rogym-{block}--{modifier}          ← Biến thể thiết kế tĩnh (Static Modifier)
.rogym-{block}__{element}--{modifier}
.rogym-{block}.is-{state}           ← Trạng thái động từ JavaScript (Dynamic State)
```

##### ⚠️ Nguyên Tắc Vàng: Không Trộn Lẫn Modifier và State
- **Static Modifier (`--modifier`):** Đại diện cho **biến thể thiết kế tĩnh** được xác định qua React Props (ví dụ: `variant="danger"`, `size="compact"`, `tone="accent"`). Thuộc tính này không tự động biến đổi trong vòng đời hiển thị trừ khi prop thay đổi.
  - *Ví dụ chuẩn:* `.rogym-btn--danger`, `.rogym-card--glass`, `.rogym-badge--accent`.
- **Dynamic State (`.is-{state}`):** Đại diện cho **trạng thái giao diện động** được điều khiển qua JavaScript state, tương tác người dùng hoặc luồng nạp dữ liệu.
  - *Ví dụ chuẩn:* `.rogym-btn.is-active`, `.rogym-sidebar.is-expanded`, `.rogym-modal.is-open`.
- **Cấm Tuyệt Đối:**
  - ❌ **CẤM:** `.rogym-btn--is-active` (Đặt tiền tố state vào modifier).
  - ❌ **CẤM:** `.rogym-card--loading` (Dùng modifier thay cho dynamic state).
  - ✅ **CHUẨN MỰC:** `.rogym-btn--danger.is-active` (Kết hợp modifier và state độc lập).

---

#### 3. Mô Hình 3 Nguồn Gốc State Trong CSS

Khi định nghĩa trạng thái giao diện trong stylesheet, kỹ sư bắt buộc chọn đúng pattern dựa trên **nguồn gốc phát sinh state**:

| State Đến Từ Đâu | Pattern Bắt Buộc | Ví Dụ Cụ Thể Trong RoGym |
| :--- | :--- | :--- |
| **JavaScript Class Toggle** | `.is-{state}` | `.rogym-sidebar.is-expanded`, `.rogym-filter-chip.is-active` |
| **Radix UI / Headless UI Slots** | `[data-state="{value}"]` | `.rogym-select[data-state="open"]`, `.rogym-dropdown__item[data-highlighted]` |
| **Dữ Liệu Nghiệp Vụ / API Domain** | `[data-{field}="{value}"]` | `[data-tone="success"]` (từ prop `tone`), `[data-status="active"]` (từ API field) |

---

#### 4. Kỷ Luật Arbitrary Values & 5 Nguyên Tắc Giữ Mã Nguồn Sạch, Dễ Bảo Trì

1. **Tuyệt Đối Cấm Mã Màu Thô (HEX, RGB, RGBA, HSL) Trong JSX/TSX:**
   - ❌ **CẤM:** `className="bg-[#03150d] text-[#77ffaa] border-[#222222]"`, `className="bg-[rgba(12,22,17,0.8)]"`, hoặc `style={{ color: '#06c384' }}`.
   - ✅ **BẮT BUỘC:** Sử dụng Tailwind Semantic Tokens (`bg-primary`, `bg-card`, `text-primary`, `border-border`), biến CSS Design Token ngữ nghĩa (`bg-[var(--rogym-bg-surface)]`), hoặc hằng số `TOKEN_COLORS` từ `@/styles/token-values.ts` khi truyền props cho Canvas/Recharts.
2. **Cấm Magic Dimensions & Arbitrary Spacing:**
   - ❌ **CẤM:** `w-[327px]`, `h-[73px]`, `p-[19px]`, `top-[13px]`, `gap-[11px]` — việc hardcode pixel tùy tiện phá vỡ hệ thống lưới 8pt chuẩn và làm vỡ layout trên mobile LINE LIFF.
   - ✅ **BẮT BUỘC:** Dùng thang Spacing Scale chuẩn của Tailwind (`p-2`, `p-4`, `p-6`, `h-11` cho touch target 44px) hoặc CSS layout variables (`--rogym-container-width`, `--rogym-bottom-nav-height`).
3. **Cấm Magic Z-Index (Tránh Z-Index War):**
   - ❌ **CẤM:** `z-[9999]`, `z-[100]`, `z-[99999]` rải rác trong component làm đảo lộn thứ tự xếp lớp, khiến dropdown/modal/toast che khuất lẫn nhau ngoài tầm kiểm soát.
   - ✅ **BẮT BUỘC:** Tuân thủ thang Z-Index phân tầng có kiểm soát: `z-10` (sticky header), `z-20` (dropdown/popover), `z-50` (modal/dialog overlay), `z-100` (toast notification).
4. **Cấm Nhúng Thẻ SVG Raw Trực Tiếp Trong Page:**
   - ❌ **CẤM:** Nhúng hàng chục dòng thẻ `<svg><path ... /></svg>` thủ công làm phình to file component, gây khó đọc và không đồng nhất nét vẽ.
   - ✅ **BẮT BUỘC:** Sử dụng biểu tượng từ thư viện chuẩn `lucide-react` hoặc UI primitive `<Icon name="..." size="..." />`.
5. **Cấm Hardcode Chuỗi API URLs Trong JSX:**
   - ❌ **CẤM:** Viết chuỗi literal `'/api/v1/packages'` hoặc `http://...` trực tiếp trong component render hay hook nội bộ.
   - ✅ **BẮT BUỘC:** Gọi tập trung qua Service SDK (`packageService.list()`) hoặc custom query hooks (`useActivePackagesQuery`).
6. **Hợp Nhất Class Có Điều Kiện Qua Helper `cn()`:**
   - Luôn sử dụng hàm `cn()` từ `@/lib/utils` (tích hợp `clsx` và `twMerge`).
   - Cấm phép cộng chuỗi thô (`'classA ' + (cond ? 'classB' : '')`).

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN 1: "Class Soup" nhồi nhét hơn 15 classes, cộng chuỗi thủ công và hardcode hex tùy tiện
export function BadTrainerBadge({ isOnline, customColor }: { isOnline: boolean; customColor: string }) {
  return (
    <div className={'p-2 rounded-lg text-sm ' + (isOnline ? 'bg-[#00ff88] text-[#003311]' : 'bg-[#333333] text-[#888888]') + ' flex items-center justify-between border border-[#222222] shadow-lg hover:scale-105 transition-all duration-300'}>
      <span>Trạng thái</span>
    </div>
  )
}

// ❌ ANTI-PATTERN 2: Đặt tên class BEM vi phạm (trộn lẫn modifier và state)
// .rogym-btn--is-active  <-- SAI! Cấm gộp tiền tố is- vào modifier
// .rogym-card--is-loading <-- SAI!
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)

##### Ví Dụ 1: Component Đơn Giản Dưới Ngưỡng 6 Classes Dùng Tailwind Utility + `cn()`
```tsx
// ✅ CHUẨN MỰC 1: Dưới ngưỡng 6 classes, kết hợp class động sạch sẽ bằng cn()
import { Badge } from '@/components/ui'
import { cn } from '@/lib/utils'

export interface TrainerStatusBadgeProps {
  isOnline: boolean
  className?: string
}

export function TrainerStatusBadge({ isOnline, className }: TrainerStatusBadgeProps) {
  return (
    <Badge
      tone={isOnline ? 'accent' : 'neutral'}
      className={cn(
        'font-medium tracking-wide transition-colors',
        isOnline ? 'text-emerald-300' : 'text-neutral-400',
        className
      )}
    >
      {isOnline ? 'Đang trực tuyến' : 'Ngoại tuyến'}
    </Badge>
  )
}
```

##### Ví Dụ 2: Component Phức Tạp Vượt Ngưỡng Tách BEM Stylesheet & Quản Lý State Động
```css
/* ✅ CHUẨN MỰC 2 (CSS): client/src/styles/components/trainer.css */
/* Block */
.rogym-trainer-card {
  position: relative;
  border-radius: var(--rogym-radius-lg);
  border: 1px solid #ffffff12;
  background-color: var(--rogym-bg-surface);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, border-color 0.25s ease;
}

/* Static Modifier: Biến thể thiết kế tĩnh */
.rogym-trainer-card--featured {
  border-color: #42e09e66;
  background-color: #0c1611d1;
}

/* Dynamic State: Trạng thái tương tác động từ JavaScript */
.rogym-trainer-card.is-selected {
  border-color: #06c384;
  box-shadow: 0 0 0 2px #06c3844d, 0 8px 24px #06c38426;
}

/* Hover effect */
.rogym-trainer-card:hover:not(.is-disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px #06c38426;
}
```

```tsx
// ✅ CHUẨN MỰC 3 (TSX Component): Tận dụng BEM Block, Static Modifier, Dynamic State và Semantic HTML
import { forwardRef } from 'react'
import { Card, Button, Badge } from '@/components/ui'
import { cn } from '@/lib/utils'

export interface TrainerFeaturedCardProps {
  name: string
  rating: number
  isFeatured?: boolean
  isSelected?: boolean
  onSelect?: () => void
  className?: string
}

export const TrainerFeaturedCard = forwardRef<HTMLElement, TrainerFeaturedCardProps>(
  ({ name, rating, isFeatured = false, isSelected = false, onSelect, className }, ref) => {
    return (
      <Card
        ref={ref}
        as="article"
        className={cn(
          'rogym-trainer-card p-5',
          isFeatured && 'rogym-trainer-card--featured',
          isSelected && 'is-selected',
          className
        )}
        aria-label={`Thông tin huấn luyện viên ${name}`}
      >
        <header className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{name}</h3>
          <Badge tone={isFeatured ? 'accent' : 'neutral'}>
            Rating: {rating.toFixed(1)}
          </Badge>
        </header>

        <p className="mt-2 text-sm text-[var(--rogym-text-secondary)]">
          Huấn luyện viên thể hình chuyên nghiệp với chứng chỉ quốc tế và lộ trình cá nhân hóa.
        </p>

        <footer className="mt-4 flex items-center justify-end">
          <Button
            variant={isSelected ? 'outline-white' : 'primary'}
            size="compact"
            onClick={onSelect}
          >
            {isSelected ? 'Đã chọn' : 'Chọn huấn luyện viên'}
          </Button>
        </footer>
      </Card>
    )
  }
)
TrainerFeaturedCard.displayName = 'TrainerFeaturedCard'
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Phần tử giao diện có vượt quá ngưỡng 6 utility classes trực tiếp không? (Nếu vượt quá 6 classes, đã tách sang BEM stylesheet chưa?).
- [ ] Tên class BEM có tuân thủ đúng chuẩn `.rogym-{block}__{element}--{modifier}` không?
- [ ] Trạng thái động từ JavaScript có sử dụng lớp `.is-{state}` thay vì gán trực tiếp vào modifier không?
- [ ] Các trạng thái domain nghiệp vụ có sử dụng đúng attribute `[data-*]` không?
- [ ] Có xuất hiện bất kỳ mã màu arbitrary tự do ngoài bảng Design Token (`bg-[#...]`, `text-[#...]`) không?
- [ ] Logic kết hợp class có điều kiện đã sử dụng helper `cn()` thay vì cộng chuỗi thủ công chưa?

---

### Tiêu chuẩn 10: Form Architecture Chuẩn Mực Tầng 1 & Tầng 2

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Form là trung tâm của các tương tác nghiệp vụ phòng tập (đăng ký hội viên, tạo gói tập, chấm công, thanh toán). Đây cũng là nơi phát sinh nhiều lỗi nhất về tính tiếp cận (a11y), mất dữ liệu hoặc gửi request trùng lặp (double submit).

RoGym chuẩn hóa kiến trúc Form thành **2 Tầng chặt chẽ**:
1. **Tầng 1 (Chuẩn hiện hành bắt buộc 100% trên toàn bộ Codebase):**
   - **Tuyệt đối cấm** sử dụng thẻ raw native `<form>` trên tầng Page hoặc Feature component. Mọi form bắt buộc bọc trong primitive component `<Form>` từ `@/components/ui`.
   - Component `<Form>` tự động tích hợp:
     - `noValidate` (mặc định `true` để vô hiệu hóa tooltip thô của trình duyệt, trao toàn quyền kiểm soát thông báo lỗi cho ứng dụng).
     - `role="form"` tự động kích hoạt khi có `aria-label` hoặc `aria-labelledby`.
     - `preventEnterSubmit` ngăn người dùng vô tình gửi form khi nhấn phím Enter trên ô nhập liệu đơn lẻ.
   - Mọi ô nhập liệu bắt buộc bọc trong `<FormField label="..." required error={...}>`: Tự động đồng bộ liên kết 2 chiều giữa `<label htmlFor="id">` và `<input id="...">`, tự động gắn `aria-invalid="true"` và liên kết `aria-describedby` với thông báo lỗi.
   - Nút gửi form bắt buộc sử dụng primitive `<SubmitButton loading={isSubmitting}>`: Tự động khóa phím trong lúc gửi request và hiển thị hiệu ứng spinner chuyên nghiệp.
2. **Tầng 2 (Chuẩn mở rộng nâng cao — React Hook Form + Zod):**
   - Tích hợp `useForm` kết hợp bộ chuyển đổi `zodResolver(schema)`.
   - Tuyên bố Validation Schema thông qua Zod và suy diễn kiểu dữ liệu tự động (`type FormInput = z.infer<typeof schema>`), bảo đảm 100% Type-Safe từ Client Validation đến Service Payload.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Dùng thẻ raw form, div soup bọc input, raw button thiếu visual loading indicator
export function BadPackageForm() {
  return (
    <form onSubmit={(e) => { e.preventDefault(); console.log('submitted') }}>
      <div className="input-group">
        <label>Tên gói tập</label>
        <input type="text" placeholder="Nhập tên" />
      </div>
      <button type="submit">Lưu gói tập</button>
    </form>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC 1 (Form Tầng 1): Controlled State + RoGym Primitives (<Form>, <FormField>, <SubmitButton>)
import { useState, type FormEvent } from 'react'
import { Card, Form, FormField, Input, SubmitButton } from '@/components/ui'

export interface CreatePackageFormValues {
  packageName: string
  price: string
}

export function CreatePackageForm({ onSuccess }: { onSuccess: () => void }) {
  const [values, setValues] = useState<CreatePackageFormValues>({ packageName: '', price: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof CreatePackageFormValues, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    // Component <Form> đã bật noValidate mặc định
    const nextErrors: Partial<Record<keyof CreatePackageFormValues, string>> = {}
    if (!values.packageName.trim()) {
      nextErrors.packageName = 'Vui lòng nhập tên gói tập'
    }
    if (!values.price.trim() || Number(values.price) <= 0) {
      nextErrors.price = 'Giá gói tập phải lớn hơn 0'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)
    try {
      // Giả lập gọi Service API...
      await new Promise((resolve) => setTimeout(resolve, 800))
      onSuccess()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card as="section" variant="compact" aria-label="Tạo mới gói tập thể hình">
      <Form
        onSubmit={handleSubmit}
        aria-label="Biểu mẫu tạo gói tập"
        preventEnterSubmit
        className="space-y-4"
      >
        <FormField label="Tên gói tập" required error={errors.packageName}>
          <Input
            value={values.packageName}
            onChange={(e) => setValues((prev) => ({ ...prev, packageName: e.target.value }))}
            placeholder="Ví dụ: Gói Platinum 3 Tháng"
          />
        </FormField>

        <FormField label="Giá gói (VND)" required error={errors.price}>
          <Input
            type="number"
            value={values.price}
            onChange={(e) => setValues((prev) => ({ ...prev, price: e.target.value }))}
            placeholder="Ví dụ: 1500000"
          />
        </FormField>

        <footer className="pt-2">
          <SubmitButton loading={isSubmitting} fullWidth>
            Xác nhận tạo gói tập
          </SubmitButton>
        </footer>
      </Form>
    </Card>
  )
}
```

```tsx
// ✅ CHUẨN MỰC 2 (Form Tầng 2): React Hook Form + Zod Schema + RoGym Primitives
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, Form, FormField, Input, SubmitButton } from '@/components/ui'

// 1. Khai báo Zod Schema chặt chẽ
export const memberRegisterSchema = z.object({
  fullName: z.string().min(2, 'Họ và tên phải có ít nhất 2 ký tự').max(50, 'Tối đa 50 ký tự'),
  phoneNumber: z.string().regex(/^(0|\+84)[3|5|7|8|9][0-9]{8}$/, 'Số điện thoại không hợp lệ'),
})

// 2. Tự động suy diễn kiểu dữ liệu Type an toàn
export type MemberRegisterInput = z.infer<typeof memberRegisterSchema>

export function MemberRegisterWizardForm({ onSuccess }: { onSuccess: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MemberRegisterInput>({
    resolver: zodResolver(memberRegisterSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
    },
  })

  const onSubmit = async (data: MemberRegisterInput) => {
    // Dữ liệu data đã được Zod xác thực 100% Type-safe
    await new Promise((resolve) => setTimeout(resolve, 600))
    onSuccess()
  }

  return (
    <Card as="section" variant="compact" aria-label="Đăng ký tài khoản hội viên">
      <Form
        onSubmit={handleSubmit(onSubmit)}
        aria-label="Biểu mẫu đăng ký hội viên mới"
        className="space-y-4"
      >
        <FormField label="Họ và tên hội viên" required error={errors.fullName?.message}>
          <Input
            {...register('fullName')}
            placeholder="Nguyễn Văn A"
            aria-invalid={!!errors.fullName}
          />
        </FormField>

        <FormField label="Số điện thoại liên hệ" required error={errors.phoneNumber?.message}>
          <Input
            {...register('phoneNumber')}
            placeholder="0912345678"
            aria-invalid={!!errors.phoneNumber}
          />
        </FormField>

        <footer className="pt-2">
          <SubmitButton loading={isSubmitting} fullWidth>
            Hoàn tất đăng ký
          </SubmitButton>
        </footer>
      </Form>
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Đã thay thế 100% thẻ native `<form>` bằng primitive `<Form>` chưa?
- [ ] Biểu mẫu có được cung cấp thuộc tính `aria-label` hoặc `aria-labelledby` để định danh ngữ nghĩa không?
- [ ] Tất cả các trường nhập liệu có được bao bọc bằng `<FormField>` với nhãn `label` và lỗi `error` tương ứng không?
- [ ] Nút gửi form có sử dụng `<SubmitButton>` và được truyền prop `loading` đầy đủ không?
- [ ] Trong các form phức tạp, schema Zod có đồng bộ kiểu dữ liệu chặt chẽ qua `z.infer` không?

---

### Tiêu chuẩn 11: Type Safety & Kỷ Luật TypeScript Tuyệt Đối (Cấm any)

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
TypeScript là công cụ cốt lõi đảm bảo độ tin cậy của RoGym. Việc sử dụng `any` vô hiệu hóa hoàn toàn cơ chế kiểm tra kiểu tĩnh (Static Type Checking), biến mã nguồn thành JavaScript không được kiểm soát và ẩn chứa nguy cơ gây sập ứng dụng (Runtime TypeErrors).

RoGym thực thi kỷ luật Type Safety tuyệt đối:
1. **Cấm Triệt Để `any`:**
   - Nghiêm cấm hoàn toàn `: any`, `as any`, `<any>`, `Record<string, any>`.
   - CI và static scanner sẽ từ chối mọi PR chứa từ khóa `any`.
2. **Sử Dụng `unknown` Kết Hợp Type Narrowing:**
   - Dữ liệu nhận từ bên ngoài (API response body, `localStorage`, `JSON.parse()`, hoặc mệnh đề `catch (error)`) bắt buộc phải được khai báo là `unknown`.
   - Chỉ được phép truy cập thuộc tính sau khi đã thu hẹp kiểu dữ liệu an toàn thông qua Type Guards (`typeof`, `instanceof`) hoặc Custom Type Guard Functions (`function isApiError(err: unknown): err is AppApiError`).
3. **Mô Hình Hóa Trạng Thái Bằng Discriminated Unions:**
   - Các quy trình đa trạng thái (trạng thái thanh toán, tiến trình onboarding, trạng thái nạp dữ liệu) bắt buộc sử dụng Discriminated Unions có trường phân biệt (Discriminant property như `status: 'idle' | 'pending' | 'success' | 'error'`) thay vì đặt nhiều cờ boolean rời rạc (`isLoading`, `isSuccess`, `isError`).
4. **Toán Tử `satisfies`:**
   - Sử dụng toán tử `satisfies` khi định nghĩa các bảng hằng số hoặc cấu hình để kiểm tra tính hợp lệ về mặt cấu trúc mà vẫn giữ nguyên tính cụ thể của kiểu dữ liệu gốc.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Dùng any vô tội vạ, ép kiểu liều lĩnh, phá vỡ Type Safety
export function BadApiHandler() {
  const handleFetch = async () => {
    try {
      const response: any = await fetch('/api/packages')
      const data: any = await response.json()
      console.log(data.nonExistentField.name) // Crash runtime!
    } catch (err: any) {
      alert(err.message)
    }
  }
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC 1: Xử lý ngoại lệ an toàn với unknown và Custom Type Guard
export interface AppApiError {
  code: string
  message: string
  statusCode: number
}

// Custom Type Guard kiểm tra cấu trúc lỗi
export function isAppApiError(error: unknown): error is AppApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    'statusCode' in error &&
    typeof (error as Record<string, unknown>).message === 'string'
  )
}

export function parseErrorMessage(error: unknown): string {
  if (isAppApiError(error)) {
    return `[${error.code}] ${error.message}`
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Đã xảy ra lỗi không xác định, vui lòng thử lại sau.'
}
```

```tsx
// ✅ CHUẨN MỰC 2: Discriminated Unions quản lý trạng thái thanh toán gói tập Type-Safe
import { Card, Badge, Button } from '@/components/ui'

export type PaymentTransactionState =
  | { status: 'idle' }
  | { status: 'pending'; transactionCode: string }
  | { status: 'success'; transactionCode: string; amount: number; invoiceUrl: string }
  | { status: 'failed'; transactionCode: string; errorCode: string; retryable: boolean }

export function PaymentStatusBanner({
  state,
  onRetry,
}: {
  state: PaymentTransactionState
  onRetry: () => void
}) {
  return (
    <Card as="article" variant="compact" aria-label="Trạng thái giao dịch">
      {state.status === 'idle' && (
        <p className="text-sm text-neutral-400">Sẵn sàng khởi tạo thanh toán.</p>
      )}

      {state.status === 'pending' && (
        <header className="flex items-center justify-between">
          <p className="text-sm text-amber-400">Đang xử lý giao dịch: {state.transactionCode}</p>
          <Badge tone="warning">Đang chờ</Badge>
        </header>
      )}

      {state.status === 'success' && (
        <header className="flex items-center justify-between">
          <p className="text-sm text-emerald-400">
            Thanh toán thành công ({state.amount.toLocaleString('vi-VN')} VND)
          </p>
          <Badge tone="accent">Thành công</Badge>
        </header>
      )}

      {state.status === 'failed' && (
        <footer className="flex items-center justify-between gap-3">
          <p className="text-sm text-rose-400">Giao dịch thất bại: Mã {state.errorCode}</p>
          {state.retryable && (
            <Button variant="outline-white" size="compact" onClick={onRetry}>
              Thử lại
            </Button>
          )}
        </footer>
      )}
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Trong toàn bộ file có xuất hiện bất kỳ từ khóa `: any`, `as any`, `<any>` nào không?
- [ ] Mọi khối `catch (error)` có được gán kiểu `unknown` và kiểm tra qua Type Guard trước khi sử dụng không?
- [ ] Các đối tượng phản hồi từ API có interface/type cụ thể rõ ràng không?
- [ ] Các quy trình nghiệp vụ nhiều nhánh trạng thái có được mô hình hóa bằng Discriminated Unions không?

---

### Tiêu chuẩn 12: Khả Năng Tiếp Cận Tự Nhiên (Accessibility First - a11y)

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Khả năng tiếp cận (Accessibility - a11y) là tiêu chuẩn chất lượng nền tảng của RoGym, đảm bảo mọi người dùng — bao gồm người dùng sử dụng bàn phím thuần túy (Keyboard Navigation) hoặc trình đọc màn hình (Screen Readers) — đều có trải nghiệm mượt mà theo chuẩn **W3C WCAG 2.2 Level AA**.

Các nguyên tắc a11y cốt lõi:
1. **Quy Tắc Tên Tiếp Cận (Accessible Name):**
   - Mọi nút bấm và liên kết tương tác bắt buộc phải có nhãn tiếp cận rõ ràng:
     - Button có chữ: Trình đọc màn hình tự động đọc nội dung text bên trong (`<Button>Thêm hội viên</Button>`).
     - Button chỉ chứa Icon (Icon-only Button): **BẮT BUỘC PHẢI CÓ** thuộc tính `aria-label` mô tả rõ hành động và đối tượng (`<Button variant="ghost" size="compact" aria-label="Chỉnh sửa thông tin hội viên Nguyễn Văn A">`).
2. **Form Accessibility & Field Association:**
   - Mọi ô nhập liệu bắt buộc phải có nhãn `<label>` liên kết trực tiếp qua `htmlFor` và `id`.
   - Khi có lỗi, trường nhập liệu phải có `aria-invalid="true"` và trỏ đến thông báo lỗi qua `aria-describedby` (Đã được primitive `<FormField>` tự động xử lý).
3. **Phân Cấp Heading Mạch Lạc (Heading Hierarchy):**
   - Mỗi trang chỉ có DUY NHẤT một thẻ `<h1>` (được render từ `<PageHeader>`).
   - Các phân vùng nội dung lớn dùng `<h2>`.
   - Các thẻ card thực thể hoặc widget con dùng `<h3>`.
   - Tuyệt đối không nhảy cóc cấp độ heading (ví dụ từ `h1` nhảy trực tiếp xuống `h4`).
4. **Hiển Thị Trạng Thái Bàn Phím (Keyboard Focus Visible):**
   - Không bao giờ thiết lập CSS `outline: none` mà không có lớp thay thế rõ ràng cho trạng thái `:focus-visible`. Người dùng duyệt phím qua phím `Tab` phải luôn thấy rõ phần tử đang được focus.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Nút Icon trần không có accessible name, nhảy cấp heading h1 sang h4
export function BadAccessibleCard() {
  return (
    <div className="card">
      <h4>Tiêu đề bị nhảy cấp</h4>
      <button onClick={() => {}}>
        <svg>{/* icon không có nhãn tiếp cận */}</svg>
      </button>
    </div>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC: Phân cấp Heading mạch lạc, Accessible Name cho Icon Button và FormField
import { forwardRef } from 'react'
import { Trash2, Edit3 } from 'lucide-react'
import { Card, Button, Badge } from '@/components/ui'

export interface MemberListItemProps {
  id: string
  fullName: string
  status: 'active' | 'suspended'
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export const MemberListItem = forwardRef<HTMLElement, MemberListItemProps>(
  ({ id, fullName, status, onEdit, onDelete }, ref) => {
    return (
      <Card
        ref={ref}
        as="article"
        variant="compact"
        aria-labelledby={`member-name-${id}`}
        className="flex items-center justify-between p-4"
      >
        <header className="flex items-center gap-3">
          {/* Phân cấp heading h3 chuẩn mực cho đơn vị thực thể */}
          <h3 id={`member-name-${id}`} className="text-sm font-semibold text-white">
            {fullName}
          </h3>
          <Badge tone={status === 'active' ? 'accent' : 'neutral'}>
            {status === 'active' ? 'Hoạt động' : 'Tạm khóa'}
          </Badge>
        </header>

        {/* Nút bấm chỉ có Icon BẮT BUỘC có aria-label mô tả cụ thể kèm ngữ cảnh */}
        <footer className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="compact"
            aria-label={`Chỉnh sửa thông tin hội viên ${fullName}`}
            onClick={() => onEdit(id)}
          >
            <Edit3 className="h-4 w-4 text-neutral-300" aria-hidden="true" />
          </Button>

          <Button
            variant="danger"
            size="compact"
            aria-label={`Xóa tài khoản hội viên ${fullName}`}
            onClick={() => onDelete(id)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </footer>
      </Card>
    )
  }
)
MemberListItem.displayName = 'MemberListItem'
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Tất cả các nút bấm chỉ có Icon (Icon-only buttons) đã được gán thuộc tính `aria-label` đầy đủ chưa?
- [ ] Phân cấp tiêu đề trên trang có liên tục (`h1` ➔ `h2` ➔ `h3`) và không bị nhảy cóc không?
- [ ] Các trường form nhập liệu có liên kết nhãn label qua `htmlFor` và `id` không?
- [ ] Trạng thái `:focus-visible` có hiển thị viền tương phản rõ nét khi duyệt bằng bàn phím (phím Tab) không?
- [ ] Các icon trang trí đi kèm chữ có được gắn `aria-hidden="true"` để tránh đọc lặp từ trên Screen Reader không?

---

### Tiêu chuẩn 13: Xử Lý Lỗi Tập Trung & Error Boundaries Phân Cấp

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Trong một Single Page Application quy mô lớn như RoGym, sự cố cục bộ tại một thành phần đơn lẻ (ví dụ: máy chủ trả về lỗi 500 cho widget lịch tập, hoặc lỗi kết nối mạng chập chờn) **tuyệt đối không được phép làm sập trắng toàn bộ ứng dụng (White Screen of Death)**.

Đồng thời, hệ thống phải phân định rõ ràng giữa **Hard Error** (lỗi nghiêm trọng làm hỏng cấu trúc render) và **Soft Error** (lỗi nghiệp vụ validation hoặc xung đột dữ liệu).

---

#### 1. Ma Trận Phân Định Xử Lý Lỗi: Hard Error vs. Soft Error

| Tiêu Chí | Hard Error (Lỗi Nghiêm Trọng / Crash) | Soft Error (Lỗi Mềm Nghiệp Vụ) |
| :--- | :--- | :--- |
| **Bản chất lỗi** | Lỗi 500 Internal Server, rớt mạng toàn phần (Network failure), lỗi cú pháp rendering trong React. | Lỗi 400 Bad Request, 401 Hết phiên, 404 Not Found, 409 Conflict, lỗi xác thực Form Validation. |
| **Cơ chế bắt lỗi** | Ném lỗi lên `<QueryErrorResetBoundary>` và `<ErrorBoundary>` gần nhất. | Bắt tại callback `onError` của Mutation hoặc Global QueryCache. |
| **Hành vi giao diện** | Thay thế phân vùng bị lỗi bằng Giao diện Phục hồi (Fallback Card) có tiêu đề và thông báo rõ ràng. | **Giữ nguyên 100% giao diện hiện tại**, không làm mất dữ liệu người dùng đang nhập dở. |
| **Thông báo người dùng** | Fallback UI chứa nút bấm **"Thử lại"** hoặc **"Quay về trang chủ"**. | Hiển thị Notification Toast (`toast.error(...)`) nổi ở góc màn hình. |
| **Cơ chế phục hồi** | Gọi `reset()` từ TanStack Query để xóa Query error cache và tự động nạp lại dữ liệu. | Người dùng chỉnh sửa lại dữ liệu trên ô input và nhấn Submit lại. |

---

#### 2. Kiến Trúc 3 Tầng Phối Hợp Giữa TanStack Query v5, Error Boundary & Toast

1. **Tầng 1 — Route-Level Error Boundary (Lỗi Cấp Trang):**
   - Bọc toàn bộ các Route tại `AppRoutes.tsx`.
   - Bắt các lỗi crash diện rộng không thể phục hồi tại cấp độ trang, cung cấp nút điều hướng quay về trang chủ (`onNavigateHome`).
2. **Tầng 2 — Widget-Level TanStack Query Error Boundary (Hard Error Cục Bộ):**
   - Phối hợp giữa component `<QueryErrorResetBoundary>` của TanStack Query v5 và primitive `<ErrorBoundary>` của RoGym.
   - Khai báo `throwOnError: true` (hoặc predicate function `(err) => err.statusCode >= 500`) trên các hook `useQuery`.
   - Truyền hàm `reset` từ `<QueryErrorResetBoundary>` vào prop `onReset={reset}` của `<ErrorBoundary>`. Khi người dùng click nút "Thử lại", toàn bộ query cache trong ranh giới đó sẽ được reset và tự động refetch dữ liệu.
   - Bắt buộc truyền prop `resetKeys={[filterId, selectedDate]}` để tự động xóa lỗi khi người dùng đổi tham số lọc.
3. **Tầng 3 — Mutation & Toast Notification (Soft Error Nghiệp Vụ):**
   - Áp dụng cho các thao tác gửi dữ liệu (`useMutation`).
   - Sử dụng hàm chuẩn hóa lỗi `parseErrorMessage(error)` từ `@/lib/api-error` kết hợp `toast.error(message)` từ `@/lib/toast`.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN 1: Nuốt lỗi bằng try/catch rỗng, không hiển thị bất kỳ phản hồi nào
export function BadScheduleWidget() {
  try {
    // Gọi API...
  } catch {
    // Im lặng nuốt lỗi, UI chết đứng không phản hồi
  }
}

// ❌ ANTI-PATTERN 2: Ném lỗi validation làm crash vỡ cả trang của người dùng
// useMutation({
//   onError: (err) => { throw err } // SAI! Biến soft error thành hard crash
// })
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)

##### Ví Dụ 1: Phối Hợp `<QueryErrorResetBoundary>` + `<ErrorBoundary>` cho Widget Dữ Liệu
```tsx
// ✅ CHUẨN MỰC 1: Phối hợp TanStack Query v5 QueryErrorResetBoundary và RoGym ErrorBoundary
import { useState } from 'react'
import { useQuery, QueryErrorResetBoundary } from '@tanstack/react-query'
import { Card, Button, Badge } from '@/components/ui'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { queryKeys } from '@/lib/query-keys'
import trainerService from '@/services/trainer.service'

function AvailableTrainersList() {
  // Bật throwOnError để lỗi 5xx được ném lên Error Boundary bọc ngoài
  const { data: trainers } = useQuery({
    queryKey: queryKeys.trainers.available(),
    queryFn: () => trainerService.getAvailableTrainers(),
    throwOnError: true,
  })

  return (
    <Card as="article" variant="compact" aria-label="Danh sách huấn luyện viên">
      <header className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Huấn Luyện Viên Đang Rảnh</h3>
        <Badge tone="accent">{trainers?.length ?? 0} HLV Sẵn Sàng</Badge>
      </header>
      <p className="mt-2 text-sm text-[var(--rogym-text-secondary)]">
        Chọn huấn luyện viên phù hợp để đặt lịch tập cá nhân.
      </p>
    </Card>
  )
}

export function TrainerScheduleSection() {
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <section aria-labelledby="trainer-widget-heading" className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 id="trainer-widget-heading" className="text-lg font-bold text-white">
          Lịch Làm Việc & Huấn Luyện Viên
        </h2>
        <Button
          variant="outline-white"
          size="compact"
          onClick={() => setRefreshKey((k) => k + 1)}
        >
          Làm mới
        </Button>
      </header>

      {/* QueryErrorResetBoundary kết nối với ErrorBoundary */}
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            resetKeys={[refreshKey]}
            fallbackTitle="Không thể tải danh sách huấn luyện viên"
            fallbackMessage="Đã xảy ra sự cố khi kết nối máy chủ. Vui lòng bấm Thử lại để tải lại dữ liệu."
          >
            <AvailableTrainersList />
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </section>
  )
}
```

##### Ví Dụ 2: Xử Lý Lỗi Nghiệp Vụ Mềm Qua Toast Notification & Form Validation
```tsx
// ✅ CHUẨN MỰC 2: Xử lý Mutation Soft Error an toàn qua Toast và parseErrorMessage
import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, Form, FormField, Input, SubmitButton } from '@/components/ui'
import { toast } from '@/lib/toast'
import { parseErrorMessage } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import packageService from '@/services/package.service'

export function CreatePackageFormSection({ onSuccess }: { onSuccess: () => void }) {
  const [packageName, setPackageName] = useState('')
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: (name: string) => packageService.create({ name }),
    onSuccess: () => {
      // Thông báo thành công và làm mới query cache
      toast.success('Khởi tạo gói tập thành công!')
      queryClient.invalidateQueries({ queryKey: queryKeys.packages.all })
      onSuccess()
    },
    onError: (error: unknown) => {
      // Soft Error: Tuyệt đối KHÔNG làm crash UI, giữ nguyên form state và báo toast
      const message = parseErrorMessage(error)
      toast.error(message)
    },
  })

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (!packageName.trim()) {
      toast.warning('Vui lòng nhập tên gói tập')
      return
    }
    createMutation.mutate(packageName)
  }

  return (
    <Card as="section" variant="compact" aria-label="Biểu mẫu tạo gói tập">
      <Form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Tên gói tập mới" required>
          <Input
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
            placeholder="Nhập tên gói tập..."
          />
        </FormField>
        <footer className="pt-2">
          <SubmitButton loading={createMutation.isPending} fullWidth>
            Lưu gói tập
          </SubmitButton>
        </footer>
      </Form>
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Các widget nạp dữ liệu độc lập có được bọc trong bộ đôi `<QueryErrorResetBoundary>` và `<ErrorBoundary>` không?
- [ ] Prop `onReset` của Error Boundary có được truyền hàm `reset` từ QueryErrorResetBoundary không?
- [ ] Prop `resetKeys` có chứa đầy đủ các dependency state điều khiển widget không?
- [ ] Lỗi mutation nghiệp vụ có được xử lý bằng `toast.error(parseErrorMessage(err))` thay vì để ném unhandled error không?
- [ ] Form input có được giữ nguyên trạng thái khi gặp Soft Error từ API không?

---

### Tiêu chuẩn 14: Clean Code & Khử Rác Debugging

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Mã nguồn commit vào repository RoGym phản ánh trực tiếp chất lượng kỹ thuật của đội ngũ kỹ sư. Các đoạn mã debug còn sót lại không chỉ làm giảm tính chuyên nghiệp của sản phẩm mà còn ẩn chứa nguy cơ rò rỉ dữ liệu nhạy cảm (doanh thu phòng tập, thông tin thẻ hội viên) ra cửa sổ Console của trình duyệt.

Quy tắc bắt buộc:
1. **Cấm Tuyệt Đối Rác Debugging:**
   - **Cấm hoàn toàn:** `console.log`, `console.info`, `console.dir`, `console.table`, `debugger`.
   - CI Pipeline và linter sẽ tự động reject bất kỳ commit nào còn chứa `console.log`.
   - Chỉ cho phép `console.error` hoặc `console.warn` trong các module bắt lỗi tập trung (`ErrorBoundary.componentDidCatch` hoặc `axios` error interceptor).
2. **Cấm Dead Code & Comment Code Cũ:**
   - Không để lại các đoạn mã cũ bị vô hiệu hóa bằng comment (`// const oldPrice = ...`). Mọi lịch sử phiên bản phải được quản lý hoàn toàn bằng Git.
   - Loại bỏ sạch sẽ các biến và hàm không còn được sử dụng (Unused variables/functions).
3. **Quy Chuẩn Thứ Tự Import 6 Nhóm (Import Organization Hierarchy):**
   Mọi file mã nguồn bắt buộc sắp xếp các câu lệnh `import` theo thứ tự 6 nhóm, ngăn cách nhau bằng 1 dòng trống:
   - **Nhóm 1:** React và hệ sinh thái cốt lõi (`react`, `react-router-dom`).
   - **Nhóm 2:** Thư viện bên thứ ba (`@tanstack/react-query`, `lucide-react`, `zod`).
   - **Nhóm 3:** UI Primitives & Shared Components (`@/components/ui`, `@/components/shared`).
   - **Nhóm 4:** Custom Hooks & State Stores (`@/hooks`, `@/stores`).
   - **Nhóm 5:** Types, Services & Utilities (`@/types`, `@/services`, `@/lib`).
   - **Nhóm 6:** Stylesheets (`@/styles/...`).

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Để lại console.log rác, debugger và dead code cũ bị comment
export function BadComponent() {
  // const oldPrice = 500000;
  // console.log("debug test:", oldPrice);
  debugger
  return null
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC: 6 Nhóm Import phân tầng rõ ràng, Clean Code 100% không chứa rác debug
// 1. React & Ecosystem
import { useState, useId } from 'react'

// 2. Third-party Packages
import { CheckCircle2 } from 'lucide-react'

// 3. UI Primitives & Shared Components
import { Card, Button, Badge } from '@/components/ui'

// 4. Custom Hooks & Stores
import { useAuthStore } from '@/stores/auth.store'

// 5. Types & Utils
import type { UserProfile } from '@/types/user.types'
import { cn } from '@/lib/utils'

export interface ProfileCardProps {
  user: UserProfile
  onUpgrade?: () => void
  className?: string
}

export function CleanProfileCard({ user, onUpgrade, className }: ProfileCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const headingId = useId()
  const currentUser = useAuthStore((state) => state.user)

  const isOwner = currentUser?.id === user.id

  return (
    <Card
      as="article"
      variant="compact"
      aria-labelledby={headingId}
      className={cn('p-5 transition-colors', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <header className="flex items-center justify-between">
        <h3 id={headingId} className="text-base font-semibold text-white">
          {user.fullName}
        </h3>
        {user.isVip && (
          <Badge tone="accent" className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            VIP Member
          </Badge>
        )}
      </header>

      <p className="mt-2 text-sm text-[var(--rogym-text-secondary)]">
        Gói tập hiện tại: {user.packageName ?? 'Chưa đăng ký'}
      </p>

      {isOwner && onUpgrade && (
        <footer className="mt-4 flex justify-end">
          <Button variant="primary" size="compact" onClick={onUpgrade}>
            Nâng cấp gói tập
          </Button>
        </footer>
      )}
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Trong toàn bộ file có còn bất kỳ câu lệnh `console.log` hay `debugger` nào không?
- [ ] Toàn bộ các đoạn code cũ bị comment đã được xóa bỏ sạch sẽ chưa?
- [ ] Thứ tự các câu lệnh `import` có tuân thủ đúng 6 tầng phân nhóm không?
- [ ] Trình biên dịch TypeScript hoặc ESLint có cảnh báo unused variables/imports nào không?

---

### Tiêu chuẩn 15: Bắt Buộc ForwardRef & DisplayName Trên UI Primitives

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Các thành phần giao diện nền tảng trong `client/src/components/ui/` và `client/src/components/shared/` là các khối gạch nền tảng (UI Primitives) được tái sử dụng trên toàn hệ thống. Việc áp dụng bắt buộc `forwardRef` và `displayName` là yêu cầu kỹ thuật nền tảng:
1. **Khả Năng Chuyển Tiếp DOM Ref (Ref Forwarding):** Cho phép các component cấp cao hoặc thư viện bên thứ ba (Radix UI Slot, Tooltip trigger, Form field focus management) gắn trực tiếp DOM `ref` vào phần tử gốc mà không phát sinh lỗi hoặc cảnh báo của React.
2. **Khả Năng Định Danh Trong Debugging:** Giúp React DevTools hiển thị tên component rõ ràng trong cây Virtual DOM (ví dụ hiển thị `Button` thay vì `Anonymous` hoặc `ForwardRef`), hỗ trợ kiểm tra DOM và đo lường hiệu năng re-render chính xác.

Quy định:
- 100% component trong `client/src/components/ui/` và `client/src/components/shared/` bắt buộc bọc `forwardRef<HTMLElement, Props>`.
- Khai báo thuộc tính tĩnh tường minh ngay sau component: `Component.displayName = 'ComponentName'`.
- Props Interface bắt buộc kế thừa các HTML attributes chuẩn (`HTMLAttributes<HTMLElement>` hoặc `ButtonHTMLAttributes<HTMLButtonElement>`).

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: UI Primitive không bọc forwardRef, thiếu displayName khiến DevTools hiển thị Anonymous
export function BadTagChip({ label }: { label: string }) {
  return <span>{label}</span>
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC: Bắt buộc forwardRef, kế thừa HTML Attributes đầy đủ và khai báo displayName tường minh
import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface TagChipProps extends HTMLAttributes<HTMLSpanElement> {
  label: string
  tone?: 'default' | 'accent' | 'warning'
}

export const TagChip = forwardRef<HTMLSpanElement, TagChipProps>(
  ({ label, tone = 'default', className, ...props }, ref) => {
    return (
      {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [TagChip primitive sử dụng span làm inline-block badge container] */}
      <span
        ref={ref}
        role="status"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium',
          tone === 'default' && 'bg-neutral-800 text-neutral-300 border border-neutral-700',
          tone === 'accent' && 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30',
          tone === 'warning' && 'bg-amber-950/60 text-amber-400 border border-amber-500/30',
          className
        )}
        {...props}
      >
        {label}
      </span>
    )
  }
)
TagChip.displayName = 'TagChip'
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Component UI Primitive có được bọc trong `forwardRef` với kiểu DOM Element và Props đầy đủ không?
- [ ] Thuộc tính `Component.displayName` có được khai báo rõ ràng và khớp với tên component không?
- [ ] Tham số `ref` có được chuyển tiếp trực tiếp xuống phần tử DOM gốc không?
- [ ] Props interface có kế thừa các thuộc tính HTML tiêu chuẩn (`HTMLAttributes`) và hỗ trợ `className` không?

---

### Tiêu chuẩn 16: Kiểm Thử Khả Dụng & Test-Driven Accessibility với Vitest 2.1 + RTL

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Kiểm thử trong RoGym sử dụng **Vitest 2.1** kết hợp **React Testing Library (RTL)**. Chúng tôi tuân thủ triết lý cốt lõi: *"Kiểm thử cách người dùng tương tác, không kiểm thử chi tiết cài đặt nội bộ (Test user behavior, not implementation details)"*.

Các nguyên tắc kiểm thử bắt buộc:
1. **Thứ Tự Ưu Tiên Query Chuẩn W3C / RTL (Priority of Queries):**
   - **Ưu tiên 1 (Accessible to Everyone):** `getByRole('button', { name: '...' })`, `getByRole('heading', { level: 2 })`, `getByRole('form', { name: '...' })`. Luôn luôn truy vấn theo vai trò ngữ nghĩa và tên tiếp cận.
   - **Ưu tiên 2 (Form Inputs):** `getByLabelText('Họ và tên')`.
   - **Ưu tiên 3 (Placeholder fallback):** `getByPlaceholderText('Nhập số điện thoại')` khi không có nhãn hiển thị.
   - **Ưu tiên 4 (Non-interactive content):** `getByText('Thanh toán thành công')`.
   - **Tuyệt đối hạn chế (Last Resort):** `getByTestId(...)` chỉ được phép dùng khi phần tử hoàn toàn không có thuộc tính ngữ nghĩa nào (như Recharts canvas hoặc DOM portal bên thứ ba).
2. **Quy Ước Đặt Tên Test Case:**
   - Mọi test case bắt buộc tuân theo định dạng: `TC-[COMPONENT]-[INDEX]: [mô tả hành vi mong đợi]`.
   - Ví dụ: `TC-FORM-01: renders form with accessible name`, `TC-BTN-02: shows loading spinner and disables click when loading is true`.
3. **Mô Phỏng Tương Tác Người Dùng:**
   - Sử dụng `@testing-library/user-event` để mô phỏng tương tác bàn phím (`userEvent.type`, `userEvent.click`, `userEvent.tab`) thay cho `fireEvent` thô.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Lạm dụng data-testid cho mọi thẻ, test implementation details thay vì user behavior
test('bad test implementation', () => {
  render(<MyComponent />)
  expect(screen.getByTestId('submit-btn')).toBeInTheDocument()
})
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC: Kiểm thử Vitest 2.1 + RTL theo thứ tự ưu tiên Role & Accessible Name (TC-[COMPONENT]-[INDEX])
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Form, FormField, Input, SubmitButton } from '@/components/ui'

describe('PackageForm Flow Integration', () => {
  it('TC-FORM-01: renders form with accessible name and handles valid submission', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn((e) => e.preventDefault())

    render(
      <Form aria-label="Biểu mẫu đăng ký" onSubmit={handleSubmit}>
        <FormField label="Tên hội viên" required>
          <Input placeholder="Nhập tên" />
        </FormField>
        <SubmitButton>Đăng ký ngay</SubmitButton>
      </Form>
    )

    // 1. Query bằng Accessible Role & Name theo W3C APG chuẩn mực
    const formElement = screen.getByRole('form', { name: 'Biểu mẫu đăng ký' })
    expect(formElement).toBeInTheDocument()

    // 2. Query form input qua nhãn Label
    const inputElement = screen.getByLabelText('Tên hội viên')
    await user.type(inputElement, 'Trần Văn B')
    expect(inputElement).toHaveValue('Trần Văn B')

    // 3. Query nút submit qua Role Button & Name
    const submitBtn = screen.getByRole('button', { name: 'Đăng ký ngay' })
    await user.click(submitBtn)

    expect(handleSubmit).toHaveBeenCalledTimes(1)
  })

  it('TC-FORM-02: disables submit button and shows loading state when pending', () => {
    render(
      <Form aria-label="Biểu mẫu cập nhật">
        <SubmitButton loading>Đang cập nhật</SubmitButton>
      </Form>
    )

    const submitBtn = screen.getByRole('button', { name: 'Đang cập nhật' })
    expect(submitBtn).toBeDisabled()
    expect(submitBtn).toHaveAttribute('aria-busy', 'true')
  })
})
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Các câu lệnh query có ưu tiên `getByRole` và `getByLabelText` trước khi dùng `getByTestId` không?
- [ ] Tên các ca kiểm thử có tuân thủ đúng định dạng chuẩn `TC-[COMPONENT]-[INDEX]` không?
- [ ] Kiểm thử có mô phỏng hành vi người dùng (`@testing-library/user-event`) thay vì can thiệp state nội bộ không?
- [ ] Các trạng thái tiếp cận (`aria-busy`, `aria-invalid`, `disabled`) có được assert kiểm tra cụ thể không?

---

### Tiêu chuẩn 17: Giới Hạn Kích Thước File (.tsx <= 250 dòng) & Cấu Trúc JSX

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Để ngăn chặn hiện tượng "God Component" (component khổng lồ ôm đồm nhiều trách nhiệm), vi phạm nguyên lý Single Responsibility Principle (SRP) và gây khó khăn cho việc bảo trì, RoGym thiết lập các chỉ số định lượng khắt khe cho cấu trúc JSX và kích thước file:
1. **Giới Hạn Kích Thước File (`FILE_SIZE_LIMIT`):** Mọi file component `.tsx` không được vượt quá **250 dòng vật lý**. Vượt quá 250 dòng sẽ được ghi nhận vào `audit-baseline.json` ở cấp độ WARNING và đòi hỏi phải phân tách thành các sub-components hoặc trích xuất custom hooks. (Tự động bỏ qua các file test `*.test.tsx`).
2. **Độ Sâu Lồng Ghép JSX (Nesting Depth <= 4):** Cây JSX chỉ được lồng tối đa **4 levels**. Vượt quá 4 cấp độ tạo ra "kim tự tháp JSX", làm giảm khả năng đọc hiểu và tăng độ phức tạp của Virtual DOM diffing.
3. **Giới Hạn Prop Drilling (Prop Drilling <= 2):** Tuyệt đối không truyền props qua quá 2 cấp component trung gian. Nếu cần chia sẻ dữ liệu sâu hơn, bắt buộc sử dụng Zustand Store (`useAuthStore`, `useSubscriptionStore`) hoặc React Context nội bộ (Compound Component).
4. **Cấm Rò Rỉ Falsy Leakage (`NO_FALSY_LEAKAGE`):** Cấm tuyệt đối conditional rendering dạng `{items.length && <List />}`. Khi `length === 0`, JavaScript trả về số `0` và React sẽ render số `0` trần ra giao diện người dùng. Bắt buộc kiểm tra tường minh `{items.length > 0 ? <List /> : null}` hoặc `{Boolean(items.length) && <List />}`.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN 1: Falsy leakage gây rò rỉ số 0 ra giao diện khi danh sách rỗng
export function BadClassList({ classes }: { classes: GymClass[] }) {
  return (
    <div>
      {/* Khi classes.length === 0, giao diện sẽ hiển thị ký tự "0" vô nghĩa */}
      {classes.length && <ClassGrid items={classes} />}
    </div>
  )
}

// ❌ ANTI-PATTERN 2: Kim tự tháp JSX lồng quá 4 levels và prop drilling tầng tầng lớp lớp
export function BadDeepNesting({ data, onSelect, userRole, theme }: DeepProps) {
  return (
    <main>
      <section>
        <article>
          <div className="wrapper">
            <div className="inner">
              <div className="deepest">
                <ChildComponent onSelect={onSelect} userRole={userRole} theme={theme} />
              </div>
            </div>
          </div>
        </article>
      </section>
    </main>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC 1: Render có điều kiện an toàn tuyệt đối chống rò rỉ số 0 (NO_FALSY_LEAKAGE)
import { Card, Badge, EmptyState } from '@/components/ui'
import type { GymClass } from '@/services/class.service'

export interface ClassScheduleListProps {
  classes: GymClass[]
  onSelectClass: (id: string) => void
}

export function ClassScheduleList({ classes, onSelectClass }: ClassScheduleListProps) {
  // ✅ Kiểm tra tường minh boolean hoặc toán tử 3 ngôi
  if (classes.length === 0) {
    return <EmptyState title="Không có lớp học" description="Chưa có lịch tập trong ngày." />
  }

  return (
    <ul className="space-y-3">
      {classes.map((cls) => (
        <li key={cls.id}>
          <Card
            as="article"
            variant="compact"
            className="flex items-center justify-between p-4"
            aria-labelledby={`class-title-${cls.id}`}
          >
            <h3 id={`class-title-${cls.id}`} className="text-base font-semibold text-white">
              {cls.title}
            </h3>
            <Badge tone="accent">{cls.timeSlot}</Badge>
          </Card>
        </li>
      ))}
    </ul>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] File `.tsx` hiện tại có vượt quá 250 dòng vật lý không? Nếu vượt, đã bóc tách sub-components hoặc custom hook chưa?
- [ ] Độ sâu lồng thẻ JSX có vượt quá 4 levels không?
- [ ] Các props có bị truyền qua quá 2 cấp component trung gian không (prop drilling > 2)?
- [ ] Biểu thức conditional render có dùng `array.length &&` không? Đã thay bằng `array.length > 0 ? ... : null` chưa?

---

### Tiêu chuẩn 18: Anti-Magic Values, Đo Đạc Kích Thước & Thang Spacing Chuẩn

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Việc tùy tiện hardcode các giá trị pixel, chỉ số z-index hoặc thời gian chuyển động (magic values) phá vỡ tính đồng bộ của Design System và gây xung đột hiển thị (layering bugs) trên các kích thước màn hình khác nhau. RoGym yêu cầu tuân thủ nghiêm ngặt các thang đo chuẩn:
1. **Cấm Arbitrary Pixel Dimensions (`NO_MAGIC_DIMENSIONS`):** Cấm tùy tiện hardcode kích thước dạng arbitrary `w-[327px]`, `h-[45px]`, `p-[19px]`, `top-[73px]`. Bắt buộc dùng Design Scale 8pt chuẩn của Tailwind (`w-80`, `h-11`, `p-4`, `gap-3`) hoặc CSS Variables ngữ nghĩa (`w-[var(--sidebar-width)]`).
2. **Thang 5 Tầng Z-Index Hệ Thống (`NO_MAGIC_Z_INDEX`):** Cấm hoàn toàn `z-[999]`, `z-[1000]`, `z-[9999]`. Bắt buộc áp dụng 5 tầng:
   - **Tầng 0 (`z-0`):** Nội dung nền tảng cơ bản, thẻ bài viết, danh sách, bố cục trang.
   - **Tầng 1 (`z-10`):** Sticky Navigation bar, Floating Action Buttons (FAB), Sub-headers.
   - **Tầng 2 (`z-20`):** Dropdown menus, popovers, autocomplete overlays, datepicker popups.
   - **Tầng 3 (`z-50`):** Modals, dialogs, drawers, bottom sheets, full-screen backdrops.
   - **Tầng 4 (`z-100`):** Global toasts (Sonner), top-level system tooltips, alert banners.
3. **Chuẩn Hóa Motion Timing & Transitions:** Cấm `duration-[350ms]`. Bắt buộc dùng:
   - `duration-150`: Micro-interactions (hover, active button).
   - `duration-200`: Standard transitions (dropdowns, accordions).
   - `duration-300`: Complex overlays (drawers, modal entry animations).
4. **Chuẩn Hóa Elevation Shadows:** Cấm arbitrary shadow `shadow-[0_4px_20px_#000]`. Sử dụng `shadow-sm`, `shadow-md`, `shadow-lg` hoặc RoGym utility classes (`shadow-primary`, `shadow-card`, `shadow-glass`).

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN: Lạm dụng arbitrary dimensions, magic z-index và duration tùy tiện
export function BadCustomModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null
  return (
    // Vi phạm z-[9999], w-[513px], h-[377px], duration-[420ms]
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80">
      <div className="w-[513px] h-[377px] p-[23px] bg-slate-900 rounded-[14px] transition-all duration-[420ms]">
        <button onClick={onClose}>Đóng</button>
      </div>
    </div>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC ROGYM: Tuân thủ Thang 5 Tầng Z-Index, Spacing Scale 8pt và UI Primitives
import { Card, Button } from '@/components/ui'

export interface StandardModalProps {
  isOpen: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}

export function StandardModal({ isOpen, title, onClose, children }: StandardModalProps) {
  if (!isOpen) return null

  return (
    // ✅ Backdrop thuộc Tầng 3 (z-50), transition duration-200 chuẩn mực
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="standard-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 transition-opacity duration-200"
    >
      <Card
        as="article"
        variant="glass"
        className="w-full max-w-lg p-6 shadow-lg transition-transform duration-200"
      >
        <header className="flex items-center justify-between pb-4 border-b border-[var(--rogym-border)]">
          <h2 id="standard-modal-title" className="text-lg font-bold text-white">
            {title}
          </h2>
          <Button variant="ghost" size="compact" aria-label="Đóng hộp thoại" onClick={onClose}>
            ✕
          </Button>
        </header>

        <section className="py-4 text-sm text-[var(--rogym-text-secondary)]">
          {children}
        </section>
      </Card>
    </div>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Trong file có class arbitrary pixel dimensions dạng `w-[...px]`, `h-[...px]`, `p-[...px]` không?
- [ ] Chỉ số z-index có nằm đúng trong 5 tầng (`z-0`, `z-10`, `z-20`, `z-50`, `z-100`) không?
- [ ] Thời gian transition có tuân thủ Design Scale (`duration-150`, `duration-200`, `duration-300`) không?
- [ ] Độ đổ bóng có sử dụng shadow utilities của hệ thống thay vì arbitrary shadow không?

---

### Tiêu chuẩn 19: Pure Render, Immutability & Naming Symmetry

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Đảm bảo tính toán tử thuần túy (Pure Function) trong vòng đời component của React, loại bỏ hoàn toàn các lỗi bất đồng bộ ngầm (race conditions), memory leaks và duy trì tính đối xứng trong giao diện lập trình (API Design):
1. **Nguyên Tắc Pure Render Function:** Render body của function component phải là Pure Function: cùng `props` và `state` đầu vào bắt buộc sinh ra cùng một cấu trúc Virtual DOM đầu ra. Tuyệt đối **CẤM** side-effects trực tiếp trong thân hàm render: không gọi API, không mutate DOM trực tiếp, không gửi telemetry/analytics. Mọi tác vụ ngoại vi bắt buộc đặt trong `useEffect` hoặc event handlers.
2. **Kỷ Luật Immutability Tuyệt Đối:** Tuyệt đối không thay đổi trực tiếp (mutate) state hoặc props (`list.push(item)`, `list.splice(...)`, `items.sort()`). Bắt buộc sử dụng cú pháp immutable: `[...list, newItem]`, `list.filter(...)`, `[...items].sort(...)`. Mutate state trực tiếp sẽ làm hỏng cơ chế phát hiện thay đổi của React và gây bug stale UI.
3. **Naming Symmetry & Strict Props:**
   - **Đối Xứng Event:** Props callback từ component cha bắt buộc có tiền tố `on*` (`onSelect`, `onSubmit`, `onClose`), trong khi hàm xử lý nội bộ tại component bắt buộc có tiền tố `handle*` (`handleSelect`, `handleSubmit`, `handleClose`).
   - **Boolean Props Khẳng Định:** Mọi prop kiểu boolean bắt buộc đặt tên ở thể khẳng định: `isOpen`, `isLoading`, `hasPermission`, `disabled`, `autoFocus` (tránh phủ định kép như `isNotLoaded`).
4. **W3C ARIA Keyboard Navigation:** Mọi custom widget tương tác (combobox, custom dropdown, tabs, picker) bắt buộc hỗ trợ đầy đủ phím điều hướng: `Enter` và `Space` để kích hoạt; `Escape` để hủy/đóng; `ArrowUp` / `ArrowDown` để di chuyển tiêu điểm kết hợp quản lý thuộc tính `tabIndex`.

---

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ ANTI-PATTERN 1: Side-effect ngầm trong render body và mutate trực tiếp state
export function BadPureComponent({ rawItems }: { rawItems: Array<{ id: number; name: string }> }) {
  // Vi phạm: Mutate trực tiếp props mảng gây lỗi toàn bộ cây component
  const sorted = rawItems.sort((a, b) => a.id - b.id)

  return <ul>{sorted.map(i => <li key={i.id}>{i.name}</li>)}</ul>
}

// ❌ ANTI-PATTERN 2: Đặt tên bất đối xứng, phủ định kép và thiếu điều khiển phím
export function BadToggle({ isNotClosed, clickAction }: { isNotClosed: boolean; clickAction: () => void }) {
  return (
    // Vi phạm: thẻ non-interactive có onClick nhưng không có role, không có onKeyDown, không có tabIndex
    <div onClick={clickAction}>
      {isNotClosed ? 'Đang mở' : 'Đang đóng'}
    </div>
  )
}
```

---

#### ✅ Chuẩn Mực RoGym Bắt Buộc (Do Code)
```tsx
// ✅ CHUẨN MỰC ROGYM: Pure Render, Immutable Sorting, Naming Symmetry & ARIA Keyboard Navigation
import { useMemo } from 'react'
import { Card, Button } from '@/components/ui'

export interface MemberSessionItem {
  id: string
  title: string
  startTime: string
}

export interface MemberSessionListProps {
  sessions: MemberSessionItem[]
  isOpen: boolean
  onSelectSession: (id: string) => void
  onClose: () => void
}

export function MemberSessionList({
  sessions,
  isOpen,
  onSelectSession,
  onClose,
}: MemberSessionListProps) {
  // ✅ Tính toán bất biến (Immutable): Copy mảng trước khi sort
  const sortedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [sessions])

  // ✅ Naming Symmetry: Handler nội bộ dùng tiền tố handle*
  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelectSession(id)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <Card as="section" aria-label="Danh sách phiên tập" className="p-4 space-y-3">
      <header className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-white">Lịch Tập Đã Đặt</h3>
        <Button variant="ghost" size="compact" onClick={onClose}>
          Đóng
        </Button>
      </header>

      <ul className="space-y-2" role="list">
        {sortedSessions.map((session) => (
          <li
            key={session.id}
            tabIndex={0}
            role="button"
            aria-label={`Chọn phiên tập ${session.title}`}
            onKeyDown={(e) => handleKeyDown(e, session.id)}
            onClick={() => onSelectSession(session.id)}
            className="flex items-center justify-between p-3 rounded-lg bg-[var(--rogym-bg-card)] hover:bg-[var(--rogym-bg-card-hover)] cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--rogym-teal)]"
          >
            <p className="text-sm font-medium text-white">{session.title}</p>
            <time className="text-xs text-[var(--rogym-text-secondary)]">{session.startTime}</time>
          </li>
        ))}
      </ul>
    </Card>
  )
}
```

---

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Thân hàm component có hoàn toàn thuần túy (Pure Function) không? Có tác vụ gọi API, mutate DOM hay telemetry nào trong render không?
- [ ] Các thao tác với mảng/object có bảo toàn tính bất biến (Immutability) không (dùng spread `[...items]` thay vì mutate)?
- [ ] Naming có đối xứng không (`on*` cho props, `handle*` cho hàm nội bộ; boolean đặt ở thể khẳng định)?
- [ ] Custom interactive elements có hỗ trợ điều hướng bằng bàn phím (`Enter`, `Space`, `Escape`, `Arrow`) và `tabIndex={0}` không?

---

### Tiêu chuẩn 20: Kỷ Luật Hủy Yêu Cầu Bất Đồng Bộ (AbortController & Request Cancellation - STD-020)

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Trong môi trường Single Page Application, người dùng liên tục tương tác (chuyển trang, gõ tìm kiếm, bấm phân trang). Nếu một tác vụ bất đồng bộ (API call, image loading) không có khả năng hủy bỏ:
1. **Memory Leaks & Warning Treo:** Component đã bị unmount khỏi DOM nhưng Promise mạng vẫn tiếp tục chạy, khi giải quyết (resolve) sẽ cố gắng cập nhật vào state của component đã chết.
2. **Race Conditions trong Tìm Kiếm:** Người dùng gõ "gym" (request 1), sau đó gõ tiếp "gym yoga" (request 2). Request 1 bị nghẽn mạng và phản hồi sau request 2, dẫn tới kết quả tìm kiếm của "gym" ghi đè lên "gym yoga" làm sai lệch hoàn toàn giao diện.
3. **Lãng phí Băng thông:** Máy chủ và trình duyệt phải tiếp tục truyền tải và xử lý dữ liệu của các request mà người dùng không còn quan tâm.

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Input as SearchInput Component
    participant Ctrl as AbortController
    participant API as Backend Server

    User->>Input: Gõ ký tự 'g'
    Input->>Ctrl: Khởi tạo Controller 1 (Signal 1)
    Input->>API: GET /search?q=g (Signal 1)
    
    User->>Input: Gõ tiếp 'gym' (sau 200ms)
    Input->>Ctrl: Gọi controller1.abort()
    Note over Ctrl,API: Hủy bỏ ngay lập tức Request 1!
    Input->>Ctrl: Khởi tạo Controller 2 (Signal 2)
    Input->>API: GET /search?q=gym (Signal 2)

    API-->>Input: Response cho 'gym' (200 OK)
    Input->>Input: Render danh sách kết quả 'gym'
    Note over Input: Không bao giờ bị request 'g' ghi đè kết quả!
```

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ CẤM: Gọi async search không có signal hủy, ném toast lỗi khi request bị hủy
export function BadSearchInput() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])

  useEffect(() => {
    if (!query) return

    // SAI: Không truyền AbortSignal vào fetcher
    fetch(`/api/items?q=${query}`)
      .then((res) => res.json())
      .then((data) => setResults(data))
      .catch((err) => {
        // SAI NGHIÊM TRỌNG: Hiển thị lỗi ra UI ngay cả khi request bị hủy có chủ đích!
        toast.error('Lỗi tìm kiếm: ' + err.message)
      })
  }, [query])

  return <input value={query} onChange={(e) => setQuery(e.target.value)} />
}
```

#### ✅ Chuẩn Mực Doanh Nghiệp Bắt Buộc (Do Code)

##### Mô hình 1: Tích hợp trong TanStack Query v5
TanStack Query tự động quản lý `AbortSignal` thông qua tham số `context.signal`. Luôn chuyển tiếp `signal` vào hàm gọi service:
```typescript
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import memberService from '@/services/member.service'

export function useSearchMembers(keyword: string) {
  return useQuery({
    queryKey: queryKeys.members.list({ q: keyword }),
    // ✅ DO: Truyền signal tự động từ TanStack Query v5
    queryFn: ({ signal }) => memberService.searchMembers(keyword, signal),
    enabled: keyword.trim().length >= 2,
    staleTime: 30 * 1000,
  })
}
```

##### Mô hình 2: Custom Axios API Service với kiểm soát `axios.isCancel`
```typescript
import axios from 'axios'
import apiClient from '@/services/api'
import type { Member } from '@/types/member'

export async function searchMembers(keyword: string, signal?: AbortSignal): Promise<Member[]> {
  try {
    const response = await apiClient.get<Member[]>('/members/search', {
      params: { q: keyword },
      signal, // ✅ Gắn signal vào cấu hình Axios
    })
    return response.data
  } catch (error) {
    // ✅ Bắt buộc: Bỏ qua lỗi nếu request bị hủy chủ động
    if (axios.isCancel(error) || (error as Error).name === 'AbortError') {
      return [] // Silent return, không hiện toast lỗi
    }
    throw error
  }
}
```

##### Mô hình 3: Custom Search Input có Debounce và AbortController
```tsx
import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui'
import memberService from '@/services/member.service'

export function SearchMemberInput({ onSelect }: { onSelect: (m: Member) => void }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!searchTerm.trim()) return

    // 1. Hủy bỏ request trước đó nếu còn đang chờ
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // 2. Khởi tạo controller mới cho lượt tìm kiếm này
    const controller = new AbortController()
    abortControllerRef.current = controller

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await memberService.searchMembers(searchTerm, controller.signal)
        // Cập nhật state an toàn
      } catch (err) {
        // Bỏ qua lỗi Abort
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 300)

    // 3. Dọn dẹp khi unmount hoặc đổi term
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [searchTerm])

  return <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
}
```

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Các API call trong hooks hoặc typeahead search có tiếp nhận và chuyển tiếp `signal: AbortSignal` không?
- [ ] Khối `catch` có kiểm tra `axios.isCancel(error)` hoặc `error.name === 'AbortError'` để tránh hiển thị toast lỗi giả mạo không?
- [ ] Các `useEffect` có tác vụ async có thực hiện `controller.abort()` trong hàm cleanup return không?

---

### Tiêu chuẩn 21: Kỷ Luật Lưu Trữ Thời Gian UTC Server & Hiển Thị Đa Múi Giờ (STD-021)

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Trong các hệ thống phân tán đa chi nhánh hoặc người dùng di động, xử lý ngày giờ là cội nguồn của các lỗi tính toán tiền bạc, trùng lịch và dữ liệu ma:
1. **Lỗi Lệch Múi Giờ (Timezone Skew):** Nếu máy khách gửi giờ cục bộ (ví dụ: `2026-10-15 09:00:00` theo múi giờ GMT+7) lên server chạy múi giờ UTC (GMT+0), máy chủ hiểu nhầm là 9h sáng UTC (tức 16h chiều tại Việt Nam), làm lệch lịch tập 7 tiếng.
2. **Lỗi Cắt Chuỗi Thủ Công:** Dùng regex hoặc cắt chuỗi `dateStr.split('T')[0]` sẽ bị vỡ nếu server đổi định dạng hoặc khi người dùng ở bờ tây nước Mỹ xem dữ liệu của chi nhánh Tokyo.
3. **Kỷ Luật Vàng:** Máy chủ **CHỈ LƯU TRỮ VÀ TRẢ VỀ** chuẩn ISO 8601 UTC. Máy khách **CHỈ PARSE VÀ FORMAT** theo locale/múi giờ của người dùng tại tầng hiển thị (Presentation Layer).

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```tsx
// ❌ CẤM: Lưu ngày giờ không múi giờ, cắt chuỗi bằng split, dùng toLocaleDateString không tham số
export function BadDateDisplay({ dateString }: { dateString: string }) {
  // SAI 1: Cắt chuỗi thô thiển bỏ qua timezone
  const onlyDate = dateString.split('T')[0]

  // SAI 2: toLocaleDateString() không truyền locale khiến server SSR và client render khác nhau
  const display = new Date(dateString).toLocaleDateString()

  // SAI 3: Gửi ngày giờ cục bộ không có đuôi Z lên máy chủ
  const handleSave = () => {
    apiClient.post('/events', {
      time: '2026-10-15 14:00:00' // SAI: Server không biết đây là múi giờ nào!
    })
  }

  return <span>{display}</span>
}
```

#### ✅ Chuẩn Mực Doanh Nghiệp Bắt Buộc (Do Code)
1. **Giao tiếp với Server:** Luôn dùng chuỗi ISO 8601 kết thúc bằng `Z` (`toISOString()`):
   ```typescript
   // Payload gửi lên server: "2026-10-15T07:00:00.000Z"
   const payload = {
     startTime: new Date(selectedTimestamp).toISOString(),
   }
   ```
2. **Hiển thị giao diện:** Sử dụng thư viện chuẩn hóa `@/lib/date` hoặc `Intl.DateTimeFormat`:
   ```tsx
   import { formatDate, formatDateTime, formatTimeSlot } from '@/lib/date'

   export function BookingScheduleItem({ startTimeUtc, endTimeUtc }: BookingProps) {
     // ✅ DO: Parse chuỗi UTC và format sang múi giờ người dùng
     const dateLabel = formatDate(startTimeUtc, 'vi') // "15/10/2026"
     const timeSlot = formatTimeSlot(startTimeUtc, endTimeUtc) // "14:00 - 15:30"

     return (
       <div className="flex items-center gap-2 text-sm text-white">
         <time dateTime={startTimeUtc}>{dateLabel}</time>
         <span>•</span>
         <time dateTime={startTimeUtc}>{timeSlot}</time>
       </div>
     )
   }
   ```

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Toàn bộ payload gửi lên server có dùng `.toISOString()` với đuôi `Z` không?
- [ ] Có cắt chuỗi ngày giờ bằng `.split('T')` hoặc `.substring()` không? (CẤM TUYỆT ĐỐI).
- [ ] Việc hiển thị ngày tháng có đi qua tiện ích chuẩn hóa `@/lib/date` hoặc `Intl.DateTimeFormat` không?

---

### Tiêu chuẩn 22: Cây Phân Cấp Lỗi Miền Doanh Nghiệp (Domain Error Hierarchy & RFC 9457 - STD-022)

#### 🎯 Mục Tiêu & Ý Nghĩa Kỹ Thuật
Trong phần mềm doanh nghiệp, một lỗi không đơn thuần chỉ là "thất bại", mà mang bản chất nghiệp vụ sâu sắc:
1. **Lỗi Xác Thực (HTTP 400 Validation Error):** Cần gắn lỗi vào từng trường cụ thể của Form (`errors.email = "Email đã tồn tại"`).
2. **Lỗi Vi Phạm Quy Tắc Nghiệp Vụ (HTTP 409 / 422 Business Logic Error):** Ví dụ "Thẻ hội viên đã hết hạn", "Phòng tập đã đủ chỗ", cần hiển thị Action Button mời gia hạn thẻ.
3. **Lỗi Mạng & Timeout (Network Timeout Error):** Cần nút "Thử lại kết nối".
4. **Lỗi Phiên Làm Việc (HTTP 401 / 403 Authentication Error):** Cần kích hoạt quy trình chuyển hướng đăng nhập hoặc refresh token ngầm.
5. **Tiêu Chuẩn Quốc Tế RFC 9457 (Thay thế RFC 7807):** Chuẩn hóa cấu trúc payload lỗi trả về từ API backend: `type`, `title`, `status`, `detail`, `instance`.

```mermaid
classDiagram
    class AppError {
        <<Abstract Base Class>>
        +string name
        +string message
        +number status
        +string code
        +string? type
        +string? detail
        +string? instance
        +toJSON()
    }

    class ValidationError {
        +Record~string, string[]~ fieldErrors
        +hasFieldError(field)
    }

    class BusinessLogicError {
        +string domain
        +Record~string, unknown~ context
    }

    class NetworkTimeoutError {
        +boolean isTimeout
        +boolean isOffline
    }

    class AuthenticationError {
        +boolean isTokenExpired
        +boolean isForbidden
    }

    AppError <|-- ValidationError : extends
    AppError <|-- BusinessLogicError : extends
    AppError <|-- NetworkTimeoutError : extends
    AppError <|-- AuthenticationError : extends
```

#### ❌ Anti-Pattern Bị Cấm (Don't Code)
```typescript
// ❌ CẤM: Ném string thô, throw generic Error, catch không phân loại
export async function badCheckout() {
  try {
    const res = await api.post('/checkout')
  } catch (err: any) {
    // SAI: Không phân biệt được lỗi thẻ hết tiền với lỗi sập server
    alert('Lỗi: ' + (err.message || 'Thất bại'))
  }
}
```

#### ✅ Chuẩn Mực Doanh Nghiệp Bắt Buộc (Do Code)

##### Định nghĩa Hệ Thống Lớp Lỗi Chuẩn Doanh Nghiệp
```typescript
// File: src/lib/errors/domain-errors.ts

export abstract class AppError extends Error {
  public abstract readonly code: string
  public readonly status: number
  public readonly type?: string
  public readonly detail?: string
  public readonly instance?: string

  constructor(message: string, status: number = 500, options?: { type?: string; detail?: string; instance?: string }) {
    super(message)
    this.name = this.constructor.name
    this.status = status
    this.type = options?.type
    this.detail = options?.detail
    this.instance = options?.instance
    Object.setPrototypeOf(this, new.target.prototype)
  }
}

export class ValidationError extends AppError {
  public readonly code = 'VALIDATION_ERROR' as const
  public readonly fieldErrors: Record<string, string[]>

  constructor(message: string, fieldErrors: Record<string, string[]> = {}, status: number = 400) {
    super(message, status)
    this.fieldErrors = fieldErrors
  }
}

export class BusinessLogicError extends AppError {
  public readonly code = 'BUSINESS_LOGIC_ERROR' as const
  public readonly businessCode: string

  constructor(message: string, businessCode: string, status: number = 422) {
    super(message, status)
    this.businessCode = businessCode
  }
}

export class NetworkTimeoutError extends AppError {
  public readonly code = 'NETWORK_TIMEOUT_ERROR' as const
  public readonly isOffline: boolean

  constructor(message: string = 'Kết nối mạng bị gián đoạn', isOffline: boolean = false) {
    super(message, 503)
    this.isOffline = isOffline
  }
}

export class AuthenticationError extends AppError {
  public readonly code = 'AUTHENTICATION_ERROR' as const

  constructor(message: string = 'Phiên làm việc đã hết hạn', status: number = 401) {
    super(message, status)
  }
}
```

##### Bộ Phân Tích Lỗi Tập Trung (RFC 9457 Parser)
```typescript
import axios from 'axios'

export function parseApiError(error: unknown): AppError {
  if (error instanceof AppError) return error

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 500
    const data = error.response?.data as any

    // 1. Phân loại 400 Validation Error (RFC 9457 invalid-params)
    if (status === 400 && data?.fieldErrors) {
      return new ValidationError(data.title || 'Dữ liệu không hợp lệ', data.fieldErrors, status)
    }

    // 2. Phân loại 401 / 403 Authentication Error
    if (status === 401 || status === 403) {
      return new AuthenticationError(data?.detail || 'Không có quyền truy cập', status)
    }

    // 3. Phân loại 409 / 422 Business Logic Error
    if (status === 409 || status === 422) {
      return new BusinessLogicError(data?.title || data?.detail || 'Vi phạm nghiệp vụ', data?.code || 'DOMAIN_VIOLATION', status)
    }

    // 4. Lỗi timeout / network
    if (error.code === 'ECONNABORTED' || !error.response) {
      return new NetworkTimeoutError('Máy chủ không phản hồi, vui lòng kiểm tra kết nối', !navigator.onLine)
    }

    return new BusinessLogicError(data?.detail || error.message, 'INTERNAL_SERVER_ERROR', status)
  }

  return new BusinessLogicError((error as Error)?.message || 'Đã xảy ra lỗi không xác định', 'UNKNOWN_ERROR', 500)
}
```

#### 🔍 Checklist Tự Kiểm Tra (Self-Check)
- [ ] Code có ném string hoặc generic `new Error()` tùy tiện không?
- [ ] Các lỗi từ API có được bọc qua hàm `parseApiError()` để chuyển thành `AppError` phân cấp không?
- [ ] Màn hình Form có khai thác `fieldErrors` từ `ValidationError` để hiển thị đúng trường nhập lỗi không?

---

## 3. Bảng Ánh Xạ Toàn Diện 1-1: Native & Nonsemantic sang Primitives & Semantic Tags

Để loại bỏ hoàn toàn tính "chung chung" và bảo đảm không có bất kỳ sự mơ hồ nào khi lập trình giao diện, bảng quy chuẩn dưới đây là **nguyên tắc bắt buộc 100%** cho toàn bộ kỹ sư và reviewer khi phát triển mã nguồn tại `client/src/pages/` và các component ngoài thư mục `ui/`/`shared/`.

---

### 3.1. Bảng Ma Trận Ánh Xạ 19 Cặp Chuẩn Mực

| STT | Thẻ Bị Cấm trên Page / High-Level | Nhóm Phân Loại | Thành Phần / Thẻ Bắt Buộc Dùng Thay Thế | Ghi Chú & Cách Dùng Chuẩn |
| :---: | :--- | :--- | :--- | :--- |
| **01** | `<button>` | Native Interactive | `<Button>`, `<SubmitButton>`, `<BackButton>` | Import từ `@/components/ui`. Chọn đúng variant (`primary`, `secondary`, `danger`, `outline-white`...) và size. |
| **02** | `<a href="...">` (Nội bộ) | Native Interactive | `<ButtonLink to="...">`, `<BreadcrumbLink to="...">` | Dùng cho liên kết nội bộ `react-router-dom`. Đồng bộ giao diện Button. |
| **03** | `<a href="...">` (Ngoài) | Native Interactive | `<ButtonAnchor href="..." target="_blank" rel="noopener noreferrer">` | Dùng cho liên kết ngoài. Tự động kiểm soát an toàn rel noopener. |
| **04** | `<form>` | Native Interactive | `<Form onSubmit={handleSubmit} noValidate>` | Import từ `@/components/ui`. Bọc toàn bộ form nghiệp vụ. |
| **05** | `<div>` (Container chính của Page) | Nonsemantic Layout | `<Page>`, `<PageHeader>` | Import từ `@/components/ui`. Chuẩn hóa layout container 1280px. |
| **06** | `<div>` (Khối nội dung độc lập) | Nonsemantic Layout | `<Card as="article">`, `<Card as="section">` | Import từ `@/components/ui`. Chọn variant (`default`, `compact`, `glass`...). |
| **07** | `<div>` (Section phân vùng nội dung) | Nonsemantic Layout | `<section aria-labelledby="...">` | Thẻ HTML5 Semantic bắt buộc có heading liên kết. |
| **08** | `<div>` (Khối bài viết / item danh sách) | Nonsemantic Layout | `<article>` hoặc `<Card as="article">` | Đại diện cho một đơn vị dữ liệu hoàn chỉnh (StudentCard, PackageCard). |
| **09** | `<div>` (Header / Footer của card/vùng) | Nonsemantic Layout | `<header>`, `<footer>` hoặc `<CardHeader>`, `<CardFooter>` | Cấu trúc phân cấp ngữ nghĩa chuẩn W3C. |
| **10** | `<div>` (Thanh điều hướng / tabs bar) | Nonsemantic Layout | `<nav aria-label="...">` hoặc `<Tabs>`, `<Breadcrumb>` | Đảm bảo khả năng điều hướng bằng phím và screen reader. |
| **11** | `<div>` (Sidebar / Cột thông tin phụ) | Nonsemantic Layout | `<aside>` hoặc `<Sidebar>` | Phân tách nội dung phụ trợ khỏi luồng chính. |
| **12** | `<div>` (Đường kẻ phân cách) | Nonsemantic Layout | `<Separator>` hoặc `<hr>` | Import từ `@/components/ui`. Hỗ trợ label chữ ở giữa. |
| **13** | `<div>` (Chỉ để flexbox/grid layout) | Nonsemantic Layout | Bọc trực tiếp bằng thẻ ngữ nghĩa (`<section>`, `<fieldset>`, `<ul/ol>`) | **Nếu bắt buộc dùng div**: `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Multi-axis grid layout wrapper] */}`. |
| **14** | `<span>` (Nhãn trạng thái / tag) | Nonsemantic Text | `<Badge>`, `<StatusBadge>`, `<Chip>` | Import từ `@/components/ui`. Chuẩn hóa tone màu brand. |
| **15** | `<span>` (Đoạn văn / text mô tả) | Nonsemantic Text | `<p>`, `<small>`, `<time>`, `<data>` | Dùng đúng thẻ ngữ nghĩa văn bản theo chuẩn HTML5. |
| **16** | `<span>` (Nhãn tiêu đề trường nhập) | Nonsemantic Text | `<FormField label="...">` hoặc `<label htmlFor="...">` | Đảm bảo liên kết trực tiếp với id của input field. |
| **17** | `<span>` (Chỉ để đổi màu/font inline) | Nonsemantic Text | `<strong className="...">`, `<em className="...">` | **Nếu bắt buộc dùng span**: `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Text truncation wrapper] */}`. |
| **18** | `<b>` | Nonsemantic Formatting | `<strong>` | Nhấn mạnh tầm quan trọng của nội dung văn bản. |
| **19** | `<i>` | Nonsemantic Formatting | `<em>` (nhấn mạnh ngữ nghĩa) hoặc SVG icons từ `lucide-react` | Cấm dùng `<i>` làm icon class hoặc text in nghiêng. |

---

### 3.2. Cú Pháp Chú Thích Ngoại Lệ Chuẩn Doanh Nghiệp (`rogym-convention-exempt`)

> [!CAUTION]
> **Quy định Bắt Buộc Về Ngoại Lệ Có Cấu Trúc:**  
> Mọi thẻ `<div>`, `<span>`, hoặc ngoại lệ màu/kích thước xuất hiện trên Tầng High-level / Page **bắt buộc phải có comment giải trình kỹ thuật** ngay phía trên hoặc cùng dòng theo đúng cú pháp có cấu trúc:  
> - Trong JSX/TSX: `{/* rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể] */}`  
> - Trong TS/JS/CSS: `// rogym-convention-exempt: RULE_ID [Lý do kỹ thuật cụ thể]`  
> 
> Ví dụ hợp lệ:  
> ```tsx
> {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Recharts ResponsiveContainer yêu cầu div wrapper có kích thước pixel cố định] */}
> <div className="h-64 w-full">
>   <ResponsiveContainer width="100%" height="100%">
>     {/* biểu đồ */}
>   </ResponsiveContainer>
> </div>
> ```
> Script tự động `audit-conventions.mjs`, `verify-batch-2.mjs`, `verify-batch-3.mjs` và CI gatekeeper sẽ tự động đánh fail bất kỳ pull request nào vi phạm quy tắc mà thiếu comment có cấu trúc này. (Các comment legacy cũ `exception-nonsemantic` vẫn được hỗ trợ tương thích ngược nhưng không khuyến khích trong mã nguồn mới).

---

### 3.3. Ba Mini Code Snippets Xử Lý Tình Huống Phức Tạp

#### Mini Snippet 1: Bảng Dữ Liệu Chuẩn Mực Bằng RoGym Primitive Table (`@/components/ui`)
Thay vì nhồi nhét hàng loạt thẻ `div` lồng nhau tạo bảng giả ("Div Soup") hoặc tự viết thẻ HTML thô và gắn class thủ công, kỹ sư **bắt buộc ưu tiên sử dụng bộ Primitive Table** được cung cấp sẵn tại `@/components/ui` để đảm bảo 100% ngữ nghĩa W3C, khả năng tiếp cận và style đồng bộ:

```tsx
// ✅ MINISNIPPET 1: Bảng dữ liệu chuẩn HTML5 Semantic kết hợp RoGym Table Primitives
import {
  Card,
  Badge,
  Button,
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui'

export interface MemberRowData {
  id: string
  code: string
  fullName: string
  status: 'active' | 'expired'
}

export function SemanticMemberTable({ members }: { members: MemberRowData[] }) {
  return (
    <Card as="section" variant="compact" aria-label="Bảng quản lý hội viên">
      <TableContainer bordered={false}>
        <Table aria-label="Danh sách hội viên đang hoạt động">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Mã Hội Viên</TableHead>
              <TableHead scope="col">Họ và Tên</TableHead>
              <TableHead scope="col">Trạng Thái</TableHead>
              <TableHead scope="col" className="text-right">Thao Tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-mono text-neutral-300">{m.code}</TableCell>
                <TableCell className="font-medium text-white">{m.fullName}</TableCell>
                <TableCell>
                  <Badge tone={m.status === 'active' ? 'accent' : 'warning'}>
                    {m.status === 'active' ? 'Đang hoạt động' : 'Hết hạn'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline-white"
                    size="compact"
                    aria-label={`Xem chi tiết hội viên ${m.fullName}`}
                  >
                    Chi tiết
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  )
}
```

> [!NOTE]
> **Quy định sử dụng thẻ `<table>` native:**  
> Trong 99% trường hợp phát triển màn hình nghiệp vụ, bạn bắt buộc dùng bộ Primitive `<Table>` từ `@/components/ui`. Chỉ cho phép dùng thẻ native `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` khi bạn xây dựng báo cáo in ấn (`window.print()`), template email hoặc tích hợp thư viện render bảng đặc thù từ bên thứ ba. Lúc đó, thẻ `<table>` phải có `<caption className="sr-only">...</caption>` để phục vụ trợ năng.

---

#### Mini Snippet 2: Multi-Step Wizard Form Container Đa Tầng Semantic
Khi xây dựng form đăng ký chia bước (Multi-step Wizard), thay vì nhồi nhét thẻ `div`, toàn bộ cấu trúc được phân tầng ngữ nghĩa rõ ràng:

```tsx
// ✅ MINISNIPPET 2: Multi-Step Wizard Form Container chuẩn ngữ nghĩa
import { useState, type FormEvent } from 'react'
import { Card, Form, FormField, Input, Button, SubmitButton } from '@/components/ui'

export function MultiStepRegistrationWizard() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({ fullName: '', branch: '' })

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    // Xử lý gửi form hoàn tất
  }

  return (
    <Card as="section" variant="compact" aria-labelledby="wizard-title" className="space-y-6">
      <header className="space-y-3">
        <h2 id="wizard-title" className="text-lg font-bold text-white">
          Quy Trình Đăng Ký Hội Viên Mới
        </h2>
        {/* Stepper danh sách có thứ tự ngữ nghĩa */}
        <ol className="flex items-center gap-4 text-xs font-medium text-neutral-400" aria-label="Các bước đăng ký">
          <li className={currentStep === 1 ? 'text-emerald-400 font-semibold' : ''}>
            Bước 1: Thông tin cá nhân
          </li>
          <li className={currentStep === 2 ? 'text-emerald-400 font-semibold' : ''}>
            Bước 2: Chọn chi nhánh phòng tập
          </li>
        </ol>
      </header>

      <Form onSubmit={handleSubmit} className="space-y-4">
        {currentStep === 1 && (
          <fieldset className="space-y-4 border-0 p-0 m-0">
            <legend className="sr-only">Thông tin cá nhân hội viên</legend>
            <FormField label="Họ và tên hội viên" required>
              <Input
                value={formData.fullName}
                onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="Nguyễn Văn A"
              />
            </FormField>
          </fieldset>
        )}

        {currentStep === 2 && (
          <fieldset className="space-y-4 border-0 p-0 m-0">
            <legend className="sr-only">Chi nhánh đăng ký</legend>
            <FormField label="Chi nhánh phòng tập" required>
              <Input
                value={formData.branch}
                onChange={(e) => setFormData((prev) => ({ ...prev, branch: e.target.value }))}
                placeholder="Cơ sở 1 - Quận Hoàn Kiếm"
              />
            </FormField>
          </fieldset>
        )}

        <footer className="flex items-center justify-between pt-4 border-t border-neutral-800">
          {currentStep > 1 ? (
            <Button variant="outline-white" size="compact" onClick={() => setCurrentStep((s) => s - 1)}>
              Quay lại
            </Button>
          ) : (
            {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Placeholder spacer giữ căn lề justify-between của footer] */}
            <span aria-hidden="true" />
          )}

          {currentStep < 2 ? (
            <Button variant="primary" size="compact" onClick={() => setCurrentStep((s) => s + 1)}>
              Tiếp tục
            </Button>
          ) : (
            <SubmitButton size="compact">
              Hoàn tất đăng ký
            </SubmitButton>
          )}
        </footer>
      </Form>
    </Card>
  )
}
```

---

#### Mini Snippet 3: Icon-Only Action Buttons Trên Card Thực Thể
Thay thế thói quen click trên `div` hoặc icon trần bằng bộ nút bấm thao tác chuẩn Accessible Name:

```tsx
// ✅ MINISNIPPET 3: Icon-Only Action Buttons chuẩn W3C APG Accessible Name
import { forwardRef } from 'react'
import { Eye, Edit, Trash2 } from 'lucide-react'
import { Card, Button, Badge } from '@/components/ui'

export interface ActionCardProps {
  id: string
  title: string
  onView: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export const EntityActionCard = forwardRef<HTMLElement, ActionCardProps>(
  ({ id, title, onView, onEdit, onDelete }, ref) => {
    return (
      <Card
        ref={ref}
        as="article"
        variant="compact"
        className="flex items-center justify-between p-4"
        aria-labelledby={`entity-title-${id}`}
      >
        <header className="flex items-center gap-3">
          <h3 id={`entity-title-${id}`} className="text-sm font-semibold text-white">
            {title}
          </h3>
          <Badge tone="neutral">Hoạt động</Badge>
        </header>

        <footer className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="compact"
            aria-label={`Xem chi tiết ${title}`}
            onClick={() => onView(id)}
          >
            <Eye className="h-4 w-4 text-neutral-300" aria-hidden="true" />
          </Button>

          <Button
            variant="ghost"
            size="compact"
            aria-label={`Chỉnh sửa ${title}`}
            onClick={() => onEdit(id)}
          >
            <Edit className="h-4 w-4 text-neutral-300" aria-hidden="true" />
          </Button>

          <Button
            variant="danger"
            size="compact"
            aria-label={`Xóa mục ${title}`}
            onClick={() => onDelete(id)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </footer>
      </Card>
    )
  }
)
EntityActionCard.displayName = 'EntityActionCard'
```

---

## 4. Hệ Thống 19 Rules Kiểm Toán Tĩnh Tự Động & Baseline Snapshot

Hệ thống kiểm toán tĩnh tự động của RoGym được thực thi qua script [`client/scripts/audit-conventions.mjs`](../scripts/audit-conventions.mjs) với tốc độ quét <500ms trên 360+ tệp nguồn. Công cụ này tích hợp 19 rules doanh nghiệp, bộ lọc ngữ cảnh bảo toàn số dòng (Line-preserving Masking) và cơ chế Baseline Snapshot Per-Rule Per-File.

### 4.1. Bảng Tra Cứu 19 Rules Kiểm Toán Tĩnh (6 Errors & 13 Warnings)

| STT | Mã Rule | Cấp Độ | Ý Nghĩa Kỹ Thuật & Phạm Vi Kiểm Soát | Hành Động Khắc Phục Bắt Buộc |
| :---: | :--- | :---: | :--- | :--- |
| **01** | `HEX_COLOR_ONLY_IN_CSS` | **ERROR** | Cấm `rgba()`, `rgb()`, `hsl()`, `hsla()`, `color-mix()` và `#fff` (3-digit) trong file `.css`. | Chuyển đổi 100% sang 6-digit (`#06c384`) hoặc 8-digit HEX (`#0c1611d1`). |
| **02** | `NO_RAW_INTERACTIVE_ELEMENTS` | **ERROR** | Cấm dùng `<button>`, `<a>`, `<form>` trần ngoài thư mục `ui/` và `shared/`. | Thay bằng `<Button>`, `<ButtonLink>`, `<ButtonAnchor>`, `<Form>`. |
| **03** | `NO_DANGEROUS_HTML` | **ERROR** | Cấm `dangerouslySetInnerHTML` chưa được kiểm soát chặt chẽ. | Thay bằng text render an toàn hoặc DOMPurify sanitized render. |
| **04** | `NO_UNSAFE_TARGET_BLANK` | **ERROR** | Bắt buộc `rel="noopener noreferrer"` khi dùng `target="_blank"`. | Dùng `<ButtonAnchor>` hoặc bổ sung `rel="noopener noreferrer"`. |
| **05** | `FORWARD_REF_NAME` | **ERROR** | Bắt buộc gán `displayName` khi component bọc qua `forwardRef`. | Khai báo `Component.displayName = 'ComponentName'`. |
| **06** | `NO_RAW_COLORS_IN_JSX` | **ERROR** | Cấm mã màu thô (HEX, RGB, RGBA, HSL) trong Tailwind arbitrary class hoặc style JSX. | Dùng semantic Tailwind tokens (`bg-card`), CSS vars hoặc `TOKEN_COLORS`. |
| **07** | `NO_NONSEMANTIC_TAGS` | **WARN** | Cấm `<div>`, `<span>`, `<b>`, `<i>`, `<u>` trần thiếu comment ngoại lệ. | Dùng semantic HTML5 (`<section>`, `<article>`) hoặc `rogym-convention-exempt`. |
| **08** | `NO_INLINE_STYLE` | **WARN** | Cấm thuộc tính `style={{ ... }}` inline (trừ CSS variables tone dynamic). | Chuyển style sang Tailwind utility classes hoặc BEM stylesheets. |
| **09** | `NO_UNSTABLE_KEY` | **WARN** | Cấm dùng `key={index}` hoặc `key={i}` khi render danh sách động. | Dùng id ổn định của thực thể (`key={item.id}`). |
| **10** | `SEMANTIC_CLICK` | **WARN** | Thẻ non-interactive có `onClick` bắt buộc phải có ARIA role (`role="button"`). | Bổ sung `role="button"`, `tabIndex={0}`, và `onKeyDown`. |
| **11** | `NO_TS_ANY` | **WARN** | Cấm dùng `: any`, `as any`, `<any>`, `Promise<any>`. | Định nghĩa interface/type tường minh hoặc dùng `unknown`. |
| **12** | `NO_MAGIC_Z_INDEX` | **WARN** | Cấm `z-[999]`, `z-[1000]`. Bắt buộc dùng 5 tầng hệ thống. | Thay bằng `z-0`, `z-10`, `z-20`, `z-50`, `z-100`. |
| **13** | `NO_RAW_SVG_IN_JSX` | **WARN** | Cấm nhúng raw thẻ `<svg>` trực tiếp trên page. | Import icon từ `lucide-react` hoặc dùng UI primitive `<Icon>`. |
| **14** | `NO_HARDCODED_API_URL` | **WARN** | Cấm hardcode chuỗi URL `/api/v1/...` trong component UI. | Gọi tập trung qua Service Layer (`src/services/*.service.ts`). |
| **15** | `NO_EFFECT_FETCH` | **WARN** | Cấm gọi fetch/axios/service trực tiếp bên trong `useEffect`. | Chuyển sang TanStack Query v5 (`useQuery`, `useMutation`). |
| **16** | `NO_CONSOLE_LOG` | **WARN** | Cấm sót lại `console.log` trong mã nguồn. | Xóa bỏ log debugging trước khi mở PR. |
| **17** | `NO_MAGIC_DIMENSIONS` | **WARN** | Cấm arbitrary pixel dimensions `w-[320px]`, `h-[45px]`, `p-[19px]`. | Dùng Spacing Scale 8pt (`w-80`, `h-11`, `p-4`) hoặc layout vars. |
| **18** | `NO_FALSY_LEAKAGE` | **WARN** | Cấm conditional render `items.length && <List />` gây in số 0. | Dùng `items.length > 0 ? <List /> : null` hoặc `Boolean(items.length)`. |
| **19** | `FILE_SIZE_LIMIT` | **WARN** | Cảnh báo component `.tsx` vượt quá 250 dòng vật lý. | Tách sub-components hoặc trích xuất custom hooks. |

### 4.2. Bộ Lọc Ngữ Cảnh Bảo Toàn Số Dòng (Line-preserving Masking)

Để đạt tốc độ quét siêu nhanh mà không bị phụ thuộc vào các parser AST nặng nề, `audit-conventions.mjs` sử dụng kỹ thuật **Line-preserving Masking**:
1. **Masking Block Comments:** Trước khi phân tích, toàn bộ ký tự bên trong các khối `/* ... */` và `{/* ... */}` được thay thế bằng khoảng trắng nhưng **giữ nguyên toàn bộ ký tự xuống dòng `\n`**. Kỹ thuật này giúp bảo toàn 100% chỉ số dòng vật lý khi báo cáo vi phạm.
2. **Loại Trừ Comment Dòng Đơn:** Tự động bỏ qua nội dung sau `//` trên từng dòng code TypeScript/JavaScript.
3. **Phân Tách Thuộc Tính Mở Thẻ vs Text Children:** Đối với rule quét màu (`NO_RAW_COLORS_IN_JSX`), script chỉ quét nội dung bên trong tag opening attributes (`<Tag attribute="...">`), hoàn toàn bỏ qua các chuỗi văn bản thuần túy nằm giữa cặp thẻ đóng mở (`<p>Văn bản chứa #06c384</p>`), triệt tiêu 100% false positives.

### 4.3. Cơ Chế Baseline Snapshot & Boy Scout Rule (Per-Rule, Per-File)

Để áp dụng kỷ luật `--strict` trong CI/CD mà không làm gián đoạn tiến độ phát triển do nợ kỹ thuật lịch sử:
1. **File Snapshot (`client/scripts/audit-baseline.json`):** Lưu trữ chính xác số lượng vi phạm hiện hữu theo từng file và từng Rule ID cụ thể:
   ```json
   {
     "src/pages/member/workout/MyPlanPage.tsx": {
       "NO_RAW_COLORS_IN_JSX": 4,
       "NO_RAW_INTERACTIVE_ELEMENTS": 2
     }
   }
   ```
2. **Thuật Toán Kiểm Tra Khi Chạy `audit:strict`:**
   - **File mới tạo:** Bắt buộc số lỗi cấp ERROR bằng **0**. Bất kỳ lỗi ERROR mới nào sẽ làm thất bại pipeline ngay lập tức (Exit code 1).
   - **File cũ trong baseline (Boy Scout Rule Chặt Chẽ):** Đối với từng Rule ID:
     $$\text{current}[file][rule] \le \text{baseline}[file][rule]$$
     Nếu có bất kỳ Rule nào có số lỗi tăng lên, hoặc xuất hiện Rule ERROR mới chưa từng có trong file đó -> Báo cáo chi tiết và thoát với Exit Code 1.
   - **Cấp độ WARNING:** Được ghi nhận vào baseline để theo dõi xu hướng tăng/giảm trong summary report mà không chặn build.
   - **Xử lý thiếu file baseline:** Nếu chạy `--strict` mà file `audit-baseline.json` không tồn tại, script sẽ dừng lại với thông báo: `Chạy lệnh npm run audit:baseline để khởi tạo file snapshot`.

### 4.4. Hướng Dẫn Vận Hành CLI & CI Gatekeeper

Bộ lệnh vận hành hệ thống kiểm toán tĩnh:

```bash
# 1. Chế độ kiểm tra nghiêm ngặt kết hợp Baseline Snapshot (Dùng cho CI/CD Gatekeeper & Pre-commit)
npm --prefix client run audit:strict

# 2. Xem báo cáo tổng kết số lượng vi phạm toàn codebase
npm --prefix client run audit:summary

# 3. Cập nhật/khởi tạo lại Baseline Snapshot sau khi hoàn tất refactor giảm nợ kỹ thuật
npm --prefix client run audit:baseline

# 4. Quét kiểm tra 1 rule duy nhất (ví dụ kiểm tra màu sắc hoặc kích thước)
node client/scripts/audit-conventions.mjs --rule=NO_MAGIC_DIMENSIONS

# 5. Quét chỉ trên một thư mục hoặc file cụ thể
node client/scripts/audit-conventions.mjs --path=src/components/ui
```

---

## 5. Bảng Checklist Định Lượng 22 Tiêu Chuẩn Trước Khi Mở PR

Bảng đối soát 22 tiêu chuẩn phục vụ Developer tự kiểm tra và Tech Lead / Reviewer đối soát nhanh trước khi merge:

| STT | Tiêu Chuẩn Lập Trình | Mã Rule Script CI | Tiêu Chí Kiểm Tra Cụ Thể | Lệnh CLI Kiểm Tra Nhanh | Mức Độ |
| :---: | :--- | :---: | :--- | :--- | :---: |
| **01** | **Semantic HTML First** | `NO_RAW_INTERACTIVE_ELEMENTS` | Cấm `<button>`, `<a>`, `<form>` trần trên page; thay bằng Primitive UI. | `node client/scripts/audit-conventions.mjs --rule=NO_RAW_INTERACTIVE_ELEMENTS` | `STRICT` |
| **02** | **Quản Trị Ngoại Lệ** | `NO_NONSEMANTIC_TAGS` | Mọi thẻ `<div>`, `<span>` ngoài UI Primitives bắt buộc có comment `rogym-convention-exempt`. | `node client/scripts/audit-conventions.mjs --rule=NO_NONSEMANTIC_TAGS` | `STRICT` |
| **03** | **Primitive Boundary** | `PRIMITIVE_BOUNDARY` | Chỉ `components/ui/` và `shared/` được chứa thẻ tương tác gốc. | Code Review | `STRICT` |
| **04** | **Memoization Tỉnh Táo** | `SENSIBLE_MEMOIZATION` | Cấm `useMemo`/`useCallback` cho chuỗi/boolean đơn giản hoặc mảng < 500 items. | Code Review | `STRICT` |
| **05** | **Server State React Query** | `NO_EFFECT_FETCH` | 100% Server State qua TanStack Query v5 & `queryKeys` factory; cấm fetch trong `useEffect`. | `node client/scripts/audit-conventions.mjs --rule=NO_EFFECT_FETCH` | `STRICT` |
| **06** | **Global State Zustand** | `ZUSTAND_ATOMIC_SELECTORS` | 100% lệnh đọc store dùng Atomic Selectors `useStore(s => s.field)` hoặc `useShallow`. | Code Review | `STRICT` |
| **07** | **URL State First** | `URL_STATE_FIRST` | Phân trang, tab, search query, filter đồng bộ 2 chiều vào `useSearchParams`. | Code Review | `STRICT` |
| **08** | **Design Tokens 100% HEX** | `STRICT_HEX_COLORS` | 100% mã màu trong `styles/` dùng HEX (6/8-digit); cấm `rgba`, `color-mix`, `#fff`. | `node client/scripts/audit-conventions.mjs --rule=STRICT_HEX_COLORS` | `STRICT` |
| **09** | **Tailwind Utility Clean** | `NO_RAW_COLORS_IN_JSX` | Cấm mã màu thô (HEX/RGB) trong JSX; cấm arbitrary pixel dimensions `w-[320px]`. | `node client/scripts/audit-conventions.mjs --rule=NO_RAW_COLORS_IN_JSX` | `STRICT` |
| **10** | **Form Architecture** | `FORM_PRIMITIVE_TRIO` | Bắt buộc bọc bằng `<Form noValidate>`, dùng `<FormField>` và `<SubmitButton>`. | Code Review | `STRICT` |
| **11** | **Type Safety TypeScript** | `NO_EXPLICIT_ANY` | Cấm hoàn toàn `: any`, `as any`, `<any>`; kiểu dữ liệu tường minh 100%. | `npm --prefix client run type-check` | `STRICT` |
| **12** | **Accessibility First (a11y)** | `A11Y_FIRST_RULE` | Input có label nối id; icon button có `aria-label`; ảnh có `alt`; đạt W3C ARIA APG. | Vitest RTL Tests | `STRICT` |
| **13** | **Error Boundary Phân Cấp** | `ERROR_BOUNDARY_HIERARCHY` | Widget độc lập có Error Boundary riêng; API errors hiển thị toast hoặc alert. | Code Review | `STRICT` |
| **14** | **Clean Code & Khử Rác** | `NO_CONSOLE_LOG` | Cấm commit `console.log`, debugger hay code comment thừa trong codebase. | `node client/scripts/audit-conventions.mjs --rule=NO_CONSOLE_LOG` | `STRICT` |
| **15** | **ForwardRef & DisplayName** | `FORWARD_REF_DISPLAY_NAME` | Mọi UI Primitive component bọc `forwardRef` bắt buộc có `displayName`. | `node client/scripts/audit-conventions.mjs --rule=FORWARD_REF_DISPLAY_NAME` | `STRICT` |
| **16** | **Test-Driven a11y (Vitest)** | `VITEST_ACCESSIBLE_QUERIES` | Test theo vai trò người dùng (`getByRole`, `getByLabelText`); cấm lạm dụng `getByTestId`. | `npm --prefix client test -- --run` | `STRICT` |
| **17** | **Giới Hạn File Size & JSX** | `FILE_SIZE_LIMIT` | File `.tsx` <= 250 dòng vật lý; JSX depth <= 4; prop drilling <= 2; cấm falsy leakage. | `node client/scripts/audit-conventions.mjs --rule=FILE_SIZE_LIMIT` | `WARNING` |
| **18** | **Anti-Magic Values & Thang Đo**| `NO_MAGIC_DIMENSIONS` | Cấm arbitrary pixel dimensions; thang 5 tầng Z-index (`z-0` -> `z-100`); duration chuẩn. | `node client/scripts/audit-conventions.mjs --rule=NO_MAGIC_DIMENSIONS` | `WARNING` |
| **19** | **Pure Render & Immutability** | `PURE_RENDER_IMMUTABILITY` | Render body là pure function; immutability tuyệt đối; đối xứng naming `on*`/`handle*`. | Code Review + DoD | `STRICT` |
| **20** | **Hủy Yêu Cầu Async (Abort)** | `ABORT_CONTROLLER_USAGE` | API search/async có nhận `signal: AbortSignal`; không ném toast lỗi khi cancel. | Code Review | `STRICT` |
| **21** | **Thời Gian UTC & Intl Format** | `UTC_TIME_DISCIPLINE` | Server lưu 100% ISO 8601 UTC; hiển thị format qua `Intl.DateTimeFormat` / `@/lib/date`. | Code Review | `STRICT` |
| **22** | **Cây Phân Cấp Lỗi RFC 9457** | `DOMAIN_ERROR_HIERARCHY` | Lỗi API được parse sang `AppError` phân cấp (`ValidationError`, `BusinessLogicError`); cấm throw raw error. | Code Review | `STRICT` |

