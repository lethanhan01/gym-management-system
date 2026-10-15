# 🚀 Quick Reference Sheet: Sổ Tay Tra Cứu Nhanh Chuẩn Frontend Doanh Nghiệp

> **Dành cho:** Kỹ sư Frontend mới gia nhập dự án, Reviewers kiểm tra Pull Request và AI Pair-programming Assistants.  
> **Mục tiêu:** Tra cứu nhanh quy chuẩn cốt lõi, công thức viết code chuẩn và checklist nghiệm thu PR trong 15 phút.  
> **Cổng vào tài liệu chuyên sâu:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [`Bản đồ 15 Chuyên đề`](./README.md)  
> **Phiên bản:** 8.0 (Enterprise Quality Standard)

---

## MỤC LỤC
1. [Lộ Trình Đọc 3 Giai Đoạn (Onboarding Reading Path)](#1-lộ-trình-đọc-3-giai-đoạn-onboarding-reading-path)
2. [Checklist Nghiệm Thu PR 12 Tiêu Chí Vàng (Definition of Done)](#2-checklist-nghiệm-thu-pr-12-tiêu-chí-vàng-definition-of-done)
3. [Top 4 Công Thức Viết Mã Cốt Lõi (Cheat-Recipes)](#3-top-4-công-thức-viết-mã-cốt-lõi-cheat-recipes)
   - [Recipe 1: Tạo Component Mới Chuẩn CVA & Primitive Boundary](#recipe-1-tạo-component-mới-chuẩn-cva--primitive-boundary)
   - [Recipe 2: Tạo Biểu Mẫu Chuẩn Type-Safe Với Zod & Form Primitives](#recipe-2-tạo-biểu-mẫu-chuẩn-type-safe-với-zod--form-primitives)
   - [Recipe 3: Tạo Data-Fetching Hook Chuẩn TanStack Query & AbortController](#recipe-3-tạo-data-fetching-hook-chuẩn-tanstack-query--abortcontroller)
   - [Recipe 4: Viết Unit Test Chuẩn Vitest + React Testing Library](#recipe-4-viết-unit-test-chuẩn-vitest--react-testing-library)
4. [Bảng Tổng Hợp 9 Nhóm Tiền Tố Quy Chuẩn Doanh Nghiệp](#4-bảng-tổng-hợp-9-nhóm-tiền-tố-quy-chuẩn-doanh-nghiệp)
5. [Phụ Lục Tra Cứu Toàn Diện 102 Mã Quy Chuẩn (102 Rule ID Matrix)](#5-phụ-lục-tra-cứu-toàn-diện-102-mã-quy-chuẩn-102-rule-id-matrix)
6. [Các Lệnh CLI Hàng Ngày Cho Kỹ Sư](#6-các-lệnh-cli-hàng-ngày-cho-kỹ-sư)

---

## 1. Lộ Trình Đọc 3 Giai Đoạn (Onboarding Reading Path)

Hệ thống tài liệu bao gồm 15 chuyên đề với hàng ngàn dòng kiến trúc sâu rộng. Để tránh quá tải, bạn hãy tiếp cận theo 3 giai đoạn:

```mermaid
flowchart LR
    D1["<b>Giai đoạn 1: Ngày đầu tiên (15 phút)</b><br/>• Đọc Quick Reference Sheet<br/>• Nhớ 3 Điều Cấm Kỵ Tuyệt Đối<br/>• Cài đặt môi trường & chạy npm test"]
    W1["<b>Giai đoạn 2: Tuần đầu tiên (1 giờ)</b><br/>• Đọc Chuyên đề 08 (Design System)<br/>• Đọc Chuyên đề 03 (Coding Standards)<br/>• Đọc Chuyên đề 05 (Forms) & 02 (State)"]
    FT["<b>Giai đoạn 3: Khi làm tính năng cụ thể</b><br/>• Bảo mật & Auth ➔ Đọc Chuyên đề 10<br/>• Performance & List lớn ➔ Đọc Chuyên đề 11<br/>• Logging & Telemetry ➔ Đọc Chuyên đề 12<br/>• API & Offline ➔ Đọc Chuyên đề 13<br/>• Đa ngôn ngữ ➔ Đọc Chuyên đề 14<br/>• Docker & CI/CD ➔ Đọc Chuyên đề 15"]

    D1 --> W1 --> FT
```

### 3 Điều Cấm Kỵ Cốt Lõi Cần Nhớ Ngay Ngày Đầu
1. 🔴 **Cấm dùng kiểu `any` và ép kiểu mù quáng (`as unknown as`)** ([`STD-TS-001`](./03-coding-standards.md#2-typescript-strict--type-safety-standards)).
2. 🔴 **Cấm dùng thẻ HTML native thô (`<button>`, `<input>`, `<form>`, `<select>`) trên các trang nghiệp vụ** — bắt buộc dùng UI Primitives ([`SEM-HTML-001`](./08-semantic-design-system.md#sem-html-001-cấm-thẻ-tương-tác-thô-ngoài-thư-mục-ui--shared)).
3. 🔴 **Cấm hardcode mã màu HEX/RGB hoặc dùng class màu thô trong JSX** — bắt buộc dùng CSS Semantic Variables ([`SEM-TOKEN-002`](./08-semantic-design-system.md#sem-token-002-cấm-hex-trong-jsx) & [`06-styling-and-design-tokens.md`](./06-styling-and-design-tokens.md)).

---

## 2. Checklist Nghiệm Thu PR 12 Tiêu Chí Vàng (Definition of Done)

Sao chép khối markdown bên dưới dán trực tiếp vào phần mô tả của GitHub Pull Request trước khi yêu cầu Code Review:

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

## 3. Top 4 Công Thức Viết Mã Cốt Lõi (Cheat-Recipes)

### Recipe 1: Tạo Component Mới Chuẩn CVA & Primitive Boundary
Áp dụng cho mọi component giao diện có biến thể (variants).

* ❌ **Lỗi Thường Gặp (Anti-Pattern):** Dùng thẻ button thô, hardcode màu Tailwind, nhận prop `color="green"`.
* ✅ **Chuẩn Doanh Nghiệp (Semantic CVA Component):**

```tsx
import React, { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const cardVariants = cva(
  'rounded-xl border transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-action-focus',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-card border-surface-subtle text-surface-card-fg',
        accent: 'bg-surface-card border-brand-accent/40 text-brand-accent',
        danger: 'bg-status-danger-subtle border-status-danger-border text-status-danger-fg',
      },
      elevation: {
        flat: 'shadow-none',
        raised: 'shadow-sm hover:shadow-md',
      },
      padding: {
        sm: 'p-3',
        md: 'p-5',
        lg: 'p-8',
      },
    },
    defaultVariants: {
      tone: 'neutral',
      elevation: 'flat',
      padding: 'md',
    },
  }
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  children: React.ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, tone, elevation, padding, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(cardVariants({ tone, elevation, padding }), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
```

---

### Recipe 2: Tạo Biểu Mẫu Chuẩn Type-Safe Với Zod & Form Primitives
Áp dụng cho mọi màn hình nhập liệu thông tin.

* ❌ **Lỗi Thường Gặp (Anti-Pattern):** Dùng thẻ `<form>`, `<input>`, `<button>` native trần, tự quản lý lỗi bằng chuỗi string và `useState`.
* ✅ **Chuẩn Doanh Nghiệp (Bộ Ba Form Primitives + Zod):**

```tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormField, SubmitButton } from '@/components/ui';

const userProfileSchema = z.object({
  fullName: z.string().min(2, 'Họ và tên phải có ít nhất 2 ký tự'),
  email: z.string().email('Địa chỉ email không hợp lệ'),
  role: z.enum(['admin', 'member', 'guest'], { required_error: 'Vui lòng chọn vai trò' }),
});

type UserProfileFormValues = z.infer<typeof userProfileSchema>;

export const UserProfileForm: React.FC<{ onSubmit: (data: UserProfileFormValues) => Promise<void> }> = ({ onSubmit }) => {
  const form = useForm<UserProfileFormValues>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: { fullName: '', email: '', role: 'member' },
    mode: 'onTouched',
  });

  const handleSubmit = async (values: UserProfileFormValues) => {
    await onSubmit(values);
  };

  return (
    <Form form={form} onSubmit={handleSubmit} className="space-y-4">
      <FormField
        control={form.control}
        name="fullName"
        label="Họ và tên"
        placeholder="Nguyễn Văn A"
        required
      />

      <FormField
        control={form.control}
        name="email"
        label="Địa chỉ Email"
        type="email"
        placeholder="user@example.com"
        required
      />

      <SubmitButton
        isLoading={form.formState.isSubmitting}
        tone="accent"
        emphasis="solid"
      >
        Lưu Thông Tin
      </SubmitButton>
    </Form>
  );
};
```

---

### Recipe 3: Tạo Data-Fetching Hook Chuẩn TanStack Query & AbortController
Áp dụng cho mọi API call nghiệp vụ.

* ❌ **Lỗi Thường Gặp (Anti-Pattern):** Dùng `useEffect` gọi `fetch()`/`axios` trực tiếp, không có Query Key Factory, không hủy request khi rời trang.
* ✅ **Chuẩn Doanh Nghiệp (TanStack Query v5 + AbortSignal):**

```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService, type UserDto } from '@/services/user.service';

export const userQueryKeys = {
  all: ['users'] as const,
  lists: () => [...userQueryKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) => [...userQueryKeys.lists(), filters] as const,
  details: () => [...userQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...userQueryKeys.details(), id] as const,
};

export function useUserDetail(userId: string) {
  return useQuery({
    queryKey: userQueryKeys.detail(userId),
    queryFn: ({ signal }) => userService.getById(userId, { signal }),
    enabled: Boolean(userId),
    staleTime: 5 * 60 * 1000, // 5 phút
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UserDto> }) =>
      userService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: userQueryKeys.lists() });
    },
  });
}
```

---

### Recipe 4: Viết Unit Test Chuẩn Vitest + React Testing Library
Áp dụng cho mọi component hoặc UI feature.

* ❌ **Lỗi Thường Gặp (Anti-Pattern):** Truy vấn DOM bằng class name (`container.querySelector('.btn-primary')`), test chi tiết nội bộ thay vì vai trò người dùng.
* ✅ **Chuẩn Doanh Nghiệp (Accessible Queries + Testing Trophy):**

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Card } from '@/components/ui/Card';

describe('Card Component (Unit)', () => {
  it('renders content with accessible semantics and respects custom tone', () => {
    render(
      <Card tone="accent" data-testid="test-card">
        <h3>Thông tin thẻ tập</h3>
        <p>Chi tiết gói tập VIP</p>
      </Card>
    );

    expect(screen.getByRole('heading', { level: 3, name: /thông tin thẻ tập/i })).toBeInTheDocument();
    expect(screen.getByText(/chi tiết gói tập vip/i)).toBeInTheDocument();
  });

  it('triggers user interaction correctly', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Card onClick={handleClick} role="button" tabIndex={0}>
        Nhấn để chọn
      </Card>
    );

    const buttonCard = screen.getByRole('button', { name: /nhấn để chọn/i });
    await user.click(buttonCard);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

---

## 4. Bảng Tổng Hợp 9 Nhóm Tiền Tố Quy Chuẩn Doanh Nghiệp

Toàn bộ **102 Quy chuẩn kỹ thuật** của hệ thống được phân loại theo 9 miền tiền tố quy chuẩn:

| Tiền Tố | Lĩnh Vực Chuyên Môn | Số Lượng Quy Tắc | Mức Độ Nghiêm Ngặt | Tài Liệu SSOT Chuyên Trách |
| :---: | :--- | :---: | :---: | :--- |
| **`STD-*`** | Coding Standards, TypeScript Strict & RFC Contracts | 13 Quy tắc | 🔴 ERROR / 🟡 WARN | [`03-coding-standards.md`](./03-coding-standards.md) |
| **`SEM-*`** | Semantic Design System, Tokens, CVA & Governance | 23 Quy tắc | 🔴 ERROR / 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| **`A11Y-*`**| W3C Accessibility WCAG 2.2 Level AA & Focus Ring | 12 Quy tắc | 🔴 ERROR / 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| **`SEC-*`** | Frontend Security, OWASP, PII Masking & CSP | 10 Quy tắc | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| **`PERF-*`**| Core Web Vitals, Virtualization & Bundle Budget | 10 Quy tắc | 🔴 ERROR / 🟡 WARN | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| **`OBS-*`** | Observability, Structured Logging, Trace Context & Sentry | 8 Quy tắc | 🔴 ERROR / 🟡 WARN | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| **`API-*`** | API Resilience, RFC 7807, Backoff & MSW Testing | 10 Quy tắc | 🔴 ERROR / 🟡 WARN | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| **`I18N-*`**| Internationalization, CLDR, Intl Formats & RTL | 8 Quy tắc | 🔴 ERROR / 🟡 WARN | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| **`OPS-*`** | Multi-stage Docker, Nginx Hardening & DevOps Gatekeeper | 10 Quy tắc | 🔴 ERROR / 🟡 WARN | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |

---

## 5. Phụ Lục Tra Cứu Toàn Diện 102 Mã Quy Chuẩn (102 Rule ID Matrix)

Dưới đây là danh mục chi tiết toàn bộ các quy chuẩn kỹ thuật để đối soát nhanh:

### 5.1. Nhóm Coding Standards & TypeScript Strict (`STD-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`STD-TS-001`](./03-coding-standards.md#21-quy-chuẩn-an-toàn-kiểu-tuyệt-đối-strict-type-safety) | Cấm tuyệt đối kiểu `any` và ép kiểu `as unknown as` | 🔴 ERROR | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-TS-002`](./03-coding-standards.md#22-khai-báo-tường-minh-kiểu-trả-về-explicit-return-types) | Khai báo tường minh kiểu trả về cho functions và hooks | 🟡 WARN | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-TS-003`](./03-coding-standards.md#23-mô-hình-hóa-trạng-thái-bằng-discriminated-unions) | Mô hình hóa trạng thái phức tạp bằng Discriminated Unions | 🟡 WARN | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-ASYNC-001`](./03-coding-standards.md#3-kỷ-luật-hủy-tác-vụ-bất-đồng-bộ-abortcontroller-standards) | Bắt buộc liên kết `signal: AbortSignal` cho request bất đồng bộ | 🔴 ERROR | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-TIME-001`](./03-coding-standards.md#4-quy-chuẩn-quản-trị-thời-gian-utc--iso-8601-standards) | 100% thời gian lưu trữ/trao đổi là ISO-8601 UTC | 🔴 ERROR | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-ERR-001`](./03-coding-standards.md#5-mô-hình-xử-lý-lỗi-phân-cấp-rfc-9457--rfc-7807-error-standards) | Cấu trúc hóa lỗi theo chuẩn quốc tế RFC 9457 / RFC 7807 | 🔴 ERROR | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-EXEMPT-001`](./03-coding-standards.md#1-triết-lý-coding-standards--bảng-điều-hướng-quy-chuẩn-tập-trung-master-standards-router) | Cú pháp chú thích ngoại lệ chuẩn `rogym-convention-exempt` có `until:` | 🟡 WARN | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-MEMO-001`](./03-coding-standards.md#6-clean-code-nguyên-tắc-bảo-trì--phòng-ngừa-nợ-kỹ-thuật) | Kỷ luật sử dụng `useMemo` & `useCallback` có đo lường | 🟡 WARN | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-CLEAN-001`](./03-coding-standards.md#6-clean-code-nguyên-tắc-bảo-trì--phòng-ngừa-nợ-kỹ-thuật) | Cấm `console.log` và `debugger` trong mã nguồn sản phẩm | 🔴 ERROR | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-REF-001`](./03-coding-standards.md#6-clean-code-nguyên-tắc-bảo-trì--phòng-ngừa-nợ-kỹ-thuật) | Khai báo `displayName` bắt buộc cho mọi component `forwardRef` | 🔴 ERROR | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-SIZE-001`](./03-coding-standards.md#6-clean-code-nguyên-tắc-bảo-trì--phòng-ngừa-nợ-kỹ-thuật) | Giới hạn dung lượng tệp `.tsx` không vượt quá 250 dòng | 🟡 WARN | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-MAGIC-001`](./03-coding-standards.md#6-clean-code-nguyên-tắc-bảo-trì--phòng-ngừa-nợ-kỹ-thuật) | Cấm kích thước pixel tùy tiện và magic z-index | 🟡 WARN | [`03-coding-standards.md`](./03-coding-standards.md) |
| [`STD-PURE-001`](./03-coding-standards.md#6-clean-code-nguyên-tắc-bảo-trì--phòng-ngừa-nợ-kỹ-thuật) | Đảm bảo tính thuần khiết (Pure Rendering) và bất biến của state | 🔴 ERROR | [`03-coding-standards.md`](./03-coding-standards.md) |

### 5.2. Nhóm Semantic Design System & CVA (`SEM-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`SEM-HTML-001`](./08-semantic-design-system.md#sem-html-001-cấm-thẻ-tương-tác-thô-ngoài-thư-mục-ui--shared) | Cấm thẻ tương tác thô ngoài thư mục UI & Shared | 🔴 ERROR | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-HTML-002`](./08-semantic-design-system.md#sem-html-002-hạn-chế-thẻ-phi-ngữ-nghĩa) | Hạn chế thẻ phi ngữ nghĩa (`div`, `span`) thiếu chú thích | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-HTML-003`](./08-semantic-design-system.md#sem-html-003-vai-trò-aria-cho-sự-kiện-click-trên-thẻ-không-tương-tác) | Vai trò ARIA và bàn phím cho sự kiện click trên thẻ thô | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-001`](./08-semantic-design-system.md#sem-token-001-100-hex-ở-tầng-primitive-tokens) | 100% mã màu HEX ở tầng Primitive Tokens CSS | 🔴 ERROR | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-002`](./08-semantic-design-system.md#sem-token-002-cấm-hex-trong-jsx) | Cấm mã màu HEX/RGB trực tiếp trong JSX/TSX | 🔴 ERROR | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-003`](./08-semantic-design-system.md#sem-token-003-cấm-inline-styles) | Cấm sử dụng inline styles cho màu sắc và kích thước | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-004`](./08-semantic-design-system.md#sem-token-004-cấm-component-color-token) | Cấm tạo token màu cục bộ gắn chặt tên component | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-005`](./08-semantic-design-system.md#sem-token-005-cấm-primitive-trong-component) | Cấm sử dụng Primitive Tokens trực tiếp trong component | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-006`](./08-semantic-design-system.md#sem-token-006-cấm-class-palette-thô) | Cấm sử dụng class palette màu thô của Tailwind | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-007`](./08-semantic-design-system.md#sem-token-007-cấm-slash-opacity-modifier-trên-primitive-tokens) | Cấm modifier `/opacity` trên Primitive Tokens | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-008`](./08-semantic-design-system.md#sem-token-008-đối-xứng-dual-theme) | Đối xứng 100% biến màu giữa Dark Mode và Light Mode | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-009`](./08-semantic-design-system.md#sem-token-009-cấm-dark-variant-thủ-công-trong-jsx) | Cấm tiền tố `dark:` thủ công trong JSX | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-010`](./08-semantic-design-system.md#sem-token-010-thang-z-index-5-tầng) | Thang Z-index 5 tầng chuẩn doanh nghiệp (`z-0` đến `z-100`) | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-TOKEN-011`](./08-semantic-design-system.md#sem-token-011-thang-spacing-bội-số-4px) | Thang kích thước và khoảng cách tuân thủ bội số 4px | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-001`](./08-semantic-design-system.md#sem-props-001-cva-multi-axis-schema) | CVA Multi-Axis: Chuẩn hóa trục `tone` | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-002`](./08-semantic-design-system.md#sem-props-002-cấm-prop-color-và-bgcolor) | Cấm prop `color` và `bgColor` trực tiếp | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-003`](./08-semantic-design-system.md#sem-props-003-chuẩn-hóa-enum-tone) | Chuẩn hóa enum `tone` từ `variants.ts` | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-004`](./08-semantic-design-system.md#sem-props-004-component-nghiệp-vụ-theo-vai-trò) | Đóng gói component nghiệp vụ theo vai trò ngữ nghĩa | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-010`](./08-semantic-design-system.md#sem-props-010-khai-báo-displayname-cho-forwardref) | Khai báo `displayName` bắt buộc cho `forwardRef` | 🔴 ERROR | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-011`](./08-semantic-design-system.md#sem-props-011-cấm-keyindex-khi-render-danh-sách) | Cấm dùng chỉ số mảng `key={index}` khi render danh sách động | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-012`](./08-semantic-design-system.md#sem-props-012-cấm-rò-rỉ-số-0-qua-toán-tử-) | Cấm rò rỉ số 0 ra giao diện qua toán tử `count && <Component />` | 🔴 ERROR | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-PROPS-013`](./08-semantic-design-system.md#sem-props-013-cấm-nhúng-thẻ-svg-raw-trên-trang) | Cấm nhúng thẻ `<svg>` raw trực tiếp trên trang | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |
| [`SEM-GOV-001`](./08-semantic-design-system.md#sem-gov-001-quản-trị-ngoại-lệ--hạn-sử-dụng-until) | Ngoại lệ bắt buộc có lý do kỹ thuật và hạn sử dụng `until` | 🟡 WARN | [`08-semantic-design-system.md`](./08-semantic-design-system.md) |

### 5.3. Nhóm Accessibility WCAG 2.2 AA (`A11Y-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`A11Y-001`](./09-accessibility.md#a11y-001-kỷ-luật-tương-phản-màu-sắc-wcag-22-sc-143--sc-1411) | Tương phản màu sắc đạt tối thiểu 4.5:1 (WCAG AA) | 🔴 ERROR | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-002`](./09-accessibility.md#a11y-002-kích-thước-vùng-chạm-cảm-ứng-di-động-wcag-22-sc-258-mở-rộng) | Vùng chạm cảm ứng di động tối thiểu $44 \times 44\text{px}$ | 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-003`](./09-accessibility.md#a11y-003-cấu-trúc-vùng-địa-html5-semantic-wcag-22-sc-131--sc-241) | Cấu trúc vùng địa Landmark (`<main>`, `<nav>`) & Skip-link | 🔴 ERROR | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-004`](./09-accessibility.md#a11y-004-phân-cấp-tiêu-đề-tuyến-tính-không-nhảy-cóc-wcag-22-sc-131--sc-246) | Phân cấp tiêu đề H1-H6 tuyến tính, không nhảy cóc | 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-005`](./09-accessibility.md#a11y-005-văn-bản-thay-thế-cho-hình-ảnh-thông-tin-wcag-22-sc-111) | 100% thẻ `<img>` có thuộc tính `alt` mô tả chính xác | 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-006`](./09-accessibility.md#a11y-006-liên-kết-trợ-năng-form-controls-wcag-22-sc-131--sc-332) | Nối dây trợ năng Form controls (`id` $\leftrightarrow$ `htmlFor`, `aria-describedby`) | 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-007`](./09-accessibility.md#a11y-007-hiển-thị-rõ-nét-tiêu-điểm-bàn-phím-wcag-22-sc-247--sc-2411) | Cấm `outline: none` thiếu viền tiêu điểm `:focus-visible` | 🔴 ERROR | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-008`](./09-accessibility.md#a11y-008-hỗ-trợ-đầy-đủ-tương-tác-bàn-phím-không-bẫy-chuột-wcag-22-sc-211--sc-212) | Điều hướng bàn phím đầy đủ, không gây bẫy bàn phím | 🔴 ERROR | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-009`](./09-accessibility.md#a11y-009-thông-báo-trạng-thái-động-bằng-aria-live-regions-wcag-22-sc-413) | ARIA Live Regions (`polite` / `assertive`) cho nội dung động | 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-010`](./09-accessibility.md#a11y-010-kỷ-luật-giảm-chuyển-động-cho-người-nhạy-cảm-tiền-đình-wcag-22-sc-233) | Hỗ trợ triệt tiêu hoạt họa qua `prefers-reduced-motion` | 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-011`](./09-accessibility.md#a11y-011-cấm-sử-dụng-màu-sắc-làm-phương-tiện-duy-nhất-wcag-22-sc-141) | Cấm dùng màu sắc làm phương tiện duy nhất để biểu đạt trạng thái | 🟡 WARN | [`09-accessibility.md`](./09-accessibility.md) |
| [`A11Y-012`](./09-accessibility.md#a11y-012-kiểm-thử-khả-năng-tiếp-cận-tự-động-trong-pipeline-ci-wcag-22-sc-411--412) | Kiểm thử tự động qua `vitest-axe` với kết quả 0 violations | 🔴 ERROR | [`09-accessibility.md`](./09-accessibility.md) |

### 5.4. Nhóm Frontend Security & Auth (`SEC-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`SEC-001`](./10-frontend-security-and-auth.md#sec-001-cấm-render-html-thô-không-sanitize) | Cấm render HTML thô không qua `DOMPurify.sanitize()` | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-002`](./10-frontend-security-and-auth.md#sec-002-cấu-hình-content-security-policy-csp-chặt-chẽ) | Cấu hình Content Security Policy (CSP) chặt chẽ | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-003`](./10-frontend-security-and-auth.md#sec-003-quản-trị-token-an-toàn-in-memory-access-token--httponly-refresh-cookie) | Quản trị token an toàn (In-Memory Access Token + HttpOnly Cookie) | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-004`](./10-frontend-security-and-auth.md#sec-004-bảo-vệ-dữ-liệu-định-danh-cá-nhân-pii-masking) | Che giấu thông tin định danh cá nhân nhạy cảm (PII Masking) | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-005`](./10-frontend-security-and-auth.md#sec-005-phòng-chống-tấn-công-clickjacking) | Phòng chống tấn công Clickjacking (`X-Frame-Options: DENY`) | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-006`](./10-frontend-security-and-auth.md#sec-006-phòng-chống-dom-clobbering--prototype-pollution) | Phòng chống DOM Clobbering & Prototype Pollution | 🟡 WARN | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-007`](./10-frontend-security-and-auth.md#sec-007-bảo-mật-liên-kết-mở-tab-mới-relnoopener-noreferrer) | Bảo mật liên kết tab mới: `rel="noopener noreferrer"` | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-008`](./10-frontend-security-and-auth.md#sec-008-cơ-chế-token-refresh-tự-động-chống-race-condition-mutex-queue) | Cơ chế Mutex Queue cho Refresh Token chống race condition | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-009`](./10-frontend-security-and-auth.md#sec-009-kiểm-soát-cors--headers-bảo-mật-chuẩn-doanh-nghiệp) | Kiểm soát CORS nghiêm ngặt & Headers bảo mật HSTS | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |
| [`SEC-010`](./10-frontend-security-and-auth.md#sec-010-quy-trình-hủy-phiên-sạch-sẽ-session-purge-khi-đăng-xuất) | Hủy phiên đăng xuất sạch sẽ (State + Cache + Server Cookie) | 🔴 ERROR | [`10-frontend-security-and-auth.md`](./10-frontend-security-and-auth.md) |

### 5.5. Nhóm Performance & Core Web Vitals (`PERF-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`PERF-001`](./11-performance-and-web-vitals.md#perf-001-ngưỡng-chuẩn-mực-core-web-vitals) | Đạt ngưỡng Core Web Vitals: $LCP \le 2.5s$, $INP \le 200ms$, $CLS \le 0.1$ | 🔴 ERROR | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-002`](./11-performance-and-web-vitals.md#perf-002-ngân-sách-bundle-budget-ban-đầu) | Ngân sách Initial JS Bundle $\le 180\text{KB}$ (gzip) | 🔴 ERROR | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-003`](./11-performance-and-web-vitals.md#perf-003-phân-tách-mã-tuyến-đường--khả-năng-tự-phục-hồi-lazywithretry) | Phân tách tuyến đường qua `lazyWithRetry()` và `<Suspense>` | 🔴 ERROR | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-004`](./11-performance-and-web-vitals.md#perf-004-ảo-hóa-danh-sách-lớn-list--table-virtualization) | Bắt buộc ảo hóa danh sách/bảng vượt quá 100 phần tử | 🔴 ERROR | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-005`](./11-performance-and-web-vitals.md#perf-005-tối-ưu-hóa-hình-ảnh--tài-nguyên-đa-phương-tiện) | Tối ưu hình ảnh WebP/AVIF, lazy loading và kích thước cố định | 🟡 WARN | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-006`](./11-performance-and-web-vitals.md#perf-006-kỷ-luật-sử-dụng-usememo--usecallback) | Kỷ luật dùng `useMemo`/`useCallback` cho tác vụ nặng | 🟡 WARN | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-007`](./11-performance-and-web-vitals.md#perf-007-nạp-trước-font-chữ-hệ-thống-font-preloading) | Preload Web Fonts WOFF2 và chỉ thị `font-display: swap` | 🟡 WARN | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-008`](./11-performance-and-web-vitals.md#perf-008-chống-layout-thrashing--forced-synchronous-reflows) | Tách biệt thao tác đọc/ghi DOM chống Layout Thrashing | 🟡 WARN | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-009`](./11-performance-and-web-vitals.md#perf-009-phân-tách-context--zustand-atomic-selectors) | Atomic Selectors cho Zustand (`s => s.user`) chống re-render | 🟡 WARN | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |
| [`PERF-010`](./11-performance-and-web-vitals.md#perf-010-kỷ-luật-quản-lý-kích-thước-third-party-dependencies) | Cấm nhập monolithic libraries lớn (dùng ES modular tree-shaking) | 🔴 ERROR | [`11-performance-and-web-vitals.md`](./11-performance-and-web-vitals.md) |

### 5.6. Nhóm Observability & Telemetry (`OBS-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`OBS-001`](./12-observability-and-telemetry.md#obs-001-kiến-trúc-bắt-lỗi-tập-trung-toàn-cục) | Bắt lỗi tập trung toàn cục (Unhandled Rejections + React Errors) | 🔴 ERROR | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| [`OBS-002`](./12-observability-and-telemetry.md#obs-002-liên-kết-w3c-trace-context-header) | Gắn header chuẩn W3C TraceContext (`traceparent`) vào 100% API | 🔴 ERROR | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| [`OBS-003`](./12-observability-and-telemetry.md#obs-003-cấu-hình-sentry-phân-cấp-môi-trường) | Cấu hình Sentry phân cấp môi trường (Production/Staging sampling) | 🟡 WARN | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| [`OBS-004`](./12-observability-and-telemetry.md#obs-004-lọc-bỏ-triệt-để-pii-khỏi-telemetry-payload) | Bộ lọc làm sạch PII (`beforeSend`) trước khi gửi viễn đo | 🔴 ERROR | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| [`OBS-005`](./12-observability-and-telemetry.md#obs-005-tiêu-chuẩn-custom-enterprise-logger) | Ghi log qua `EnterpriseLogger` phân cấp chuẩn RFC 5424 | 🟡 WARN | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| [`OBS-006`](./12-observability-and-telemetry.md#obs-006-đo-lường-người-dùng-thực-rum-metrics) | Thu thập chỉ số trải nghiệm người dùng thực (RUM) qua `sendBeacon` | 🟡 WARN | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| [`OBS-007`](./12-observability-and-telemetry.md#obs-007-cấm-log-đối-tượng-non-serializable) | Chỉ log Plain Objects (POJO), cấm đối tượng vòng (Circular DOM) | 🟡 WARN | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |
| [`OBS-008`](./12-observability-and-telemetry.md#obs-008-khử-bỏ-console-debug-trong-production-build) | Tự động loại bỏ console log debug trong bản build Production | 🔴 ERROR | [`12-observability-and-telemetry.md`](./12-observability-and-telemetry.md) |

### 5.7. Nhóm API Contracts & Resilience (`API-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`API-001`](./13-api-contracts-and-resilience.md#api-001-phát-triển-contract-first-từ-openapi) | Phát triển Contract-First đồng bộ TypeScript DTO từ OpenAPI | 🔴 ERROR | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-002`](./13-api-contracts-and-resilience.md#api-002-chuẩn-hóa-schema-lỗi-theo-rfc-7807) | Chuẩn hóa schema phản hồi lỗi API theo chuẩn RFC 7807 / RFC 9457 | 🔴 ERROR | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-003`](./13-api-contracts-and-resilience.md#api-003-kỷ-luật-hủy-request-bắt-buộc-abortcontroller) | Tiếp nhận và chuyển tiếp `signal: AbortSignal` trong API services | 🔴 ERROR | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-004`](./13-api-contracts-and-resilience.md#api-004-thử-lại-thích-ứng-exponential-backoff-with-jitter) | Thử lại thích ứng với Exponential Backoff và Full Jitter | 🟡 WARN | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-005`](./13-api-contracts-and-resilience.md#api-005-giám-sát-kết-nối-mạng-usenetworkstatus) | Giám sát kết nối mạng (`useNetworkStatus`) cảnh báo người dùng | 🟡 WARN | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-006`](./13-api-contracts-and-resilience.md#api-006-xếp-hàng-ngoại-tuyến-offline-mutations-queue) | Hàng đợi thao tác ngoại tuyến (Offline Mutations Queue) | 🟡 WARN | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-007`](./13-api-contracts-and-resilience.md#api-007-cấm-hardcode-endpoint-url-trong-components) | Cấm hardcode endpoint URL trong components (qua Service Layer) | 🔴 ERROR | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-008`](./13-api-contracts-and-resilience.md#api-008-xác-thực-schema-dữ-liệu-phản-hồi-tại-tầng-service) | Xác thực dữ liệu phản hồi API bằng Zod schema tại Service | 🟡 WARN | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-009`](./13-api-contracts-and-resilience.md#api-009-chiến-lược-đồng-bộ-cache-control--staletime) | Phân tầng cấu hình `staleTime` theo đặc thù dữ liệu nghiệp vụ | 🟡 WARN | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |
| [`API-010`](./13-api-contracts-and-resilience.md#api-010-chuẩn-hóa-mock-service-worker-msw-20) | Chuẩn hóa Mock Service Worker (MSW 2.0) chặn ở tầng mạng | 🔴 ERROR | [`13-api-contracts-and-resilience.md`](./13-api-contracts-and-resilience.md) |

### 5.8. Nhóm Internationalization & Localization (`I18N-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`I18N-001`](./14-internationalization-and-localization.md#i18n-001-nguyên-tắc-zero-hardcoded-strings) | Cấm văn bản tự nhiên thô trong JSX (100% qua `t()`) | 🔴 ERROR | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| [`I18N-002`](./14-internationalization-and-localization.md#i18n-002-cấu-trúc-khóa-dịch-thuật-phân-cấp-4-tầng) | Cấu trúc khóa dịch phân cấp 4 tầng `[feature].[screen].[sec].[elem]` | 🟡 WARN | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| [`I18N-003`](./14-internationalization-and-localization.md#i18n-003-bản-địa-hóa-tiền-tệ-qua-intlnumberformat) | Bản địa hóa tiền tệ qua `Intl.NumberFormat` với mã ISO chuẩn | 🔴 ERROR | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| [`I18N-004`](./14-internationalization-and-localization.md#i18n-004-bản-địa-hóa-ngày-giờ-múi-giờ-an-toàn) | Bản địa hóa ngày giờ qua `Intl.DateTimeFormat` xác định timezone | 🔴 ERROR | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| [`I18N-005`](./14-internationalization-and-localization.md#i18n-005-bố-cục-đảo-chiều-đa-hướng-css-logical-properties) | Bố cục đa hướng tương thích RTL bằng CSS Logical Properties | 🟡 WARN | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| [`I18N-006`](./14-internationalization-and-localization.md#i18n-006-nạp-động-namespace-ngôn-ngữ-lazy-namespaces) | Tách từ điển theo module và nạp động on-demand khi routing | 🟡 WARN | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| [`I18N-007`](./14-internationalization-and-localization.md#i18n-007-xử-lý-số-nhiều--nội-suy-biến-an-toàn) | Quy chuẩn Pluralization (`_zero`, `_one`, `_other`) & nội suy biến | 🟡 WARN | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |
| [`I18N-008`](./14-internationalization-and-localization.md#i18n-008-dự-phòng-khóa-dịch--typescript-strict-typing) | Chuỗi fallback đa tầng và type-safe autocomplete cho khóa dịch | 🟡 WARN | [`14-internationalization-and-localization.md`](./14-internationalization-and-localization.md) |

### 5.9. Nhóm DevOps Frontend & Release Engineering (`OPS-*`)
| Mã Quy Chuẩn | Tên Ngắn & Trọng Tâm | Mức Độ | Tài Liệu SSOT |
| :---: | :--- | :---: | :--- |
| [`OPS-001`](./15-release-engineering-and-devops.md#ops-001-xác-thực-biến-môi-trường-chặt-chẽ-với-zod-fail-fast-env-schema) | Xác thực biến môi trường chặt chẽ bằng Zod (Fail-Fast Env) | 🔴 ERROR | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-002`](./15-release-engineering-and-devops.md#ops-002-đóng-gói-docker-spa-đa-tầng-tiêu-chuẩn-multi-stage-build) | Đóng gói Docker SPA đa tầng (Node Builder + Nginx Runner $\le 35\text{MB}$) | 🔴 ERROR | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-003`](./15-release-engineering-and-devops.md#ops-003-cấu-hình-nginx-spa-fallback-routing--nén-gzip) | Cấu hình Nginx `try_files` SPA routing fallback và nén Gzip | 🔴 ERROR | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-004`](./15-release-engineering-and-devops.md#ops-004-chiến-lược-vô-hiệu-hóa-bộ-đệm-phân-tầng-cache-busting-matrix) | Phân tầng Cache-Busting (`index.html`: `no-cache`, `assets`: `1 year`) | 🔴 ERROR | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-005`](./15-release-engineering-and-devops.md#ops-005-thiết-lập-security-headers-bảo-vệ-ứng-dụng) | Trả về đầy đủ Security Headers bảo vệ ứng dụng (`nosniff`, `SAMEORIGIN`) | 🔴 ERROR | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-006`](./15-release-engineering-and-devops.md#ops-006-quản-trị-cờ-tính-năng-linh-hoạt-feature-flags) | Quản trị Feature Flags tập trung hỗ trợ override qua URL query | 🟡 WARN | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-007`](./15-release-engineering-and-devops.md#ops-007-đánh-phiên-bản-ngữ-nghĩa-semver--commitlint) | Đánh phiên bản SemVer 2.0 và kiểm soát Conventional Commits | 🟡 WARN | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-008`](./15-release-engineering-and-devops.md#ops-008-điểm-kiểm-tra-sức-khỏe-vận-hành-healthcheck) | Điểm kiểm tra sức khỏe máy chủ web Nginx (`/healthz` HTTP 200) | 🟡 WARN | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-009`](./15-release-engineering-and-devops.md#ops-009-tách-biệt-cấu-hình-thời-gian-chạy-runtime-config) | Tiêm cấu hình runtime `window.__RUNTIME_CONFIG__` không cần rebuild | 🟡 WARN | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |
| [`OPS-010`](./15-release-engineering-and-devops.md#ops-010-chốt-chặn-kiểm-toán-phụ-thuộc--bundle-size-ci) | Chốt chặn kiểm toán lỗ hổng `npm audit` và giới hạn bundle size trong CI | 🔴 ERROR | [`15-release-engineering-and-devops.md`](./15-release-engineering-and-devops.md) |

---

## 6. Các Lệnh CLI Hàng Ngày Cho Kỹ Sư

```bash
# 1. Khởi động môi trường phát triển cục bộ
npm run dev

# 2. Kiểm tra an toàn kiểu tĩnh (TypeScript strict check)
npm run type-check

# 3. Kiểm toán tuân thủ quy chuẩn nghiêm ngặt (chặn hồi quy baseline)
npm run audit:strict

# 4. Chạy toàn bộ bộ kiểm thử tự động Vitest
npm test

# 5. Kiểm tra tính toàn vẹn và không gãy liên kết tài liệu
node client/scripts/verify-docs-integrity.mjs
```
