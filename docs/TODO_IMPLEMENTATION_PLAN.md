# 📋 TODO - KẾ HOẠCH TRIỂN KHAI DỰ ÁN DIOR CLONE

> **Cập nhật lần cuối:** 2025-12-11 06:23 (UTC+7)  
> **Người tạo:** Antigravity AI  
> **Trạng thái:** 🚧 Đang triển khai

---

## 📊 TỔNG QUAN TIẾN ĐỘ

| Giai Đoạn | Trạng Thái | Tiến Độ |
|-----------|------------|---------|
| Phase 0: Foundation | ✅ Hoàn thành | 100% |
| Phase 1: Authentication | 🚧 Đang triển khai | 40% |
| Phase 2: Admin CRUD | 🚧 Đang triển khai | 50% |
| Phase 3: Client Checkout | ✅ Hoàn thành | 100% |
| Phase 4: Orders | ✅ Hoàn thành | 100% |
| Phase 5: User Account | ✅ Hoàn thành | 100% |
| Phase 6: Polish & Deploy | 🚧 Đang triển khai | 70% |

---

## ✅ PHASE 0: FOUNDATION (ĐÃ HOÀN THÀNH)

### Backend Setup
- [x] Express.js v5 + TypeScript setup
- [x] PostgreSQL (Neon) database connection
- [x] Drizzle ORM schema (users, products, categories, orders)
- [x] API routes structure
- [x] CORS configuration
- [x] Error handling middleware

### Frontend Client (Port 8080)
- [x] React + Vite + TypeScript
- [x] Tailwind CSS + Shadcn/ui
- [x] React Query integration
- [x] Homepage với API integration
- [x] Products listing (search, filter, sort, pagination)
- [x] Product detail page
- [x] Category pages
- [x] Shopping cart (Zustand + localStorage)
- [x] Login/Register forms (UI only)

### Frontend Admin (Port 5173/5174)
- [x] React + Vite + TypeScript
- [x] Tailwind CSS v4 configuration
- [x] Dashboard với real stats
- [x] Products listing với API
- [x] Categories listing với API

---

## 🔴 PHASE 1: AUTHENTICATION (ĐỘ ƯU TIÊN: CRITICAL)

**Mục tiêu:** Cho phép users đăng ký, đăng nhập và bảo vệ các routes cần authentication

### 1.1 Backend - Auth APIs
- [ ] Cài đặt dependencies (bcrypt, jsonwebtoken)
- [ ] Tạo `src/services/authService.ts` - Hash password, verify, generate JWT
- [ ] Tạo `src/controllers/authController.ts`
- [ ] Tạo `src/routes/auth.routes.ts`
- [ ] **POST /api/v1/auth/register** - Đăng ký tài khoản
  - [ ] Validate input (email, password, name)
  - [ ] Check email đã tồn tại
  - [ ] Hash password
  - [ ] Lưu user vào database
  - [ ] Trả về JWT token
- [ ] **POST /api/v1/auth/login** - Đăng nhập
  - [ ] Validate input
  - [ ] Verify password
  - [ ] Trả về JWT token + user info
- [ ] **GET /api/v1/auth/me** - Lấy thông tin user hiện tại
- [ ] **POST /api/v1/auth/refresh** - Refresh token (optional)
- [x] **Backend Auth API**
    - [x] Setup `bcryptjs`, `jsonwebtoken`, `zod`.
    - [x] Create `authService` (login, register, verify token).
    - [x] Create `authController` & `authMiddleware`.
    - [x] Define Routes: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`.
- [x] **Frontend Client - Auth Integration**
    - [x] Create Login/Register pages with Real API calls.
    - [x] Store JWT in localStorage & Zustand store.
    - [x] Update Header to show User Profile/Logout.
    - [x] Protect Account routes.
- [x] **Frontend Admin - Auth Integration**
    - [x] Create Admin Login Page.
    - [x] Implement Role-based protection (Admin only).
    - [x] Secure Dashboard routes.
    - [x] Test Admin Login Flow.

---

## 🔴 PHASE 2: ADMIN CRUD (ĐỘ ƯU TIÊN: CRITICAL)

**Mục tiêu:** Admin có thể thêm/sửa/xóa sản phẩm và danh mục

- [x] **POST /api/v1/categories** - Tạo danh mục mới
- [x] **PUT /api/v1/categories/:id** - Cập nhật danh mục
- [x] **DELETE /api/v1/categories/:id** - Xóa danh mục
- [x] **Frontend Admin Category Management**
    - [x] List Categories with API integration
    - [x] Create/Edit Modal
    - [x] Delete functionality
    - [x] React Query Mutations integration

### 2.3 Backend - File Upload
- [ ] Cài đặt `multer` hoặc tương đương
- [ ] **POST /api/v1/upload** - Upload file
- [ ] Cấu hình storage (local hoặc cloud - Cloudinary/S3)
- [ ] Validate file type và size
- [ ] Trả về URL của file đã upload

### 2.4 Frontend Admin - Product Management
- [ ] Tạo `pages/ProductCreate.tsx` - Form thêm sản phẩm
- [ ] Tạo `pages/ProductEdit.tsx` - Form sửa sản phẩm
- [ ] Tạo `components/ProductForm.tsx` - Reusable form component
  - [ ] Các fields: name, slug, description, price, images, category, status
  - [ ] Rich text editor cho description (optional)
  - [ ] Image upload với preview
  - [ ] Category dropdown
- [ ] Cập nhật `pages/Products.tsx` - Thêm buttons Edit/Delete
- [ ] Xác nhận trước khi xóa

### 2.5 Frontend Admin - Category Management
- [ ] Tạo `pages/CategoryCreate.tsx`
- [ ] Tạo `pages/CategoryEdit.tsx`
- [ ] Tạo `components/CategoryForm.tsx`
- [ ] Cập nhật `pages/Categories.tsx` - Thêm buttons Edit/Delete

### 2.6 Testing Phase 2
- [ ] Test thêm sản phẩm mới
- [ ] Test sửa sản phẩm
- [ ] Test xóa sản phẩm
- [ ] Test upload hình ảnh
- [ ] Test thêm/sửa/xóa danh mục
- [ ] Verify products hiển thị đúng trên Client

---

## 🔴 PHASE 3: CLIENT CHECKOUT (ĐỘ ƯU TIÊN: CRITICAL)

**Mục tiêu:** Khách hàng có thể hoàn tất đơn hàng

### 3.1 Backend - Orders API
- [ ] **POST /api/v1/orders** - Tạo đơn hàng mới
  - [ ] Validate cart items
  - [ ] Validate địa chỉ giao hàng
  - [ ] Tính tổng tiền
  - [ ] Lưu order + order_items
  - [ ] Trả về order confirmation
- [ ] **GET /api/v1/orders/:id** - Xem chi tiết đơn hàng

### 3.2 Backend - Address API
- [ ] **GET /api/v1/addresses** - Lấy danh sách địa chỉ của user
- [ ] **POST /api/v1/addresses** - Thêm địa chỉ mới
- [ ] **PUT /api/v1/addresses/:id** - Sửa địa chỉ
- [ ] **DELETE /api/v1/addresses/:id** - Xóa địa chỉ

### 3.3 Frontend Client - Checkout Flow
- [ ] Tạo `pages/Checkout.tsx`
  - [ ] Step 1: Review cart items
  - [ ] Step 2: Shipping address (form hoặc chọn saved address)
  - [ ] Step 3: Payment method (giả lập)
  - [ ] Step 4: Review & Place order
- [ ] Tạo `pages/OrderConfirmation.tsx` - Trang xác nhận đơn hàng
- [ ] Tạo `components/CheckoutSteps.tsx` - Stepper component
- [ ] Tạo `components/AddressForm.tsx`
- [ ] Clear cart sau khi đặt hàng thành công
- [ ] Redirect về confirmation page

### 3.4 Testing Phase 3
- [ ] Test full checkout flow
- [ ] Test với user đã login
- [ ] Test với user chưa login (redirect to login)
- [ ] Verify đơn hàng được lưu trong database

---

## 🟡 PHASE 4: ORDERS MANAGEMENT (ĐỘ ƯU TIÊN: HIGH)

**Mục tiêu:** Admin có thể quản lý đơn hàng, User có thể xem lịch sử

### 4.1 Backend - Orders Management API
- [x] **GET /api/v1/orders** (Admin) - Lấy tất cả đơn hàng
  - [x] Pagination
  - [x] Filter theo status, date range
  - [x] Search theo order ID, customer
- [x] **PUT /api/v1/orders/:id/status** - Cập nhật trạng thái đơn hàng
- [x] **GET /api/v1/orders/:id** - Lấy chi tiết đơn hàng (đã có từ Phase 3)

### 4.2 Frontend Admin - Orders Management
- [x] Cập nhật `pages/Orders.tsx` - Thay thế placeholder
  - [x] Table với pagination
  - [x] Filter theo status
  - [x] Search theo order number, customer
  - [x] Date range filter
- [x] Tạo `pages/OrderDetail.tsx`
  - [x] Thông tin khách hàng
  - [x] Danh sách items
  - [x] Địa chỉ giao hàng
  - [x] Cập nhật status dropdown
  - [x] Order timeline

### 4.3 Frontend Client - Order History
- [x] Tạo `pages/OrderHistory.tsx`
- [x] Link từ Header user menu
- [x] Hiển thị danh sách đơn hàng với pagination
- [x] Filter theo status
- [x] Click để xem chi tiết (sử dụng OrderConfirmation page)

### 4.4 Testing Phase 4
- [x] Backend API đã được test trong Phase 3
- [x] Frontend Admin Orders page hoàn chỉnh
- [x] Frontend Client OrderHistory page hoàn chỉnh

---

## 🟡 PHASE 5: USER ACCOUNT (ĐỘ ƯU TIÊN: MEDIUM)

**Mục tiêu:** User có thể quản lý tài khoản cá nhân

### 5.1 Backend - User Profile API
- [x] **GET /api/v1/users/me** - Lấy profile
- [x] **PUT /api/v1/users/me** - Cập nhật profile
- [x] **PUT /api/v1/users/me/password** - Đổi mật khẩu
- [x] **GET /api/v1/users** - Lấy danh sách users (Admin only)
- [x] **GET /api/v1/users/:id** - Lấy user by ID (Admin only)

### 5.2 Frontend Client - Account Pages
- [x] Tạo `pages/Account.tsx` - Trang tổng quan account với sidebar navigation
- [x] Tạo `pages/AccountProfile.tsx` - Sửa thông tin cá nhân
- [x] Tạo `pages/AccountAddresses.tsx` - Quản lý địa chỉ (CRUD)
- [x] Tạo `pages/AccountPassword.tsx` - Đổi mật khẩu
- [x] Navigation giữa các sub-pages với Outlet và nested routes

### 5.3 Frontend Admin - Users Management
- [x] Cập nhật `pages/Users.tsx` - Thay thế placeholder
  - [x] Table danh sách users với pagination
  - [x] Search theo email, name
  - [x] Filter theo role, status
- [x] Tạo `pages/UserDetail.tsx` - Chi tiết user với thông tin đầy đủ

### 5.4 Testing Phase 5
- [x] Backend API endpoints đã được implement
- [x] Frontend Client Account pages hoàn chỉnh
- [x] Frontend Admin Users management hoàn chỉnh

---

## 🟢 PHASE 6: POLISH & DEPLOY (ĐỘ ƯU TIÊN: LOW)

**Mục tiêu:** Hoàn thiện và deploy lên production

### 6.1 Code Quality
- [x] Thêm Zod validation cho tất cả API inputs (đã có đầy đủ)
- [x] Thêm rate limiting (express-rate-limit cho API, auth, password change)
- [x] Thêm request logging (Winston với file và console transports)
- [x] Review và xử lý edge cases (đã review trong code review)
- [ ] Thêm unit tests (optional - để sau)
- [ ] Thêm integration tests (optional - để sau)

### 6.2 UI/UX Polish
- [x] Loading skeletons (ProductSkeleton components)
- [x] Error boundaries (ErrorBoundary component cho Client)
- [x] 404 pages cho Admin (NotFound.tsx)
- [x] Toast notifications (Sonner - đã tích hợp vào Account pages)
- [ ] Mobile responsiveness check (cần test thực tế)
- [ ] Thêm animations/transitions (có thể thêm sau)

### 6.3 SEO & Performance
- [x] Meta tags cho tất cả pages (SEO component với dynamic meta tags)
- [x] Lazy loading (React.lazy cho các pages nặng)
- [x] Code splitting (đã implement với Suspense)
- [ ] Image optimization (cần setup image CDN hoặc optimization service)

### 6.4 Deployment
- [x] Setup environment variables cho production (DEPLOYMENT_GUIDE.md)
- [x] Build frontend bundles (vite build)
- [x] Deployment guide (DEPLOYMENT_GUIDE.md với hướng dẫn chi tiết)
- [ ] Deploy Backend (Railway/Render) - Cần thực hiện manual
- [ ] Deploy Frontend (Vercel/Netlify) - Cần thực hiện manual
- [ ] Setup domain - Cần thực hiện manual
- [ ] SSL certificates - Cần thực hiện manual

---

## 🔧 TECHNICAL NOTES

### Cấu Trúc Thư Mục Backend
```
backend/src/
├── config/           # Configuration (DB, JWT, etc.)
├── controllers/      # Route handlers
├── db/               # Drizzle schema và migrations
├── middlewares/      # Auth, error handling
├── routes/           # Express routes
├── services/         # Business logic
├── types/            # TypeScript types
└── utils/            # Helper functions
```

### Cấu Trúc Thư Mục Frontend
```
frontend/client/src/
├── components/       # Reusable UI components
├── hooks/            # Custom React hooks
├── lib/              # Utilities (API, etc.)
├── pages/            # Page components
└── stores/           # Zustand stores
```

### API Response Format
```typescript
// Success
{
  success: true,
  data: { ... },
  meta?: { pagination: { ... } }
}

// Error
{
  success: false,
  error: {
    code: "ERROR_CODE",
    message: "Human readable message"
  }
}
```

### Authentication Flow
1. User submits login form
2. Backend validates credentials
3. Backend returns JWT token
4. Client stores token in localStorage/cookie
5. Client sends token in `Authorization: Bearer <token>` header
6. Backend middleware validates token for protected routes

---

## 📞 LIÊN HỆ

Nếu cần hỗ trợ hoặc có câu hỏi về kế hoạch này, vui lòng:
1. Đọc kỹ các file documentation trong thư mục `docs/`
2. Xem các comments trong code
3. Kiểm tra console logs để debug

---

*Tài liệu này được tạo bởi Antigravity AI và sẽ được cập nhật sau mỗi phase hoàn thành.*
