# Chuyên Đề 02: Quản Lý Trạng Thái 4 Lớp (State Management)

> **Dự án:** RoGym Management System  
> **Cổng quy chuẩn chính:** [`client/FRONTEND_CONVENTIONS.md`](../FRONTEND_CONVENTIONS.md) | [Bản đồ tài liệu](./README.md)  
> **Tài liệu liên quan:** [`client/docs/01-architecture-and-structure.md`](./01-architecture-and-structure.md) | [`client/docs/03-coding-standards.md`](./03-coding-standards.md)  
> **Cơ sở tham chiếu quốc tế:**  
> - [TkDodo's Practical React Query](https://tkdodo.eu/blog) (Dominik Dorfmeister)  
> - [React.dev - You Might Not Need An Effect](https://react.dev/learn/you-might-not-need-an-effect)  
> - [React.dev - Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)  
> - [Zustand Documentation](https://zustand.docs.pmnd.rs) (Pmndrs)  
> **Phiên bản:** 7.0 (Enterprise Quality Standard — V1.2.0 Water-Tight)  
> **Số lượng quy chuẩn cốt lõi:** 19 Coding Standards (Đồng bộ toàn diện hệ thống)  
> **Áp dụng cho:** Toàn bộ cơ chế quản lý dữ liệu và trạng thái trong thư mục `client/src/`  
> **Trạng thái:** Bắt buộc tuân thủ 100% (Strict Mandatory)

---

## MỤC LỤC
1. [Triết Lý Quản Lý Trạng Thái & Bối Cảnh RoGym](#1-triết-lý-quản-lý-trạng-thái--bối-cảnh-rogym)
2. [Cơ Sở Tham Chiếu Chuẩn Quốc Tế](#2-cơ-sở-tham-chiếu-chuẩn-quốc-tế)
3. [Mô Hình Phân Tầng State 4 Lớp](#3-mô-hình-phân-tầng-state-4-lớp)
   - [Bảng Ma Trận Phân Định Trách Nhiệm 4 Lớp](#bảng-ma-trận-phân-định-trách-nhiệm-4-lớp)
   - [3.1. Đặc Tả Kỹ Thuật Từng Tầng](#31-đặc-tả-kỹ-thuật-từng-tầng)
     - [A. Lớp 1: Server State — TanStack Query v5 Cơ Chế Vận Hành](#a-lớp-1-server-state--tanstack-query-v5-cơ-chế-vận-hành)
     - [B. Lớp 2: Global Client State — Zustand Kiến Trúc Doanh Nghiệp](#b-lớp-2-global-client-state--zustand-kiến-trúc-doanh-nghiệp)
4. [State Decision Tree](#4-state-decision-tree)
   - [Sơ đồ ra quyết định trong 30 giây](#sơ-đồ-ra-quyết-định-trong-30-giây)
   - [Bộ 6 câu hỏi vàng định vị State](#bộ-6-câu-hỏi-vàng-định-vị-state)
5. [Nguyên Tắc Vàng: "Compute, Don't Duplicate" (Derived State)](#5-nguyên-tắc-vàng-compute-dont-duplicate-derived-state)
   - [3 Anti-Patterns phổ biến của useEffect](#3-anti-patterns-phổ-biến-của-useeffect)
     - [❌ Anti-Pattern 1: Props Mirroring (Sao chép Props vào State)](#-anti-pattern-1-props-mirroring-sao-chép-props-vào-state)
     - [❌ Anti-Pattern 2: Chaining Effects (Hiệu ứng dây chuyền)](#-anti-pattern-2-chaining-effects-hiệu-ứng-dây-chuyền)
     - [❌ Anti-Pattern 3: Dùng useEffect để Reset State khi ID thay đổi](#-anti-pattern-3-dùng-useeffect-để-reset-state-khi-id-thay-đổi)
   - [Quy tắc định lượng: Render trực tiếp vs useMemo](#quy-tắc-định-lượng-render-trực-tiếp-vs-usememo)
   - [Kỹ thuật reset state tự nhiên bằng React Key](#kỹ-thuật-reset-state-tự-nhiên-bằng-react-key)
6. [Đặc Tả Triển Khai Chuyên Sâu Từng Lớp State](#6-đặc-tả-triển-khai-chuyên-sâu-từng-lớp-state)
   - [Lớp 1: Server State với TanStack Query v5 & Query Key Factory](#lớp-1-server-state-với-tanstack-query-v5--query-key-factory)
   - [Lớp 2: Global Client State với Zustand & Atomic Selectors](#lớp-2-global-client-state-với-zustand--atomic-selectors)
   - [Lớp 3: URL State với useSearchParams](#lớp-3-url-state-với-usesearchparams)
   - [Lớp 4: Local UI State với Primitive Boundaries](#lớp-4-local-ui-state-với-primitive-boundaries)
7. [Case Study Thực Chiến Đa Tầng: Chọn & Thanh Toán Gói Tập (Payment Flow)](#7-case-study-thực-chiến-đa-tầng-chọn--thanh-toán-gói-tập-payment-flow)
8. [Phân Tích Đối Sánh: Anti-Patterns vs Chuẩn Mực RoGym](#8-phân-tích-đối-sánh-anti-patterns-vs-chuẩn-mực-rogym)
9. [Bảng Checklist Định Lượng 10 Tiêu Chuẩn State Management Trước Khi Mở PR](#9-bảng-checklist-định-lượng-10-tiêu-chuẩn-state-management-trước-khi-mở-pr)
10. [Ánh Xạ Tooling Kiểm Toán CI & Static Rules](#10-ánh-xạ-tooling-kiểm-toán-ci--static-rules)

---

## 1. Triết Lý Quản Lý Trạng Thái & Bối Cảnh RoGym

Trong các ứng dụng React truyền thống, sai lầm phổ biến nhất của các kỹ sư là gom toàn bộ dữ liệu vào một nơi (như Redux store nguyên khối) hoặc lạm dụng `useState` cục bộ kết hợp với truyền prop xuyên qua nhiều tầng (prop drilling). Hậu quả dẫn tới:
- **Xung đột bộ nhớ đệm (Cache Invalidation Nightmare):** Dữ liệu từ máy chủ (Server State) bị sao chép vào Global State của client, khiến client không biết khi nào dữ liệu đó bị lỗi thời (stale), dẫn đến người dùng nhìn thấy thông tin cũ hoặc phải bấm F5 thủ công.
- **Hiện tượng State Ma (Ghost State / Desynchronization):** Khi cùng một mẩu thông tin (ví dụ: số dư thẻ tập, danh sách gói hội viên) tồn tại ở 2-3 nơi khác nhau trong ứng dụng, một hành động cập nhật chỉ làm mới 1 nơi, các màn hình còn lại hiển thị dữ liệu sai lệch.
- **Bùng nổ re-render không kiểm soát (Over-rendering Cascade):** Đăng ký component vào toàn bộ store thay vì dùng atomic selectors khiến mỗi thay đổi nhỏ ở header hay thông báo làm render lại toàn bộ trang bảng điều khiển.

Để khắc phục triệt để các vấn đề trên, RoGym xác định nguyên lý bất biến: **Tách biệt tuyệt đối quyền sở hữu dữ liệu (Data Ownership Separation)**. State phải thuộc về đúng tầng có thẩm quyền quản lý nó, với một nguồn chân lý duy nhất (Single Source of Truth).

---

## 2. Cơ Sở Tham Chiếu Chuẩn Quốc Tế

Bộ quy chuẩn quản lý trạng thái của RoGym được xây dựng dựa trên các chuẩn mực kỹ thuật đã được kiểm chứng trong ngành công nghiệp phần mềm:

1. **[TkDodo's Practical React Query](https://tkdodo.eu/blog) (Dominik Dorfmeister):**
   - Coi Server State là một bộ nhớ đệm bất đồng bộ (Asynchronous Cache), không phải là Client State thông thường.
   - Bắt buộc chuẩn hóa Query Keys qua cấu trúc Factory pattern tập trung.
   - Khai thác tối đa khả năng biến đổi dữ liệu (data transformation) ngay tại hook thông qua thuộc tính `select`.
2. **[React.dev - You Might Not Need An Effect](https://react.dev/learn/you-might-not-need-an-effect):**
   - Loại bỏ 100% các `useEffect` dùng để đồng bộ state phụ hoặc sao chép props vào state.
   - Mọi giá trị có thể tính toán từ props hoặc state hiện có bắt buộc phải là **Derived State** ("Compute, Don't Duplicate").
3. **[Zustand Architecture](https://zustand.docs.pmnd.rs) (Pmndrs):**
   - Sử dụng mô hình Client Store gọn nhẹ, không boilerplate, hỗ trợ reactive hooks với Atomic Selectors.
   - Ngăn chặn triệt để re-render thừa thông qua so sánh nông (`useShallow`).
   - Phân rã store theo miền nghiệp vụ độc lập, giao tiếp sự kiện liên store thông qua pattern Event Listeners (`onLogout`).

---

## 3. Mô Hình Phân Tầng State 4 Lớp

Hệ thống quản lý trạng thái của RoGym được chia thành **4 Lớp độc lập**, mỗi lớp có ranh giới trách nhiệm, vòng đời và công nghệ chuyên trách riêng:

```mermaid
flowchart TD
    classDef l1 fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef l2 fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef l3 fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef l4 fill:#1e293b,stroke:#f59e0b,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    subgraph StateTiers ["MÔ HÌNH PHÂN TẦNG STATE 4 LỚP"]
        direction TB
        L1["<b>LỚP 1: SERVER STATE</b><br/>• Công nghệ: TanStack Query v5 | Query Key Factory: <code>@/lib/query-keys</code><br/>• Bản chất: Bất đồng bộ, thuộc sở hữu Backend, lưu tạm dạng Cache"]:::l1
        L2["<b>LỚP 2: GLOBAL CLIENT STATE</b><br/>• Công nghệ: Zustand (authStore, subscriptionStore)<br/>• Bản chất: Đồng bộ, chia sẻ xuyên suốt toàn bộ Session ứng dụng"]:::l2
        L3["<b>LỚP 3: URL STATE</b><br/>• Công nghệ: React Router useSearchParams / useParams<br/>• Bản chất: Nguồn chân lý cho View/Filters, hỗ trợ Deep-linking"]:::l3
        L4["<b>LỚP 4: LOCAL UI STATE</b><br/>• Công nghệ: React useState / useReducer<br/>• Bản chất: Cục bộ trong component, tự giải phóng khi unmount"]:::l4

        L1 --- L2 --- L3 --- L4
    end
```

### Bảng Ma Trận Phân Định Trách Nhiệm 4 Lớp

| Tiêu Chí Đánh Giá | Lớp 1: Server State | Lớp 2: Global Client State | Lớp 3: URL State | Lớp 4: Local UI State |
| :--- | :--- | :--- | :--- | :--- |
| **Bản chất dữ liệu** | Dữ liệu nghiệp vụ từ Backend (Packages, Trainers, Classes, Bookings) | Trạng thái phiên làm việc của Client (Token, AuthUser, Preferences) | Tham số điều hướng, bộ lọc màn hình (Page, Search, Tab, Sort) | Trạng thái tương tác vi mô của giao diện (Modal open, Hover, Field focus) |
| **Công nghệ chuẩn** | `TanStack Query v5` (`@tanstack/react-query`) | `Zustand` (`zustand`, `zustand/middleware`) | `react-router-dom` (`useSearchParams`, `useLocation`) | `useState`, `useReducer` của React |
| **Nguồn chân lý** | Máy chủ (Database qua API REST) | Client Memory (kết hợp `localStorage` qua middleware `persist`) | Thanh địa chỉ URL trình duyệt (Browser Address Bar) | Vòng đời Component Fiber (React Tree) |
| **Vòng đời (Lifecycle)** | Có thời gian hết hạn (`staleTime`), tự động làm mới khi stale/reconnect | Tồn tại suốt phiên làm việc, xóa sạch khi logout hoặc dọn dẹp session | Thay đổi theo lịch sử trình duyệt (History API, Back/Forward) | Tự động hủy khi component bị unmount khỏi DOM |
| **Cách truy xuất** | Custom hooks: `useActivePackagesQuery()`, `useQuery()` | Hook có selector: `useAuthStore(s => s.user)` | Hook: `useSearchParams()`, `useParams()` | Hook cục bộ: `const [open, setOpen] = useState(false)` |
| **Chiến lược xử lý lỗi** | Tự động retry (3 lần); Ném lỗi qua `throwOnError` lên Error Boundary hoặc render inline `<Alert>` | Khôi phục giá trị mặc định (`initialState`); Kích hoạt `clearAuth()` khi token hết hạn | Validate kiểu dữ liệu param; Tự động fallback về giá trị mặc định an toàn nếu URL bị sửa bậy | Inline form error message; Tự dọn sạch state khi đóng hộp thoại |
| **Điều CẤM ĐOÁN ❌** | CẤM lưu Server State vào Zustand hay useState | CẤM lưu dữ liệu danh sách nghiệp vụ vào Zustand | CẤM giấu bộ lọc tìm kiếm trong useState khi màn hình cần chia sẻ link | CẤM đưa state của modal hay dropdown lên Global Store |

---

### 3.1. Đặc Tả Kỹ Thuật Từng Tầng

#### A. Lớp 1: Server State — TanStack Query v5 Cơ Chế Vận Hành
1. **Phân biệt `staleTime` vs `gcTime` (Quy ước v5):**
   - `staleTime` (Mặc định: `0`): Khoảng thời gian dữ liệu được xem là "tươi mới" (fresh). Trong thời gian này, TanStack Query sẽ đọc ngay từ cache mà không gọi request ngầm. Đối với RoGym, các danh mục ít biến động (Gói tập, Danh sách HLV) được cấu hình `staleTime: 5 * 60 * 1000` (5 phút).
   - `gcTime` (Garbage Collection Time - thay thế `cacheTime` trong v4, mặc định: 5 phút): Khoảng thời gian dữ liệu không còn component nào theo dõi (inactive) được lưu giữ trong RAM trước khi bị xóa sạch.
2. **Phân biệt `isLoading` vs `isFetching`:**
   - `isLoading` (`isPending && isFetching`): Chỉ kích hoạt ở lần tải đầu tiên khi bộ nhớ đệm hoàn toàn chưa có dữ liệu. Dùng để render Skeleton màn hình (`<PageSkeleton />`).
   - `isFetching`: Bật lên `true` mỗi khi có bất kỳ request mạng nào đang diễn ra, bao gồm cả background refetch khi người dùng chuyển tab quay lại. Dùng để render biểu tượng xoay nhẹ (spinner) ở góc hoặc giữ giao diện mượt mà không bị giật trang.
3. **Chiến Lược Invalidation Chuẩn Xác:**
   - Sau khi thực hiện Mutation (ví dụ: tạo đăng ký gói tập mới `subscriptionService.create`), bắt buộc dùng Query Key Factory để vô hiệu hóa cache có chủ đích:
   ```ts
   // Vô hiệu hóa toàn bộ cache liên quan đến subscription của hội viên
   queryClient.invalidateQueries({
     queryKey: queryKeys.subscription.all,
   })
   ```
4. **Xử Lý Lỗi Tập Trung & Error Boundaries Phân Cấp:**
   - **Tầng Toàn Cục (Global QueryCache):** Cấu hình `QueryCache` trong `QueryClient` với hàm `onError` tập trung để hiển thị Toast thông báo lỗi hệ thống/mạng chung, tự động gọi `clearAuth()` nếu nhận mã lỗi HTTP 401.
   - **Tầng Phân Vùng (Route vs Widget Boundaries):**
     - Với màn hình trang chính: Kích hoạt `throwOnError: true` để ném lỗi lên `<ErrorBoundary>` cấp Route bọc bên ngoài, hiển thị giao diện khôi phục `<PageErrorState onRetry={...} />`.
     - Với widget phụ độc lập (như khung chat thu nhỏ, dropdown tìm kiếm nhanh): Sử dụng cờ cục bộ `isError` kết hợp `<Alert variant="danger">` để lỗi không làm crash toàn bộ trang (Fault Isolation).
     - Khôi phục cache lỗi với `<QueryErrorResetBoundary>`:
     ```tsx
     import { QueryErrorResetBoundary } from '@tanstack/react-query'
     import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
     import { PageErrorState, Button } from '@/components/ui'

     export function SafePackageSection() {
       return (
         <QueryErrorResetBoundary>
           {({ reset }) => (
             <ErrorBoundary
               onReset={reset}
               fallbackRender={({ resetErrorBoundary }) => (
                 <PageErrorState
                   title="Không thể tải danh sách gói tập"
                   description="Đã xảy ra lỗi kết nối tới máy chủ. Vui lòng thử lại."
                   action={
                     <Button variant="primary" onClick={() => resetErrorBoundary()}>
                       Thử lại
                     </Button>
                   }
                 />
               )}
             >
               <PackagePaymentFlow />
             </ErrorBoundary>
           )}
         </QueryErrorResetBoundary>
       )
     }
     ```

#### B. Lớp 2: Global Client State — Zustand Kiến Trúc Doanh Nghiệp
1. **Middleware `persist` & Bộ lọc `partialize`:**
   - Chỉ lưu trữ các trường dữ liệu cần thiết cho phiên làm việc (whitelist) vào `localStorage`, tuyệt đối không lưu các biến cờ giao diện tạm thời:
   ```ts
   // Trích xuất cấu hình từ client/src/stores/authStore.ts thực tế
   persist(
     (set) => ({ ... }),
     {
       name: 'gym-auth',
       partialize: (state) => ({
         user: state.user,
         token: state.token,
         authProvider: state.authProvider,
         isAuthenticated: state.isAuthenticated,
       }),
       onRehydrateStorage: () => (state) => {
         state?.setHasHydrated(true)
       },
     }
   )
   ```
2. **Vòng đời Hydration (`hasHydrated`):**
   - Khi ứng dụng tải lại trang, việc đọc dữ liệu từ `localStorage` diễn ra bất đồng bộ nhẹ. Cờ `hasHydrated: boolean` giúp Router và Protected Routes chờ đến khi quá trình khôi phục hoàn tất, loại bỏ 100% hiện tượng "chớp giật đá ra trang login" (Flash of Unauthenticated Content - FOUC).
3. **Kiến Trúc Dọn Dẹp Độc Lập (`onLogout` Listeners):**
   - Để tránh vòng lặp phụ thuộc (Circular Dependency) giữa `authStore` và các store nghiệp vụ khác (`subscriptionStore`, `chatStore`), `authStore` cung cấp cơ chế event emitter `onLogout`. Khi người dùng đăng xuất, hàm `clearAuth()` phát tín hiệu `notifyLogout()`, cho phép các store khác tự dọn sạch state mà không cần import qua lại.

---

## 4. State Decision Tree

Khi bắt đầu xây dựng một tính năng mới hoặc thêm một biến trạng thái, kỹ sư **bắt buộc** phải tra cứu sơ đồ cây quyết định dưới đây để xác định chính xác tầng lưu trữ phù hợp trong vòng 30 giây:

### Sơ đồ ra quyết định trong 30 giây

```mermaid
flowchart TD
    classDef qNode fill:#0f172a,stroke:#f59e0b,stroke-width:2px,color:#ffffff,font-weight:bold,rx:6,ry:6;
    classDef s1Node fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef s2Node fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef s3Node fill:#1e293b,stroke:#06c384,stroke-width:2px,color:#f8fafc,rx:6,ry:6;
    classDef s4Node fill:#1e293b,stroke:#475569,stroke-width:2px,color:#f8fafc,rx:6,ry:6;

    Q1{"Dữ liệu có đến từ máy chủ (API / Backend) không?"}:::qNode
    
    Q1 -- "Có (Dữ liệu từ API)" --> Q1_Sub{"Đây là dữ liệu REST thông thường hay dòng sự kiện Realtime?"}:::qNode
    Q1_Sub -- "REST Request thông thường" --> S1["<b>LỚP 1: SERVER STATE (TanStack Query v5)</b><br/>• Đăng ký queryKeys trong @/lib/query-keys.ts<br/>• Cấu hình staleTime / gcTime hợp lý<br/>• Chuyển đổi dữ liệu qua select: (...)"]:::s1Node
    Q1_Sub -- "Realtime / WebSocket" --> S1_RT["<b>REALTIME STATE PIPELINE</b><br/>• WebSocket Client lắng nghe sự kiện<br/>• Cập nhật trực tiếp vào cache qua queryClient.setQueryData<br/>• Hoặc lưu vào Store sự kiện chuyên biệt"]:::s1Node
    
    Q1 -- "Không phải Server State" --> Q2{"Giá trị này có thể tính toán được từ Props hoặc State hiện có không?"}:::qNode
    Q2 -- "Có thể tính được" --> D["<b>DERIVED STATE ('Compute, Don't Duplicate')</b><br/>• Tính trực tiếp trong render body<br/>• Chỉ dùng useMemo nếu phép tính nặng (> 500 items)"]:::s3Node
    
    Q2 -- "Không tính được" --> Q3{"Người dùng có cần chia sẻ liên kết (Bookmark / Share URL) trạng thái này không?"}:::qNode
    Q3 -- "Có (Phân trang, bộ lọc, tab)" --> S3["<b>LỚP 3: URL STATE</b><br/>• Dùng useSearchParams()<br/>• Đồng bộ 100% với browser history"]:::s3Node
    
    Q3 -- "Không cần URL" --> Q4{"Đây là Form nhập liệu nhiều bước hay State phiên?"}:::qNode
    Q4 -- "Multi-step Wizard Form" --> S4_WIZ["<b>MULTI-STEP FORM DRAFT STATE</b><br/>• Lưu tạm trong Local Wizard Store hoặc URL ?step=X<br/>• Tự hủy khi hoàn tất submission hoặc thoát quy trình<br/>• CẤM lưu vĩnh viễn vào Global App Store"]:::s2Node
    Q4 -- "Trạng thái phiên (Auth, Theme)" --> S2["<b>LỚP 2: GLOBAL CLIENT STATE (Zustand)</b><br/>• Bắt buộc Atomic Selector (useShallow)<br/>• Dùng middleware persist có partialize"]:::s2Node
    
    Q4 -- "Chỉ phục vụ tương tác 1 component" --> S4["<b>LỚP 4: LOCAL UI STATE</b><br/>• Dùng useState() hoặc useReducer()<br/>• Tự giải phóng khi component unmount"]:::s4Node
```

### Bộ 6 câu hỏi vàng định vị State

1. **Câu hỏi 1 (Server hay Client):** *"Dữ liệu này có phải do máy chủ sở hữu, cần gọi API để lấy và có thể bị người dùng khác thay đổi cùng lúc không?"*  
   ➔ Nếu **CÓ**: Chọn ngay **Lớp 1 (Server State)**. Tuyệt đối không sao chép về Zustand.
2. **Câu hỏi 2 (Realtime hay REST):** *"Dữ liệu có đến từ kênh kết nối Socket liên tục (tin nhắn chat, thông báo đẩy) không?"*  
   ➔ Nếu **CÓ**: Nhận sự kiện Socket và cập nhật trực tiếp vào TanStack Query cache (`queryClient.setQueryData`) hoặc `chatStore`.
3. **Câu hỏi 3 (Gốc hay Dẫn xuất):** *"Có thể suy ra giá trị này từ mảng danh sách, prop đầu vào hoặc state khác không?"*  
   ➔ Nếu **CÓ**: Chọn ngay **Derived State**. Tuyệt đối không tạo thêm `useState` và không dùng `useEffect`.
4. **Câu hỏi 4 (Khả năng Bookmark):** *"Nếu người dùng copy đường dẫn gửi cho đồng nghiệp, người nhận có mong muốn nhìn thấy đúng trang, đúng bộ lọc và đúng từ khóa tìm kiếm đó không?"*  
   ➔ Nếu **CÓ**: Chọn ngay **Lớp 3 (URL State)** qua `useSearchParams`.
5. **Câu hỏi 5 (Form nhiều bước):** *"Dữ liệu này có phải là bản nháp đang nhập dở của quy trình tạo mới 3-4 bước không?"*  
   ➔ Nếu **CÓ**: Dùng URL parameter `?step=X` kết hợp scoped wizard state hoặc `sessionStorage`, xóa sạch khi submit thành công.
6. **Câu hỏi 6 (Trạng thái giao diện nhất thời):** *"Trạng thái này có mất đi khi người dùng chuyển trang hoặc đóng giao diện không?"*  
   ➔ Nếu **CÓ**: Chọn **Lớp 4 (Local UI State)** qua `useState`.

---

## 5. Nguyên Tắc Vàng: "Compute, Don't Duplicate" (Derived State)

Nguyên lý quan trọng nhất trong việc quản lý trạng thái của RoGym là: **"Compute, Don't Duplicate" (Tính toán trực tiếp, Không nhân bản State)**. Bất kỳ giá trị nào có thể tính toán được từ Props hoặc State hiện có đều KHÔNG được phép lưu vào một `useState` mới và KHÔNG được phép dùng `useEffect` để đồng bộ.

---

### 3 Anti-Patterns phổ biến của `useEffect`

#### ❌ Anti-Pattern 1: Props Mirroring (Sao chép Props vào State)
- **Vấn đề:** Khi sao chép một prop vào state cục bộ rồi dùng `useEffect` để cập nhật lại khi prop thay đổi, component sẽ phải chịu 2 lần render (double-render) và đối mặt với nguy cơ dữ liệu state bị lệch pha (desync).

```tsx
// ❌ ANTI-PATTERN: Lạm dụng useState + useEffect để sao chép dữ liệu từ Server/Props
function TrainerRatingBad({ rating, reviewsCount }: { rating: number; reviewsCount: number }) {
  const [isTopRated, setIsTopRated] = useState(false)
  const [displayText, setDisplayText] = useState('')

  useEffect(() => {
    // Gây double-render và tiềm ẩn race condition
    setIsTopRated(rating >= 4.8 && reviewsCount >= 50)
    setDisplayText(`Đánh giá: ${rating.toFixed(1)} (${reviewsCount} lượt)`)
  }, [rating, reviewsCount])

  return <Badge tone={isTopRated ? 'accent' : 'neutral'}>{displayText}</Badge>
}
```

```tsx
// ✅ CHUẨN MỰC ROGYM: Tính toán trực tiếp trong Render Body (Derived State)
function TrainerRatingGood({ rating, reviewsCount }: { rating: number; reviewsCount: number }) {
  // Tính toán thuần túy, 0 overhead, luôn đồng bộ 100% với props
  const isTopRated = rating >= 4.8 && reviewsCount >= 50
  const displayText = `Đánh giá: ${rating.toFixed(1)} (${reviewsCount} lượt)`

  return <Badge tone={isTopRated ? 'accent' : 'neutral'}>{displayText}</Badge>
}
```

---

#### ❌ Anti-Pattern 2: Chaining Effects (Hiệu ứng dây chuyền)
- **Vấn đề:** Thay đổi State A kích hoạt Effect A ➔ Effect A cập nhật State B ➔ Kích hoạt Effect B ➔ Cập nhật State C. Đây là thủ phạm chính gây ra giật lag giao diện và bug khó tái hiện.

```tsx
// ❌ ANTI-PATTERN: Effect dây chuyền xử lý chọn gói và tính tổng tiền
function PackageCheckoutBad({ selectedPkg }: { selectedPkg: Package }) {
  const [subTotal, setSubTotal] = useState(0)
  const [tax, setTax] = useState(0)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    setSubTotal(selectedPkg.price)
  }, [selectedPkg])

  useEffect(() => {
    setTax(subTotal * 0.1)
  }, [subTotal])

  useEffect(() => {
    setTotal(subTotal + tax)
  }, [subTotal, tax])

  return <p>Tổng cộng: {total} VNĐ</p>
}
```

```tsx
// ✅ CHUẨN MỰC ROGYM: Phép tính toán học thuần túy trong Render Body
function PackageCheckoutGood({ selectedPkg }: { selectedPkg: Package }) {
  const subTotal = selectedPkg.price
  const tax = Math.round(subTotal * 0.1)
  const total = subTotal + tax

  return <p className="font-semibold text-white">Tổng cộng: {total.toLocaleString('vi-VN')} VNĐ</p>
}
```

---

#### ❌ Anti-Pattern 3: Dùng `useEffect` để Reset State khi ID thay đổi
- **Vấn đề:** Khi người dùng chuyển sang xem chi tiết hội viên hoặc gói tập khác, kỹ sư dùng `useEffect` lắng nghe `memberId` để reset form state. Điều này khiến form cũ nhấp nháy hiển thị dữ liệu cũ trong 1 tick trước khi được reset.

```tsx
// ❌ ANTI-PATTERN: Reset state thủ công bằng useEffect
function MemberNoteEditorBad({ memberId }: { memberId: string }) {
  const [note, setNote] = useState('')

  useEffect(() => {
    // Component vẫn giữ state cũ cho đến khi effect này được kích hoạt
    setNote('')
  }, [memberId])

  return <Input value={note} onChange={(e) => setNote(e.target.value)} />
}
```

```tsx
// ✅ CHUẨN MỰC ROGYM: Khai thác cơ chế React Key để reset tự nhiên
// Khi memberId thay đổi, React tự động unmount component cũ và mount component mới toanh!
function MemberDetailPage({ memberId }: { memberId: string }) {
  return <MemberNoteEditor key={memberId} memberId={memberId} />
}

function MemberNoteEditor({ memberId }: { memberId: string }) {
  // State tự động khởi tạo lại từ đầu mỗi khi memberId thay đổi qua prop key ở component cha
  const [note, setNote] = useState('')
  return <Input value={note} onChange={(e) => setNote(e.target.value)} />
}
```

---

### Quy Tắc Định Lượng: Render Trực Tiếp vs `useMemo`

| Tiêu Chí | Tính Toán Trực Tiếp (Mặc Định Tuyệt Đối) | Chỉ Dùng `useMemo` Khi |
| :--- | :--- | :--- |
| **Quy mô dữ liệu** | Mảng < 500 phần tử | Mảng lớn (> 500-1.000 phần tử) hoặc cây dữ liệu sâu |
| **Độ phức tạp thuật toán** | Lọc mảng đơn giản (`filter`), ánh xạ (`map`), tính tổng (`reduce`), format chuỗi | Sắp xếp đa tiêu chí phức tạp, tìm kiếm regex toàn văn, thuật toán đồ thị |
| **Thời gian thực thi** | < 1ms (hầu hết các phép tính giao diện) | > 2-5ms (đo được bằng `console.time` hoặc React Profiler) |
| **Quan hệ phụ thuộc** | Giá trị chỉ hiển thị trực tiếp lên JSX | Object/Array được truyền vào `dependency array` của hook khác hoặc component bọc `React.memo` |

> [!WARNING]
> **Kỷ Luật Bộ Nhớ:** CẤM bọc `useMemo` cho các phép tính đơn giản như `rating >= 4.8`, `specialties.join(', ')`, hoặc `packages.filter(...)` với mảng vài chục phần tử. Chi phí khởi tạo và so sánh dependency của `useMemo` trong những trường hợp này còn tốn tài nguyên hơn chính phép tính đó!

---

### Kỹ Thuật Reset State Tự Nhiên Bằng React Key

Khi một component phụ thuộc vào tham số định danh như `id`, `memberId` hay `packageId`, kỹ sư không được viết effect reset thủ công. Thay vào đó, khai thác nguyên lý reconciliation của React bằng cách gán `key={id}` ở component cha:
- React sẽ tự động hủy toàn bộ state cũ và khởi tạo instance mới toanh.
- Triệt tiêu 100% bug nhấp nháy dữ liệu cũ (flickering bug).
- Mã nguồn ngắn gọn, tường minh và không cần dependency array phức tạp.

---

## 6. Đặc Tả Triển Khai Chuyên Sâu Từng Lớp State

### Lớp 1: Server State với TanStack Query v5 & Query Key Factory

Mọi truy vấn dữ liệu từ API bắt buộc phải đi qua custom query hook và dùng **Query Key Factory** tại [`@/lib/query-keys.ts`](../src/lib/query-keys.ts):

```tsx
// client/src/hooks/queries/useActivePackagesQuery.ts
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import packageService, { type Package } from '@/services/package.service'
import { queryKeys } from '@/lib/query-keys'

export function useActivePackagesQuery(): UseQueryResult<Package[], Error> {
  return useQuery({
    // 1. Sử dụng đúng Query Key Factory chuẩn hóa
    queryKey: queryKeys.packages.active(),
    // 2. Query Function gọi REST Service
    queryFn: async () => {
      const res = await packageService.list({ status: 'active' })
      return res.data
    },
    // 3. Chuyển đổi dữ liệu tối ưu qua select (TkDodo Guideline)
    select: (packages: Package[]) => packages.filter((pkg) => Number(pkg.price) > 0),
    // 4. Cấu hình staleTime hợp lý (5 phút)
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })
}
```

---

### Lớp 2: Global Client State với Zustand & Atomic Selectors

Để bảo vệ ứng dụng khỏi hiện tượng over-rendering, kỹ sư **bắt buộc** phải sử dụng Atomic Selectors khi tiêu thụ Zustand Store:

```tsx
// ✅ DO: Atomic Selectors — Chỉ re-render khi trường dữ liệu được chọn thay đổi
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { useShallow } from 'zustand/react/shallow'

export function UserNavProfile() {
  // 1. Đọc từng trường riêng lẻ qua selector
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  // 2. Đọc nhiều trường action cùng lúc với useShallow để giữ tham chiếu ổn định
  const { clearAuth } = useAuthStore(
    useShallow((state) => ({
      clearAuth: state.clearAuth,
    }))
  )

  const hasActiveSub = useSubscriptionStore((state) => state.hasActiveSub)

  if (!isAuthenticated || !user) return null

  return (
    <aside aria-label="Thông tin hội viên">
      <p className="text-sm font-medium text-white">{user.fullName}</p>
      {hasActiveSub && <Badge tone="accent">Đang kích hoạt</Badge>}
    </aside>
  )
}
```

---

### Lớp 3: URL State với `useSearchParams`

URL State là nguồn chân lý cho các thông số hiển thị mà người dùng có nhu cầu chia sẻ hoặc lưu dấu (deep-linking):

```tsx
import { useSearchParams } from 'react-router-dom'

export function usePackageUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const billingCycle = searchParams.get('cycle') || 'all'
  const searchQuery = searchParams.get('q') || ''

  const setBillingCycle = (cycle: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (cycle === 'all') {
        next.delete('cycle')
      } else {
        next.set('cycle', cycle)
      }
      return next
    })
  }

  const setSearchQuery = (q: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (!q.trim()) {
        next.delete('q')
      } else {
        next.set('q', q.trim())
      }
      return next
    })
  }

  return { billingCycle, searchQuery, setBillingCycle, setSearchQuery }
}
```

---

### Lớp 4: Local UI State với Primitive Boundaries

Local UI State chỉ được phép quản lý trạng thái nhất thời của tương tác (như đóng/mở panel, trạng thái loading cục bộ, input chưa submit):

```tsx
import { useState } from 'react'
import { Card, Button, Form, FormField, Input, SubmitButton } from '@/components/ui'

export function QuickDiscountModal({ onApply }: { onApply: (code: string) => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const [code, setCode] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onApply(code)
    setIsOpen(false)
  }

  if (!isOpen) {
    return (
      <Button variant="outline-white" size="compact" onClick={() => setIsOpen(true)}>
        Nhập mã giảm giá
      </Button>
    )
  }

  return (
    <Card as="aside" variant="compact" aria-label="Hộp thoại nhập mã giảm giá">
      <Form onSubmit={handleSubmit} className="space-y-3">
        <FormField label="Mã ưu đãi">
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="ROGYM2026" />
        </FormField>
        <footer className="flex gap-2">
          <Button variant="outline-white" size="compact" onClick={() => setIsOpen(false)}>
            Hủy
          </Button>
          <SubmitButton size="compact">Áp dụng</SubmitButton>
        </footer>
      </Form>
    </Card>
  )
}
```

---

## 7. Case Study Thực Chiến Đa Tầng: Chọn & Thanh Toán Gói Tập (Payment Flow)

Dưới đây là ví dụ chuẩn mực kết hợp hoàn chỉnh **cả 4 lớp State** trong một màn hình thực tế của RoGym: **Đăng Ký & Thanh Toán Gói Hội Viên** ([`PaymentPage.tsx`](../src/pages/member/subscription/PaymentPage.tsx)).

Ví dụ tuân thủ nghiêm ngặt:
- 100% Semantic HTML (Dùng `Page`, `Card as="section"`, `Card as="aside"`, `Form`, `SubmitButton`, `Button`, `Badge`).
- Phân định rõ ràng giữa Server State, Global State, URL State, Local State và Derived State.
- Sử dụng đúng Query Key Factory tại `@/lib/query-keys.ts`.

```tsx
import { useState, useTransition } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Page,
  PageHeader,
  Card,
  Badge,
  Button,
  Form,
  FormField,
  Input,
  SubmitButton,
  Alert,
} from '@/components/ui'
import { useActivePackagesQuery } from '@/hooks/queries/useActivePackagesQuery'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { queryKeys } from '@/lib/query-keys'
import subscriptionService from '@/services/subscription.service'
import type { Package } from '@/services/package.service'
import { usePackageUrlFilters } from '@/hooks/usePackageUrlFilters'

export function PackagePaymentFlow() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [, startTransition] = useTransition()

  // =========================================================================
  // 1. LỚP 1: SERVER STATE (TanStack Query v5)
  // =========================================================================
  const { data: packages = [], isLoading, isError } = useActivePackagesQuery()

  // =========================================================================
  // 2. LỚP 2: GLOBAL CLIENT STATE (Zustand Store)
  // =========================================================================
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const setResolvedStatus = useSubscriptionStore((s) => s.setResolvedStatus)

  // =========================================================================
  // 3. LỚP 3: URL STATE (React Router Search Params)
  // =========================================================================
  const { billingCycle, setBillingCycle } = usePackageUrlFilters()

  // =========================================================================
  // 4. LỚP 4: LOCAL UI STATE (React useState)
  // =========================================================================
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null)
  const [promoCode, setPromoCode] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // =========================================================================
  // 5. DERIVED STATE (Compute, Don't Duplicate — Tính toán trực tiếp trong Render)
  // =========================================================================
  const displayedPackages = packages.filter((pkg) => {
    if (billingCycle === 'all') return true
    return pkg.durationMonths >= 12 ? billingCycle === 'yearly' : billingCycle === 'monthly'
  })

  const selectedPackage = packages.find((pkg) => pkg.packageId === selectedPackageId) || null
  const subTotal = selectedPackage ? selectedPackage.price : 0
  const vatAmount = Math.round(subTotal * 0.1)
  const totalAmount = subTotal + vatAmount
  const isVipEligible = Boolean(selectedPackage && selectedPackage.price >= 5000000)

  // =========================================================================
  // HANDLERS (Thao tác xử lý sự kiện & cập nhật đa tầng)
  // =========================================================================
  const handleSelectPackage = (packageId: number) => {
    setSelectedPackageId(packageId)
    setErrorMessage(null)
  }

  const handleCycleTab = (cycle: string) => {
    startTransition(() => {
      setBillingCycle(cycle)
    })
  }

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedPackage) {
      setErrorMessage('Vui lòng chọn một gói tập trước khi thanh toán.')
      return
    }

    if (!isAuthenticated || !user?.memberId) {
      navigate('/login?returnTo=/member/payment')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      // 1. Gọi Service tạo subscription
      await subscriptionService.create(user.memberId, selectedPackage.packageId)

      // 2. Cập nhật Global Store
      setResolvedStatus(true, user.memberId)

      // 3. Vô hiệu hóa Server State cache theo đúng Query Key Factory
      await queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.all,
      })

      navigate('/member/payment/success')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Thanh toán thất bại, vui lòng thử lại.'
      setErrorMessage(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <Page title="Đăng Ký Gói Hội Viên"><p className="text-gray-400">Đang nạp danh sách gói tập...</p></Page>
  }

  if (isError) {
    return (
      <Page title="Đăng Ký Gói Hội Viên">
        <Alert variant="danger">Không thể tải danh sách gói tập. Vui lòng thử lại sau.</Alert>
      </Page>
    )
  }

  return (
    <Page title="Đăng Ký Gói Hội Viên">
      <PageHeader
        title="Chọn Gói Tập & Thanh Toán"
        subtitle="Hệ thống tự động kích hoạt ngay sau khi hoàn tất thủ tục."
      />

      {errorMessage && (
        <Alert variant="danger" className="mb-6">
          {errorMessage}
        </Alert>
      )}

      {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Layout Grid 2 cột theo thiết kế RoGym] */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CỘT TRÁI: DANH SÁCH GÓI TẬP */}
        <Card as="section" aria-labelledby="package-list-heading" className="lg:col-span-2">
          <header className="flex items-center justify-between pb-4 border-b border-[var(--rogym-border)]">
            <h2 id="package-list-heading" className="text-lg font-bold text-white">
              Gói Tập Hiện Có
            </h2>
            {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Nút lọc chuyển đổi chu kỳ thanh toán] */}
            <div className="flex gap-2">
              <Button
                variant={billingCycle === 'all' ? 'primary' : 'outline-white'}
                size="compact"
                onClick={() => handleCycleTab('all')}
              >
                Tất cả
              </Button>
              <Button
                variant={billingCycle === 'monthly' ? 'primary' : 'outline-white'}
                size="compact"
                onClick={() => handleCycleTab('monthly')}
              >
                Theo tháng
              </Button>
              <Button
                variant={billingCycle === 'yearly' ? 'primary' : 'outline-white'}
                size="compact"
                onClick={() => handleCycleTab('yearly')}
              >
                Theo năm
              </Button>
            </div>
          </header>

          <ul className="mt-4 space-y-3" role="list">
            {displayedPackages.map((pkg) => {
              const isSelected = pkg.packageId === selectedPackageId
              return (
                <li key={pkg.packageId}>
                  <Card
                    as="article"
                    variant={isSelected ? 'accent' : 'compact'}
                    aria-label={`Gói ${pkg.name}`}
                  >
                    <header className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-white">{pkg.name}</h3>
                      {pkg.price >= 5000000 && <Badge tone="accent">VIP Package</Badge>}
                    </header>
                    <p className="mt-2 text-sm text-[var(--rogym-text-secondary)]">
                      {pkg.durationMonths} tháng tập luyện không giới hạn
                    </p>
                    <footer className="mt-4 flex items-center justify-between">
                      <p className="text-base font-bold text-white">
                        {pkg.price.toLocaleString('vi-VN')} VNĐ
                      </p>
                      <Button
                        variant={isSelected ? 'primary' : 'outline-white'}
                        size="compact"
                        onClick={() => handleSelectPackage(pkg.packageId)}
                      >
                        {isSelected ? 'Đang chọn' : 'Chọn gói'}
                      </Button>
                    </footer>
                  </Card>
                </li>
              )
            })}
          </ul>
        </Card>

        {/* CỘT PHẢI: BẢNG TÍNH TIỀN VÀ THANH TOÁN */}
        <Card as="aside" aria-labelledby="invoice-heading">
          <header className="pb-3 border-b border-[var(--rogym-border)]">
            <h2 id="invoice-heading" className="text-lg font-bold text-white">
              Tóm Tắt Hóa Đơn
            </h2>
          </header>

          <Form onSubmit={handleCheckout} className="mt-4 space-y-4">
            <section aria-label="Chi tiết phí">
              <dl className="space-y-2 text-sm">
                {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Flex row wrapper cho cặp dt/dd trong dl] */}
                <div className="flex justify-between text-[var(--rogym-text-secondary)]">
                  <dt>Tạm tính:</dt>
                  <dd>{subTotal.toLocaleString('vi-VN')} VNĐ</dd>
                </div>
                {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Flex row wrapper cho cặp dt/dd trong dl] */}
                <div className="flex justify-between text-[var(--rogym-text-secondary)]">
                  <dt>VAT (10%):</dt>
                  <dd>{vatAmount.toLocaleString('vi-VN')} VNĐ</dd>
                </div>
                {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [Flex row wrapper cho cặp dt/dd trong dl] */}
                <div className="flex justify-between pt-2 border-t border-[var(--rogym-border)] text-base font-bold text-white">
                  <dt>Tổng thanh toán:</dt>
                  <dd>{totalAmount.toLocaleString('vi-VN')} VNĐ</dd>
                </div>
              </dl>
              {isVipEligible && (
                <p className="mt-2 text-xs text-emerald-400">
                  ★ Bạn được tặng 2 buổi huấn luyện cá nhân miễn phí!
                </p>
              )}
            </section>

            <FormField label="Mã ưu đãi (nếu có)">
              <Input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Nhập mã ưu đãi"
              />
            </FormField>

            <footer>
              <SubmitButton
                fullWidth
                loading={isSubmitting}
                disabled={!selectedPackage || isSubmitting}
              >
                Xác Nhận & Thanh Toán
              </SubmitButton>
            </footer>
          </Form>
        </Card>
      </div>
    </Page>
  )
}
```

---

## 8. Phân Tích Đối Sánh: Anti-Patterns vs Chuẩn Mực RoGym

Bảng ma trận dưới đây tổng hợp 6 cặp sai lầm kinh điển trong quản lý trạng thái, phân tích rõ hậu quả kỹ thuật và giải pháp chuẩn hóa bắt buộc áp dụng trong toàn bộ codebase RoGym:

| STT | Vấn Đề Kỹ Thuật | ❌ Anti-Pattern Bị Cấm | ✅ Chuẩn Mực RoGym Bắt Buộc | Tác Động Rủi Ro Nếu Vi Phạm |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Lưu trữ Server State** | Lưu dữ liệu API vào Zustand hoặc `useState` cục bộ, tự viết cờ `loading`, `error` | Bắt buộc dùng `TanStack Query v5` kết hợp custom query hooks | Dữ liệu bị lỗi thời (stale), không có cơ chế auto-refetch khi focus tab/reconnect, code boilerplate phình to gấp 3 lần. |
| **2** | **Quản lý Query Keys** | Hardcode query keys tự do dạng chuỗi hoặc mảng: `['packages', 'active']` | Bắt buộc dùng **Query Key Factory** tại [`@/lib/query-keys.ts`](../src/lib/query-keys.ts) | Sai chính tả (typo) giữa nơi query và nơi invalidate cache khiến cache không được làm mới, vỡ tính toàn vẹn dữ liệu. |
| **3** | **Tiêu thụ Zustand Store** | Subscribe toàn bộ store: `const { user, token } = useAuthStore()` | Bắt buộc dùng **Atomic Selectors**: `const user = useAuthStore(s => s.user)` hoặc `useShallow` | Component bị re-render dây chuyền mỗi khi bất kỳ trường nào trong store thay đổi dù component hoàn toàn không sử dụng trường đó. |
| **4** | **Trạng thái phân trang & lọc** | Lưu số trang, tab đang chọn, keyword vào `useState` cục bộ | Bắt buộc dùng **URL State** qua `useSearchParams` | Người dùng reload trang (F5) hoặc copy đường dẫn gửi cho người khác bị mất trắng bộ lọc, giao diện trở về mặc định (phá vỡ UX). |
| **5** | **Đồng bộ State dẫn xuất** | Dùng `useState` phụ + `useEffect` để gán lại giá trị khi props/state gốc thay đổi | Bắt buộc dùng **Derived State** ("Compute, Don't Duplicate") tính trực tiếp trong render body | Gây hiện tượng double-render, giật lag giao diện, tiềm ẩn race condition và tạo ra luồng dữ liệu ziczac không thể debug. |
| **6** | **Tối ưu hóa ghi nhớ (Memoization)** | Bọc `useMemo` bừa bãi cho các phép tính O(1) đơn giản: `useMemo(() => rating >= 4.8, [rating])` | Tính toán trực tiếp trong render body; chỉ dùng `useMemo` khi mảng > 500 items hoặc phép tính nặng đo được > 2ms | Chi phí cấp phát bộ nhớ và so sánh dependency array của `useMemo` tốn tài nguyên hơn chính phép tính, làm suy giảm hiệu năng thực tế. |

---

## 9. Bảng Checklist Định Lượng 10 Tiêu Chuẩn State Management Trước Khi Mở PR

Bảng tiêu chuẩn phục vụ Developer tự kiểm tra và Tech Lead / Reviewer đối soát trong quá trình Code Review:

| STT | Tiêu Chí Kiểm Tra State Management | Mã Rule Liên Quan | Ngưỡng Định Lượng / Yêu Cầu Kỹ Thuật | Phương Thức Kiểm Tra & Mã Lệnh | Trạng Thái |
| :---: | :--- | :---: | :--- | :--- | :---: |
| **1** | **Phân tầng chuẩn xác** | Tiêu chuẩn 02 | Dữ liệu thuộc đúng 1 trong 4 tầng (Server, Global, URL, Local UI) theo State Decision Tree. | Code Review & Kiến trúc luồng | Bắt buộc |
| **2** | **100% Server State qua React Query** | Tiêu chuẩn 05 | Không lưu bất kỳ dữ liệu API nào trong Zustand hay `useState`. | Code Review data ownership | Bắt buộc |
| **3** | **Query Key Factory tập trung** | Tiêu chuẩn 05 | 100% query keys gọi từ `@/lib/query-keys.ts` (10 domains); tuyệt đối không có key trần. | `grep -rn "queryKey:" client/src/pages` | Bắt buộc |
| **4** | **Stale Time có chủ đích** | Tiêu chuẩn 05 | Query danh mục ít biến động cấu hình `staleTime: 5 * 60 * 1000`; không để 0 vô lý gây spam request. | Code Review query config | Bắt buộc |
| **5** | **Invalidation chuẩn xác** | Tiêu chuẩn 05 | Sau mutation, gọi `invalidateQueries` đúng namespace của query key factory. | Code Review mutation hooks | Bắt buộc |
| **6** | **Zustand Atomic Selectors** | Tiêu chuẩn 06 | 100% lệnh đọc store dùng `useStore(s => s.field)` hoặc `useShallow`; cấm destructure root store. | `grep -rn "useAuthStore()" client/src` | Bắt buộc |
| **7** | **Khử useEffect thừa (Derived State)** | Tiêu chuẩn 04 | Không có `useEffect` đồng bộ state phụ; 100% logic phụ thuộc là Derived State thuần túy. | Code Review effect hooks | Bắt buộc |
| **8** | **Reset state tự nhiên qua Key** | Tiêu chuẩn 19 | Reset form khi đổi ID thông qua prop `key={id}` ở component cha; không viết effect reset thủ công. | Code Review component tree | Bắt buộc |
| **9** | **URL State First** | Tiêu chuẩn 07 | Phân trang, tab, search query, filter được đồng bộ 2 chiều vào `useSearchParams`. | Code Review URL params | Bắt buộc |
| **10** | **Local UI State gọn gàng** | Tiêu chuẩn 03 | Local state chỉ quản lý tương tác nhất thời; dùng 100% UI Primitives chuẩn hệ thống. | `node client/scripts/audit-conventions.mjs` | Bắt buộc |

---

## 10. Ánh Xạ Tooling Kiểm Toán CI & Static Rules

Quy chuẩn quản lý trạng thái được bảo đảm tự động qua hệ thống kiểm toán CI Gatekeeper:

| Mã Rule | Tên Quy Tắc Kiểm Toán | Loại Vi Phạm | Cơ Chế Kiểm Tra | Hành Động Khắc Phục Khi Bị Báo Lỗi |
| :---: | :--- | :---: | :--- | :--- |
| **RULE-14** | `NO_HARDCODED_API_URL` | 🔴 **ERROR** | Script quét chuỗi URL cứng trên page (`/api/v1/...`) | Cấm gọi fetch/axios trực tiếp với URL cứng trong component $\rightarrow$ Chuyển vào `services/*.service.ts` và bọc trong TanStack Query hook. |
| **RULE-19** | `PURE_RENDER_IMMUTABILITY` | 🟡 **WARNING** | Phân tích AST / Code Review | Cấm làm biến đổi (mutate) props hoặc state trực tiếp trong render body; cấm side-effects trong hàm thuần túy. |
| **RULE-04** | `SENSIBLE_MEMOIZATION` | 🟡 **WARNING** | Code Review Gate | Cấm bọc `useMemo` cho chuỗi đơn giản $\rightarrow$ Tính toán trực tiếp trong thân hàm component. |

```bash
# Lệnh kiểm toán tĩnh hệ thống state & API calls
node client/scripts/audit-conventions.mjs

# Lệnh kiểm tra unit test cho store và custom hooks
npm --prefix client test -- src/stores/ --run
npm --prefix client test -- src/hooks/queries/ --run
```
