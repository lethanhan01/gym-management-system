# RoGym Design System & Components Architecture (README)

> **Tiêu chuẩn Kỹ thuật Frontend Doanh nghiệp RoGym (client/src/components/)**  
> *Phiên bản:* 2.0.0 (Strict Enterprise Standard)  
> *Cập nhật lần cuối:* 2026-10-18  
> *Phạm vi áp dụng:* Toàn bộ lập trình viên frontend khi tạo mới, chỉnh sửa, hoặc tái cấu trúc giao diện trong RoGym Management System.

---

## MỤC LỤC TỔNG QUAN

1. [Chương 1: Kiến Trúc Thư Viện Component & Tháp Ngữ Nghĩa APG](#chương-1-kiến-trúc-thư-viện-component--tháp-ngữ-nghĩa-apg)
2. [Chương 2: Bản Đồ Cấu Trúc Thư Mục & Kỷ Luật Import Tuyệt Đối](#chương-2-bản-đồ-cấu-trúc-thư-mục--kỷ-luật-import-tuyệt-đối)
3. [Chương 3: Cây Quyết Định Chọn Component (6 Decision Trees)](#chương-3-cây-quyết-định-chọn-component-6-decision-trees)
4. [Chương 4: Catalog Toàn Diện 100% UI Primitives (`ui/`)](#chương-4-catalog-toàn-diện-100-ui-primitives-ui)
   - [4.1 Buttons & Actions](#41-buttons--actions)
   - [4.2 Form Controls & Inputs](#42-form-controls--inputs)
   - [4.3 Filter & Search Controls](#43-filter--search-controls)
   - [4.4 Overlays, Modals & Dialogs](#44-overlays-modals--dialogs)
   - [4.5 Data Display, Cards & Badges](#45-data-display-cards--badges)
   - [4.6 Tables & Lists](#46-tables--lists)
   - [4.7 Navigation & Page Layout Structure](#47-navigation--page-layout-structure)
   - [4.8 Feedback, Loaders & States](#48-feedback-loaders--states)
   - [4.9 Security & Performance Primitives](#49-security--performance-primitives)
5. [Chương 5: Catalog Shared Composites & Domain Shells (`shared/`)](#chương-5-catalog-shared-composites--domain-shells-shared)
6. [Chương 6: Kỷ Luật Thép Chống Trùng Lặp & Nghiêm Cấm Facades](#chương-6-kỷ-luật-thép-chống-trùng-lặp--nghiêm-cấm-facades)
7. [Chương 7: Bảng Tra Cứu Nhanh 5 Giây (Cheat Sheet Matrix)](#chương-7-bảng-tra-cứu-nhanh-5-giây-cheat-sheet-matrix)

---

## CHƯƠNG 1: KIẾN TRÚC THƯ VIỆN COMPONENT & THÁP NGỮ NGHĨA APG

Hệ thống thành phần giao diện RoGym được xây dựng trên nền tảng **Design System 2 lớp (Two-Layer Token System)** và tuân thủ tuyệt đối chuẩn tiếp cận **W3C WAI-ARIA Authoring Practices Guide (APG)**.

```mermaid
graph TD
    subgraph "Design System Architecture"
        Primitives["Level 1: UI Primitives (@/components/ui)<br/>- 100% Semantic Tokens (bg-surface-*, text-fg-*, border-line-*)<br/>- Radix UI Headless Accessible Primitives<br/>- CVA Multi-Axis Variants<br/>- ZERO Domain Logic & ZERO Data Fetching"]
        Composites["Level 2: Shared Composites (@/components/shared)<br/>- Application Layout Shells (PageShell, Topbar, Sidebar)<br/>- Multi-Domain Widgets (NotificationBell, SessionStatusBadge)<br/>- Global Guards (SubscriptionRequired, ErrorBoundary)"]
        FeatureComponents["Level 3: Domain Features (@/components/{role})<br/>- trainer/StudentCombobox, profile/ProfileInfoRow<br/>- Chat, Workout, Attendance Specific Widgets"]
        Pages["Level 4: Views & Pages (@/pages/{role}/*)<br/>- Routing, TanStack Query, Zustand, Forms, Tables"]
    end
    Primitives --> Composites
    Primitives --> FeatureComponents
    Composites --> Pages
    FeatureComponents --> Pages
    Primitives --> Pages
```

### 1.1 Ranh Giới Ngữ Nghĩa Bắt Buộc (Semantic Primitive Boundary)
1. **`client/src/components/ui/` (Design System Primitives)**:
   - Đóng vai trò là các viên gạch nguyên tử (Atomic Primitives).
   - **Tuyệt đối không chứa:** Business logic, query keys, API calls, role-based conditions (`if (role === 'owner')`), hoặc Zustand store hooks của nghiệp vụ.
   - **Tất cả màu sắc & styling:** BẮT BUỘC sử dụng 100% Semantic Tokens (Tailwind utility classes: `bg-action-primary`, `bg-surface-card`, `text-fg-primary`, `text-fg-secondary`, `border-line-subtle`, hoặc CSS Variables cấp ngữ nghĩa `var(--color-...)`, `var(--rogym-...)`). TUYỆT ĐỐI CẤM sử dụng trực tiếp Primitive Tokens (`--primitive-...`), CẤM dùng mã HEX thô (`#...`), và CẤM các class màu tùy tiện ngoài hệ thống Design Tokens.
   - **Khả năng tiếp cận (Accessibility):** Tự động sinh `id`, `aria-describedby`, `aria-invalid`, `aria-expanded`, và hỗ trợ điều hướng bàn phím chuẩn WAI-ARIA.
   > [!IMPORTANT]
   > **Kiến Trúc Token 2 Lớp (2-Layer Token Architecture):**
   > - **Layer 1: Primitive Tokens (`tokens/primitive.css`)**: Nơi duy nhất định nghĩa các giá trị màu HEX vật lý thuần túy (ví dụ: `--rogym-green: #06c384`).
   > - **Layer 2: Semantic Tokens (`tokens/semantic.css` & `theme.css`)**: Ánh xạ Layer 1 sang vai trò ngữ cảnh (ví dụ: `--color-action-primary: var(--rogym-green)`, class `bg-action-primary`, `text-fg-primary`).
   > - **Nguyên tắc vàng:** Toàn bộ components (bao gồm cả UI Primitives lẫn Feature Components và Pages) **CHỈ ĐƯỢC PHÉP tiêu thụ Semantic Tokens ở Layer 2**, tuyệt đối không chạm vào Layer 1 Primitive Tokens hay mã HEX thô để bảo đảm tự động tương thích 100% Dark/Light Mode.
2. **`client/src/components/shared/` (Application Composites)**:
   - Các tổ hợp giao diện dùng chung xuyên suốt hệ thống (Multi-domain Shells): `BottomNav`, `Sidebar`, `Topbar`, `SessionStatusBadge`, `MemberStatusBadge`, `ErrorBoundary`, `SubscriptionRequired`, `NotificationBell`.
   - Được phép nhận dữ liệu domain models nhưng phải đảm bảo tính tái sử dụng cao trên ít nhất 2 roles khác nhau.
3. **`client/src/components/{domain}/` (Domain Feature Components)**:
   - Chứa các thành phần đặc thù của từng module nghiệp vụ:
     - `components/trainer/StudentCombobox.tsx`: Combobox chọn học viên chuyên biệt cho Trainer.
     - `components/trainer/SessionDetailModal.tsx`: Modal chi tiết buổi tập PT.
     - `components/subscription/PackagePicker.tsx`: Trình chọn gói tập luyện kèm Lightbox Gallery cho hội viên.
     - `components/profile/ProfileInfoRow.tsx`: Dòng thông tin hồ sơ người dùng.
     - `components/workout/PlanBuilderUI.tsx`: Bộ điều khiển tạo giáo án tập luyện.

### 1.2 Danh Sách Cấm Tuyệt Đối (Strictly Banned HTML Elements on Pages)
Theo quy ước phát triển RoGym Frontend, việc viết thẻ HTML tương tác trần trụi (Raw Interactive Elements) trên các trang (`client/src/pages/**`) bị nghiêm cấm hoàn toàn qua hệ thống Static Audit:

| Raw HTML Element | Mức độ vi phạm | Nguyên nhân cấm | Giải pháp thay thế bắt buộc |
| :--- | :---: | :--- | :--- |
| `<button type="...">` | **CRITICAL** | Thiếu APG focus-visible, token state, loading state, tap-target 44px | [`Button`](ui/Button.tsx), [`ButtonLink`](ui/Button.tsx), [`SubmitButton`](ui/SubmitButton.tsx) |
| `<input type="...">` | **CRITICAL** | Thiếu semantic token, vi phạm contrast dark-mode, thiếu aria error auto-link | [`Input`](ui/Input.tsx), [`NumberInput`](ui/NumberInput.tsx), [`SearchInput`](ui/SearchInput.tsx) |
| `<select>` | **CRITICAL** | UI native không đồng bộ, thiếu Radix accessibility cho bàn phím | [`Select`](ui/Select.tsx) |
| `<textarea>` | **CRITICAL** | Thiếu autosize, vi phạm border-tokens và focus-ring | [`Textarea`](ui/Textarea.tsx) |
| `<table>`, `<th>`, `<td>` | **CRITICAL** | Không hỗ trợ responsive table wrapper, thiếu border và padding token chuẩn | [`Table`](ui/Table.tsx) + [`TableContainer`](ui/Table.tsx) hoặc [`ResponsiveTable`](ui/ResponsiveTable.tsx) |
| `<div onClick={...}>` | **CRITICAL** | Vi phạm nghiêm trọng APG: thiếu role button, không focusable bằng bàn phím, thiếu phím Enter/Space | Dùng [`Button`](ui/Button.tsx) với `variant="plain"` |

---

## CHƯƠNG 2: BẢN ĐỒ CẤU TRÚC THƯ MỤC & KỶ LUẬT IMPORT TUYỆT ĐỐI

### 2.1 Cấu Trúc Thư Mục Thực Tế
```
client/src/components/
├── ui/                     # 100% Design System Primitives (Radix Headless + CVA)
│   ├── Button.tsx          # Button, ButtonLink, ButtonAnchor
│   ├── SubmitButton.tsx    # Nút submit tự động tích hợp loading & icon
│   ├── Input.tsx           # Text input chuẩn token
│   ├── Select.tsx          # Radix Custom Select
│   ├── Modal.tsx           # Radix Dialog với animations & overlay
│   ├── Card.tsx            # Card Container, CardHeader, CardTitle, CardContent, CardFooter
│   ├── Table.tsx           # Table, TableContainer, TableHeader, TableRow, TableCell...
│   ├── ResponsiveTable.tsx # Bảng responsive tự động thu gọn thẻ trên mobile
│   ├── PageUI.tsx          # Page, PageHeader, PageSkeleton, PageErrorState, PageEmptyState
│   ├── ...                 # (Toàn bộ 35+ primitives xem chi tiết ở Chương 4)
│   └── index.ts            # Canonical Export Barrel (Điểm nhập duy nhất của DS)
├── shared/                 # Multi-domain Composites & Application Shells
│   ├── SessionStatusBadge.tsx
│   ├── MemberStatusBadge.tsx
│   ├── SubscriptionStatusBadge.tsx
│   ├── NotificationBell.tsx
│   ├── Spinner.tsx         # PageLoader, ComponentLoader
│   ├── SubscriptionRequired.tsx
│   └── ErrorBoundary.tsx
├── chat/                   # Domain: Chat Widgets
├── profile/                # Domain: Profile Components
├── subscription/           # Domain: Subscription & Package Components (PackagePicker)
├── trainer/                # Domain: Trainer-specific Components (StudentCombobox, SessionDetailModal)
├── workout/                # Domain: Exercise & Workout Plan Components
└── README.md               # Tài liệu chuẩn hóa kiến trúc này
```

### 2.2 Kỷ Luật Import Duy Nhất (Canonical Import Rule)

> [!IMPORTANT]
> **ĐIỂM NHẬP DUY NHẤT:** Toàn bộ UI Primitives PHẢI được import trực tiếp từ `@/components/ui`. Không được phép tạo file trung gian facade proxy (như `MemberUI.tsx`, `OwnerUI.tsx`, `StaffUI.tsx`, `TrainerUI.tsx`).

#### ❌ CÁC MẪU CODE SAI PHẠM BỊ NGHIÊM CẤM:
```tsx
// ❌ SAI: Import từ các file Facade trung gian (ĐÃ BỊ XÓA BỎ VĨNH VIỄN)
import { OwnerPage, OwnerPageHeader, OwnerSelect } from '@/components/OwnerUI'
import { StaffPage, StaffStatusBadge, StaffSkeleton } from '@/components/StaffUI'
import { TrainerPage, StudentCombobox } from '@/components/TrainerUI'
import { OwnerPagination } from '@/components/shared/OwnerPagination'

// ❌ SAI: Tự tạo file role-wrapper dạng proxy:
// export const AdminButton = (props) => <Button {...props} />
```

#### ✅ MẪU CODE CHUẨN MỰC:
```tsx
// ✅ ĐÚNG: Import trực tiếp từ @/components/ui
import {
  Button,
  ButtonLink,
  Card,
  CardTitle,
  Form,
  FormField,
  Input,
  Modal,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
  Select,
  StatusBadge,
  SubmitButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui'

// ✅ ĐÚNG: Component nghiệp vụ chuyên biệt của trainer
import { StudentCombobox } from '@/components/trainer/StudentCombobox'

// ✅ ĐÚNG: Shared Composites
import { SessionStatusBadge } from '@/components/shared/SessionStatusBadge'
import { PageLoader } from '@/components/shared/Spinner'
```

---

## CHƯƠNG 3: CÂY QUYẾT ĐỊNH CHỌN COMPONENT (6 DECISION TREES)

Khi phát triển tính năng, hãy đối chiếu nhu cầu với 6 cây quyết định sau trước khi viết bất kỳ thẻ JSX nào:

### 3.1 Cây 1: Chọn Nút Bấm & Bộ Điều Hướng (Actions & Navigation)

```mermaid
graph TD
    Start(["Cần tạo tương tác hành động / điều hướng?"]) --> Type{Mục đích chính là gì?}
    Type -->|Submit dữ liệu form| F1[SubmitButton]
    Type -->|Quay lại trang trước| F2[BackButton]
    Type -->|Chuyển hướng route URL| F3{Là thẻ a thuần hay React Router link?}
    F3 -->|React Router navigate nội bộ| F4[ButtonLink]
    F3 -->|URL ngoại trang / download| F5[ButtonAnchor]
    Type -->|Thực hiện action JS in-place| F6{Cần chỉ có icon không chữ?}
    F6 -->|Có: Icon duy nhất| F7["Button variant='icon' hoặc IconButton"]
    F6 -->|Không: Nút bấm chuẩn| F8["Button (variant: primary / outline / danger...)"]
```

### 3.2 Cây 2: Hiển Thị Dữ Liệu Bảng & Danh Sách (Tables & Grids)

```mermaid
graph TD
    Start(["Cần hiển thị danh sách dạng bảng dữ liệu?"]) --> Volume{Số lượng records là bao nhiêu?}
    Volume -->|Cực lớn > 200 dòng, không phân trang| V1["VirtualDataTable<br/>Virtual scrolling DOM windowing"]
    Volume -->|Vừa phải < 100 dòng hoặc có phân trang| V2{Cần tự động co giãn card trên mobile?}
    V2 -->|Có: Cần UX tối ưu cho mobile tự động chuyển card| V3["ResponsiveTable<br/>(Dùng ColumnDef)"]
    V2 -->|Không: Muốn kiểm soát chặt từng ô cột HTML| V4["TableContainer + Table<br/>(TableHeader, TableRow, TableCell)"]
```

### 3.3 Cây 3: Hiển Thị Trạng Thái Trang & Khối (States & Feedback)

```mermaid
graph TD
    Start(["Trang hoặc khối đang ở trạng thái nào?"]) --> State{Trạng thái hiện tại?}
    State -->|Đang tải dữ liệu - Loading| S1{Phạm vi loading?}
    S1 -->|Cả trang hoặc bảng dữ liệu| S2["PageSkeleton / TableSkeleton"]
    S1 -->|Spinner toàn màn hình / tab loading| S3[PageLoader]
    S1 -->|Khối chữ / chi tiết nhỏ| S4["Skeleton / SkeletonText / SkeletonCircle"]
    State -->|Bị lỗi từ API / Mạng| S5{Lỗi cấp độ nào?}
    S5 -->|Lỗi crash React component tree| S6[ErrorBoundary]
    S5 -->|Lỗi load dữ liệu trang / có nút thử lại| S7["PageErrorState (with onRetry)"]
    S5 -->|Thông báo cảnh báo inline| S8["Alert (tone: danger / warning)"]
    State -->|Danh sách trống - No Data| S9{Phạm vi hiển thị?}
    S9 -->|Toàn trang không có dữ liệu| S10[PageEmptyState]
    S9 -->|Bên trong Card / Tab / Popup| S11[EmptyState]
```

### 3.4 Cây 4: Nhập Liệu Form (Form Input Controls)

```mermaid
graph TD
    Start(["Cần nhập dữ liệu dạng gì?"]) --> InputType{Kiểu dữ liệu?}
    InputType -->|Văn bản ngắn 1 dòng| I1{Mục đích là gì?}
    I1 -->|Tìm kiếm từ khóa| I2["SearchInput / SearchToolbar"]
    I1 -->|Mã xác thực OTP 6 số| I3[OtpInput]
    I1 -->|Văn bản thông thường| I4[Input]
    InputType -->|Số lượng, tiền tệ, số học| I5[NumberInput]
    InputType -->|Văn bản dài nhiều dòng| I6[Textarea]
    InputType -->|Chọn 1 trong danh sách có sẵn| I7{Cách thức chọn?}
    I7 -->|Danh sách dropdown chuẩn| I8[Select]
    I7 -->|Tìm kiếm combobox gõ filter được| I9[Combobox]
    I7 -->|Nút radio card trực quan| I10["RadioGroup + RadioCard"]
    InputType -->|Ngày & Giờ| I11{Độ chi tiết thời gian?}
    I11 -->|Chỉ ngày YYYY-MM-DD| I12[DatePickerInput]
    I11 -->|Cả ngày và giờ YYYY-MM-DD HH:mm| I13[DateTimePickerInput]
    I11 -->|Khung giờ ca tập slot-based| I14[TimeSlotPicker]
    InputType -->|Upload file / ảnh avatar| I15[FileUpload]
    InputType -->|Bật / Tắt hoặc chọn nhiều| I16{Dạng toggle hay chọn?}
    I16 -->|Bật/tắt trạng thái cài đặt| I17[Switch]
    I16 -->|Tích chọn điều khoản, checkbox| I18[Checkbox]
```

### 3.5 Cây 5: Hộp Thoại, Popup & Menu Lớp Phủ (Overlays & Dialogs)

```mermaid
graph TD
    Start(["Cần hiển thị thông tin dạng lớp phủ (Overlay)?"]) --> ModalType{Mục đích chính?}
    ModalType -->|Hỏi xác nhận hành động nguy hiểm/xóa| M1["ConfirmDialog<br/>variant='danger'"]
    ModalType -->|Form thao tác modal giữa màn hình| M2["Modal + Form"]
    ModalType -->|"Panel trượt từ cạnh phải/trái (Drawer)"| M3["Sheet (side: right / left)"]
    ModalType -->|"Menu tùy chọn ngữ cảnh (3 chấm, Action)"| M4[DropdownMenu]
    ModalType -->|Giải thích từ ngữ / Icon hint khi hover| M5[Tooltip]
    ModalType -->|Popup chứa nội dung tùy biến khi click| M6[Popover]
```

### 3.6 Cây 6: Thẻ, Nhãn & Badge (Badges & Cards)

```mermaid
graph TD
    Start(["Cần đóng gói thông tin hoặc gắn nhãn?"]) --> LabelType{Loại đối tượng?}
    LabelType -->|Khối thông tin chính, bài viết, form| L1["Card (CardHeader, CardTitle, CardContent)"]
    LabelType -->|"Thẻ số liệu thống kê Dashboard (KPI, doanh thu)"| L2["StatCard (value, label, icon, trend)"]
    LabelType -->|"Nhãn trạng thái (Active, Pending, Expired...)"| L3{Trạng thái thuộc domain cụ thể?}
    L3 -->|Học viên gym| L4[MemberStatusBadge]
    L3 -->|Gói tập subscription| L5[SubscriptionStatusBadge]
    L3 -->|Buổi tập PT session| L6[SessionStatusBadge]
    L3 -->|Giao dịch thanh toán| L7[PaymentStatusBadge]
    L3 -->|Trạng thái chung hệ thống| L8[StatusBadge]
    LabelType -->|Nhãn gắn thẻ phân loại, từ khóa, tag| L9["Badge (tone: accent / neutral) hoặc Chip"]
    LabelType -->|Hình ảnh đại diện người dùng| L10["Avatar / AvatarGroup"]
```

---

## CHƯƠNG 4: CATALOG TOÀN DIỆN 100% UI PRIMITIVES (`ui/`)

Tất cả các thành phần dưới đây được xuất (export) chính thức tại [`ui/index.ts`](ui/index.ts).

### 4.1 Buttons & Actions

#### 1. `Button`
- **File nguồn:** [`ui/Button.tsx`](ui/Button.tsx)
- **Vai trò ngữ nghĩa APG:** Render thẻ `<button>` tương tác, tự động quản lý focus outline, `disabled`, `loading` state và hỗ trợ bàn phím `Enter`/`Space`.
- **Props & Variants chính:**
  - `variant`: `'primary'` | `'outline'` | `'outline-white'` | `'outline-green'` | `'secondary'` | `'danger'` | `'ghost'` | `'text'` | `'text-accent'` | `'plain'` | `'icon'`
  - `size`: `'sm'` | `'md'` | `'lg'` | `'compact'`
  - `loading?: boolean`: Khi `true`, tự hiển thị spinner và khóa nút không cho click.
  - `leftIcon?: ReactNode`, `rightIcon?: ReactNode`
  - `mobileFull?: boolean`: Tự động kéo giãn 100% chiều rộng trên màn hình nhỏ.
- **Code mẫu chuẩn TSX:**
```tsx
import { Button } from '@/components/ui'
import { Plus } from 'lucide-react'

<Button
  variant="primary"
  size="md"
  loading={isSubmitting}
  leftIcon={<Plus size={16} />}
  onClick={handleCreate}
>
  Tạo Buổi Tập Mới
</Button>
```
- **Cảnh báo chống lạm dụng:** Không dùng `Button` cho mục đích điều hướng thuần túy sang trang khác. Nếu cần click để chuyển trang, PHẢI dùng `ButtonLink`.

#### 2. `ButtonLink` & `ButtonAnchor`
- **File nguồn:** [`ui/Button.tsx`](ui/Button.tsx)
- **Vai trò ngữ nghĩa APG:** Render thẻ link (`<Link>` của React Router hoặc `<a>` ngoại vi) nhưng khoác giao diện và hiệu ứng hover/focus chuẩn của `Button`.
- **Props:** Tương tự `Button`, kèm prop `to` (với `ButtonLink`) hoặc `href` (với `ButtonAnchor`).
- **Code mẫu:**
```tsx
import { ButtonLink } from '@/components/ui'
import { ArrowLeft } from 'lucide-react'

<ButtonLink variant="outline-white" to="/trainer/students">
  <ArrowLeft size={16} /> Quay lại danh sách
</ButtonLink>
```

#### 3. `SubmitButton`
- **File nguồn:** [`ui/SubmitButton.tsx`](ui/SubmitButton.tsx)
- **Vai trò ngữ nghĩa APG:** Nút bấm chuyên biệt cho Form submit (`type="submit"`). Tự động vô hiệu hóa khi `disabled` hoặc `loading`.
- **Code mẫu:**
```tsx
import { SubmitButton } from '@/components/ui'

<SubmitButton loading={isPending} disabled={!isValid}>
  Lưu Thay Đổi
</SubmitButton>
```

#### 4. `BackButton`
- **File nguồn:** [`ui/BackButton.tsx`](ui/BackButton.tsx)
- **Vai trò:** Nút điều hướng quay lại trang trước, tích hợp sẵn icon mũi tên lùi và i18n fallback.
- **Code mẫu:**
```tsx
import { BackButton } from '@/components/ui'

<BackButton fallbackRoute="/owner/dashboard" />
```

---

### 4.2 Form Controls & Inputs

#### 1. `Form` & `FormField`
- **File nguồn:** [`ui/Form.tsx`](ui/Form.tsx), [`ui/FormField.tsx`](ui/FormField.tsx)
- **Vai trò ngữ nghĩa APG:**
  - `<Form>` bọc khối nhập liệu với `noValidate`, chuẩn hóa submit event.
  - `<FormField>` tự sinh cặp `id` duy nhất và liên kết tự động `htmlFor` của `<label>` với `id` của input con, đồng thời tự động đẩy `aria-invalid="true"` và `aria-describedby` trỏ tới dòng thông báo lỗi `error`.
- **Code mẫu chuẩn TSX:**
```tsx
import { Form, FormField, Input } from '@/components/ui'

<Form onSubmit={handleSubmit} className="space-y-4">
  <FormField label="Họ và tên" error={errors.fullName} required fullWidth>
    <Input
      value={fullName}
      onChange={(e) => setFullName(e.target.value)}
      placeholder="Nguyễn Văn A"
    />
  </FormField>
</Form>
```

#### 2. `Input` & `NumberInput`
- **File nguồn:** [`ui/Input.tsx`](ui/Input.tsx), [`ui/NumberInput.tsx`](ui/NumberInput.tsx)
- **Vai trò:** Input văn bản hoặc số lượng chuẩn Design Token, chống vỡ giao diện trên Safari iOS (zoom-prevention 16px font-size) và hiển thị focus-ring xanh thương hiệu RoGym.
- **Props chính:** `size`: `'sm' | 'md' | 'lg'`, `error?: boolean`, `fullWidth?: boolean`.

#### 3. `Select` & `Combobox`
- **File nguồn:** [`ui/Select.tsx`](ui/Select.tsx), [`ui/Combobox.tsx`](ui/Combobox.tsx)
- **Vai trò ngữ nghĩa APG:** Select dạng Radix UI Headless. Lập trình viên truyền thẻ `<option>` bên trong như select native, component tự parse thành Radix Accessible Select Item.
- **Code mẫu chuẩn TSX:**
```tsx
import { Select } from '@/components/ui'

<Select value={selectedRoom} onValueChange={setSelectedRoom} required>
  <option value="">-- Chọn phòng tập --</option>
  {rooms.map((room) => (
    <option key={room.id} value={room.id}>
      {room.name} (Sức chứa: {room.capacity})
    </option>
  ))}
</Select>
```

#### 4. `Checkbox`, `Switch` & `RadioGroup`
- **File nguồn:** [`ui/Checkbox.tsx`](ui/Checkbox.tsx), [`ui/Switch.tsx`](ui/Switch.tsx), [`ui/RadioGroup.tsx`](ui/RadioGroup.tsx)
- **Vai trò:** Điều khiển chọn lựa đa dạng tuân thủ chuẩn APG (`role="checkbox"`, `role="switch"`, `role="radiogroup"`). Hỗ trợ `RadioCard` với viền highlight khi được active.

#### 5. `DatePickerInput`, `DateTimePickerInput`, `TimeSlotPicker`
- **File nguồn:** [`ui/DatePickerInput.tsx`](ui/DatePickerInput.tsx), [`ui/DateTimePickerInput.tsx`](ui/DateTimePickerInput.tsx), [`ui/TimeSlotPicker.tsx`](ui/TimeSlotPicker.tsx)
- **Vai trò:** Nhập ngày tháng định dạng chuẩn ISO/Địa phương Việt Nam (`Asia/Ho_Chi_Minh`), popup lịch popover chống tràn giao diện mobile.

---

### 4.3 Filter & Search Controls

#### 1. `SearchInput` & `SearchToolbar`
- **File nguồn:** [`ui/SearchInput.tsx`](ui/SearchInput.tsx), [`ui/SearchToolbar.tsx`](ui/SearchToolbar.tsx)
- **Vai trò:** Hộp tìm kiếm có sẵn icon kính lúp, nút xóa (clear icon), debounce tự động 300ms, tích hợp slot `filters` và `actions` thành một thanh công cụ chuẩn mực.
- **Code mẫu:**
```tsx
import { SearchToolbar } from '@/components/ui'

<SearchToolbar
  value={searchTerm}
  onChange={setSearchTerm}
  placeholder="Tìm kiếm theo mã hoặc tên học viên..."
  filters={<FilterDropdown ... />}
/>
```

#### 2. `FilterDropdown`, `FilterBar`, `Chip`, `TagInput`
- Hỗ trợ xây dựng giao diện lọc dữ liệu phức tạp nhiều tiêu chí (status, date range, coach, package).

---

### 4.4 Overlays, Modals & Dialogs

#### 1. `Modal`
- **File nguồn:** [`ui/Modal.tsx`](ui/Modal.tsx)
- **Vai trò ngữ nghĩa APG:** Hộp thoại Radix Dialog (`role="dialog"`, `aria-modal="true"`). Tự động khóa scroll body khi mở, bẫy tiêu điểm (focus trap), đóng bằng phím ESC.
- **Props chính:** `open: boolean`, `onClose: () => void`, `title: ReactNode`, `footer?: ReactNode`, `size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'`.
- **Code mẫu chuẩn TSX:**
```tsx
import { Modal, Button, SubmitButton } from '@/components/ui'

<Modal
  open={isOpen}
  onClose={() => setIsOpen(false)}
  title="Gán Giáo Án Tập Luyện"
  size="md"
  footer={
    <>
      <Button variant="outline-white" onClick={() => setIsOpen(false)}>
        Hủy
      </Button>
      <SubmitButton form="assign-plan-form" loading={isAssigning}>
        Xác Nhận Gán
      </SubmitButton>
    </>
  }
>
  <Form id="assign-plan-form" onSubmit={handleAssign}>
    {/* Form Fields */}
  </Form>
</Modal>
```

#### 2. `ConfirmDialog`
- **File nguồn:** [`ui/ConfirmDialog.tsx`](ui/ConfirmDialog.tsx)
- **Vai trò:** Hộp thoại xác nhận nhanh các thao tác nguy hiểm (Xóa tài khoản, Hủy buổi tập, Gỡ ảnh đại diện, Đăng xuất). Tích hợp nút Confirm màu đỏ khi `variant="danger"`.
- **Code mẫu:**
```tsx
import { ConfirmDialog } from '@/components/ui'

<ConfirmDialog
  open={Boolean(deletingItem)}
  title="Xác nhận xóa tiến độ"
  description="Hành động này không thể hoàn tác. Bạn có chắc muốn xóa bản ghi này?"
  variant="danger"
  loading={isDeleting}
  onConfirm={handleDelete}
  onClose={() => setDeletingItem(null)}
/>
```

#### 3. `Sheet`, `DropdownMenu`, `Popover`, `Tooltip`
- Radix-based primitives cho drawer trượt bên hông, menu ngữ cảnh, popup thả nổi và gợi ý tooltip.

---

### 4.5 Data Display, Cards & Badges

#### 1. `Card` & Subcomponents
- **File nguồn:** [`ui/Card.tsx`](ui/Card.tsx)
- **Vai trò:** Khung hiển thị nội dung khối chuẩn RoGym với viền `border-border-default`, nền `bg-surface-card` và border-radius bo tròn chuẩn mực.
- **Subcomponents:** `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- **Code mẫu:**
```tsx
import { Card, CardHeader, CardTitle, CardContent, CardFooter, Button } from '@/components/ui'

<Card as="article" variant="compact" padding="md">
  <CardHeader>
    <CardTitle as="h2" size="md">Thông Tin Gói Tập</CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-sm text-fg-secondary">Nội dung chi tiết...</p>
  </CardContent>
  <CardFooter align="end">
    <Button variant="primary">Gia Hạn</Button>
  </CardFooter>
</Card>
```

#### 2. `StatCard`
- **File nguồn:** [`ui/StatCard.tsx`](ui/StatCard.tsx)
- **Vai trò:** Thẻ số liệu thống kê chuẩn Dashboard (KPI card) với icon, nhãn, giá trị số lớn, gợi ý trend hoặc link chuyển tiếp.
- **Code mẫu:**
```tsx
import { StatCard } from '@/components/ui'
import { Users } from 'lucide-react'

<StatCard
  icon={<Users size={20} />}
  label="Tổng Học Viên Quản Lý"
  value={48}
  hint="+3 học viên mới trong tuần"
  to="/trainer/students"
/>
```

#### 3. `StatusBadge` & `Badge`
- **File nguồn:** [`ui/StatusBadge.tsx`](ui/StatusBadge.tsx), [`ui/Badge.tsx`](ui/Badge.tsx)
- **Vai trò:** Nhãn hiển thị trạng thái hệ thống với tone màu tự động (`success`, `warning`, `danger`, `info`, `neutral`).

#### 4. `Avatar` & `AvatarGroup`
- Hiển thị ảnh đại diện học viên / HLV với fallback ký tự chữ cái đầu tiên (Initials) và viền chuẩn.

---

### 4.6 Tables & Lists

#### 1. `Table` & `TableContainer`
- **File nguồn:** [`ui/Table.tsx`](ui/Table.tsx)
- **Vai trò:** Bộ khung bảng dữ liệu chuẩn semantic: `TableContainer`, `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`, `TableEmpty`.

#### 2. `ResponsiveTable`
- **File nguồn:** [`ui/ResponsiveTable.tsx`](ui/ResponsiveTable.tsx)
- **Vai trò:** Nhận vào danh sách `columns` (`ColumnDef<T>`) và mảng `data`. Tự động render dạng Bảng dữ liệu trên Desktop (>= 768px) và tự chuyển sang danh sách dạng Card bo góc trên Mobile (< 768px).

#### 3. `VirtualDataTable`
- **File nguồn:** [`ui/VirtualDataTable.tsx`](ui/VirtualDataTable.tsx)
- **Vai trò:** Tối ưu hiệu năng cho danh sách lớn (> 500 records) bằng kỹ thuật ảo hóa DOM (Windowing/Virtualization).

---

### 4.7 Navigation & Page Layout Structure

#### 1. `Page` & `PageHeader` (from `PageUI.tsx`)
- **File nguồn:** [`ui/PageUI.tsx`](ui/PageUI.tsx)
- **Vai trò:** Khung bao bọc layout của toàn bộ màn hình chức năng. `PageHeader` chuẩn hóa tiêu đề trang, dòng thông tin phụ (eyebrow, description) và khối các nút hành động (actions).
- **Code mẫu:**
```tsx
import { Page, PageHeader, ButtonLink } from '@/components/ui'
import { Plus } from 'lucide-react'

export default function ExamplePage() {
  return (
    <Page>
      <PageHeader
        eyebrow="Quản Lý Học Viên"
        title="Danh Sách Học Viên Đang Phụ Trách"
        description="Theo dõi thể trạng, lịch tập và giáo án của từng học viên."
        actions={
          <ButtonLink variant="primary" to="/trainer/sessions/create">
            <Plus size={16} /> Tạo Buổi Tập
          </ButtonLink>
        }
      />
      {/* Page Content */}
    </Page>
  )
}
```

#### 2. `Tabs`, `TabsBar`, `SegmentedControl`, `Breadcrumb`, `Stepper`, `Pagination`
- Điều hướng tab pills/underline, phân đoạn, vệt điều hướng breadcrumb và thanh chia trang.

---

### 4.8 Feedback, Loaders & States

#### 1. `PageSkeleton`, `Skeleton`, `TableSkeleton`
- **File nguồn:** [`ui/Skeleton.tsx`](ui/Skeleton.tsx), [`ui/PageUI.tsx`](ui/PageUI.tsx)
- **Vai trò:** Hiệu ứng khung xương tải dữ liệu (Shimmer animation) giảm CLS (Cumulative Layout Shift).

#### 2. `PageEmptyState` & `EmptyState`
- **File nguồn:** [`ui/PageUI.tsx`](ui/PageUI.tsx), [`ui/EmptyState.tsx`](ui/EmptyState.tsx)
- **Vai trò:** Hiển thị khi danh sách trống dữ liệu kèm hình minh họa, thông điệp hướng dẫn và nút tạo mới (Action CTA).

#### 3. `PageErrorState` & `Alert`
- **File nguồn:** [`ui/PageUI.tsx`](ui/PageUI.tsx), [`ui/Alert.tsx`](ui/Alert.tsx)
- **Vai trò:** Báo lỗi tải dữ liệu với nút "Thử lại" (`onRetry`) hoặc thông báo cảnh báo inline.

---

### 4.9 Security & Performance Primitives

#### 1. `SanitizedHTML`
- **File nguồn:** [`ui/SanitizedHTML.tsx`](ui/SanitizedHTML.tsx)
- **Vai trò:** Làm sạch chuỗi HTML bằng DOMPurify trước khi render, chống tấn công XSS. Tuyệt đối không dùng `dangerouslySetInnerHTML` trần trụi.

---

### 4.10 Icons & Graphics

#### 1. `Icon` & `LineIcon`
- **File nguồn:** [`ui/Icon.tsx`](ui/Icon.tsx), [`ui/LineIcon.tsx`](ui/LineIcon.tsx)
- **Vai trò:** UI Primitives biểu tượng tuân thủ hệ thống Design Tokens (size `xs` - `xl`, tone, fg) và chuẩn WCAG 2.1 AA a11y (`aria-hidden="true"` khi trang trí, `role="img"` kèm `<title>` và `aria-label` khi có label). `LineIcon` cung cấp icon vector chuẩn của nền tảng LINE messenger/LIFF cho các tác vụ đăng nhập và liên kết tài khoản.
- **Code mẫu:**
```tsx
import { LineIcon } from '@/components/ui'

// Chế độ trang trí (kèm text)
<LineIcon size="sm" className="fill-current text-primary" />

// Chế độ độc lập có accessible name
<LineIcon size="md" label="Liên kết tài khoản LINE" />
```

---

## CHƯƠNG 5: CATALOG SHARED COMPOSITES & DOMAIN SHELLS (`shared/`)

Tất cả các thành phần trong `client/src/components/shared/` phục vụ mục đích liên kết đa domain:

| Component | File nguồn | Vai trò chính | Cách áp dụng chuẩn |
| :--- | :--- | :--- | :--- |
| **`SessionStatusBadge`** | [`shared/SessionStatusBadge.tsx`](shared/SessionStatusBadge.tsx) | Nhãn trạng thái buổi tập PT (`scheduled`, `in_progress`, `completed`, `cancelled`) | `<SessionStatusBadge status={session.status} />` |
| **`MemberStatusBadge`** | [`shared/MemberStatusBadge.tsx`](shared/MemberStatusBadge.tsx) | Nhãn trạng thái học viên (`active`, `inactive`, `pending`, `suspended`) | `<MemberStatusBadge status={member.status} />` |
| **`SubscriptionStatusBadge`** | [`shared/SubscriptionStatusBadge.tsx`](shared/SubscriptionStatusBadge.tsx) | Nhãn trạng thái gói hội viên (`active`, `expired`, `cancelled`, `pending`) | `<SubscriptionStatusBadge status={sub.status} />` |
| **`PaymentStatusBadge`** | [`shared/PaymentStatusBadge.tsx`](shared/PaymentStatusBadge.tsx) | Nhãn trạng thái hóa đơn / giao dịch (`paid`, `pending`, `failed`, `refunded`) | `<PaymentStatusBadge status={tx.status} />` |
| **`PageLoader`** | [`shared/Spinner.tsx`](shared/Spinner.tsx) | Spinner tải dữ liệu toàn màn hình hoặc khối Suspense fallback | `<Suspense fallback={<PageLoader />}>` |
| **`SubscriptionRequired`** | [`shared/SubscriptionRequired.tsx`](shared/SubscriptionRequired.tsx) | Khóa màn hình nếu học viên chưa có gói tập hợp lệ | Bọc quanh nội dung trang tập luyện |
| **`NotificationBell`** | [`shared/NotificationBell.tsx`](shared/NotificationBell.tsx) | Chuông thông báo Realtime tích hợp Supabase WebSocket | Đặt trên Topbar ứng dụng |
| **`ErrorBoundary`** | [`shared/ErrorBoundary.tsx`](shared/ErrorBoundary.tsx) | Bắt lỗi Runtime React, chống sập ứng dụng trắng màn hình | Bọc ở cấp Router hoặc Layout |

---

## CHƯƠNG 6: KỶ LUẬT THÉP CHỐNG TRÙNG LẶP & NGHIÊM CẤM FACADES

### 6.1 Năm Quy Tắc Vàng (The 5 Golden Rules)

> [!CAUTION]
> **QUY TẮC BẤT KHẢ XÂM PHẠM:**
> 1. **Tra cứu trước khi Code (Search First, Code Later):** Trước khi tạo bất kỳ thẻ tương tác hoặc khối giao diện nào, bạn BẮT BUỘC phải tra cứu xem thành phần đó đã có trong `@/components/ui` hoặc `@/components/shared` hay chưa.
> 2. **Nghiêm Cấm Tạo Facade Proxy:** Tuyệt đối KHÔNG tạo các file trung gian re-export đổi tên (như `MemberUI.tsx`, `TrainerUI.tsx`, `OwnerUI.tsx`, `StaffUI.tsx`). Tất cả import phải trực tiếp từ `@/components/ui`.
> 3. **Nghiêm Cấm Trùng Logic / Trùng Mục Đích:** Nếu một component đã có khả năng hiển thị bằng cách cấu hình Props/Variants (ví dụ: `Button` có 10+ variants, `Card` có 4 variants, `Table` có `ResponsiveTable`), NGHIÊM CẤM tạo một component mới có cùng mục đích (ví dụ: cấm tạo `CustomButton`, `CustomCard`, `MyTable`).
> 4. **Tách Rời Rạch Ròi Business Logic Khỏi Primitives:** Nếu component có logic nghiệp vụ (như query API, dropdown chứa danh sách học viên PT), nó PHẢI nằm trong thư mục domain tương ứng (ví dụ: `@/components/trainer/StudentCombobox.tsx`), KHÔNG ĐƯỢC nhét vào `@/components/ui`.
> 5. **Quy Trình 4 Bước Đóng Góp Component Mới:** Nếu thực sự phát sinh một UI Primitive mới chưa từng có trong hệ thống, phải thực hiện đúng quy trình kiểm định tại mục 6.2.

### 6.2 Quy Trình 4 Bước Đóng Góp Component Mới (Contribution Workflow)

```mermaid
graph TD
    Step1["Bước 1: Kiểm Kê Đối Chiếu<br/>Quét toàn bộ components/ui/index.ts.<br/>Chứng minh tính năng không thể đạt được qua props/variants hiện có."]
    Step2["Bước 2: Xây Dựng Tại components/ui/<br/>Sử dụng 100% Semantic Tokens (Tailwind / CSS vars).<br/>Tuân thủ WAI-ARIA APG compliance."]
    Step3["Bước 3: Viết Unit Tests Toàn Diện<br/>Tạo file ComponentName.test.tsx.<br/>Kiểm thử accessibility role, keyboard navigation, và variants."]
    Step4["Bước 4: Xuất Ra Barrel & Cập Nhật Catalog<br/>Export tại components/ui/index.ts.<br/>Bổ sung tài liệu vào README.md này."]
    Step1 --> Step2 --> Step3 --> Step4
```

---

## CHƯƠNG 7: BẢNG TRA CỨU NHANH 5 GIÂY (CHEAT SHEET MATRIX)

Khi muốn hiện thực một tác vụ giao diện, hãy tra cứu nhanh bảng sau để biết chính xác component và đường dẫn import:

| Tôi muốn làm gì? | Sử dụng Component | Import từ đâu? |
| :--- | :--- | :--- |
| Nút bấm tương tác thông thường | `Button` | `import { Button } from '@/components/ui'` |
| Nút chuyển trang (navigate) | `ButtonLink` | `import { ButtonLink } from '@/components/ui'` |
| Nút submit form có loading | `SubmitButton` | `import { SubmitButton } from '@/components/ui'` |
| Nút quay lại trang trước | `BackButton` | `import { BackButton } from '@/components/ui'` |
| Bao bọc toàn trang + Tiêu đề trang | `Page`, `PageHeader` | `import { Page, PageHeader } from '@/components/ui'` |
| Khung xương tải trang (Skeleton) | `PageSkeleton` | `import { PageSkeleton } from '@/components/ui'` |
| Báo lỗi tải trang kèm nút thử lại | `PageErrorState` | `import { PageErrorState } from '@/components/ui'` |
| Báo danh sách rỗng kèm nút thêm | `PageEmptyState` | `import { PageEmptyState } from '@/components/ui'` |
| Form nhập liệu + Label + Báo lỗi | `Form`, `FormField` | `import { Form, FormField } from '@/components/ui'` |
| Ô nhập chữ 1 dòng | `Input` | `import { Input } from '@/components/ui'` |
| Ô nhập số lượng, tiền tệ | `NumberInput` | `import { NumberInput } from '@/components/ui'` |
| Ô nhập văn bản nhiều dòng | `Textarea` | `import { Textarea } from '@/components/ui'` |
| Dropdown chọn 1 giá trị | `Select` | `import { Select } from '@/components/ui'` |
| Hộp tìm kiếm có debounce | `SearchToolbar`, `SearchInput` | `import { SearchToolbar } from '@/components/ui'` |
| Chọn ngày tháng (Popover lịch) | `DatePickerInput` | `import { DatePickerInput } from '@/components/ui'` |
| Hộp thoại xác nhận hành động nguy hiểm | `ConfirmDialog` | `import { ConfirmDialog } from '@/components/ui'` |
| Hộp thoại Modal chứa nội dung form | `Modal` | `import { Modal } from '@/components/ui'` |
| Thẻ thông tin bài viết / khối | `Card`, `CardTitle` | `import { Card, CardTitle } from '@/components/ui'` |
| Thẻ thống kê Dashboard (KPI) | `StatCard` | `import { StatCard } from '@/components/ui'` |
| Bảng dữ liệu tự co giãn trên mobile | `ResponsiveTable` | `import { ResponsiveTable } from '@/components/ui'` |
| Bảng dữ liệu HTML semantic chuẩn | `TableContainer`, `Table` | `import { TableContainer, Table } from '@/components/ui'` |
| Bảng dữ liệu cực lớn > 500 dòng | `VirtualDataTable` | `import { VirtualDataTable } from '@/components/ui'` |
| Nhãn trạng thái học viên | `MemberStatusBadge` | `import { MemberStatusBadge } from '@/components/shared/MemberStatusBadge'` |
| Nhãn trạng thái buổi tập PT | `SessionStatusBadge` | `import { SessionStatusBadge } from '@/components/shared/SessionStatusBadge'` |
| Nhãn trạng thái gói hội viên | `SubscriptionStatusBadge` | `import { SubscriptionStatusBadge } from '@/components/shared/SubscriptionStatusBadge'` |
| Dropdown chọn học viên của Trainer | `StudentCombobox` | `import { StudentCombobox } from '@/components/trainer/StudentCombobox'` |
| Chuông thông báo Realtime | `NotificationBell` | `import { NotificationBell } from '@/components/shared/NotificationBell'` |
| Spinner tải trang toàn màn hình | `PageLoader` | `import { PageLoader } from '@/components/shared/Spinner'` |
| Trình chọn gói tập kèm Lightbox Gallery | `PackagePicker` | `import { PackagePicker } from '@/components/subscription'` |
| Biểu tượng LINE Messenger (LIFF / Login) | `LineIcon` | `import { LineIcon } from '@/components/ui'` |

