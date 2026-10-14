# Chuyên Đề 04: React Component Design Patterns Nâng Cao

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Phiên bản:** 7.0 (Enterprise Quality Standard — V1.2.0 Water-Tight)  
> **Số lượng quy chuẩn cốt lõi:** 19 Coding Standards (Đồng bộ toàn diện hệ thống)  
> **Áp dụng cho:** Toàn bộ UI Primitives (`src/components/ui/`), Shared Shells (`src/components/shared/`), và High-level Page Views (`src/pages/`)  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory)

---

## MỤC LỤC
1. [Tuyên Ngôn Triết Lý Kiến Trúc Component RoGym](#1-tuyên-ngôn-triết-lý-kiến-trúc-component-rogym)
2. [Pattern 1: Compound Components (Thành Phần Phức Hợp)](#2-pattern-1-compound-components-thành-phần-phức-hợp)
3. [Pattern 2: Container / Presentational Pattern (Phân Tách Điều Phối & Hiển Thị)](#3-pattern-2-container--presentational-pattern-phân-tách-điều-phối--hiển-thị)
4. [Pattern 3: Multi-level Error Boundaries (Phân Tầng Bắt Lỗi 3 Cấp)](#4-pattern-3-multi-level-error-boundaries-phân-tầng-bắt-lỗi-3-cấp)
5. [Pattern 4: Polymorphic Component Pattern (Thành Phần Đa Hình với `as` Prop)](#5-pattern-4-polymorphic-component-pattern-thành-phần-đa-hình-với-as-prop)
6. [Pattern 5: Controlled vs Uncontrolled Primitive Wrappers](#6-pattern-5-controlled-vs-uncontrolled-primitive-wrappers)
7. [Pattern 6: Biến Thể CVA & Phân Tách Variant vs Tone (`SEM-PROPS-001`, `SEM-PROPS-002`, `SEM-PROPS-003`)](#7-pattern-6-biến-thể-cva--phân-tách-variant-vs-tone-sem-props-001-sem-props-002-sem-props-003)
8. [Bảng Tổng Hợp So Sánh Anti-Patterns vs Chuẩn Mực Doanh Nghiệp](#8-bảng-tổng-hợp-so-sánh-anti-patterns-vs-chuẩn-mực-doanh-nghiệp)
9. [Bảng Checklist Định Lượng Đánh Giá Component Pattern Trước Khi Mở PR](#9-bảng-checklist-định-lượng-đánh-giá-component-pattern-trước-khi-mở-pr)
10. [Ánh Xạ Tooling Kiểm Toán CI & Static Rules](#10-ánh-xạ-tooling-kiểm-toán-ci--static-rules)

---

## 1. Tuyên Ngôn Triết Lý Kiến Trúc Component RoGym

Giao diện Single Page Application (SPA) của RoGym được xây dựng dựa trên 4 nguyên tắc cốt lõi:

```mermaid
flowchart TD
    classDef pBox fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef cBox fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph Pillars ["4 Trụ Cột Thiết Kế Component RoGym"]
        P1["1. Composability (Tính Lắp Ghép)"]:::pBox
        P2["2. Predictability (Tính Dự Đoán)"]:::pBox
        P3["3. Semantic Fidelity (Độ Chuẩn Ngữ Nghĩa)"]:::pBox
        P4["4. Fault Isolation (Cách Ly Sự Cố)"]:::pBox
    end

    P1 --> C1["Compound Components"]:::cBox
    P2 --> C2["Container / Presentational"]:::cBox
    P3 --> C3["Polymorphic as Prop"]:::cBox
    P4 --> C4["Multi-level Error Boundaries"]:::cBox
```

1. **Composability (Tính Lắp Ghép)**: Ưu tiên thiết kế các khối giao diện nhỏ, độc lập và có khả năng ghép nối linh hoạt thay vì xây dựng các component "toàn năng" (God Components) phụ thuộc vào hàng chục cờ boolean props.
2. **Predictability (Tính Dự Đoán)**: Component chỉ nhận dữ liệu và phát sinh hành vi thông qua hợp đồng props rõ ràng, không ẩn giấu side-effects hoặc ép buộc consumers phải tuân theo cấu trúc DOM cứng nhắc.
3. **Semantic Fidelity (Độ Chuẩn Ngữ Nghĩa)**: 100% component cấp cao phải tuân thủ Tháp Ngữ Nghĩa (Semantic Hierarchy) quy định tại [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md); cấm triệt để việc lạm dụng thẻ native tương tác (`<button>`, `<form>`) hoặc các thẻ nonsemantic (`<div>`, `<span>`) thiếu chú thích ngoại lệ.
4. **Fault Isolation (Cách Ly Sự Cố)**: Lỗi runtime của một widget phụ (ví dụ biểu đồ thể lực hoặc danh sách thông báo realtime) tuyệt đối không được phép làm sập toàn bộ ứng dụng hay toàn trang nghiệp vụ.

---

## 2. Pattern 1: Compound Components (Thành Phần Phức Hợp)

### 2.1. Bản chất & Khi nào nên sử dụng
Compound Components là mẫu thiết kế trong đó một nhóm component phối hợp mật thiết với nhau để hoàn thành một nhiệm vụ giao diện duy nhất, chia sẻ trạng thái ngầm (implicit state) thông qua React Context mà không bắt buộc lập trình viên phải truyền props thủ công qua từng tầng (anti-pattern Prop Drilling).

**Sử dụng khi:**
- Cần xây dựng các thành phần UI có cấu trúc phân cấp linh hoạt: `Card`, `Tabs`, `Accordion`, `DropdownMenu`, `Modal`.
- Thứ tự hoặc sự hiện diện của các khối con (Header, Content, Footer) có thể thay đổi tùy theo từng màn hình nghiệp vụ.

### 2.2. Case Study 1: Hệ thống Compound `Card` Chuẩn Mực

Trong RoGym, `Card` là khối giao diện nền tảng xuất hiện trên hầu hết màn hình (Gói tập, Huấn luyện viên, Đơn hàng, Lịch tập):

```tsx
// ✅ DO: Triển khai Compound Card Component hỗ trợ Context và Semantic Tags
import { createContext, useContext, forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CardContextValue {
  variant: 'default' | 'compact' | 'glass'
}

const CardContext = createContext<CardContextValue | null>(null)

function useCardContext() {
  const context = useContext(CardContext)
  if (!context) {
    throw new Error('Các sub-component của Card (CardHeader, CardContent...) bắt buộc phải nằm bên trong <Card />')
  }
  return context
}

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: 'default' | 'compact' | 'glass'
  as?: 'article' | 'section' | 'div'
  children: ReactNode
}

export const Card = forwardRef<HTMLElement, CardProps>(
  ({ variant = 'default', as: Component = 'article', className, children, ...props }, ref) => {
    return (
      <CardContext.Provider value={{ variant }}>
        <Component
          ref={ref as React.ForwardedRef<HTMLElement>}
          className={cn(
            'rounded-2xl border transition-all duration-200',
            variant === 'default' && 'bg-[var(--rogym-bg-card)] border-[var(--rogym-border-subtle)] p-6 shadow-lg',
            variant === 'compact' && 'bg-[var(--rogym-bg-card)] border-[var(--rogym-border-subtle)] p-4',
            variant === 'glass' && 'bg-[var(--rogym-bg-glass)] border-[var(--rogym-border-subtle)] backdrop-blur-md p-6 shadow-[var(--rogym-shadow-glass)]',
            className
          )}
          {...props}
        >
          {children}
        </Component>
      </CardContext.Provider>
    )
  }
)
Card.displayName = 'Card'

export const CardHeader = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  ({ className, children, ...props }, ref) => {
    return (
      <header ref={ref} className={cn('flex items-center justify-between gap-3 pb-3', className)} {...props}>
        {children}
      </header>
    )
  }
)
CardHeader.displayName = 'CardHeader'

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, children, ...props }, ref) => {
    return (
      <h3 ref={ref} className={cn('text-lg font-bold text-white', className)} {...props}>
        {children}
      </h3>
    )
  }
)
CardTitle.displayName = 'CardTitle'

export const CardContent = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  ({ className, children, ...props }, ref) => {
    const { variant } = useCardContext()
    return (
      <section
        ref={ref}
        className={cn('text-sm text-[var(--rogym-text-secondary)]', variant === 'compact' ? 'py-1' : 'py-2', className)}
        {...props}
      >
        {children}
      </section>
    )
  }
)
CardContent.displayName = 'CardContent'

export const CardFooter = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  ({ className, children, ...props }, ref) => {
    return (
      <footer ref={ref} className={cn('mt-4 flex items-center justify-end gap-2 pt-3 border-t border-[var(--rogym-border-subtle)]', className)} {...props}>
        {children}
      </footer>
    )
  }
)
CardFooter.displayName = 'CardFooter'
```

### 2.3. Cách sử dụng trên Trang Nghiệp Vụ
```tsx
// ✅ DO: Ghép nối Compound Components trên Page chuẩn ngữ nghĩa W3C
import { Card, CardHeader, CardTitle, CardContent, CardFooter, Button, Badge } from '@/components/ui'

export function MembershipPackageCard({ title, price, features, onSelect }: {
  title: string
  price: string
  features: string[]
  onSelect: () => void
}) {
  return (
    <Card as="article" variant="glass" aria-labelledby="pkg-title">
      <CardHeader>
        <CardTitle id="pkg-title">{title}</CardTitle>
        <Badge tone="accent">Phổ biến</Badge>
      </CardHeader>

      <CardContent>
        <p className="text-2xl font-black text-[var(--rogym-teal)] mb-3">{price}</p>
        <ul className="space-y-2">
          {features.map((item) => (
            <li key={item} className="flex items-center gap-2 text-sm">
              <strong className="text-[var(--rogym-teal)] font-bold">✓</strong>
              {item}
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter>
        <Button variant="primary" fullWidth onClick={onSelect}>
          Đăng ký gói tập ngay
        </Button>
      </CardFooter>
    </Card>
  )
}
```

### 2.4. Đối Chiếu Do / Don't

| ❌ ANTI-PATTERN (CẤM) | ✅ RO-GYM CONVENTION (CHUẨN MỰC) |
| :--- | :--- |
| **Mega Props Pattern**: Tạo một `Card` duy nhất nhận 15 props: `title`, `subtitle`, `badgeText`, `showFooter`, `footerButtonText`, `onFooterClick`, `iconLeft`... khiến component phình to, cực kỳ khó bảo trì. | **Compound Components**: Tách thành `<CardHeader>`, `<CardTitle>`, `<CardContent>`, `<CardFooter>`. Consumer tự do bố trí thứ tự, thêm icon, đổi variant mà không cần sửa core code. |
| **Prop Drilling**: Truyền `variant="compact"` qua 4 cấp component con từ cha xuống tận text. | **Context Injection**: Chia sẻ `variant` ngầm qua `CardContext`. |
| **Silent Failures**: Sub-component render rỗng hoặc crash âm thầm khi dùng ngoài Parent. | **Strict Context Guard**: Hook `useCardContext()` ném lỗi `throw new Error(...)` ngay lập tức để lập trình viên nhận biết. |

---

## 3. Pattern 2: Container / Presentational Pattern (Phân Tách Điều Phối & Hiển Thị)

### 3.1. Bản chất & Trách nhiệm
Mẫu Container / Presentational phân định rõ ràng giữa hai nhóm component:
1. **Container Component (Smart / Controller)**:
   - Trách nhiệm: Gọi TanStack Query hooks, lấy state từ Zustand stores, xử lý routing, điều phối các hàm mutation handlers.
   - Không chứa CSS layout phức tạp, không trực tiếp render các thẻ markup giao diện chi tiết.
2. **Presentational Component (Dumb / View)**:
   - Trách nhiệm: Nhận dữ liệu và callbacks qua `props`, tập trung 100% vào việc render UI chuẩn semantic HTML, áp dụng design tokens và CSS styles.
   - Hoàn toàn stateless (hoặc chỉ chứa UI local state thuần túy như toggle dropdown/tooltip), có khả năng tái sử dụng cao và cực kỳ dễ viết Unit Test với Vitest.

### 3.2. Case Study: Module Danh Sách Học Viên Huấn Luyện Viên (`TrainerStudents`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Huấn Luyện Viên
    participant Container as StudentsContainer (Smart)
    participant Query as TanStack Query (Server State)
    participant View as StudentsView (Dumb View)

    User->>Container: Truy cập trang quản lý học viên
    Container->>Query: useStudentsQuery(trainerId)
    Query-->>Container: Trả về { students, isLoading, error }
    Container->>View: Truyền props: students, onSelectStudent, isLoading
    View->>User: Render giao diện thẻ học viên (Card as="article")
    User->>View: Nhấp nút "Xem chi tiết"
    View->>Container: Kích hoạt callback onSelectStudent(id)
    Container->>Container: navigate(`/trainer/students/${id}`)
```

#### Mã Nguồn Presentational Component (Dumb View):
```tsx
// ✅ DO: Dumb View chỉ nhận props, không phụ thuộc vào Query hooks hay Stores
import { forwardRef } from 'react'
import { Card, Button, Badge, Skeleton } from '@/components/ui'
import type { TrainerStudentSummary } from '@/services/member.service'

export interface StudentsViewProps {
  students: TrainerStudentSummary[]
  isLoading: boolean
  onSelectStudent: (memberId: string) => void
  onRefresh: () => void
  className?: string
}

export const StudentsView = forwardRef<HTMLElement, StudentsViewProps>(
  ({ students, isLoading, onSelectStudent, onRefresh, className }, ref) => {
    if (isLoading) {
      return (
        <section ref={ref} className="space-y-4" aria-busy="true" aria-label="Đang tải danh sách học viên">
          <Skeleton className="h-10 w-48 rounded-xl" />
          {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Multi-column grid skeleton container] */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </div>
        </section>
      )
    }

    return (
      <section ref={ref} className={className} aria-labelledby="students-heading">
        <header className="flex items-center justify-between pb-6">
          <h2 id="students-heading" className="text-xl font-bold text-white">
            Danh sách học viên ({students.length})
          </h2>
          <Button variant="outline-white" size="compact" onClick={onRefresh}>
            Làm mới
          </Button>
        </header>

        {students.length === 0 ? (
          <p className="text-sm text-[var(--rogym-text-secondary)] py-8 text-center">
            Chưa có học viên nào được phân công.
          </p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0">
            {students.map((student) => (
              <li key={student.memberId}>
                <Card as="article" variant="compact" aria-labelledby={`st-name-${student.memberId}`}>
                  <header className="flex items-center justify-between">
                    <h3 id={`st-name-${student.memberId}`} className="font-semibold text-white">
                      {student.fullName}
                    </h3>
                    <Badge tone={student.status === 'active' ? 'accent' : 'neutral'}>
                      {student.status === 'active' ? 'Đang tập' : 'Tạm dừng'}
                    </Badge>
                  </header>
                  <p className="mt-1 text-xs text-[var(--rogym-text-secondary)]">
                    Gói tập: {student.activeSubscription?.packageName ?? 'Chưa đăng ký'} • Hạn: {student.activeSubscription?.endDate ?? 'Chưa có'}
                  </p>
                  <footer className="mt-4 flex justify-end">
                    <Button variant="primary" size="compact" onClick={() => onSelectStudent(student.memberId)}>
                      Xem hồ sơ
                    </Button>
                  </footer>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    )
  }
)
StudentsView.displayName = 'StudentsView'
```

#### Mã Nguồn Container Component (Smart Controller):
```tsx
// ✅ DO: Smart Container quản lý Data Fetching, Router navigation và Handlers
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { memberService } from '@/services/member.service'
import { StudentsView } from './StudentsView'

export function StudentsContainer() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const staffId = user?.staffId ?? ''

  const { data: students = [], isLoading, refetch } = useQuery({
    queryKey: ['members', 'trainer-students', staffId],
    queryFn: async () => {
      const res = await memberService.list({ page: 1, pageSize: 50 })
      return res.data
    },
    enabled: Boolean(staffId),
    staleTime: 5 * 60 * 1000,
  })

  const handleSelectStudent = (memberId: string) => {
    navigate(`/trainer/students/${memberId}`)
  }

  const handleRefresh = () => {
    refetch()
  }

  return (
    <StudentsView
      students={students}
      isLoading={isLoading}
      onSelectStudent={handleSelectStudent}
      onRefresh={handleRefresh}
    />
  )
}
```

---

## 4. Pattern 3: Multi-level Error Boundaries (Phân Tầng Bắt Lỗi 3 Cấp)

Trong một ứng dụng phức tạp, lỗi runtime có thể xảy ra ở nhiều mức độ: lỗi render biểu đồ do dữ liệu null, lỗi phân giải token người dùng, hoặc lỗi sập server API. RoGym thiết lập mô hình bắt lỗi 3 cấp để đảm bảo tính sẵn sàng tối đa:

```mermaid
flowchart TD
    classDef err1 fill:#1e293b,stroke:#ef4444,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef err2 fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef err3 fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph ErrorHierarchy ["MULTI-LEVEL ERROR BOUNDARIES (PHÂN TẦNG BẮT LỖI 3 CẤP)"]
        direction TB
        E1["<b>CẤP 1: APPLICATION SHELL ERROR BOUNDARY (Global Fallback)</b><br/>Bọc quanh toàn bộ React App (<code>src/components/shared/ErrorBoundary.tsx</code>)<br/>[Chức năng] Bắt lỗi sập fatal, cung cấp nút 'Tải lại trang' &amp; 'Về trang chủ'"]:::err1
        
        E2["<b>CẤP 2: ROUTE-LEVEL ERROR BOUNDARY (Layout-preserved Fallback)</b><br/>Bọc từng màn hình bên trong Outlet (giữ nguyên Topbar &amp; Sidebar)<br/>[Chức năng] Khi 1 trang crash, người dùng vẫn bấm menu chuyển trang khác được"]:::err2
        
        E3["<b>CẤP 3: WIDGET-LEVEL ERROR BOUNDARY (Isolated Fallback Card)</b><br/>Bọc từng Widget độc lập (Biometric Chart, Realtime Feed)<br/>[Chức năng] Kết hợp <code>&lt;QueryErrorResetBoundary&gt;</code> để retry riêng widget bị hỏng"]:::err3

        E1 -- "Không bắt được ở widget/route" --> E2
        E2 -- "Cô lập cục bộ cấp widget" --> E3
    end
```

### 4.1. Cấp 3: Triển khai Widget-level Error Boundary Cách Ly
Một widget hỏng (ví dụ biểu đồ đo chỉ số InBody) không được phép làm hỏng trang Dashboard:

```tsx
// ✅ DO: WidgetErrorBoundary cô lập lỗi cục bộ và kết hợp TanStack Query Reset
import { Component, type ReactNode } from 'react'
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Card, Button } from '@/components/ui'

interface WidgetErrorBoundaryProps {
  widgetName: string
  children: ReactNode
}

interface WidgetErrorBoundaryState {
  hasError: boolean
}

export class WidgetErrorBoundary extends Component<WidgetErrorBoundaryProps, WidgetErrorBoundaryState> {
  public state: WidgetErrorBoundaryState = { hasError: false }

  public static getDerivedStateFromError(): WidgetErrorBoundaryState {
    return { hasError: true }
  }

  public componentDidCatch(error: Error) {
    console.error(`[Widget Error] ${this.props.widgetName}:`, error)
  }

  public reset = () => {
    this.setState({ hasError: false })
  }

  public render() {
    if (this.state.hasError) {
      return (
        <Card as="section" variant="compact" className="border-red-500/20 bg-red-950/10 p-4">
          <header className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-red-400">
              Không thể tải {this.props.widgetName}
            </h4>
            <Button variant="outline-white" size="compact" onClick={this.reset}>
              Thử lại
            </Button>
          </header>
          <p className="mt-2 text-xs text-[var(--rogym-text-secondary)]">
            Đã có sự cố xảy ra khi xử lý dữ liệu của thành phần này. Các chức năng khác vẫn hoạt động bình thường.
          </p>
        </Card>
      )
    }

    return this.props.children
  }
}

// ✅ DO: Tích hợp cùng QueryErrorResetBoundary
export function SafeBiometricChartWidget() {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <WidgetErrorBoundary widgetName="Biểu đồ chỉ số InBody">
          <BiometricChartContent onResetQuery={reset} />
        </WidgetErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}
```

---

## 5. Pattern 4: Polymorphic Component Pattern (Thành Phần Đa Hình với `as` Prop)

### 5.1. Vấn đề giải quyết
Trong quá trình xây dựng UI theo Tháp Ngữ Nghĩa, một UI primitive (ví dụ `Card` hoặc `Button`) cần có khả năng render ra các thẻ HTML ngữ nghĩa khác nhau tùy vào ngữ cảnh sử dụng:
- Thẻ học viên trên danh sách ➔ Render ra thẻ `<article>`.
- Khối tổng quan số liệu thống kê ➔ Render ra thẻ `<section>`.
- Nút bấm mở modal ➔ Render ra `<Button type="button">`.
- Nút bấm điều hướng sang trang ngoài ➔ Render ra `<ButtonAnchor href="..." target="_blank">`.

Nếu không áp dụng kiểu generic TypeScript chuẩn mực, lập trình viên thường sa vào anti-pattern gán `as: any`, gây mất hoàn toàn tính năng kiểm tra lỗi và auto-complete của IDE.

### 5.2. Chuẩn Type Definition Đa Hình Type-Safe

```tsx
// ✅ DO: Khai báo Generic Helper cho Polymorphic Component không dùng any
import type { ElementType, ComponentPropsWithRef, ReactElement } from 'react'

export type AsProp<E extends ElementType> = {
  as?: E
}

export type PropsToOmit<E extends ElementType, P> = keyof (AsProp<E> & P)

export type PolymorphicComponentProps<
  E extends ElementType,
  P = Record<string, unknown>
> = P & AsProp<E> & Omit<ComponentPropsWithRef<E>, PropsToOmit<E, P>>

export type PolymorphicRef<E extends ElementType> = ComponentPropsWithRef<E>['ref']
```

### 5.3. Áp dụng vào Component Thực Tế
```tsx
// ✅ DO: Xây dựng Box/Section đa hình gợi ý props chính xác theo thẻ đích
import { forwardRef, type ElementType, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface SectionBaseProps {
  title?: string
  className?: string
  children: ReactNode
}

export type SectionProps<E extends ElementType = 'section'> = PolymorphicComponentProps<E, SectionBaseProps>

export const PolymorphicSection = forwardRef(
  <E extends ElementType = 'section'>(
    { as, title, className, children, ...props }: SectionProps<E>,
    ref: PolymorphicRef<E>
  ): ReactElement => {
    const Component = as || 'section'

    return (
      <Component
        ref={ref}
        className={cn('rounded-2xl border border-[var(--rogym-border-subtle)] bg-[var(--rogym-bg-card)] p-6', className)}
        {...props}
      >
        {title && (
          <header className="mb-4">
            <h2 className="text-lg font-bold text-white">{title}</h2>
          </header>
        )}
        {children}
      </Component>
    )
  }
)
PolymorphicSection.displayName = 'PolymorphicSection'
```

---

## 6. Pattern 5: Controlled vs Uncontrolled Primitive Wrappers

### 6.1. Hợp đồng Đồng Bộ Hai Chế Độ
Tất cả các Input primitives trong RoGym (`Input`, `Select`, `Textarea`, `Checkbox`, `Switch`) bắt buộc phải hỗ trợ trơn tru cả hai chế độ:
1. **Controlled Mode (Có kiểm soát)**: Quản lý bởi React State qua cặp props `value` và `onChange`.
2. **Uncontrolled Mode (Không kiểm soát)**: Quản lý bởi DOM nội bộ qua `defaultValue` kết hợp `ref` chuyển tiếp.

### 6.2. Kỹ Thuật Tránh Lỗi "Component is changing an uncontrolled input to be controlled"
Lỗi phổ biến nhất trong React xảy ra khi `value` ban đầu là `undefined`, sau đó API trả về dữ liệu và gán thành string:

```tsx
// ✅ DO: Đảm bảo fallback giá trị rỗng để duy trì trạng thái Controlled nhất quán
import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface SafeInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

export const SafeInput = forwardRef<HTMLInputElement, SafeInputProps>(
  ({ value, defaultValue, error, className, ...props }, ref) => {
    // Nếu có prop value, luôn đảm bảo giá trị không bao giờ là undefined để tránh warning React
    const isControlled = value !== undefined
    const resolvedValue = isControlled ? (value ?? '') : undefined

    return (
      <input
        ref={ref}
        value={resolvedValue}
        defaultValue={defaultValue}
        className={cn(
          'w-full rounded-xl border bg-[var(--rogym-bg-elevated)] px-4 py-2.5 text-sm text-white transition-colors',
          'focus:border-[var(--rogym-teal)] focus:outline-none focus:ring-1 focus:ring-[var(--rogym-teal)]',
          error ? 'border-[var(--rogym-error)]' : 'border-[var(--rogym-border-white-dim)]',
          className
        )}
        aria-invalid={Boolean(error)}
        {...props}
      />
    )
  }
)
SafeInput.displayName = 'SafeInput'
```

---

## 7. Pattern 6: Biến Thể CVA & Phân Tách Variant vs Tone (`SEM-PROPS-001`, `SEM-PROPS-002`, `SEM-PROPS-003`)

### 7.1. Bản chất & Triết lý phân tách Trục Trực quan vs Ngữ nghĩa
Khi xây dựng UI Primitives trong hệ thống có quy mô lớn, sai lầm phổ biến là nhồi nhét màu sắc ngữ nghĩa và hình thái layout vào chung một prop `variant` (ví dụ `variant="danger-outline"` hay `variant="primary-compact"`). Cách tiếp cận này dẫn tới bùng nổ tổ hợp biến thể (combinatorial explosion) và phá vỡ hợp đồng ngữ nghĩa của Design System.

RoGym chuẩn hóa kiến trúc biến thể component dựa trên 4 trục độc lập sử dụng `class-variance-authority` (CVA):

```mermaid
flowchart LR
    classDef axisBox fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef semBox fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph CVA_Axes ["4 Trục Biến Thể Độc Lập"]
        A1["Layout / Shape: variant<br/>(default | outline | ghost)"]:::axisBox
        A2["Semantic Meaning: tone<br/>(success | warning | danger | info | neutral | accent)"]:::semBox
        A3["Visual Weight: emphasis<br/>(solid | subtle | outline)"]:::axisBox
        A4["Physical Scale: size<br/>(sm | md | lg)"]:::axisBox
    end

    A1 & A2 & A3 & A4 --> CVA["Class Variance Authority (CVA)<br/>Tự động ghép nối class ngữ nghĩa"]
```

### 7.2. Quy chuẩn Semantic Props tương ứng

| Mã Quy Tắc | Tên Quy Tắc | Trạng Thái | Mô Tả & Ràng Buộc Kỹ Thuật |
| :---: | :--- | :---: | :--- |
| `SEM-PROPS-001` | **Hợp Đồng CVA Đa Trục** | `Planned` | 100% UI Primitives có biến thể bắt buộc triển khai qua CVA, tách bạch các trục `variant`, `tone`, `emphasis`, `size` tại `src/lib/variants.ts`. |
| `SEM-PROPS-002` | **Cấm Prop Màu Tự Do** | `Planned` | Cấm định nghĩa hoặc truyền các props dạng `color`, `bgColor`, `textColor` nhận mã màu hoặc class tùy ý; mọi màu sắc phải bắt nguồn từ `tone` hoặc semantic tokens. |
| `SEM-PROPS-003` | **Chuẩn Hóa Union Tone** | `Planned` | Prop `tone` bắt buộc dùng tập hợp chuẩn: `'success' \| 'warning' \| 'danger' \| 'info' \| 'neutral' \| 'accent'`. Cấm dùng `error` (thay bằng `danger`) hoặc chuỗi tự do. |

### 7.3. Mẫu triển khai chuẩn doanh nghiệp với CVA

```tsx
// src/components/ui/Badge/Badge.tsx
import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const badgeVariants = cva(
  // Base classes: cấu trúc, layout, typography, transiton, focus
  'inline-flex items-center gap-1.5 rounded-full font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]',
  {
    variants: {
      tone: {
        neutral: '',
        info: '',
        success: '',
        warning: '',
        danger: '',
        accent: '',
      },
      emphasis: {
        solid: '',
        subtle: '',
        outline: 'border',
      },
      size: {
        sm: 'px-2 py-0.5 text-xs min-h-[24px]',
        md: 'px-2.5 py-1 text-sm min-h-[28px]',
        lg: 'px-3 py-1.5 text-base min-h-[32px]',
      },
    },
    // Compound variants phối hợp tone và emphasis qua Semantic Tokens
    compoundVariants: [
      // Solid emphasis
      { tone: 'neutral', emphasis: 'solid', class: 'bg-[var(--color-bg-neutral-solid)] text-[var(--color-text-on-neutral-solid)]' },
      { tone: 'success', emphasis: 'solid', class: 'bg-[var(--color-status-success-solid)] text-[var(--color-text-on-success-solid)]' },
      { tone: 'danger', emphasis: 'solid', class: 'bg-[var(--color-status-danger-solid)] text-[var(--color-text-on-danger-solid)]' },
      { tone: 'warning', emphasis: 'solid', class: 'bg-[var(--color-status-warning-solid)] text-[var(--color-text-on-warning-solid)]' },
      { tone: 'info', emphasis: 'solid', class: 'bg-[var(--color-status-info-solid)] text-[var(--color-text-on-info-solid)]' },
      { tone: 'accent', emphasis: 'solid', class: 'bg-[var(--color-brand-accent-solid)] text-[var(--color-text-on-accent-solid)]' },

      // Subtle emphasis
      { tone: 'neutral', emphasis: 'subtle', class: 'bg-[var(--color-bg-neutral-subtle)] text-[var(--color-text-neutral-subtle)]' },
      { tone: 'success', emphasis: 'subtle', class: 'bg-[var(--color-status-success-subtle)] text-[var(--color-text-success-subtle)]' },
      { tone: 'danger', emphasis: 'subtle', class: 'bg-[var(--color-status-danger-subtle)] text-[var(--color-text-danger-subtle)]' },
      { tone: 'warning', emphasis: 'subtle', class: 'bg-[var(--color-status-warning-subtle)] text-[var(--color-text-warning-subtle)]' },
      { tone: 'info', emphasis: 'subtle', class: 'bg-[var(--color-status-info-subtle)] text-[var(--color-text-info-subtle)]' },
      { tone: 'accent', emphasis: 'subtle', class: 'bg-[var(--color-brand-accent-subtle)] text-[var(--color-text-accent-subtle)]' },

      // Outline emphasis
      { tone: 'neutral', emphasis: 'outline', class: 'border-[var(--color-border-neutral)] text-[var(--color-text-neutral)]' },
      { tone: 'success', emphasis: 'outline', class: 'border-[var(--color-status-success-border)] text-[var(--color-text-success)]' },
      { tone: 'danger', emphasis: 'outline', class: 'border-[var(--color-status-danger-border)] text-[var(--color-text-danger)]' },
      { tone: 'warning', emphasis: 'outline', class: 'border-[var(--color-status-warning-border)] text-[var(--color-text-warning)]' },
      { tone: 'info', emphasis: 'outline', class: 'border-[var(--color-status-info-border)] text-[var(--color-text-info)]' },
      { tone: 'accent', emphasis: 'outline', class: 'border-[var(--color-brand-accent-border)] text-[var(--color-text-accent)]' },
    ],
    defaultVariants: {
      tone: 'neutral',
      emphasis: 'subtle',
      size: 'md',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, tone, emphasis, size, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ tone, emphasis, size }), className)}
        {...props}
      >
        {children}
      </span>
    )
  }
)
Badge.displayName = 'Badge'
```

### 7.4. Do & Don't khi thiết kế Props Component

```tsx
// ❌ DON'T: Gộp màu sắc vào variant hoặc nhận mã màu/class tùy ý (Vi phạm SEM-PROPS-001, SEM-PROPS-002, SEM-PROPS-003)
<Badge variant="red-outline" color="#ef4444" bgColor="bg-red-500" />
<StatusBadge tone="error" /> // Lỗi: 'error' không thuộc union chuẩn

// ✅ DO: Tách bạch tone ngữ nghĩa, emphasis trực quan và size vật lý (Tuân thủ chuẩn)
<Badge tone="danger" emphasis="outline" size="sm">Hết hạn gói</Badge>
<Badge tone="success" emphasis="solid" size="md">Đang hoạt động</Badge>
```

---

## 8. Bảng Tổng Hợp So Sánh Anti-Patterns vs Chuẩn Mực Doanh Nghiệp

| Tiêu Chí Kỹ Thuật | ❌ ANTI-PATTERN (CẤM HOÀN TOÀN) | ✅ RO-GYM CONVENTION (CHUẨN DOANH NGHIỆP) |
| :--- | :--- | :--- |
| **Cấu trúc Component** | Nhồi nhét toàn bộ UI, logic fetch API và 20 props cờ hiệu vào 1 file duy nhất (`GodComponent.tsx`). | Áp dụng Container / Presentational và Compound Components (`Card`, `Tabs`). |
| **Chia sẻ Trạng thái** | Truyền props qua 4-5 tầng component trung gian (Prop Drilling). | Sử dụng React Context nội bộ có kiểm tra `useContext()` an toàn. |
| **Xử lý Sự Cố Runtime** | Chỉ có 1 Error Boundary toàn cục ngoài cùng; 1 widget hỏng làm trắng toàn bộ màn hình người dùng. | Triển khai Multi-level Error Boundaries: App Shell ➔ Route-level ➔ Widget-level kèm `<QueryErrorResetBoundary>`. |
| **Thẻ Ngữ Nghĩa HTML** | Ép buộc render thẻ `<div>` cố định trong UI component hoặc dùng `as: any`. | Triển khai Polymorphic Pattern với `as` prop type-safe qua generics. |
| **Quản lý Form Input** | Đổi trạng thái từ uncontrolled (`value={undefined}`) sang controlled giữa chừng. | Đảm bảo `value ?? ''` để giữ vững hợp đồng Controlled nhất quán. |
| **Phân Tách Biến Thể UI** | Gộp màu sắc vào `variant="green-btn"` hoặc truyền `color="#22c55e"` tự do. | Dùng CVA tách 4 trục: `variant`, `tone`, `emphasis`, `size` với Semantic Tokens. |

---

## 9. Bảng Checklist Định Lượng Đánh Giá Component Pattern Trước Khi Mở PR

Mọi Pull Request bổ sung hoặc tái cấu trúc component bắt buộc phải đối soát định lượng theo 9 tiêu chí kiểm tra:

| STT | Tiêu Chí Đánh Giá Pattern | Mã Rule Liên Quan | Ngưỡng Định Lượng / Yêu Cầu Kỹ Thuật | Phương Thức Kiểm Tra & Mã Lệnh | Trạng Thái |
| :---: | :--- | :---: | :--- | :--- | :---: |
| **1** | **Tách Biệt Container / Presentational** | Tiêu chuẩn 19 | Container chịu trách nhiệm server state & routing; Presentational nhận 100% dữ liệu qua props. | Code Review kiến trúc component | Bắt buộc |
| **2** | **Tháp Ngữ Nghĩa Semantic** | Tiêu chuẩn 01 | Toàn bộ view cấp cao dùng thẻ ngữ nghĩa (`<article>`, `<section>`, `<header>`, `<footer>`). | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **3** | **Cấm Thẻ Native Tương Tác Trần** | Tiêu chuẩn 02 | Tuyệt đối không dùng `<button>`, `<form>` native ngoài UI Primitives. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **4** | **Compound Context Guard** | Tiêu chuẩn 13 | Sub-components của Compound Pattern ném error rõ ràng khi dùng ngoài Provider (`useContext`). | Unit test context guard | Bắt buộc |
| **5** | **Cách Ly Bắt Lỗi 3 Cấp** | Tiêu chuẩn 13 | Mọi widget độc lập (chart, floating chat, calendar) bọc trong `WidgetErrorBoundary`. | Code Review fault isolation | Bắt buộc |
| **6** | **Type-Safe Polymorphic (`as` Prop)** | Tiêu chuẩn 11 | Định nghĩa polymorphic type an toàn qua generics; tuyệt đối không dùng `: any` hay `as any`. | `npm run type-check` | Bắt buộc |
| **7** | **ForwardRef & DisplayName** | Tiêu chuẩn 15 | 100% UI primitives dùng `React.forwardRef` và gán `displayName` phục vụ React DevTools. | Code Review UI Primitives | Bắt buộc |
| **8** | **Controlled Input Guard** | Tiêu chuẩn 10 | Bắt buộc gán fallback `value ?? ''` cho text inputs để ngăn ngừa cảnh báo uncontrolled sang controlled. | Component test suites | Bắt buộc |
| **9** | **CVA Semantic Separation** | `SEM-PROPS-001..003` | Biến thể triển khai qua CVA với hợp đồng `tone`, `emphasis`, `size`; không nhận prop màu tự do. | `npm run type-check` & Snapshot test | Bắt buộc |

---

## 10. Ánh Xạ Tooling Kiểm Toán CI & Static Rules

Hệ thống CI Gatekeeper kiểm soát việc tuân thủ các pattern thông qua script kiểm toán tĩnh:

| Mã Rule | Tên Quy Tắc Kiểm Toán | Loại Vi Phạm | Cơ Chế Kiểm Tra | Hành Động Khắc Phục Khi Bị Báo Lỗi |
| :---: | :--- | :---: | :--- | :--- |
| **RULE-02** | `NO_RAW_BUTTON_IN_PAGES` | 🔴 **ERROR** | Quét thẻ `<button>` trần trên các trang nghiệp vụ | Thay bằng UI Primitive `<Button>`, `<SubmitButton>` hoặc `<ButtonLink>`. |
| **RULE-03** | `NO_NONSEMANTIC_TAGS` | 🟡 **WARNING** | Quét thẻ `<div>` và `<span>` thiếu chú thích | Chuyển sang UI Primitives (`Card`, `Page`) hoặc bổ sung `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do] */}`. |
| **RULE-15** | `FORWARD_REF_REQUIRED` | 🟡 **WARNING** | Kiểm tra xuất khẩu UI Primitives thiếu `forwardRef` | Bọc component bằng `React.forwardRef` và khai báo `Component.displayName`. |
| **RULE-11** | `NO_EXPLICIT_ANY` | 🔴 **ERROR** | Quét kiểu dữ liệu `: any` hoặc `as any` | Thay thế bằng Generic Types hoặc Union Types chặt chẽ. |
| **SEM-P-02** | `PROPS_NO_COLOR_PROP` | 🟡 **WARNING** | Quét props nhận mã màu tự do (`color`, `bgColor`) | Chuyển sang prop `tone` hoặc `emphasis` kết hợp Semantic Tokens. |

```bash
# Lệnh kiểm toán tĩnh toàn diện các pattern và quy chuẩn
node client/scripts/audit-conventions.mjs

# Lệnh kiểm tra type safety cho toàn bộ component
npm run type-check
```
