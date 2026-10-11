# Chuyên Đề 01: Kiến Trúc Ứng Dụng & Cấu Trúc Thư Mục

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Mục lục tài liệu](./README.md)  
> **Cơ sở tham chiếu quốc tế:**  
> - [Bulletproof React](https://github.com/alan2207/bulletproof-react) (Alan Eicker / Sandro Roth)  
> - [React.dev - Thinking in React](https://react.dev/learn/thinking-in-react)  
> - [React.dev - Code-Splitting with lazy](https://react.dev/reference/react/lazy)  
> **Phiên bản:** 7.0 (Enterprise Quality Standard — V1.2.0 Water-Tight)  
> **Số lượng quy chuẩn cốt lõi:** 19 Coding Standards (Đồng bộ toàn diện hệ thống)  
> **Áp dụng cho:** Toàn bộ mã nguồn thư mục `client/src/`  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory)

---

## MỤC LỤC
1. [Triết Lý Kiến Trúc & Bối Cảnh Hệ Thống](#1-triết-lý-kiến-trúc--bối-cảnh-hệ-thống)
2. [Cơ Sở Tham Chiếu Chuẩn Quốc Tế: Bulletproof React](#2-cơ-sở-tham-chiếu-chuẩn-quốc-tế-bulletproof-react)
3. [Bản Đồ Thư Mục Toàn Diện `client/src/`](#3-bản-đồ-thư-mục-toàn-diện-clientsrc)
4. [Ranh Giới Quyền Hạn Tuyệt Đối Giữa `layouts/`, `components/shared/` và `pages/`](#4-ranh-giới-quyền-hạn-tuyệt-đối-giữa-layouts-componentsshared-và-pages)
5. [Quy Tắc Co-location Theo Bulletproof React](#5-quy-tắc-co-location-theo-bulletproof-react)
6. [Case Study Co-location Chuyên Sâu: Màn Hình Lịch Tập Phức Tạp](#6-case-study-co-location-chuyên-sâu-màn-hình-lịch-tập-phức-tạp)
7. [Quy Tắc Thăng Cấp (Rule of Three)](#7-quy-tắc-thăng-cấp-rule-of-three)
8. [Quy Ước Đặt Tên & Nhập Khẩu (Naming & Import Disciplines)](#8-quy-ước-đặt-tên--nhập-khẩu-naming--import-disciplines)
9. [Kỷ Luật Quản Lý CSS Trong Cấu Trúc Co-location (Tailwind vs BEM)](#9-kỷ-luật-quản-lý-css-trong-cấu-trúc-co-location-tailwind-vs-bem)
10. [Component Anatomy Chuẩn Mực](#10-component-anatomy-chuẩn-mực)
11. [Phân Tích So Sánh: Anti-Pattern vs Chuẩn Mực RoGym](#11-phân-tích-so-sánh-anti-pattern-vs-chuẩn-mực-rogym)
12. [Kiểm Soát Vòng Lặp Phụ Thuộc (Circular Dependencies Guard)](#12-kiểm-soát-vòng-lặp-phụ-thuộc-circular-dependencies-guard)
13. [Tích Hợp Router & Cơ Chế Code-Splitting với React.lazy](#13-tích-hợp-router--cơ-chế-code-splitting-với-reactlazy)
14. [Bảng Checklist Định Lượng Tự Kiểm Tra Cấu Trúc Trước Khi Mở PR](#14-bảng-checklist-định-lượng-tự-kiểm-tra-cấu-trúc-trước-khi-mở-pr)
15. [Ánh Xạ Tooling Kiểm Toán CI & Static Rules](#15-ánh-xạ-tooling-kiểm-toán-ci--static-rules)

---

## 1. Triết Lý Kiến Trúc & Bối Cảnh Hệ Thống

Ứng dụng RoGym Frontend là một SPA quy mô lớn phục vụ 5 phân hệ người dùng (Admin, Owner, Staff, Trainer, Member) với hơn 30 màn hình nghiệp vụ phức tạp. Nếu cấu trúc mã nguồn chỉ phân chia theo loại file kỹ thuật thuần túy (Technical Separation of Concerns - gom toàn bộ components vào một thư mục, toàn bộ hooks vào một thư mục):
- Thư mục dùng chung sẽ nhanh chóng biến thành "bãi rác" (dumping ground) không thể quản lý.
- Khi một tính năng nghiệp vụ thay đổi hoặc bị gỡ bỏ, kỹ sư phải tìm kiếm và xóa file rải rác ở hàng chục thư mục khác nhau, dẫn đến nguy cơ sót dead-code hoặc vô tình xóa nhầm dependency của module khác (high blast radius).

Để giải quyết triệt để vấn đề này, RoGym áp dụng kiến trúc **Feature-Driven Architecture** kết hợp triết lý **Co-location** lấy cảm hứng trực tiếp từ chuẩn mực mã nguồn mở hàng đầu thế giới: **Bulletproof React**.

---

## 2. Cơ Sở Tham Chiếu Chuẩn Quốc Tế: Bulletproof React

[Bulletproof React](https://github.com/alan2207/bulletproof-react) (tác giả Alan Eicker) là một trong những kiến trúc React mở rộng được đánh giá cao nhất trong cộng đồng công nghệ doanh nghiệp. Kiến trúc này dựa trên 3 nguyên lý bất biến:

1. **Co-location (Đặt gần nhau):** Đặt mã nguồn càng gần nơi nó được tiêu thụ càng tốt. Nếu một component, hook hay type chỉ phục vụ duy nhất một trang, nó bắt buộc phải nằm bên trong thư mục của trang đó.
2. **Strict Public API (`index.ts`):** Mỗi feature đóng vai trò như một mini-package độc lập. Bên ngoài chỉ được phép import những thành phần được export công khai qua `index.ts` của feature đó. Mọi chi tiết cài đặt nội bộ đều được ẩn giấu (encapsulation).
3. **Low Coupling, High Cohesion:** Hạn chế tối đa việc các feature import chéo nhau. Nếu Feature A và Feature B cùng cần một thành phần, thành phần đó phải được thăng cấp lên tầng Shared thông qua quy trình đánh giá nghiêm ngặt.

---

## 3. Bản Đồ Thư Mục Toàn Diện `client/src/`

Dưới đây là bản đồ chi tiết 12 thư mục chức năng trong `client/src/` kèm theo ranh giới trách nhiệm và quyền hạn truy cập:

```
client/src/
├── @types/          ← Định nghĩa TypeScript toàn cục (vite-env, global declarations)
├── assets/          ← Tài nguyên tĩnh nhúng mã nguồn (SVG logos, minh họa)
├── components/      ← Thư viện UI tái sử dụng toàn hệ thống
│   ├── ui/          ← [LEAF NODES] Primitive Components (Button, Form, Card, Input...)
│   └── shared/      ← [COMPOSITES] Shared Composites & Shells (Sidebar, Header, Modal)
├── hooks/           ← Generic Utilities Hooks dùng chung (useDebounce, useMediaQuery)
├── layouts/         ← Master Layout Shells (AuthLayout, DashboardLayout, MemberLayout)
├── lib/             ← Cấu hình & wrapper thư viện thứ ba (axios, queryClient, query-keys)
├── locales/         ← Tệp từ điển đa ngôn ngữ i18n (vi, en, ja)
├── pages/           ← Màn hình nghiệp vụ tổ chức theo vai trò người dùng
│   ├── admin/       ← Phân hệ Quản trị viên
│   ├── member/      ← Phân hệ Hội viên
│   ├── owner/       ← Phân hệ Chủ phòng tập
│   ├── staff/       ← Phân hệ Nhân viên lễ tân
│   └── trainer/     ← Phân hệ Huấn luyện viên
├── services/        ← Tầng giao tiếp HTTP API tách biệt (package.service, auth.service)
├── stores/          ← Tầng Global Client State bằng Zustand (authStore, subscriptionStore)
├── styles/          ← CSS Tokens, Reset, Utilities & Stylesheets 100% HEX
└── test/            ← Cấu hình môi trường kiểm thử Vitest & Test Utilities
```

---

## 4. Ranh Giới Quyền Hạn Tuyệt Đối Giữa `layouts/`, `components/shared/` và `pages/`

Trong một ứng dụng phức tạp như RoGym, sự nhầm lẫn giữa **Layouts**, **Shared Components** và **Pages** là nguyên nhân phổ biến nhất gây ra tình trạng spaghetti code, re-render diện rộng và vi phạm tính đóng gói. Dưới đây là phân định ranh giới tuyệt đối:

```mermaid
flowchart TD
    classDef lBox fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef sBox fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef pBox fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef uiBox fill:#0f172a,stroke:#475569,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph L ["TẦNG 1: layouts/ (Master Route Shells)"]
        L1["Cung cấp khung bao ngoài: Header, Sidebar, Footer"]
        L2["Chứa thẻ chính: main role=main với Outlet"]
        L3["Hoàn toàn KHÔNG BIẾT trang nào đang nằm trong Outlet"]
    end
    L:::lBox

    subgraph S ["TẦNG 2: components/shared/ (Cross-Feature Composites)"]
        S1["Shell UI: Sidebar, Header, UserMenu"]
        S2["Route Guards: AuthGuard, RoleGuard"]
        S3["Widgets phức hợp: NotificationDropdown, Modal"]
    end
    S:::sBox

    subgraph P ["TẦNG 3: pages/ (Business Feature Containers)"]
        P1["Smart Container gắn với từng URL Route"]
        P2["Quản lý queries, mutations, URL params"]
        P3["Render sub-components nội bộ và UI Primitives"]
    end
    P:::pBox

    UI["components/ui/ (Primitives)"]:::uiBox

    L --> S
    L -. "renders via Outlet" .-> P
    P --> S
    P --> UI
    S --> UI
```

### Bảng Đối Sánh 5 Tiêu Chí Phân Định

| Tiêu chí | `layouts/` | `components/shared/` | `pages/` |
| :--- | :--- | :--- | :--- |
| **1. Mục đích tồn tại** | Định hình khung sườn không gian màn hình (Outer Frame) cho một nhóm URL routes. | Cung cấp các khối UI phức hợp hoặc bảo vệ quyền truy cập dùng chung cho nhiều tính năng. | Hiện thực hóa màn hình nghiệp vụ chuyên biệt gắn liền với một URL cụ thể. |
| **2. Quyền hạn Import** | Được import `components/shared/`, `components/ui/`, `stores/`, `hooks/`. | Được import `components/ui/`, `stores/`, `services/` (shared widget), `hooks/`. | Được import `components/ui/`, `components/shared/`, `services/`, `stores/`, và file nội bộ feature. |
| **3. Trách nhiệm Render** | Render thanh điều hướng toàn cục và vùng `<Outlet />` bên trong thẻ `<main>`. | Render các widget phức hợp (Dropdown, Modal, Guard check). | Render nội dung nghiệp vụ, bảng biểu, danh sách, form nhập liệu. |
| **4. Điều CẤM ĐOÁN** | **CẤM** import logic nghiệp vụ từ `pages/`. **CẤM** query API dữ liệu riêng của một trang. | **CẤM** import bất kỳ file nào từ `pages/` hoặc `layouts/`. | **CẤM** render lại Navbar/Sidebar của Layout. **CẤM** import chéo feature khác. |
| **5. Ví dụ Điển hình** | `DashboardLayout.tsx`, `AuthLayout.tsx`, `MemberLayout.tsx`. | `Sidebar.tsx`, `AuthGuard.tsx`, `NotificationDropdown.tsx`. | `PackagesPage.tsx`, `TrainerSchedulePage.tsx`, `UsersPage.tsx`. |

---

## 5. Quy Tắc Co-location Theo Bulletproof React

Theo quy chuẩn Bulletproof React, thư mục `client/src/pages/` được chia theo vai trò người dùng và từng phân hệ tính năng cụ thể. Cấu trúc nội bộ của một thư mục tính năng tuân thủ triệt để nguyên tắc **Co-location**:

```
client/src/pages/member/packages/
├── components/                       ← Component chỉ dùng riêng cho trang Packages
│   ├── PackageCard.tsx               ← Đơn vị hiển thị gói tập
│   ├── PackageFilterBar.tsx          ← Thanh lọc gói tập theo thời hạn
│   └── PackageDetailModal.tsx        ← Hộp thoại chi tiết gói tập
├── hooks/                            ← Custom Hooks chỉ dùng riêng cho trang Packages
│   ├── usePackageSelection.ts        ← Logic tính toán gói đang chọn
│   └── usePackageFilterParams.ts     ← Logic đồng bộ bộ lọc vào URL
├── types/                            ← TypeScript types nội bộ của trang
│   └── package-view.types.ts
├── PackagesPage.tsx                  ← Route Component chính
└── index.ts                          ← Public API: Chỉ export PackagesPage
```

### 3 Điều Cấm Kỵ Trong Tổ Chức Co-location
1. **CẤM tạo "thư mục mồ côi" ở cấp cao:** Tuyệt đối không tạo `src/components/PackageCard.tsx` nếu component này chỉ xuất hiện duy nhất trên màn hình `PackagesPage`.
2. **CẤM import xuyên tính năng (Cross-feature Imports):** Tuyệt đối không cho phép trang `TrainerSchedulePage` import trực tiếp một component nằm trong thư mục con `pages/member/packages/components/PackageCard.tsx`.
3. **CẤM rò rỉ chi tiết cài đặt:** File `index.ts` tại thư mục gốc của trang chỉ export duy nhất Page Component chính. Các component con, hooks con phải được đóng gói riêng bên trong.

### Case Study: Tổ Chức Public API Chuẩn Mực Qua `index.ts`
```tsx
// File: client/src/pages/member/packages/index.ts
// ✅ DO: Chỉ export Page Component chính ra ngoài router
export { PackagesPage as default } from './PackagesPage'
export type { PackageViewFilter } from './types/package-view.types'

// ❌ DON'T: Cấm export các component con nội bộ ra ngoài
// export * from './components/PackageCard' // SAI: Rò rỉ cấu trúc nội bộ!
```

---

## 6. Case Study Co-location Chuyên Sâu: Màn Hình Lịch Tập Phức Tạp

Để minh họa khả năng áp dụng Co-location vào một màn hình có độ phức tạp cao, hãy cùng khảo sát module Lịch làm việc & Huấn luyện của Huấn luyện viên tại `client/src/pages/trainer/schedule/`:

```
client/src/pages/trainer/schedule/
├── components/                       ← Khối giao diện phân rã chuyên biệt
│   ├── CalendarGrid.tsx              ← Khung lưới lịch 7 ngày (Header & Columns)
│   ├── SessionEventCard.tsx          ← Thẻ sự kiện ca tập (Presentational)
│   ├── ScheduleFilterControl.tsx     ← Bộ lọc trạng thái (Đã xác nhận, Chờ duyệt)
│   └── BookingDetailModal.tsx        ← Modal chi tiết buổi tập
├── hooks/                            ← Custom Hooks cô lập logic nghiệp vụ
│   ├── useScheduleFilterParams.ts    ← Đồng bộ trạng thái tuần/bộ lọc vào URL
│   └── useSessionEventActions.ts     ← Xử lý xác nhận/hủy buổi tập (Mutation)
├── types/                            ← Định nghĩa kiểu hiển thị riêng cho Calendar
│   └── schedule-view.types.ts
├── TrainerSchedulePage.tsx           ← Smart Container đóng vai trò kết nối
└── index.ts                          ← Điểm xuất khẩu duy nhất
```

### Sơ Đồ Luồng Dữ Liệu Co-location (Data Flow Diagram)

```mermaid
flowchart TD
    classDef sourceNode fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef containerNode fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef presNode fill:#1e293b,stroke:#475569,stroke-width:1.5px,color:#f8fafc,rx:6,ry:6;
    classDef modalNode fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    URL["URL Search Params (?week=41&status=active)"]:::sourceNode --> H1["useScheduleFilterParams()"]:::sourceNode
    H1 --> Page["TrainerSchedulePage (Smart Container)"]:::containerNode
    API["Schedule API Service"]:::sourceNode --> HookQ["useTrainerScheduleQuery()"]:::sourceNode
    HookQ --> Page
    
    Page --> Sub1["ScheduleFilterControl (Presentational)"]:::presNode
    Page --> Sub2["CalendarGrid (Semantic Section)"]:::presNode
    Sub2 --> Sub3["SessionEventCard (Card as article)"]:::presNode
    Sub3 -. "onSelect(sessionId)" .-> Page
    Page --> Sub4["BookingDetailModal (Radix Dialog)"]:::modalNode
```

**Lợi ích đạt được:**
- Khi có yêu cầu thay đổi cách hiển thị sự kiện trên lịch, kỹ sư chỉ làm việc trong thư mục `pages/trainer/schedule/components/SessionEventCard.tsx` mà không có bất kỳ nguy cơ nào làm ảnh hưởng đến các màn hình khác trong hệ thống.
- Toàn bộ các types và hooks hỗ trợ đều nằm gọn gàng bên trong feature, việc gỡ bỏ hoặc kiểm thử tính năng hoàn toàn độc lập và an toàn tuyệt đối.

---

## 7. Quy Tắc Thăng Cấp (Rule of Three)

Một trong những sai lầm phổ biến nhất của lập trình viên là **"Trừu tượng hóa quá sớm" (Premature Abstraction)**: Ngay khi vừa viết xong một component, lập tức chuyển nó vào `src/components/ui/` với giả định "sau này sẽ dùng lại". Điều này làm phình to thư mục dùng chung và tăng chi phí bảo trì.

RoGym áp dụng nghiêm ngặt **Quy Tắc Thăng Cấp (Rule of Three)**:

```mermaid
flowchart TD
    classDef step1 fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:8,ry:8;
    classDef step2 fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#f8fafc,rx:8,ry:8;
    classDef step3 fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:8,ry:8;

    subgraph R3 ["QUY TẮC THĂNG CẤP (RULE OF THREE)"]
        direction TB
        S1["<b>1. LẦN ĐẦU TIÊN VIẾT</b><br/>─────────────<br/>[Vị trí] Đặt component/hook ngay tại <code>pages/{feature}/components/</code><br/>[Mục tiêu] Tập trung giải quyết trọn vẹn nghiệp vụ cụ thể"]:::step1
        
        S2["<b>2. LẦN THỨ HAI CẦN DÙNG Ở TÍNH NĂNG KHÁC</b><br/>─────────────<br/>[Lưu ý] Chấp nhận copy hoặc tách nhỏ, <b>CHƯA</b> thăng cấp lên global<br/>[Nguyên tắc] Tránh tạo abstraction trừu tượng sai lầm khi chưa đủ use-case"]:::step2
        
        S3["<b>3. KHI TÍNH NĂNG THỨ BA XUẤT HIỆN</b><br/>─────────────<br/>[Thực hiện] Tiến hành Refactor: Thăng cấp lên <code>src/components/ui/</code> hoặc <code>src/hooks/</code><br/>[Chuẩn hóa] Chuẩn hóa props, bọc <code>forwardRef</code>, viết Unit Test Vitest kèm theo"]:::step3

        S1 -- "Nhu cầu tái sử dụng lần 2" --> S2
        S2 -- "Xác nhận use-case thứ 3" --> S3
    end
```

### Quy Trình 5 Bước Thăng Cấp Component Lên Tầng Dùng Chung
1. **Bước 1 - Nhận diện điểm tương đồng:** Xác định rõ ít nhất 3 màn hình nghiệp vụ đang có nhu cầu tái sử dụng UI/Logic.
2. **Bước 2 - Trừu tượng hóa Props:** Loại bỏ toàn bộ các trường dữ liệu mang tính nghiệp vụ riêng biệt (ví dụ: thay `trainerId` bằng `id`, thay `trainerName` bằng `title`).
3. **Bước 3 - Di chuyển file:** Đưa component vào `src/components/ui/` (nếu là primitive nguyên tử) hoặc `src/components/shared/` (nếu là khối phức hợp).
4. **Bước 4 - Kiểm thử toàn diện:** Bắt buộc viết bộ Unit Test Vitest `ComponentName.test.tsx` với độ bao phủ các trạng thái (loading, empty, error, disabled).
5. **Bước 5 - Cập nhật Barrel Export:** Re-export component tại `src/components/ui/index.ts` và cập nhật tài liệu trong [`04-component-patterns.md`](./04-component-patterns.md).

---

## 8. Quy Ước Đặt Tên & Nhập Khẩu (Naming & Import Disciplines)

### 8.1. Quy ước Đặt Tên Tập Tin (File Naming)
- **React Components:** Sử dụng `PascalCase.tsx` (ví dụ: `TrainerItemCard.tsx`, `FormField.tsx`, `DashboardLayout.tsx`).
- **React Hooks:** Sử dụng `camelCase.ts` với tiền tố `use` (ví dụ: `useAuth.ts`, `useDebounce.ts`, `useTrainerSelection.ts`).
- **Zustand Stores:** Sử dụng `camelCase.ts` với hậu tố `Store` (ví dụ: `authStore.ts`, `subscriptionStore.ts`).
- **API Services:** Sử dụng `kebab-case.service.ts` (ví dụ: `package.service.ts`, `member.service.ts`).
- **Kiểm thử Unit Tests:** Đặt cùng thư mục với file được test, kèm hậu tố `.test.tsx` hoặc `.test.ts` (ví dụ: `Form.test.tsx`, `authStore.test.ts`).

### 8.2. Kỷ Luật Tổ Chức Khối Import (Import Ordering)
Để giữ mã nguồn sạch sẽ và tránh lộn xộn, mọi file code trong dự án bắt buộc sắp xếp các câu lệnh `import` theo thứ tự 5 nhóm phân cách bởi một dòng trống:

```tsx
// Nhóm 1: React & Thư viện lõi
import { forwardRef, useState, type FormEvent } from 'react'

// Nhóm 2: Thư viện bên thứ ba (Third-party Packages)
import { useQuery } from '@tanstack/react-query'
import { LucideDumbbell, LucideCheck } from 'lucide-react'

// Nhóm 3: Module nội bộ dùng chung (UI Primitives, Libs, Stores)
import { Card, Button, Badge } from '@/components/ui'
import { queryKeys } from '@/lib/query-keys'
import { useAuthStore } from '@/stores/authStore'

// Nhóm 4: Module nghiệp vụ tính năng (Services, Hooks cục bộ, Components cục bộ)
import packageService from '@/services/package.service'
import { usePackageFilterParams } from './hooks/usePackageFilterParams'

// Nhóm 5: TypeScript Types & Stylesheets
import type { TrainerSummary } from '@/services/member.service'
import type { PackageCardProps } from './types'
```

---

## 9. Kỷ Luật Quản Lý CSS Trong Cấu Trúc Co-location (Tailwind vs BEM)

Trong hệ thống RoGym, giao diện được xây dựng bằng sự phối hợp nhịp nhàng giữa **Tailwind CSS Utility Classes** và **Kiến trúc BEM Stylesheet thuần 100% mã HEX**:

| Tình huống sử dụng | Phương thức Styling chuẩn | Quy tắc áp dụng |
| :--- | :--- | :--- |
| **Bố cục màn hình thông thường** | Tailwind CSS Utilities | Dùng trực tiếp các class: `flex`, `grid`, `gap-4`, `p-6`, `text-white`. Giữ danh sách class dưới 6 tiện ích. |
| **Component Primitives cấp cao** | Stylesheet chuyên biệt (`src/styles/components/*.css`) | Bắt buộc đặt tên class theo chuẩn BEM: `.rogym-{block}__{element}--{modifier}`. 100% sử dụng mã màu HEX hoặc biến token `--rogym-*`. |
| **Animations / Keyframes phức tạp** | CSS Stylesheet (`tokens.css` hoặc component css) | Khai báo `@keyframes` tập trung, không viết inline trong JSX. |
| **Trạng thái động từ Javascript** | BEM State Classes | Sử dụng các class trạng thái ngữ nghĩa: `.is-active`, `.is-loading`, `.is-expanded`. |

### Ví Dụ Định Danh BEM Chuẩn Mực
```css
/* Trong client/src/styles/components/cards.css */
.rogym-card {
  background-color: var(--rogym-surface);
  border: 1px solid #ffffff14;
  border-radius: 12px;
}

.rogym-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rogym-card--compact {
  padding: 12px 16px;
}

.rogym-card.is-active {
  border-color: #06c384;
}
```

---

## 10. Component Anatomy Chuẩn Mực

Mọi React Component trong RoGym bắt buộc phải tuân theo cấu trúc 4 khối mã tuần tự. Thứ tự này giúp bất kỳ kỹ sư nào trong nhóm cũng có thể đọc hiểu luồng hoạt động của component trong vòng 30 giây:

```mermaid
flowchart TD
    classDef b1 fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef b2 fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef b3 fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef b4 fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph Anatomy ["CẤU TRÚC 4 KHỐI COMPONENT ANATOMY"]
        direction TB
        B1["<b>1. HOOKS &amp; STORES</b><br/>─────────────<br/>TanStack Queries, Zustand Stores, URL Params, useState"]:::b1
        B2["<b>2. DERIVED STATE</b><br/>─────────────<br/>Tính toán dữ liệu thuần túy (Compute, Don't Duplicate)<br/><i>CẤM premature useMemo khi &lt; 500 items</i>"]:::b2
        B3["<b>3. EVENT HANDLERS</b><br/>─────────────<br/>Hàm điều khiển sự kiện (handleToggle, handleSubmit, onSelect)"]:::b3
        B4["<b>4. JSX RETURN (SEMANTIC)</b><br/>─────────────<br/>100% Thẻ ngữ nghĩa chuẩn W3C, Primitive Components"]:::b4

        B1 --> B2 --> B3 --> B4
    end
```

### Ví Dụ Minh Họa Chuẩn Mực: `TrainerItemCard.tsx`
Dưới đây là một component mẫu mực phản ánh đúng domain của RoGym, tuân thủ 100% Tháp Ngữ Nghĩa và không mắc bất kỳ anti-pattern nào:

```tsx
import { forwardRef, useState } from 'react'
import { Card, Button, Badge } from '@/components/ui'
import type { TrainerSummary } from '@/services/member.service'

export interface TrainerItemProps {
  trainer: TrainerSummary
  onSelect: (trainerId: string) => void
  className?: string
}

export const TrainerItemCard = forwardRef<HTMLElement, TrainerItemProps>(
  ({ trainer, onSelect, className }, ref) => {
    // -------------------------------------------------------------------------
    // 1. KHỐI HOOKS & STORES
    // -------------------------------------------------------------------------
    const [isExpanded, setIsExpanded] = useState(false)

    // -------------------------------------------------------------------------
    // 2. KHỐI DERIVED STATE (Tính toán thuần túy trong render, CẤM useMemo sớm)
    // -------------------------------------------------------------------------
    const formattedSpecialty =
      trainer.specialty || trainer.topTags?.join(' • ') || 'Huấn luyện viên thể hình'
    const isTopRated = (trainer.ratingAverage ?? 0) >= 4.8

    // -------------------------------------------------------------------------
    // 3. KHỐI EVENT HANDLERS
    // -------------------------------------------------------------------------
    const handleToggle = () => setIsExpanded((prev) => !prev)
    const handleChoose = () => onSelect(trainer.staffId)

    // -------------------------------------------------------------------------
    // 4. KHỐI JSX RETURN (100% Semantic HTML, Card as="article", KHÔNG div soup)
    // -------------------------------------------------------------------------
    return (
      <Card
        ref={ref}
        as="article"
        variant="compact"
        className={className}
        aria-labelledby={`trainer-name-${trainer.staffId}`}
      >
        <header className="flex items-center justify-between gap-3">
          <h3 id={`trainer-name-${trainer.staffId}`} className="text-base font-semibold text-white">
            {trainer.fullName}
          </h3>
          {isTopRated && <Badge tone="accent">Top Rated</Badge>}
        </header>

        <p className="mt-1 text-sm text-[var(--rogym-text-secondary)]">
          {formattedSpecialty}
        </p>

        <footer className="mt-4 flex items-center gap-2">
          <Button variant="outline-white" size="compact" onClick={handleToggle}>
            {isExpanded ? 'Thu gọn' : 'Xem thêm'}
          </Button>
          <Button variant="primary" size="compact" onClick={handleChoose}>
            Chọn huấn luyện viên
          </Button>
        </footer>
      </Card>
    )
  }
)

TrainerItemCard.displayName = 'TrainerItemCard'
```

---

## 11. Phân Tích So Sánh: Anti-Pattern vs Chuẩn Mực RoGym

Để thấy rõ sự khác biệt giữa phong cách lập trình lộn xộn và chuẩn mực doanh nghiệp, hãy cùng xem xét hai đoạn mã dưới đây:

### ❌ Anti-Pattern: Component Lộn Xộn, Vi Phạm Semantic & State
```tsx
// ❌ CẤM ANTI-PATTERN: Vi phạm Semantic (div soup), lạm dụng premature useMemo, thiếu thứ tự
export function BadTrainerCard({ trainer }: any) {
  // Sai: useMemo cho phép nối chuỗi cực kỳ đơn giản
  const specialty = useMemo(() => trainer.specialties.join(','), [trainer])
  
  // Sai: Handler đặt lộn xộn trước hooks
  const doClick = () => alert(trainer.id)
  
  const [open, setOpen] = useState(false)
  
  // Sai: Toàn bộ cấu trúc bọc bằng <div> trần, nút dùng thẻ <button> trần
  return (
    <div className="card">
      <div className="title">{trainer.name}</div>
      <span>{specialty}</span>
      <button onClick={doClick}>Chọn</button>
    </div>
  )
}
```

### ✅ Chuẩn Mực RoGym: Rõ Ràng, Tối Ưu, 100% Trợ Năng
- Cấu trúc 4 khối phân minh rõ ràng.
- Bọc bằng `Card as="article"`, thẻ tiêu đề `<h3>`, nút bấm `<Button>` chuẩn mực.
- Tính toán trực tiếp trong render body, không gây tốn bộ nhớ cache cho `useMemo` thừa.
- Khả năng tiếp cận hoàn hảo với `aria-labelledby` liên kết trực tiếp tên huấn luyện viên.

---

## 12. Kiểm Soát Vòng Lặp Phụ Thuộc (Circular Dependencies Guard)

Vòng lặp phụ thuộc (A imports B, B imports A) là nguyên nhân hàng đầu dẫn đến lỗi `undefined is not a function` hoặc `Cannot access before initialization` rất khó phát hiện khi ứng dụng chạy trên môi trường Production Vite.

### Các Quy Tắc Ngăn Chặn Vòng Lặp
1. **Luồng Phụ Thuộc Một Chiều (Unidirectional Dependency Flow):**
   ```
   layouts/ ➔ pages/ ➔ components/shared/ ➔ components/ui/ ➔ lib/ & styles/
   ```
   Các tầng phía dưới tuyệt đối không bao giờ được import ngược lên tầng phía trên.
2. **Không Dùng Barrel Export Ở Cấp Con:**
   Không tạo các file `index.ts` trung gian gom nhóm bừa bãi trong các thư mục con của `pages/`. Hãy import trực tiếp từ đường dẫn file cụ thể.
3. **Tách Biệt Types:**
   Khi hai component cần chia sẻ kiểu dữ liệu, hãy trích xuất kiểu dữ liệu đó ra file `types.ts` riêng biệt để cả hai cùng import, thay vì component này import interface từ component kia.

---

## 13. Tích Hợp Router & Cơ Chế Code-Splitting với React.lazy

Hệ thống phân luồng của RoGym được cấu hình tập trung tại `client/src/App.tsx`, chia tách rõ rệt thành 3 cấp độ:

```mermaid
flowchart TD
    classDef r1 fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef r2 fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef r3 fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph RoutesStructure ["CẤU TRÚC PHÂN LUỒNG TUYẾN ROGYM"]
        direction TB
        R1["<b>1. PUBLIC ROUTES</b><br/><i>/login, /register, /forgot-password</i><br/>Truy cập tự do, không cần phiên xác thực"]:::r1
        R2["<b>2. PROTECTED SHELL (AuthGuard)</b><br/>Kiểm tra token hợp lệ, thời hạn expiry, khôi phục session<br/>Điều hướng về /login nếu chưa đăng nhập"]:::r2
        R3["<b>3. ROLE-BASED OUTLET (RoleGuard)</b><br/>Phân quyền theo vai trò: Admin, Owner, Staff, Trainer, Member<br/>Hiển thị Layout Shell tương ứng qua &lt;Outlet /&gt;"]:::r3

        R1 -. "Đăng nhập thành công" .-> R2
        R2 -- "Xác thực hợp lệ" --> R3
    end
```

### 13.1. Chuẩn Mực Lazy Loading và Accessible Suspense Wrapper
100% các trang nghiệp vụ tại `pages/` bắt buộc được nạp động qua `React.lazy()` kết hợp `Suspense`. Thành phần fallback phải hỗ trợ W3C ARIA Live Region để người dùng khiếm thị nhận biết trạng thái đang tải:

```tsx
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'

// ✅ DO: Nạp động trang theo từng route để chia nhỏ chunk tải ban đầu
const PackagesPage = lazy(() => import('@/pages/member/packages'))
const TrainerSchedulePage = lazy(() => import('@/pages/trainer/schedule'))

// Accessible Loading Fallback Component
export function RouteLoadingFallback() {
  return (
    {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [ARIA live region wrapper cho trạng thái tải tuyến đường] */}
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex h-64 w-full items-center justify-center"
    >
      <p className="text-sm text-[var(--rogym-text-secondary)]">
        Đang tải dữ liệu trang...
      </p>
    </div>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/member/packages" element={<PackagesPage />} />
        <Route path="/trainer/schedule" element={<TrainerSchedulePage />} />
      </Routes>
    </Suspense>
  )
}
```

### 13.2. Chiến Lược Phân Đoạn Chunk Trong Vite
Nhằm tối ưu hóa bộ nhớ đệm (caching) của trình duyệt, file cấu hình `vite.config.ts` phân tách các vendor chunks độc lập:
- `vendor-react`: `react`, `react-dom`, `react-router-dom`.
- `vendor-query`: `@tanstack/react-query`.
- `vendor-ui`: `@radix-ui/*`, `lucide-react`.
- `vendor-charts`: `recharts`.

---

## 14. Bảng Checklist Định Lượng Tự Kiểm Tra Cấu Trúc Trước Khi Mở PR

Trước khi tạo commit hoặc mở PR, kỹ sư và reviewer bắt buộc phải đối soát component theo bảng định lượng 10 điểm chuẩn mực:

| STT | Tiêu Chí Kiểm Tra Cấu Trúc | Mã Rule Liên Quan | Ngưỡng Định Lượng / Yêu Cầu Kỹ Thuật | Phương Thức Kiểm Tra & Mã Lệnh | Trạng Thái |
| :---: | :--- | :---: | :--- | :--- | :---: |
| **1** | **Vị trí file & Co-location** | Tiêu chuẩn 17 | Component chỉ phục vụ 1 trang nằm trong thư mục con của trang đó; có `index.ts` public API. | Code Review cấu trúc thư mục | Bắt buộc |
| **2** | **Ranh giới Layout/Shared/Page** | Tiêu chuẩn 03 | Layout không import Page; Shared không import Page; tuân thủ nghiêm ngặt bảng 5 tiêu chí. | Phân tích luồng import | Bắt buộc |
| **3** | **Rule of Three** | Tiêu chuẩn 03 | Component nằm tại `src/components/ui/` bắt buộc phải có từ 3 consumers thực tế sử dụng. | `grep -rn "import.*from '@/components/ui" src/` | Bắt buộc |
| **4** | **Component Anatomy** | Tiêu chuẩn 19 | Tuân thủ nghiêm ngặt 4 khối: 1. Hooks ➔ 2. Derived State ➔ 3. Handlers ➔ 4. JSX Return. | Code Review mã nguồn component | Bắt buộc |
| **5** | **Khử Premature useMemo** | Tiêu chuẩn 04 | Cấm bọc `useMemo` cho các phép tính đơn giản < 500 items; tính toán trực tiếp trong render body. | Code Review logic tính toán | Bắt buộc |
| **6** | **ForwardRef & DisplayName** | Tiêu chuẩn 15 | 100% UI Primitives bọc `forwardRef` và gán `displayName` tường minh để hỗ trợ DevTools. | Code Review UI Primitives | Bắt buộc |
| **7** | **Tháp Ngữ Nghĩa Semantic** | Tiêu chuẩn 01 | Sử dụng `Card as="article"`, `<header>`, `<footer>`; mọi `<div>`/`<span>` có comment miễn trừ chuẩn. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |
| **8** | **Chống Circular Dependencies** | Tiêu chuẩn 14 | Không có chu trình phụ thuộc chéo giữa các modules (DP1 ➔ DP4); chạy kiểm tra tự động 0 vòng lặp. | `npx madge --circular client/src` | Bắt buộc |
| **9** | **Lazy Loading Tuyến Đường** | Tiêu chuẩn 14 | 100% page components được nạp động qua `React.lazy()` kết hợp Accessible Suspense Fallback. | Code Review file `App.tsx` / Router | Bắt buộc |
| **10** | **Giới Hạn Kích Thước File** | Tiêu chuẩn 17 | Tệp component `.tsx` không vượt quá ngưỡng 250 dòng vật lý; phân tách presentational sub-components. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |

---

## 15. Ánh Xạ Tooling Kiểm Toán CI & Static Rules

Cấu trúc kiến trúc và tổ chức mã nguồn được giám sát tự động bởi bộ công cụ kiểm toán tĩnh CI Gatekeeper:

| Mã Rule | Tên Quy Tắc Kiểm Toán | Loại Vi Phạm | Cơ Chế Kiểm Tra | Hành Động Khắc Phục Khi Bị Báo Lỗi |
| :---: | :--- | :---: | :--- | :--- |
| **RULE-17** | `FILE_SIZE_LIMIT` | 🟡 **WARNING** | Đếm số dòng vật lý trong file `.tsx` (Ngưỡng: 250 dòng) | Tách nhỏ presentational components hoặc trích xuất custom hooks ra file riêng cùng thư mục (Co-location). |
| **RULE-18** | `NO_MAGIC_DIMENSIONS` | 🟡 **WARNING** | Phân tích AST các giá trị arbitrary pixel kích thước | Thay thế arbitrary dimension bằng thang Tailwind chuẩn (`w-full`, `max-w-md`, `h-12`) hoặc token metrics. |
| **RULE-03** | `NO_NONSEMANTIC_TAGS` | 🟡 **WARNING** | Quét thẻ `<div>` và `<span>` thiếu chú thích | Chuyển sang UI Primitives (`Card`, `Page`) hoặc bổ sung `{/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Lý do] */}`. |

```bash
# Lệnh kiểm toán tĩnh toàn diện cấu trúc & quy chuẩn
node client/scripts/audit-conventions.mjs

# Lệnh kiểm tra vòng lặp phụ thuộc (Circular Dependencies)
npx madge --circular client/src
```
