# Chuyên Đề 05: Kiến Trúc Form & Validation Doanh Nghiệp

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Phiên bản:** 7.0 (Enterprise Quality Standard — V1.2.0 Water-Tight)  
> **Số lượng quy chuẩn cốt lõi:** 19 Coding Standards (Đồng bộ toàn diện hệ thống)  
> **Áp dụng cho:** Toàn bộ biểu mẫu nhập liệu và bộ điều khiển form trong `client/src/`  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory)

---

## MỤC LỤC
1. [Tuyên Ngôn & Mô Hình Phân Tầng Kiến Trúc Form RoGym](#1-tuyên-ngôn--mô-hình-phân-tầng-kiến-trúc-form-rogym)
2. [Nền Tảng Form Tầng 1: Bộ Ba Primitives Bắt Buộc](#2-nền-tảng-form-tầng-1-bộ-ba-primitives-bắt-buộc)
3. [Danh Mục Input Controls Trong Hệ Sinh Thái RoGym](#3-danh-mục-input-controls-trong-hệ-sinh-thái-rogym)
4. [Quy Chuẩn Semantic Layout & Khả Năng Tiếp Cận W3C Trong Form](#4-quy-chuẩn-semantic-layout--khả-năng-tiếp-cận-w3c-trong-form)
5. [Chiến Lược Validation & Error UX Phân Tầng](#5-chiến-lược-validation--error-ux-phân-tầng)
6. [Hai Case Studies Thực Chiến Chi Tiết (Production-Ready)](#6-hai-case-studies-thực-chiến-chi-tiết-production-ready)
7. [Đặc Tả RFC Kiến Trúc Form Tầng 2 (React Hook Form & Zod)](#7-đặc-tả-rfc-kiến-trúc-form-tầng-2-react-hook-form--zod)
8. [Bảng Đối Chiếu Anti-Patterns vs Chuẩn Mực Doanh Nghiệp](#8-bảng-đối-chiếu-anti-patterns-vs-chuẩn-mực-doanh-nghiệp)
9. [Bảng Checklist Định Lượng 10 Điểm Review Form Trước Khi Mở PR](#9-bảng-checklist-định-lượng-10-điểm-review-form-trước-khi-mở-pr)
10. [Ánh Xạ Tooling Kiểm Toán CI & Static Rules](#10-ánh-xạ-tooling-kiểm-toán-ci--static-rules)

---

## 1. Tuyên Ngôn & Mô Hình Phân Tầng Kiến Trúc Form RoGym

Hệ thống quản lý phòng gym RoGym có tần suất tương tác form biểu mẫu rất cao: từ đăng ký hội viên, tạo hợp đồng gói tập, chấm công điểm danh cho tới đặt lịch huấn luyện viên cá nhân (PT). 

Để đảm bảo trải nghiệm người dùng mượt mà, ngăn chặn việc submit trùng lặp (double-submit) và bảo vệ khả năng tiếp cận (Accessibility), RoGym phân định rõ mô hình kiến trúc form 2 tầng:

```mermaid
flowchart TD
    classDef t1 fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef t2 fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph FormArchitecture ["MÔ HÌNH PHÂN TẦNG KIẾN TRÚC FORM ROGYM"]
        direction TB
        F1["<b>TẦNG 1: FORM CƠ BẢN DOANH NGHIỆP (BẮT BUỘC HIỆN HÀNH - PRODUCTION)</b><br/>Primitive &lt;Form&gt; + &lt;FormField&gt; + &lt;SubmitButton&gt; + Controlled State<br/>─────────────<br/>[Áp dụng] 100% form trong dự án hiện tại<br/>[Mục tiêu] Chuẩn hóa Semantic HTML, chặn Enter submit vô ý, ARIA APG"]:::t1

        F2["<b>TẦNG 2: FORM NÂNG CAO &amp; VALIDATION SCHEMA (RFC ĐỊNH HƯỚNG NÂNG CẤP)</b><br/>React Hook Form + Zod Schema Validation + Hybrid Primitive Integration<br/>─────────────<br/>[Áp dụng] Wizard đa bước, danh sách bài tập động (Dynamic Sets)<br/>[Cấu trúc] Schema Co-location: <code>*.schema.ts</code> làm nguồn chân lý kiểu dữ liệu"]:::t2

        F1 -- "Khi form vượt quá 5 fields hoặc có field array động" --> F2
    end
```

> [!IMPORTANT]
> **Quy định ranh giới Primitive Boundary đối với Thẻ Form**:  
> Thẻ `<form>` native **BỊ CẤM TUYỆT ĐỐI** trên toàn bộ các file tại `src/pages/` và các component cấp cao ngoài `src/components/ui/`. Bắt buộc 100% phải sử dụng primitive component [`Form.tsx`](../src/components/ui/Form.tsx) import từ `@/components/ui`.

---

## 2. Nền Tảng Form Tầng 1: Bộ Ba Primitives Bắt Buộc

Mọi form trong RoGym bắt buộc phải được xây dựng dựa trên sự kết hợp chặt chẽ của 3 primitives:

```mermaid
flowchart TD
    classDef primNode fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef inputNode fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    F["<b>Primitive &lt;Form&gt;</b><br/><i>client/src/components/ui/Form.tsx</i>"]:::primNode
    FF["<b>Primitive &lt;FormField&gt;</b><br/><i>client/src/components/ui/FormField.tsx</i>"]:::primNode
    SB["<b>Primitive &lt;SubmitButton&gt;</b><br/><i>client/src/components/ui/SubmitButton.tsx</i>"]:::primNode

    F -- "noValidate, preventEnterSubmit, role=form" --> FF
    FF -- "FormFieldContext: id, errorId, hintId, aria-*" --> Inputs["Input / Select / DatePicker"]:::inputNode
    F -- "loading state, disable double-submit" --> SB
```

### 2.1. Primitive `Form.tsx` (Wrapper Thẻ Form Chuẩn Mực)
Nằm tại [`client/src/components/ui/Form.tsx`](../src/components/ui/Form.tsx), component này đóng gói các hành vi an toàn cốt lõi:

1. **`noValidate={true}` (Mặc định)**: Ngăn chặn tooltip bong bóng xấu xí và không nhất quán giữa các trình duyệt web, nhường toàn quyền hiển thị thông báo lỗi cho giao diện RoGym Design System.
2. **`preventEnterSubmit?: boolean`**:
   - *Vấn đề thực tế*: Người dùng gõ tên hoặc số điện thoại, vô tình bấm phím `Enter` khiến form bị submit ngay lập tức khi chưa điền xong các trường khác.
   - *Cơ chế giải quyết*: Khi `preventEnterSubmit={true}`, component chặn sự kiện `Enter` trên các ô input văn bản đơn lẻ; nhưng **vẫn cho phép Enter hoạt động bình thường** trên `<textarea>` (xuống dòng) hoặc khi con trỏ focus trực tiếp trên nút Submit.
3. **W3C ARIA APG Compliance**: Tự động gán thuộc tính `role="form"` nếu form có tên tiếp cận (`aria-label` hoặc `aria-labelledby`).
4. **`forwardRef<HTMLFormElement, FormProps>`**: Chuyển tiếp ref hoàn chỉnh để các hook bên ngoài có thể reset hoặc đo kích thước DOM form khi cần.

### 2.2. Primitive `FormField.tsx` (Context-Driven Field Wrapper)
Nằm tại [`client/src/components/ui/FormField.tsx`](../src/components/ui/FormField.tsx), component này chịu trách nhiệm đóng gói toàn diện quy chuẩn tiếp cận biểu mẫu (`SEM-A11Y-003`):

1. **Tự động liên kết trợ năng qua `FormFieldContext` (`SEM-A11Y-003`)**:
   - Sử dụng `useId()` sinh định danh duy nhất (hoặc nhận `customId`/`htmlFor`).
   - Tự động sinh `errorId = `${id}-error`` và `hintId = `${id}-hint``.
   - Tự động truyền xuống control con các thuộc tính: `id={id}`, `aria-describedby={error ? errorId : hint ? hintId : undefined}`, và `aria-invalid={Boolean(error)}`.
2. **Accessible Labeling**:
   - Render thẻ `<label htmlFor={id}>` chuẩn HTML5, tự động đính kèm dấu hoa thị đỏ `*` có `aria-hidden="true"` khi `required={true}`.
3. **Hiển thị lỗi bằng Semantic Status Tokens (`SEM-TOKEN-008`, `SEM-A11Y-003`)**:
   - Render thông báo lỗi với `role="alert"` và `id={errorId}`.
   - Text lỗi và viền control khi có lỗi bắt buộc sử dụng Semantic Tokens:
     - Màu chữ lỗi: `text-[var(--color-status-danger-text)]`
     - Viền ô nhập lỗi: `border-[var(--color-status-danger-border)]`
     - Nền badge/callout lỗi: `bg-[var(--color-status-danger-subtle)]`
   - Tuyệt đối cấm dùng class màu cứng như `text-red-500` hay `border-red-600`.
4. **Accessible Error & Hint**:
   - Render thông báo lỗi với `role="alert"` và hiệu ứng chuyển cảnh mượt mà `animate-in fade-in`.

### 2.3. Primitive `SubmitButton.tsx` (Nút Submit Chống Double-Click)
Nằm tại [`client/src/components/ui/SubmitButton.tsx`](../src/components/ui/SubmitButton.tsx):
- Tự động kích hoạt hiệu ứng xoay (loading spinner) khi prop `loading={true}`.
- Tự động gán `disabled={disabled || loading}` để vô hiệu hóa hoàn toàn tương tác click của người dùng trong lúc API đang xử lý, triệt tiêu 100% rủi ro tạo bản ghi trùng lặp (duplicate transactions).
- Áp dụng token trạng thái semantic focus-ring và min touch target $44 \times 44\text{px}$ (`SEM-A11Y-009`).

---

## 3. Danh Mục Input Controls Trong Hệ Sinh Thái RoGym

Tất cả các Input primitives trong RoGym đều tự động tương thích và nạp context từ `<FormField>`:

| Input Primitive | Thư Mục / File | Mục Đích Sử Dụng Điển Hình | Tự Động Gắn Context |
| :--- | :--- | :--- | :---: |
| `<Input>` | `src/components/ui/Input.tsx` | Nhập văn bản đơn dòng (Họ tên, Email, Mã thẻ) | `id`, `aria-describedby`, `aria-invalid` |
| `<Select>` | `src/components/ui/Select.tsx` | Chọn 1 giá trị trong danh sách cố định (Giới tính, Chi nhánh) | `id`, `aria-describedby` |
| `<Textarea>` | `src/components/ui/Textarea.tsx` | Nhập văn bản nhiều dòng (Ghi chú bệnh lý, Lý do hủy) | `id`, `aria-describedby` |
| `<DatePickerInput>` | `src/components/ui/DatePickerInput.tsx` | Chọn ngày tháng (Ngày sinh, Ngày bắt đầu hợp đồng) | `id`, `aria-describedby` |
| `<TimeSlotPicker>` | `src/components/ui/TimeSlotPicker.tsx` | Chọn khung giờ tập với PT (08:00 - 09:00, 14:00 - 15:00) | `id`, `aria-describedby` |
| `<Combobox>` | `src/components/ui/Combobox.tsx` | Tìm kiếm và chọn từ danh sách lớn (Chọn học viên, Huấn luyện viên) | `id`, `aria-describedby` |
| `<Switch>` | `src/components/ui/Switch.tsx` | Bật/tắt cờ logic nhị phân (Kích hoạt hội viên, Gửi thông báo Zalo/LINE) | `id` |
| `<Checkbox>` | `src/components/ui/Checkbox.tsx` | Đánh dấu chọn (Đồng ý điều khoản sử dụng) | `id` |
| `<RadioGroup>` | `src/components/ui/RadioGroup.tsx` | Lựa chọn phương thức thanh toán (Tiền mặt, VNPay, QR Code) | `id`, `role="radiogroup"` |

---

## 4. Quy Chuẩn Semantic Layout & Khả Năng Tiếp Cận W3C Trong Form

### 4.1. Phân Vùng Nhóm Trường Bằng `<fieldset>` và `<legend>`
Khi một form chứa nhiều nhóm thông tin (ví dụ: Thông tin cá nhân, Thông tin liên hệ, Tài khoản đăng nhập), lập trình viên **bắt buộc** phải sử dụng thẻ ngữ nghĩa `<fieldset>` và `<legend>`:

```tsx
// ✅ DO: Phân nhóm ngữ nghĩa bằng fieldset và legend
<fieldset className="rounded-xl border border-[var(--rogym-border-subtle)] p-4 space-y-4">
  <legend className="px-2 text-sm font-bold text-[var(--rogym-teal)] uppercase tracking-wider">
    Thông tin liên hệ
  </legend>
  {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Multi-column grid layout for form inputs] */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <FormField label="Số điện thoại" required error={errors.phone}>
      <Input
        value={values.phone}
        onChange={(e) => handleFieldChange('phone', e.target.value)}
        placeholder="0912345678"
      />
    </FormField>
    <FormField label="Email" required error={errors.email}>
      <Input
        type="email"
        value={values.email}
        onChange={(e) => handleFieldChange('email', e.target.value)}
        placeholder="hoi-vien@rogym.vn"
      />
    </FormField>
  </div>
</fieldset>
```

### 4.2. Khối Chứa Form & Action Buttons
- Toàn bộ form nên được bọc trong `<Card as="section">` với tiêu đề rõ ràng.
- Các nút hành động (Submit, Hủy, Quay lại) phải đặt bên trong thẻ semantic `<footer className="mt-6 flex items-center justify-end gap-3">`.

---

## 5. Chiến Lược Validation & Error UX Phân Tầng

Để mang lại trải nghiệm nhập liệu tốt nhất, RoGym quy chuẩn mô hình xử lý lỗi 3 bước:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người Dùng
    participant Form as Form Component
    participant Service as Service API
    participant Toast as Toast Notification

    User->>Form: Nhập thông tin & Nhấn Submit
    Note over Form: 1. Client Inline Validation
    alt Dữ liệu không hợp lệ
        Form->>Form: setErrors({ phone: 'Số điện thoại không đúng định dạng' })
        Form-->>User: Hiển thị chữ đỏ dưới FormField & focus ô lỗi đầu tiên
    else Dữ liệu hợp lệ
        Form->>Service: Gửi payload lên Backend
        alt Backend trả về 422/400 (Field Errors)
            Service-->>Form: Trả về { message, fieldErrors }
            Form->>Form: setErrors(mapBackendErrors(fieldErrors))
            Form->>Toast: toast.error('Vui lòng kiểm tra lại thông tin nhập')
        else Thành công 200/201
            Service-->>Form: Trả về kết quả thành công
            Form->>Toast: toast.success('Đăng ký hội viên thành công!')
            Form->>Form: Điều hướng hoặc Reset Form
        end
    end
    User->>Form: Gõ lại vào ô đang có lỗi
    Note over Form: 2. On-input Error Clearing
    Form->>Form: setErrors(prev => ({ ...prev, [field]: undefined }))
    Form-->>User: Xóa ngay dòng báo lỗi đỏ để giao diện dễ chịu
```

### Quy tắc On-input Error Clearing:
Khi người dùng đang nhìn thấy dòng báo lỗi đỏ và bắt đầu sửa lại trường đó, giao diện phải **tự động xóa bỏ lỗi ngay lập tức** thay vì giữ nguyên lỗi cho đến lần submit tiếp theo:

```tsx
// ✅ DO: Xóa lỗi trường tương ứng ngay khi người dùng nhập ký tự mới
const handleFieldChange = (field: keyof FormValues, value: string) => {
  setValues((prev) => ({ ...prev, [field]: value }))
  if (errors[field]) {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }
}
```

---

## 6. Hai Case Studies Thực Chiến Chi Tiết (Production-Ready)

### 6.1. Case Study 1: `MemberRegisterForm` (Form Đăng Ký Hội Viên Đầy Đủ)

```tsx
// ✅ DO: Form đăng ký hội viên tuân thủ 100% Primitive Form và Semantic Hierarchy
import { useState, type FormEvent } from 'react'
import {
  Form,
  FormField,
  Input,
  Select,
  SubmitButton,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui'
import { toast } from '@/lib/toast'
import { memberService } from '@/services/member.service'

export interface MemberRegisterValues {
  fullName: string
  phone: string
  email: string
  gender: string
  address: string
}

const INITIAL_VALUES: MemberRegisterValues = {
  fullName: '',
  phone: '',
  email: '',
  gender: 'male',
  address: '',
}

export function MemberRegisterForm({ onSuccess, onCancel }: {
  onSuccess: () => void
  onCancel: () => void
}) {
  const [values, setValues] = useState<MemberRegisterValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<Partial<Record<keyof MemberRegisterValues, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleFieldChange = (field: keyof MemberRegisterValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof MemberRegisterValues, string>> = {}
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!values.fullName.trim()) {
      nextErrors.fullName = 'Họ và tên không được để trống'
    } else if (values.fullName.trim().length < 2) {
      nextErrors.fullName = 'Họ và tên phải có tối thiểu 2 ký tự'
    }

    if (!values.phone.trim()) {
      nextErrors.phone = 'Vui lòng nhập số điện thoại'
    } else if (!phoneRegex.test(values.phone.trim())) {
      nextErrors.phone = 'Số điện thoại không đúng định dạng Việt Nam'
    }

    if (values.email.trim() && !emailRegex.test(values.email.trim())) {
      nextErrors.email = 'Địa chỉ email không hợp lệ'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Vui lòng kiểm tra và sửa các thông tin chưa chính xác')
      return
    }

    setIsSubmitting(true)
    try {
      await memberService.createMember({
        fullName: values.fullName.trim(),
        email: values.email.trim() || `${values.phone.trim()}@rogym.vn`,
        password: 'TemporaryPassword123!',
        dateOfBirth: '2000-01-01',
        phone: values.phone.trim(),
        address: values.address.trim() || undefined,
        packageId: 1,
        paymentMethod: 'cash',
      })
      toast.success('Đăng ký hội viên mới thành công!')
      onSuccess()
    } catch (err: unknown) {
      const apiMessage = err instanceof Error ? err.message : 'Đã có sự cố khi tạo hồ sơ hội viên'
      toast.error(apiMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card as="section" variant="glass" aria-labelledby="register-member-title">
      <CardHeader>
        <CardTitle id="register-member-title">Hồ Sơ Đăng Ký Hội Viên Mới</CardTitle>
      </CardHeader>

      <CardContent>
        <Form
          onSubmit={handleSubmit}
          preventEnterSubmit={true}
          noValidate={true}
          aria-label="Form đăng ký hội viên"
          className="space-y-6"
        >
          <fieldset className="rounded-xl border border-[var(--rogym-border-subtle)] p-5 space-y-4">
            <legend className="px-2 text-xs font-bold text-[var(--rogym-teal)] uppercase tracking-wider">
              1. Thông Tin Nhận Diện
            </legend>

            {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Two-column grid container for name and gender] */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Họ và tên"
                required
                error={errors.fullName}
                className="md:col-span-2"
              >
                <Input
                  value={values.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="Ví dụ: Trần Văn Nam"
                />
              </FormField>

              <FormField label="Giới tính" required>
                <Select
                  value={values.gender}
                  onChange={(val) => handleFieldChange('gender', val)}
                  options={[
                    { label: 'Nam', value: 'male' },
                    { label: 'Nữ', value: 'female' },
                    { label: 'Khác', value: 'other' },
                  ]}
                />
              </FormField>
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-[var(--rogym-border-subtle)] p-5 space-y-4">
            <legend className="px-2 text-xs font-bold text-[var(--rogym-teal)] uppercase tracking-wider">
              2. Kênh Liên Lạc & Địa Chỉ
            </legend>

            {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Two-column grid container for contact info] */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Số điện thoại" required error={errors.phone}>
                <Input
                  type="tel"
                  value={values.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="0912345678"
                />
              </FormField>

              <FormField label="Email" error={errors.email} hint="Không bắt buộc, dùng để nhận hóa đơn điện tử">
                <Input
                  type="email"
                  value={values.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="nam.tran@gmail.com"
                />
              </FormField>
            </div>

            <FormField label="Địa chỉ cư trú" className="pt-2">
              <Input
                value={values.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                placeholder="Số nhà, tên đường, phường/xã..."
              />
            </FormField>
          </fieldset>

          <footer className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--rogym-border-subtle)]">
            <Button
              type="button"
              variant="outline-white"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Hủy bỏ
            </Button>
            <SubmitButton loading={isSubmitting}>
              Hoàn tất đăng ký
            </SubmitButton>
          </footer>
        </Form>
      </CardContent>
    </Card>
  )
}
```

---

### 6.2. Case Study 2: `WorkoutBookingForm` (Form Đặt Lịch Huấn Luyện Viên PT)

```tsx
// ✅ DO: Form đặt lịch PT tích hợp DatePickerInput và TimeSlotPicker
import { useState, type FormEvent } from 'react'
import {
  Form,
  FormField,
  DatePickerInput,
  TimeSlotPicker,
  Textarea,
  SubmitButton,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui'
import { toast } from '@/lib/toast'
import { trainingSessionService } from '@/services/training-session.service'

export interface WorkoutBookingValues {
  trainerName: string
  assignmentId: string
  planDayId: string
  bookingDate: Date | null
  timeSlot: string
  notes: string
}

export function WorkoutBookingForm({
  trainerName,
  assignmentId,
  planDayId,
  onSuccess,
  onCancel,
}: {
  trainerName: string
  assignmentId: string
  planDayId: string
  onSuccess: () => void
  onCancel: () => void
}) {
  const [bookingDate, setBookingDate] = useState<Date | null>(new Date())
  const [timeSlot, setTimeSlot] = useState<string>('')
  const [notes, setNotes] = useState<string>('')
  const [slotError, setSlotError] = useState<string | null>(null)
  const [isBooking, setIsBooking] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!bookingDate) {
      toast.error('Vui lòng chọn ngày tập luyện')
      return
    }
    if (!timeSlot) {
      setSlotError('Vui lòng chọn một khung giờ tập luyện')
      return
    }

    setIsBooking(true)
    try {
      const dateStr = bookingDate.toISOString().split('T')[0]
      const [startHour, endHour] = timeSlot.split('-').map((s) => s.trim())
      await trainingSessionService.bookSession({
        startTime: `${dateStr}T${startHour}:00Z`,
        endTime: `${dateStr}T${endHour}:00Z`,
        assignmentId,
        planDayId,
      })
      toast.success(`Đặt lịch tập với HLV ${trainerName} thành công!`)
      onSuccess()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Khung giờ này đã kín lịch. Vui lòng chọn giờ khác.'
      toast.error(msg)
    } finally {
      setIsBooking(false)
    }
  }

  return (
    <Card as="section" variant="default" aria-labelledby="booking-pt-title">
      <CardHeader>
        <CardTitle id="booking-pt-title">Đặt Lịch Buổi Tập với HLV {trainerName}</CardTitle>
      </CardHeader>

      <CardContent>
        <Form
          onSubmit={handleSubmit}
          preventEnterSubmit={true}
          noValidate={true}
          aria-label={`Đặt lịch buổi tập với huấn luyện viên ${trainerName}`}
          className="space-y-5"
        >
          <FormField label="Ngày tập luyện" required>
            <DatePickerInput
              value={bookingDate}
              onChange={(date) => {
                setBookingDate(date)
                setTimeSlot('')
                setSlotError(null)
              }}
              minDate={new Date()}
            />
          </FormField>

          <FormField
            label="Khung giờ tập (1 tiếng/buổi)"
            required
            error={slotError}
          >
            <TimeSlotPicker
              value={timeSlot}
              onChange={(slot) => {
                setTimeSlot(slot)
                setSlotError(null)
              }}
            />
          </FormField>

          <FormField label="Mục tiêu buổi tập / Ghi chú cho HLV">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ví dụ: Tập trung vào kỹ thuật Squat, thể lực đang hồi phục sau chấn thương..."
              rows={3}
            />
          </FormField>

          <footer className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--rogym-border-subtle)]">
            <Button
              type="button"
              variant="outline-white"
              onClick={onCancel}
              disabled={isBooking}
            >
              Hủy
            </Button>
            <SubmitButton loading={isBooking}>
              Xác nhận đặt lịch
            </SubmitButton>
          </footer>
        </Form>
      </CardContent>
    </Card>
  )
}
```

---

## 7. Đặc Tả RFC Kiến Trúc Form Tầng 2 (React Hook Form & Zod)

> [!NOTE]
> **Trạng Thái Kỹ Thuật (Architecture Status)**:  
> Đây là bản đặc tả **RFC (Request for Comments) Định Hướng Nâng Cấp Tương Lai**. Toàn bộ mã nguồn mới hiện nay bắt buộc phải dùng Form Tầng 1 làm nền tảng. Khi một form đáp ứng các tiêu chí nâng cấp (xem ma trận bên dưới), đội ngũ phát triển được phép áp dụng Form Tầng 2 theo đúng tiêu chuẩn sau đây.

### 7.1. Ma Trận Quyết Định: Khi Nào Nên Chuyển Đổi Lên Tầng 2?

| Tiêu Chí Đánh Giá | Giữ Nguyên Form Tầng 1 (Controlled State) | Nâng Cấp Lên Form Tầng 2 (RHF + Zod) |
| :--- | :--- | :--- |
| **Quy mô số lượng fields** | Đơn giản, ngắn gọn ($\le 5$ fields). | Phức tạp, nhiều trường dữ liệu ($> 6$ fields). |
| **Cấu trúc trường dữ liệu** | Danh sách trường cố định, tĩnh. | Có mảng trường động (Dynamic Field Array: Thêm/Xóa bài tập, Hiệp tập). |
| **Logic phụ thuộc chéo** | Độc lập hoặc điều kiện đơn giản. | Phụ thuộc chéo phức tạp (Xác nhận mật khẩu `refine`, Khoảng ngày bắt đầu/kết thúc). |
| **Tiến trình nhập liệu** | 1 bước duy nhất (Modal, Dialog, Card). | Wizard đa bước (Multi-step Stepper Form) cần lưu nháp qua từng bước. |

### 7.2. Nguyên Tắc Tổ Chức File: Co-location Zod Schema
File schema Zod bắt buộc phải được đặt cùng thư mục với trang/feature tương ứng (`*.schema.ts`). TypeScript type cho toàn bộ form phải được suy diễn trực tiếp thông qua `z.infer<typeof schema>` để đảm bảo **Nguồn Chân Lý Duy Nhất (Single Source of Truth)**:

```ts
// client/src/pages/staff/members/member-register.schema.ts
import { z } from 'zod'

export const memberRegisterSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Họ và tên phải có tối thiểu 2 ký tự')
    .max(100, 'Họ và tên không được vượt quá 100 ký tự'),
  phone: z
    .string()
    .regex(/(84|0[3|5|7|8|9])+([0-9]{8})\b/, 'Số điện thoại không đúng định dạng Việt Nam'),
  email: z
    .string()
    .email('Địa chỉ email không hợp lệ')
    .optional()
    .or(z.literal('')),
  gender: z.enum(['male', 'female', 'other']),
  packageId: z.number().positive('Vui lòng chọn gói tập'),
})

export type MemberRegisterSchemaValues = z.infer<typeof memberRegisterSchema>
```

### 7.3. Hướng Tiếp Cận Tích Hợp Hybrid Primitives
Không xây dựng các wrapper component rườm rà. RoGym áp dụng mô hình Hybrid tái sử dụng 100% UI primitives hiện có:
- **Input đơn giản (`Input`, `Textarea`)**: Sử dụng trực tiếp `register()` của React Hook Form.
- **Custom Primitives (`DatePickerInput`, `TimeSlotPicker`, `Select`, `Switch`)**: Bọc qua `<Controller />` của React Hook Form:

```tsx
// ✅ DO: Minh họa tích hợp Hybrid trong Form Tầng 2
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormField, Input, DatePickerInput, SubmitButton } from '@/components/ui'
import { memberRegisterSchema, type MemberRegisterSchemaValues } from './member-register.schema'

export function MemberRegisterFormRHF() {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MemberRegisterSchemaValues>({
    resolver: zodResolver(memberRegisterSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      gender: 'male',
    },
  })

  const onSubmit = async (data: MemberRegisterSchemaValues) => {
    // Xử lý gửi dữ liệu sạch đã qua validate lên Backend API
    toast.success(`Cập nhật thông tin hội viên ${data.fullName} thành công!`)
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)} preventEnterSubmit={true}>
      <FormField label="Họ và tên" required error={errors.fullName?.message}>
        <Input {...register('fullName')} placeholder="Nguyễn Văn A" />
      </FormField>

      <FormField label="Ngày sinh">
        <Controller
          name="birthDate"
          control={control}
          render={({ field }) => (
            <DatePickerInput
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FormField>

      <SubmitButton loading={isSubmitting}>
        Lưu thông tin
      </SubmitButton>
    </Form>
  )
}
```

---

## 8. Bảng Đối Chiếu Anti-Patterns vs Chuẩn Mực Doanh Nghiệp

| Tiêu Chí | ❌ ANTI-PATTERN (CẤM HOÀN TOÀN) | ✅ RO-GYM CONVENTION (CHUẨN DOANH NGHIỆP) |
| :--- | :--- | :--- |
| **Thẻ Bọc Form** | Dùng thẻ native `<form>` trần tại `src/pages/` không có `preventEnterSubmit` hay ARIA name. | Bắt buộc 100% dùng primitive `<Form>` (`@/components/ui`), tự động gán `role="form"` và `noValidate={true}`. |
| **Cấu Trúc Input** | Render thẻ `<input>` rời rạc và tự viết các thẻ `<p className="text-red-500">` thủ công không có `role="alert"`. | Sử dụng `<FormField label="..." required error="...">` với `FormFieldContext` tự động liên kết `htmlFor` và `aria-describedby`. |
| **Bấm Phím Enter** | Người dùng bấm Enter ở input đầu làm submit form ngay lập tức gây thiếu dữ liệu. | `preventEnterSubmit={true}` trong `Form.tsx` chặn Enter vô ý, chỉ cho phép Enter trên `<textarea>` và nút Submit. |
| **Nút Submit** | Dùng thẻ `<button>` thường, không có loading spinner, người dùng click 3 lần tạo 3 đơn hàng trùng nhau. | Sử dụng `<SubmitButton loading={isSubmitting}>`, tự động vô hiệu hóa và hiển thị spinner chống double-submit. |
| **Layout Nhóm Trường** | Dùng toàn thẻ `<div>` để phân chia các khối thông tin cá nhân/hợp đồng. | Sử dụng `<fieldset>` và `<legend>` chuẩn ngữ nghĩa W3C. Nếu dùng grid đa cột thì có comment exception. |
| **UX Xóa Lỗi** | Giữ nguyên chữ báo lỗi đỏ khi người dùng đã bắt đầu gõ sửa lại ký tự mới. | Triển khai On-input Error Clearing: Tự động xóa lỗi của field ngay khi người dùng nhập dữ liệu mới. |

---

## 9. Bảng Checklist Định Lượng 10 Điểm Review Form Trước Khi Mở PR

Trước khi tạo Pull Request chứa bất kỳ component biểu mẫu nào, lập trình viên và reviewer bắt buộc phải kiểm tra định lượng theo bảng 10 tiêu chuẩn sau:

| STT | Tiêu Chí Kiểm Tra Biểu Mẫu | Mã Rule Liên Quan | Ngưỡng Định Lượng / Yêu Cầu Kỹ Thuật | Phương Thức Kiểm Tra & Mã Lệnh | Trạng Thái |
| :---: | :--- | :---: | :--- | :--- | :---: |
| **1** | **Primitive Form Boundary** | Tiêu chuẩn 10 | Bắt buộc 100% dùng primitive `<Form>` (`@/components/ui`), cấm thẻ native `<form>` trần trên pages. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **2** | **Thẻ FormField Chuẩn Mực** | Tiêu chuẩn 10 | 100% input controls bọc trong `<FormField>` với `label`, `required` và `error` rõ ràng. | Code Review JSX Structure | Bắt buộc |
| **3** | **SubmitButton Chống Double-Click** | Tiêu chuẩn 10 | Nút hành động chính bắt buộc dùng `<SubmitButton loading={...}>`, tự vô hiệu hóa khi submit. | Code Review Form Actions | Bắt buộc |
| **4** | **Ngăn Chặn Enter Submit** | Tiêu chuẩn 10 | Bật `preventEnterSubmit={true}` cho các form có nhiều trường nhập liệu để tránh submit vô ý. | Code Review props `<Form>` | Bắt buộc |
| **5** | **Semantic Fieldset & Legend** | Tiêu chuẩn 01 | Các nhóm trường logic được phân tách bằng `<fieldset>` và `<legend>` chuẩn W3C a11y. | Code Review HTML semantics | Bắt buộc |
| **6** | **Cú Pháp Miễn Trừ Nonsemantic** | Tiêu chuẩn 02 | 100% thẻ `<div>` grid chia cột trong form có chú thích `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [...] */}`. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **7** | **On-input Error Clearing** | Tiêu chuẩn 10 | Lỗi validation tự động biến mất ngay khi người dùng gõ ký tự mới vào trường đó. | Manual/Unit Test Form UX | Bắt buộc |
| **8** | **Toast Notifications** | Tiêu chuẩn 13 | Tích hợp Sonner Toast (`toast.success`, `toast.error`) phản hồi kết quả thao tác API. | Code Review submission logic | Bắt buộc |
| **9** | **Khả Năng Tiếp Cận ARIA** | Tiêu chuẩn 12 | Form có accessible name qua `aria-label` hoặc `aria-labelledby`; input liên kết `id/htmlFor`. | Testing Library `getByRole('form')` | Bắt buộc |
| **10** | **Zod Schema Co-location (Tầng 2)** | Tiêu chuẩn 10 | Nếu dùng Tầng 2, file schema đặt tại `*.schema.ts` cùng feature và suy diễn type qua `z.infer`. | Code Review file structure | Bắt buộc |

---

## 10. Ánh Xạ Tooling Kiểm Toán CI & Static Rules

Hệ thống CI Gatekeeper kiểm soát việc tuân thủ các quy chuẩn biểu mẫu thông qua script kiểm toán tĩnh:

| Mã Rule | Tên Quy Tắc Kiểm Toán | Loại Vi Phạm | Cơ Chế Kiểm Tra | Hành Động Khắc Phục Khi Bị Báo Lỗi |
| :---: | :--- | :---: | :--- | :--- |
| **RULE-02** | `NO_RAW_BUTTON_IN_PAGES` | 🔴 **ERROR** | Quét thẻ `<button>` trần trên các trang nghiệp vụ | Thay bằng UI Primitive `<SubmitButton>` hoặc `<Button>`. |
| **RULE-10** | `FORM_ARCHITECTURE` | 🔴 **ERROR** | Quét thẻ native `<form>` trần trên các trang nghiệp vụ | Thay bằng UI Primitive `<Form>` (`@/components/ui`). |
| **RULE-03** | `NO_NONSEMANTIC_TAGS` | 🟡 **WARNING** | Quét thẻ `<div>` chia cột layout trong form thiếu chú thích | Bổ sung comment `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do] */}`. |
| **SEM-A-03** | `FORM_A11Y_WIRING` | 🔴 **ERROR** | Kiểm tra liên kết `id`, `aria-describedby`, `aria-invalid` | Bọc input trong `<FormField>` hoặc truyền đầy đủ props a11y. |
| **SEM-A-07** | `FORMS_LABEL_ASSOC` | 🟡 **WARNING** | Quét input độc lập ngoài `FormField` thiếu nhãn tiếp cận | Bổ sung `aria-label` hoặc `aria-labelledby`. |

```bash
# Lệnh kiểm toán tĩnh toàn diện biểu mẫu & quy chuẩn
node client/scripts/audit-conventions.mjs

# Lệnh kiểm tra unit test cho form components
npm --prefix client test -- src/components/ui/FormField.test.tsx src/components/ui/SubmitButton.test.tsx --run
```
