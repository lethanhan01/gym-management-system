# KẾ HOẠCH TRIỂN KHAI KỸ THUẬT SIÊU CHI TIẾT PHASE 4.3
## TRIỆT TIÊU 100% LỖI CẤP ERROR TRÊN TOÀN BỘ 8 FILES (AUTH, HOME, PUBLIC, LIFF)

> **Mã kế hoạch:** `ROGYM-PLAN-BATCH-4-PHASE-4-3-EXHAUSTIVE`  
> **Dự án:** RoGym Management System — Frontend `client/`  
> **Phiên bản:** `2.0.0-ENTERPRISE-ZERO-DEBT` (Đã đồng thuận kỹ thuật qua phỏng vấn `/grill-me`)  
> **Tài liệu tham chiếu:**  
> - [batch_4_implementation_plan.md](file:///c:/Users/An/.gemini/antigravity-ide/brain/20ae4a45-dda1-43ff-870e-37b5d9e008fe/batch_4_implementation_plan.md)  
> - [docs/VI/batch-4-implementation-progress.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/batch-4-implementation-progress.md)  
> - [SKILL: rogym-frontend-conventions](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/.agents/skills/rogym-frontend-conventions/SKILL.md)  
> **Mục tiêu cuối cùng:** Triệt tiêu hoàn toàn **19 lỗi vi phạm cấp ERROR**, đưa tổng lỗi codebase từ **303 xuống chính xác 284 ERRORS**, không gây bất kỳ hồi quy giao diện (Zero Visual Regression) hay lỗi chức năng (Zero Auth/OAuth Breakdown).  
> **Nguyên tắc thực thi:** **Làm chậm, chắc chắn từng bước, tối đa hiệu quả và hạn chế tối đa rủi ro**. Chia thành 4 Sub-Phases nhỏ tuần tự (A -> B -> C -> D -> E), sau mỗi Sub-Phase chạy test tự động, báo cáo kết quả và **DỪNG LẠI ĐỢI USER DUYỆT**. Toàn bộ Phase 4.3 chỉ tạo **1 commit Git duy nhất** sau khi User chính thức nghiệm thu Checkpoint Gate 4.3.

---

## 1. BẢNG ĐỐI CHIẾU 19 VI PHẠM CẤP ERROR (FAILURE MANIFEST)

| STT | File đường dẫn | Dòng | Rule ID | Chi tiết vi phạm hiện tại | Giải pháp khắc phục chuẩn |
| :---: | :--- | :---: | :--- | :--- | :--- |
| 1 | `src/pages/auth/_authui.tsx` | 85 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<button>` trần trong `TextLink` | Thay bằng `<Button type="button" variant="text">` |
| 2 | `src/pages/auth/_authui.tsx` | 112 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<button>` trần trong `MutedLink` | Thay bằng `<Button type="button" variant="text-muted">` |
| 3 | `src/pages/auth/_authui.tsx` | 152 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<button>` trần trong `PasswordField` eye toggle | Thay bằng `<Button type="button" variant="plain">` kèm `aria-label` |
| 4 | `src/pages/auth/_authui.tsx` | 202 | `NO_RAW_COLORS_IN_JSX` | `placeholder:text-[rgba(255,255,255,0.2)]` trong `Field` input | Xóa khỏi JSX, khai báo rule CSS 8-digit HEX trong `auth.css` (`#ffffff33`) |
| 5 | `src/pages/auth/ForgotPasswordPage.tsx` | 29 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<form>` trần | Thay bằng `<Form onSubmit={handleSubmit} noValidate>` |
| 6 | `src/pages/auth/ForgotPasswordPage.tsx` | 30 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<button>` trần quay lại Login | Thay bằng `<ButtonLink to="/login" variant="text-muted">` |
| 7 | `src/pages/auth/LoginPage.tsx` | 144 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<form>` trần | Thay bằng `<Form onSubmit={handleSubmit} noValidate>` |
| 8 | `src/pages/auth/LoginPage.tsx` | 187 | `NO_RAW_COLORS_IN_JSX` | `bg-[#080e0b]` trên chip phân cách 'Hoặc' | Thay bằng class `.rogym-login-divider-chip` trong `auth.css` |
| 9 | `src/pages/auth/LoginPage.tsx` | 195 | `NO_RAW_COLORS_IN_JSX` | `bg-[#06C755] hover:bg-[#05B84F]` trên nút LINE Login | Chuyển màu sang class `.rogym-btn-line-login` trong `auth.css` |
| 10 | `src/pages/auth/NewPasswordPage.tsx` | 34 | `NO_RAW_COLORS_IN_JSX` | Thuộc tính `stroke="#06c384"` trên SVG icon thành công | Thay bằng class CSS `stroke-primary` |
| 11 | `src/pages/auth/NewPasswordPage.tsx` | 35 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<form>` trần | Thay bằng `<Form onSubmit={handleSubmit} noValidate>` |
| 12 | `src/pages/auth/ResetPasswordPage.tsx` | 50 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<form>` trần | Thay bằng `<Form onSubmit={handleSubmit} noValidate>` |
| 13 | `src/pages/home/ContactPage.tsx` | 54 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<form>` trần | Thay bằng `<Form onSubmit={handleSubmit} noValidate>` |
| 14 | `src/pages/home/HomePage.tsx` | 125 | `NO_RAW_COLORS_IN_JSX` | Thuộc tính `color="#fff"` trên `<ChevronDown>` | Thay bằng class Tailwind `className="text-white"` |
| 15 | `src/pages/home/HomePage.tsx` | 508 | `NO_RAW_COLORS_IN_JSX` | Thuộc tính `color="#fff"` trên `<Dumbbell>` | Thay bằng class Tailwind `className="text-white"` |
| 16 | `src/pages/home/HomePage.tsx` | 535 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<a href="#">` trần tại footer columns | Thay bằng `<ButtonAnchor href="#" variant="text-muted">` |
| 17 | `src/pages/liff/LiffEntryPage.tsx` | 129 | `NO_RAW_COLORS_IN_JSX` | `bg-[#080e0b]` trên container toàn trang | Thay bằng semantic token `bg-background` |
| 18 | `src/pages/liff/LiffEntryPage.tsx` | 134 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<button>` trần retry | Thay bằng `<Button type="button" variant="primary">` |
| 19 | `src/pages/liff/LiffEntryPage.tsx` | 140 | `NO_RAW_INTERACTIVE_ELEMENTS` | Thẻ `<a href="/login">` trần | Thay bằng `<ButtonLink to="/login" variant="secondary">` |

---

## 2. PHÂN TÍCH RỦI RO KỸ THUẬT & GIẢI PHÁP CHỐNG HỒI QUY (ZERO REGRESSION)

### 2.1 Nguy cơ rò rỉ CSS Sweep Gradient & Underline trên PasswordField toggle
- **Vấn đề tiềm ẩn:** Trong `src/components/ui/button-utils.ts`, nếu gán `variant="icon"` cho nút ẩn/hiện mật khẩu, nút sẽ nhận các class `.rogym-btn .rogym-btn--icon .rogym-btn--elevated`. Class này tự động thêm nền tối (`background`), bo viền (`border`), đổ bóng và hiệu ứng quét sáng (`sweep gradient`), làm phá vỡ hoàn toàn layout nội tuyến của ô nhập mật khẩu.
- **Giải pháp dứt điểm:** Áp dụng `variant="plain"` đã được thiết kế tại Phase 4.2:
  ```tsx
  <Button
    type="button"
    variant="plain"
    onClick={() => setShow((s) => !s)}
    className="rogym-sx-4baf3f03"
    aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
  >
    {show ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
  </Button>
  ```
  `variant="plain"` trả về `bg-transparent p-0 border-0 outline-none cursor-pointer` và tự động gắn `data-no-sweep=""`, bảo toàn 100% giao diện nút trong suốt nguyên thủy của `rogym-sx-4baf3f03`.

### 2.2 Nguy cơ hỏng submit Form & Phím Enter
- **Vấn đề tiềm ẩn:** Thẻ `<Form>` primitive có tính năng chặn Enter submit ngầm trên một số trường input nếu cấu hình sai `preventEnterSubmit`.
- **Giải pháp dứt điểm:** Giữ nguyên mặc định `preventEnterSubmit={false}` (tuân thủ hành vi submit HTML form tiêu chuẩn) và `noValidate={true}` (để React state & form handler tự quản lý thông báo lỗi). Sự kiện `onSubmit={handleSubmit}` sẽ hoạt động 100% tương thích với handler cũ.

### 2.3 Bảo toàn nhận diện thương hiệu LINE OAuth
- **Vấn đề tiềm ẩn:** Quy chuẩn RoGym cấm tuyệt đối mã màu thô trong JSX (như `#06C755` và `#05B84F`). Nếu đổi sang Tailwind token chung như `bg-primary` thì sẽ làm mất màu xanh thương hiệu đặc trưng của LINE.
- **Giải pháp dứt điểm:** Giữ nguyên 100% màu thương hiệu chuẩn bằng cách tạo class CSS riêng trong `src/styles/components/auth.css` sử dụng mã HEX 6-digit chuẩn:
  ```css
  .rogym-btn-line-login {
    background: #06c755;
    color: #ffffff;
  }
  .rogym-btn-line-login:hover {
    background: #05b84f;
  }
  ```
  JSX chỉ sử dụng `className="rogym-btn-line-login h-[52px]"`, vừa bảo toàn 100% màu thương hiệu LINE, vừa tuân thủ 100% quy chuẩn HEX CSS và 0 error JSX.

---

## 3. THIẾT KẾ CHI TIẾT TỪNG SUB-PHASE KÈM MÃ NGUỒN BEFORE / AFTER

---

### Task 0: Cài đặt Kiểm Thẩm Tra Tự Động Gate 4.3 (`verifyStep4_3`)

#### [MODIFY] `client/scripts/verify-batch-4.mjs`

**Vị trí thay đổi:** Sau hàm `verifyStep4_2()`, thay thế stub của 4.3 bằng hàm thực thi đầy đủ.

```javascript
// -------------------------------------------------------------
// STEP 4.3: TRIỆT TIÊU 19 ERRORS AUTH, HOME, PUBLIC, LIFF (8 FILES)
// -------------------------------------------------------------
const PHASE_4_3_FILES = [
  'src/pages/auth/ForgotPasswordPage.tsx',
  'src/pages/auth/LoginPage.tsx',
  'src/pages/auth/NewPasswordPage.tsx',
  'src/pages/auth/ResetPasswordPage.tsx',
  'src/pages/auth/_authui.tsx',
  'src/pages/home/ContactPage.tsx',
  'src/pages/home/HomePage.tsx',
  'src/pages/liff/LiffEntryPage.tsx',
]

function verifyStep4_3() {
  console.log('\n[PHASE 4.3] Đang kiểm tra 19 ERRORS Auth, Home, Public, LIFF (8 files)...')

  try {
    const auditOutput = execSync('node scripts/audit-conventions.mjs --format=json', {
      cwd: clientRoot,
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
    })
    const auditData = JSON.parse(auditOutput)

    // 1. Kiểm tra 8 files sạch 100% ERROR
    let fileErrorsCount = 0
    for (const relFile of PHASE_4_3_FILES) {
      const errs = (auditData.violations || []).filter(
        (v) => v.severity === 'ERROR' && v.file === relFile
      )
      if (errs.length === 0) {
        addResult(`Errors: ${path.basename(relFile)}`, '4.3', 'PASS', '0 errors')
      } else {
        fileErrorsCount += errs.length
        addResult(
          `Errors: ${path.basename(relFile)}`,
          '4.3',
          'FAIL',
          `Còn sót ${errs.length} errors: ${errs.map((e) => e.ruleId).join(', ')}`
        )
      }
    }

    // 2. Kiểm tra tổng số lỗi ERROR toàn dự án giảm về 284
    const totalErrorsInCodebase = (auditData.violations || []).filter(
      (v) => v.severity === 'ERROR'
    ).length
    if (totalErrorsInCodebase === 284 && fileErrorsCount === 0) {
      addResult(
        'Codebase Errors Reduction',
        '4.3',
        'PASS',
        `Chính xác 284 errors (giảm đúng 19 errors từ 303)`
      )
    } else {
      addResult(
        'Codebase Errors Reduction',
        '4.3',
        'FAIL',
        `Kỳ vọng 284 errors nhưng hiện tại là ${totalErrorsInCodebase} errors`
      )
    }

    // 3. Kiểm tra TypeScript strict
    try {
      execSync('npx tsc --noEmit', { cwd: clientRoot, stdio: 'pipe' })
      addResult('TypeScript Type Check', '4.3', 'PASS', '0 errors')
    } catch (tscErr) {
      addResult('TypeScript Type Check', '4.3', 'FAIL', 'TypeScript type-check thất bại')
    }
  } catch (err) {
    addResult('Audit Engine Execution', '4.3', 'FAIL', `Lỗi khi chạy audit: ${err.message}`)
  }
}
```

Và thay thế dòng điều phối:
```javascript
// Trước:
if (stepArg === '4.3' || isAll) verifyStepStub('4.3', 'Triệt tiêu 19 errors Auth/Home/Public/Liff')

// Sau:
if (stepArg === '4.3' || isAll) verifyStep4_3()
```

---

### Sub-Phase 4.3.A: Shared Auth UI & Test Suites (`_authui.tsx`, `auth.css`, `_authui.test.tsx`)

#### 1. [MODIFY] `client/src/styles/components/auth.css`

Bổ sung 3 rules CSS chuẩn 100% HEX vào `@layer components`:

```css
  /* Placeholder field input chuẩn HEX (8-digit) */
  .rogym-auth-field__input::placeholder {
    color: #ffffff33;
  }

  /* Chip phân cách 'Hoặc' trang đăng nhập (HEX 6-digit) */
  .rogym-login-divider-chip {
    background: #080e0b;
  }

  /* Nút thương hiệu LINE Login (HEX 6-digit) */
  .rogym-btn-line-login {
    background: #06c755;
    color: #ffffff;
  }
  .rogym-btn-line-login:hover {
    background: #05b84f;
  }
```

#### 2. [MODIFY] `client/src/pages/auth/_authui.tsx`

**Import:**
```tsx
import { Button, ButtonLink } from '@/components/ui/Button'
```

**Khối 1: `TextLink` (Dòng 77-89)**
```diff
 export function TextLink({
   children,
   onClick,
   to,
 }: Readonly<{
   children: React.ReactNode
   onClick?: () => void
   to?: string
 }>) {
   if (to) {
     return (
-      <Link to={to} className="rogym-auth-text-link rogym-text-link">
-        {children}
-      </Link>
+      <ButtonLink to={to} variant="text" className="rogym-auth-text-link">
+        {children}
+      </ButtonLink>
     )
   }
   return (
-    <button type="button" onClick={onClick} className="rogym-auth-text-link rogym-text-link">
-      {children}
-    </button>
+    <Button type="button" variant="text" onClick={onClick} className="rogym-auth-text-link">
+      {children}
+    </Button>
   )
 }
```

**Khối 2: `MutedLink` (Dòng 101-120)**
```diff
 export function MutedLink({
   children,
   onClick,
   to,
 }: Readonly<{
   children: React.ReactNode
   onClick?: () => void
   to?: string
 }>) {
   if (to) {
     return (
-      <Link
-        to={to}
-        className="rogym-auth-text-link is-muted rogym-text-link rogym-text-link--muted"
-      >
-        {children}
-      </Link>
+      <ButtonLink
+        to={to}
+        variant="text-muted"
+        className="rogym-auth-text-link is-muted"
+      >
+        {children}
+      </ButtonLink>
     )
   }
   return (
-    <button
-      type="button"
-      onClick={onClick}
-      className="rogym-auth-text-link is-muted rogym-text-link rogym-text-link--muted"
-    >
-      {children}
-    </button>
+    <Button
+      type="button"
+      variant="text-muted"
+      onClick={onClick}
+      className="rogym-auth-text-link is-muted"
+    >
+      {children}
+    </Button>
   )
 }
```

**Khối 3: `PasswordField` (Dòng 151-155)**
```diff
       right={
-        <button type="button" onClick={() => setShow((s) => !s)} className="rogym-sx-4baf3f03">
-          {show ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
-        </button>
+        <Button
+          type="button"
+          variant="plain"
+          onClick={() => setShow((s) => !s)}
+          className="rogym-sx-4baf3f03"
+          aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
+        >
+          {show ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
+        </Button>
       }
```

**Khối 4: `Field` (Dòng 202-205)**
```diff
         <input
           id={id}
           type={type}
           placeholder={placeholder}
           value={value}
           onChange={(e) => onChange(e.target.value)}
           autoComplete={autoComplete}
           name={name}
-          className={`rogym-auth-field__input w-full rounded-xl py-3 text-sm outline-none transition-all duration-200 placeholder:text-[rgba(255,255,255,0.2)] ${
+          className={`rogym-auth-field__input w-full rounded-xl py-3 text-sm outline-none transition-all duration-200 ${
             Icon ? 'has-icon' : ''
           } ${right ? 'has-action' : ''}`}
         />
```

#### 3. [NEW] `client/src/pages/auth/_authui.test.tsx`

Tạo mới bộ test bao phủ toàn diện các UI primitives dùng chung của auth:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { TextLink, MutedLink, PasswordField } from './_authui'

describe('_authui primitives', () => {
  it('TextLink với onClick render vai trò button và kích hoạt callback khi bấm', async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()
    render(<TextLink onClick={handleClick}>Bấm vào đây</TextLink>)

    const button = screen.getByRole('button', { name: 'Bấm vào đây' })
    expect(button).toBeInTheDocument()
    await user.click(button)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('TextLink với to render vai trò link và trỏ đúng href', () => {
    render(
      <MemoryRouter>
        <TextLink to="/login">Đăng nhập</TextLink>
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: 'Đăng nhập' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/login')
  })

  it('MutedLink với to render vai trò link với class is-muted', () => {
    render(
      <MemoryRouter>
        <MutedLink to="/forgot-password">Quên mật khẩu?</MutedLink>
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: 'Quên mật khẩu?' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/forgot-password')
  })

  it('PasswordField hiển thị nút toggle plain và chuyển đổi type giữa password và text', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(
      <PasswordField
        label="Mật khẩu"
        value="secret123"
        onChange={handleChange}
      />
    )

    const input = screen.getByLabelText('Mật khẩu') as HTMLInputElement
    expect(input.type).toBe('password')

    const toggleButton = screen.getByRole('button', { name: 'Hiện mật khẩu' })
    expect(toggleButton).toBeInTheDocument()

    // Bấm hiện mật khẩu
    await user.click(toggleButton)
    expect(input.type).toBe('text')
    expect(screen.getByRole('button', { name: 'Ẩn mật khẩu' })).toBeInTheDocument()

    // Bấm ẩn mật khẩu
    await user.click(screen.getByRole('button', { name: 'Ẩn mật khẩu' }))
    expect(input.type).toBe('password')
  })
})
```

> **🛑 CHECKPOINT GATE 4.3.A:**
> 1. Chạy lệnh: `npx vitest run src/pages/auth/_authui.test.tsx` (Kỳ vọng: 4/4 tests PASS).
> 2. Chạy lệnh: `node client/scripts/audit-conventions.mjs --format=json` (Kỳ vọng: `_authui.tsx` sạch hoàn toàn **0 ERRORS**).
> 3. Chạy lệnh: `npx tsc --noEmit` (Kỳ vọng: 0 errors).
> 4. **DỪNG LẠI, báo cáo kết quả và ĐỢI USER DUYỆT trước khi sang Sub-Phase 4.3.B.**

---

### Sub-Phase 4.3.B: 4 Trang Xác Thực (`ForgotPassword`, `Login`, `NewPassword`, `ResetPassword`)

#### 1. [MODIFY] `client/src/pages/auth/ForgotPasswordPage.tsx`

**Import:**
```tsx
import { Form } from "@/components/ui/Form";
import { ButtonLink } from "@/components/ui/Button";
```

**Mã nguồn Dòng 28-35:**
```diff
-  return <form onSubmit={handleSubmit} className="flex flex-col gap-5">
-    <button type="button" onClick={() => navigate("/login")} className="rogym-text-link rogym-text-link--muted rogym-sx-26e7fe5a"><ArrowLeft size={14} strokeWidth={2} /><span>{t("forgotPassword.backToLogin")}</span></button>
+  return <Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
+    <ButtonLink to="/login" variant="text-muted" className="rogym-sx-26e7fe5a inline-flex items-center gap-1">
+      <ArrowLeft size={14} strokeWidth={2} />
+      <span>{t("forgotPassword.backToLogin")}</span>
+    </ButtonLink>
     <div className="text-center my-2"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 rogym-sx-cd8c4f95"><Mail size={24} color={T} strokeWidth={1.5} /></div><h1 className="rogym-sx-28816d54">{t("forgotPassword.title")}</h1><p className="rogym-sx-a29e4e5b">{t("forgotPassword.subtitle")}</p></div>
     <Field label={t("forgotPassword.email")} type="email" placeholder={t("forgotPassword.emailPlaceholder")} value={email} onChange={setEmail} icon={Mail} />
     {error && <ErrorMsg message={error} />}<BtnPrimary type="submit" disabled={loading}>{loading ? t("forgotPassword.submitting") : t("forgotPassword.submit")}</BtnPrimary>
-  </form>;
+  </Form>;
```

#### 2. [MODIFY] `client/src/pages/auth/LoginPage.tsx`

**Import:**
```tsx
import { Form } from '@/components/ui/Form'
```

**Mã nguồn Dòng 143-145 (Form):**
```diff
   return (
     <AuthShell>
-        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
+        <Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
```

**Mã nguồn Dòng 186-197 (Divider & LINE Button):**
```diff
             <div className="relative flex justify-center text-xs">
-              <span className="bg-[#080e0b] px-2 text-on-surface-variant">{t('login.or')}</span>
+              <span className="rogym-login-divider-chip px-2 text-on-surface-variant">{t('login.or')}</span>
             </div>
           </div>

           <BtnPrimary 
           type="button" 
           onClick={handleLineLogin} 
           disabled={lineLoading || loading}
-          className="bg-[#06C755] text-white hover:bg-[#05B84F] h-[52px]"
+          className="rogym-btn-line-login h-[52px]"
           >
```

**Mã nguồn Dòng 213 (Đóng Form):**
```diff
-        </form>
+        </Form>
```

#### 3. [MODIFY] `client/src/pages/auth/NewPasswordPage.tsx`

**Import:**
```tsx
import { Form } from "@/components/ui/Form";
```

**Mã nguồn Dòng 34-36:**
```diff
-  if (done) return <AuthShell><div className="flex flex-col gap-5 items-center text-center"><div className="w-16 h-16 rounded-2xl flex items-center justify-center rogym-sx-b1711891"><svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#06c384" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div><div><h1 className="rogym-sx-28816d54">{t("resetPassword.successTitle")}</h1><p className="rogym-sx-2a7c513c">{t("resetPassword.successBody")}</p></div><BtnPrimary onClick={() => navigate("/login")}>{t("resetPassword.loginNow")}</BtnPrimary></div></AuthShell>;
-  return <AuthShell backTo="/forgot-password" backLabel={t("resetPassword.backLabel")}><form onSubmit={handleSubmit} className="flex flex-col gap-5"><div className="text-center mb-1"><h1 className="rogym-sx-4d6285f7">{t("resetPassword.newPasswordTitle")}</h1><p className="rogym-sx-0a664e64">{t("resetPassword.newPasswordSubtitle")}</p></div><PasswordField label={t("resetPassword.newPassword")} placeholder={t("resetPassword.newPasswordPlaceholder")} value={newPass} onChange={setNewPass} icon={Lock} /><PasswordField label={t("resetPassword.confirmPassword")} value={confirm} onChange={setConfirm} icon={Lock} />{error && <ErrorMsg message={error} />}{expired ? <TextLink onClick={() => navigate("/forgot-password", { replace: true })}>{t("resetPassword.startOver")}</TextLink> : <BtnPrimary type="submit" disabled={loading}>{loading ? t("resetPassword.submitting") : t("resetPassword.submit")}</BtnPrimary>}</form></AuthShell>;
+  if (done) return <AuthShell><div className="flex flex-col gap-5 items-center text-center"><div className="w-16 h-16 rounded-2xl flex items-center justify-center rogym-sx-b1711891"><svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" className="stroke-primary" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div><div><h1 className="rogym-sx-28816d54">{t("resetPassword.successTitle")}</h1><p className="rogym-sx-2a7c513c">{t("resetPassword.successBody")}</p></div><BtnPrimary onClick={() => navigate("/login")}>{t("resetPassword.loginNow")}</BtnPrimary></div></AuthShell>;
+  return <AuthShell backTo="/forgot-password" backLabel={t("resetPassword.backLabel")}><Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5"><div className="text-center mb-1"><h1 className="rogym-sx-4d6285f7">{t("resetPassword.newPasswordTitle")}</h1><p className="rogym-sx-0a664e64">{t("resetPassword.newPasswordSubtitle")}</p></div><PasswordField label={t("resetPassword.newPassword")} placeholder={t("resetPassword.newPasswordPlaceholder")} value={newPass} onChange={setNewPass} icon={Lock} /><PasswordField label={t("resetPassword.confirmPassword")} value={confirm} onChange={setConfirm} icon={Lock} />{error && <ErrorMsg message={error} />}{expired ? <TextLink onClick={() => navigate("/forgot-password", { replace: true })}>{t("resetPassword.startOver")}</TextLink> : <BtnPrimary type="submit" disabled={loading}>{loading ? t("resetPassword.submitting") : t("resetPassword.submit")}</BtnPrimary>}</Form></AuthShell>;
```

#### 4. [MODIFY] `client/src/pages/auth/ResetPasswordPage.tsx`

**Import:**
```tsx
import { Form } from "@/components/ui/Form";
```

**Mã nguồn Dòng 50 & 56:**
```diff
-  return <AuthShell backTo="/forgot-password" backLabel={t("resetPassword.backLabel")}><form onSubmit={handleSubmit} className="flex flex-col gap-6">
+  return <AuthShell backTo="/forgot-password" backLabel={t("resetPassword.backLabel")}><Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
     <div className="flex flex-col items-center text-center gap-3"><div className="w-14 h-14 rounded-2xl flex items-center justify-center rogym-sx-cd8c4f95"><Mail size={24} className="rogym-text-accent" strokeWidth={1.5} /></div><div><h1 className="rogym-sx-4d6285f7">{t("resetPassword.title")}</h1><p className="rogym-sx-a29e4e5b">{t("resetPassword.subtitle")}</p><p className="rogym-verify-email">{email}</p></div></div>
     <OtpInput value={digits} onChange={setDigits} />
     {error && <ErrorMsg message={error} />}
     <BtnPrimary type="submit" disabled={!isFull || loading}>{loading ? t("resetPassword.verifying") : t("resetPassword.verifyOtp")}</BtnPrimary>
     <div className="flex items-center justify-center gap-1.5"><span className="rogym-sx-a3c9452a">{t("resetPassword.noCode")} </span><ResendOtpButton onResend={handleResend} /></div>
-  </form></AuthShell>;
+  </Form></AuthShell>;
```

> **🛑 CHECKPOINT GATE 4.3.B:**
> 1. Chạy lệnh: `npx vitest run src/pages/auth` (Kỳ vọng: toàn bộ tests trong thư mục auth, bao gồm `LoginPage.subscription.test.tsx` và `_authui.test.tsx` đều PASS 100%).
> 2. Quét audit: Cả 4 files `ForgotPasswordPage.tsx`, `LoginPage.tsx`, `NewPasswordPage.tsx`, `ResetPasswordPage.tsx` đạt **0 ERRORS**.
> 3. Chạy lệnh: `npx tsc --noEmit` (Kỳ vọng: 0 errors).
> 4. **DỪNG LẠI, báo cáo kết quả và ĐỢI USER DUYỆT trước khi sang Sub-Phase 4.3.C.**

---

### Sub-Phase 4.3.C: 2 Trang Công Khai (`ContactPage`, `HomePage`)

#### 1. [MODIFY] `client/src/pages/home/ContactPage.tsx`

**Import:**
```tsx
import { Form } from '@/components/ui/Form'
```

**Mã nguồn Dòng 54 & 95:**
```diff
           <Card
             variant="glass"
             padding="lg"
             className="rounded-[40px] border border-white/10 bg-white/5"
           >
-            <form onSubmit={handleSubmit} className="space-y-5">
+            <Form onSubmit={handleSubmit} noValidate className="space-y-5">
               <FormField label={t('contact.name')} htmlFor="contact-name" required>
...
-            </form>
+            </Form>
           </Card>
```

#### 2. [MODIFY] `client/src/pages/home/HomePage.tsx`

**Import:**
```tsx
import { ButtonAnchor } from '@/components/ui/Button'
```

**Mã nguồn Dòng 124-126 (Hero ChevronDown):**
```diff
       <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 rogym-sx-448054ab">
         <span className="rogym-sx-a3416a9a">{t('hero.scrollDown')}</span>
-        <ChevronDown size={16} color="#fff" />
+        <ChevronDown size={16} className="text-white" />
       </div>
```

**Mã nguồn Dòng 507-509 (Footer Dumbbell):**
```diff
             <div className="flex items-center gap-2.5 mb-5">
               <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 rogym-sx-1c639e32">
-                <Dumbbell size={16} color="#fff" strokeWidth={2.2} />
+                <Dumbbell size={16} className="text-white" strokeWidth={2.2} />
               </div>
               <span className="rogym-sx-7722cdfa">ROGYM</span>
             </div>
```

**Mã nguồn Dòng 534-543 (Footer Links):**
```diff
               <div className="flex flex-col gap-3">
                 {links.map((link) => (
-                  <a
-                    key={link}
-                    href="#"
-                    className="rogym-text-link rogym-text-link--muted text-sm rogym-sx-8b0393ce"
-                  >
-                    {link}
-                  </a>
+                  <ButtonAnchor
+                    key={link}
+                    href="#"
+                    variant="text-muted"
+                    className="text-sm rogym-sx-8b0393ce"
+                    onClick={(e) => e.preventDefault()}
+                  >
+                    {link}
+                  </ButtonAnchor>
                 ))}
               </div>
```

> **🛑 CHECKPOINT GATE 4.3.C:**
> 1. Quét audit: Cả 2 files `ContactPage.tsx` và `HomePage.tsx` đạt **0 ERRORS**.
> 2. Chạy lệnh: `npx tsc --noEmit` (Kỳ vọng: 0 errors).
> 3. **DỪNG LẠI, báo cáo kết quả và ĐỢI USER DUYỆT trước khi sang Sub-Phase 4.3.D.**

---

### Sub-Phase 4.3.D: Màn Hình LIFF Entry (`LiffEntryPage.tsx` & `LiffEntryPage.test.tsx`)

#### 1. [MODIFY] `client/src/pages/liff/LiffEntryPage.tsx`

**Import:**
```tsx
import { Button, ButtonLink } from '@/components/ui/Button'
```

**Mã nguồn Dòng 129-144:**
```diff
       <div className="fixed top-4 right-5 z-50">
         <LanguageSwitcher />
       </div>
-      <div className="flex min-h-screen items-center justify-center bg-[#080e0b]">
+      <div className="flex min-h-screen items-center justify-center bg-background">
         {error ? (
           <div className="text-center">
             <p className="text-error mb-4">{error}</p>
             <div className="space-x-2">
-              <button
-                onClick={() => window.location.reload()}
-                className="btn-primary"
-              >
-                {t('liff.retry')}
-              </button>
-              <a href="/login" className="btn-secondary">
-                {t('liff.backToLogin')}
-              </a>
+              <Button
+                type="button"
+                variant="primary"
+                onClick={() => window.location.reload()}
+              >
                {t('liff.retry')}
-              </button>
+              </Button>
+              <ButtonLink to="/login" variant="secondary">
+                {t('liff.backToLogin')}
+              </ButtonLink>
             </div>
           </div>
         ) : (
```

#### 2. [MODIFY] `client/src/pages/liff/LiffEntryPage.test.tsx`

Bổ sung test case kiểm tra trạng thái Error State của `LiffEntryPage` (xác nhận nút Thử lại và Link về đăng nhập render đúng vai trò trợ năng APG và có thể tương tác):

```tsx
  it('hiển thị nút retry và link về đăng nhập khi xảy ra lỗi khởi tạo LIFF', async () => {
    mocks.initLiff.mockRejectedValue(new Error('LIFF initialization failed'))

    renderEntry()

    // Chờ xuất hiện thông báo lỗi và 2 controls
    expect(await screen.findByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
    const backLink = screen.getByRole('link', { name: 'Về trang đăng nhập' })
    expect(backLink).toBeInTheDocument()
    expect(backLink).toHaveAttribute('href', '/login')
  })
```

> **🛑 CHECKPOINT GATE 4.3.D:**
> 1. Chạy lệnh: `npx vitest run src/pages/liff` (Kỳ vọng: 17/17 tests PASS 100%, bao gồm test case mới).
> 2. Quét audit: `LiffEntryPage.tsx` đạt **0 ERRORS**.
> 3. Chạy lệnh: `npx tsc --noEmit` (Kỳ vọng: 0 errors).
> 4. **DỪNG LẠI, báo cáo kết quả và ĐỢI USER DUYỆT trước khi sang Sub-Phase 4.3.E.**

---

### Sub-Phase 4.3.E: Nghiệm Thu Toàn Diện Gate 4.3 & 1 Git Commit Duy Nhất

#### 1. Kiểm tra nghiệm thu tự động toàn diện

```bash
# 1. Chạy thẩm định chuyên biệt Phase 4.3
node client/scripts/verify-batch-4.mjs --step=4.3

# 2. Chạy toàn bộ test suites Vitest
npm --prefix client test

# 3. Kiểm tra TypeScript strict
npm --prefix client run type-check

# 4. Kiểm tra Vite production bundle
npm --prefix client run build
```

**Tiêu chí đầu ra bắt buộc của Terminal:**
- `verify-batch-4.mjs --step=4.3`: 10/10 tiêu chí PASS (8 files 0 errors, Codebase Errors Reduction 284 PASS, TypeScript 0 errors PASS).
- Vitest: **92/92 test files PASS 100%** (khoảng 476 tests).
- `type-check`: Exit code 0, 0 error.
- `build`: Production bundle hoàn thành thành công trong thư mục `dist/`.

#### 2. Cập nhật tài liệu tiến độ
- Cập nhật [docs/VI/batch-4-implementation-progress.md](file:///c:/Users/An/Documents/IT4549-ITSS/gym-management-system/docs/VI/batch-4-implementation-progress.md):
  - Chuyển Phase 4.3 sang `COMPLETED`.
  - Giảm `ERRORS` từ 303 xuống **284**.
  - Ghi nhận Gate 4.3: PASS 100%.
  - Cập nhật User Approval Log ở trạng thái chờ duyệt chính thức.

#### 3. Tạo 1 Git Commit duy nhất sau khi User phê duyệt
```bash
git add client/src/pages/auth/ client/src/pages/home/ client/src/pages/liff/ client/src/styles/components/auth.css client/scripts/verify-batch-4.mjs docs/VI/batch-4-implementation-progress.md docs/superpowers/plans/2026-10-12-batch-4-phase-4-3-auth-home-liff-errors.md
git commit -m "fix(batch-4): eliminate 19 errors across auth, home, and liff pages (gate 4.3)"
```

---

## 4. MA TRẬN PHÂN CÔNG & CHECKPOINT GATE SUMMARY

```mermaid
gantt
    title TIẾN ĐỘ THỰC THI 4 SUB-PHASES CỦA PHASE 4.3
    dateFormat X
    axisFormat %s

    section Task 0
    Cài đặt verifyStep4_3 in verify-batch-4.mjs :0, 1

    section Sub-Phase 4.3.A
    Sửa auth.css & _authui.tsx :1, 2
    Tạo test suite _authui.test.tsx :2, 3
    Dừng chờ duyệt Gate 4.3.A :milestone, 3, 3

    section Sub-Phase 4.3.B
    Sửa 4 Auth Pages :3, 4
    Chạy auth tests :4, 5
    Dừng chờ duyệt Gate 4.3.B :milestone, 5, 5

    section Sub-Phase 4.3.C
    Sửa ContactPage & HomePage :5, 6
    Kiểm tra audit & type-check :6, 7
    Dừng chờ duyệt Gate 4.3.C :milestone, 7, 7

    section Sub-Phase 4.3.D
    Sửa LiffEntryPage & bổ sung test :7, 8
    Chạy liff test suite :8, 9
    Dừng chờ duyệt Gate 4.3.D :milestone, 9, 9

    section Sub-Phase 4.3.E
    Nghiệm thu toàn diện Gate 4.3 :9, 10
    Cập nhật progress doc & Duyệt cuối :10, 11
    Tạo 1 Git commit duy nhất :milestone, 11, 11
```
