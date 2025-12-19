# 📊 Frontend Admin Documentation
> DIOR Clone - Admin Dashboard

---

## Thông Tin Tổng Quan

| Thuộc Tính | Giá Trị |
|------------|---------|
| **Framework** | React 19.2.0 |
| **Build Tool** | Vite 7.2.4 |
| **Language** | TypeScript 5.9.3 |
| **Styling** | Tailwind CSS 4.1.17 |
| **Port** | 5173 |
| **Trạng Thái** | 🔶 Đang phát triển |

---

## 📁 Cấu Trúc Project

```
frontend/admin/
├── 📄 index.html
├── 📄 package.json
├── 📄 vite.config.ts
├── 📄 tailwind.config.js
├── 📄 postcss.config.js
├── 📄 tsconfig.json
├── 📂 public/
└── 📂 src/
    ├── 📄 main.tsx                   # Entry point
    ├── 📄 App.tsx                    # Router + routes
    ├── 📄 index.css                  # Tailwind + custom classes
    ├── 📂 assets/
    ├── 📂 components/
    │   └── 📂 layout/
    │       ├── index.ts
    │       ├── Header.tsx
    │       ├── Sidebar.tsx
    │       └── MainLayout.tsx
    ├── 📂 lib/                       # (Empty)
    └── 📂 pages/
        ├── index.ts
        ├── Dashboard.tsx
        └── Products.tsx
```

---

## 🧩 Components

### Layout Components

#### Sidebar.tsx (88 lines)
```typescript
interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}
```

**Features:**
- Collapsible sidebar (64px ↔ 256px)
- 6 navigation items với Lucide icons
- Active state highlighting
- Logo section
- Logout button

**Menu Items:**
| Icon | Label | Path |
|------|-------|------|
| LayoutDashboard | Dashboard | `/` |
| Package | Products | `/products` |
| FolderTree | Categories | `/categories` |
| ShoppingCart | Orders | `/orders` |
| Users | Users | `/users` |
| Settings | Settings | `/settings` |

#### Header.tsx (~55 lines)
```typescript
interface HeaderProps {
  isSidebarCollapsed: boolean;
}
```

**Features:**
- Search bar với placeholder
- Notification bell với badge
- User menu với avatar

#### MainLayout.tsx (~30 lines)
- Wrapper component
- Manages sidebar collapse state
- Contains `<Outlet />` for nested routes

---

## 📄 Pages

### Dashboard.tsx (151 lines)

**Sections:**
1. **Page Header**
   - Title: "Dashboard"
   - Subtitle: "Welcome back! Here's what's happening with your store."

2. **Stats Grid** (4 cards)
   | Stat | Value | Change | Color |
   |------|-------|--------|-------|
   | Total Revenue | $124,500 | +12.5% | Green |
   | Total Orders | 1,234 | +8.2% | Blue |
   | Total Products | 456 | +3.1% | Purple |
   | Total Customers | 2,847 | -2.4% | Orange |

3. **Recent Orders Table**
   | Column | Description |
   |--------|-------------|
   | Order ID | #ORD-XXX format |
   | Customer | Customer name |
   | Product | Product name |
   | Amount | Price |
   | Status | Badge (Completed/Processing/Pending/Shipped) |

### Products.tsx (163 lines)

**Features:**
1. **Page Header**
   - Title + "Add Product" button

2. **Filters Card**
   - Search input
   - Category dropdown
   - Status dropdown

3. **Products Table**
   | Column | Content |
   |--------|---------|
   | Product | Image + Name |
   | Category | Category name |
   | Price | Formatted price |
   | Stock | Number (red if 0) |
   | Status | Badge |
   | Actions | View / Edit / Delete buttons |

4. **Pagination**
   - Showing X of Y products
   - Previous / Next buttons

**Mock Data (6 products):**
```typescript
const mockProducts = [
  { id: '1', name: 'Lady Dior Medium Bag', category: 'Bags', price: '$5,500', stock: 12, status: 'Active' },
  { id: '2', name: 'Silk Evening Dress', category: 'Ready-to-Wear', price: '$8,200', stock: 5, status: 'Active' },
  { id: '3', name: 'Lady Dior Mini Bag', category: 'Bags', price: '$4,200', stock: 0, status: 'Out of Stock' },
  { id: '4', name: 'Couture Gown', category: 'Ready-to-Wear', price: '$12,500', stock: 3, status: 'Active' },
  { id: '5', name: 'Dior B23 Sneakers', category: 'Shoes', price: '$1,100', stock: 25, status: 'Active' },
  { id: '6', name: 'New Collection Item', category: 'Accessories', price: '$2,800', stock: 8, status: 'Draft' },
];
```

### Placeholder Pages

```typescript
// Categories, Orders, Users, Settings
const PlaceholderPage = () => (
  <div>
    <h1>Page Title</h1>
    <p>Description</p>
    <div className="card mt-6">
      <p>Coming soon...</p>
    </div>
  </div>
);
```

---

## 🔗 Routing

```typescript
// src/App.tsx
<Routes>
  <Route path="/" element={<MainLayout />}>
    <Route index element={<Dashboard />} />
    <Route path="products" element={<Products />} />
    <Route path="categories" element={<Categories />} />
    <Route path="orders" element={<Orders />} />
    <Route path="users" element={<Users />} />
    <Route path="settings" element={<Settings />} />
  </Route>
</Routes>
```

---

## 🎨 CSS Component Classes

### Layout
```css
.sidebar-link {
  /* Navigation links với hover, active states */
}
```

### Cards
```css
.card {
  /* White background, rounded corners, shadow */
}
.stat-card {
  /* Statistics card */
}
.stat-value {
  /* Large bold number */
}
.stat-label {
  /* Small gray label */
}
```

### Buttons
```css
.btn { /* Base button */ }
.btn-primary { /* Green primary */ }
.btn-secondary { /* Gray secondary */ }
.btn-danger { /* Red danger */ }
```

### Form Elements
```css
.input { /* Text input with focus ring */ }
.label { /* Form label */ }
```

### Table
```css
.table { /* Data table */ }
.table th { /* Header cell */ }
.table td { /* Data cell */ }
.table tr:hover td { /* Hover row */ }
```

### Badges
```css
.badge { /* Base badge */ }
.badge-success { /* Green */ }
.badge-warning { /* Yellow */ }
.badge-danger { /* Red */ }
.badge-info { /* Blue */ }
```

---

## 📦 Dependencies

### Production
| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19.2.0 | UI library |
| react-dom | ^19.2.0 | DOM rendering |
| react-router-dom | ^7.10.1 | Routing |
| @tanstack/react-query | ^5.90.12 | Data fetching |
| lucide-react | ^0.559.0 | Icons |

### Development
| Package | Version |
|---------|---------|
| vite | ^7.2.4 |
| typescript | ~5.9.3 |
| tailwindcss | ^4.1.17 |
| autoprefixer | ^10.4.22 |
| postcss | ^8.5.6 |

---

## ⚙️ Configuration

### Tailwind (tailwind.config.js)
```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { 50-900 }, // Green palette
        sidebar: {
          DEFAULT: '#1f2937',
          foreground: '#f9fafb',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
}
```

---

## 🚀 Scripts

```bash
npm run dev       # Start dev server (port 5173)
npm run build     # Production build
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

---

## 📋 TODO List

### High Priority
- [ ] Tích hợp Backend API
- [ ] Authentication
- [ ] Products CRUD (real data)
- [ ] Loading states
- [ ] Error handling

### Medium Priority
- [ ] Categories page
- [ ] Orders page
- [ ] Users page
- [ ] Form validation
- [ ] File upload

### Low Priority
- [ ] Settings page
- [ ] Analytics charts
- [ ] Export data
- [ ] Notifications
- [ ] Dark mode

---

## 🔄 Roadmap

### Phase 1: API Integration
1. Setup API client (axios hoặc fetch)
2. Create React Query hooks
3. Replace mock data with real API calls
4. Add loading/error states

### Phase 2: CRUD Operations
1. Add/Edit Product modal
2. Delete confirmation
3. Categories management
4. Form validation (Zod)

### Phase 3: Advanced Features
1. Authentication
2. File upload
3. Rich text editor
4. Bulk operations

---

*Tạo bởi Antigravity AI - 2025-12-11*
