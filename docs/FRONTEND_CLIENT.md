# 🛒 Frontend Client Documentation
> DIOR Clone - Customer-Facing Website

---

## Thông Tin Tổng Quan

| Thuộc Tính | Giá Trị |
|------------|---------|
| **Framework** | React 18.3.1 |
| **Build Tool** | Vite 5.4.19 |
| **Language** | TypeScript 5.8.3 |
| **Styling** | Tailwind CSS 3.4.17 |
| **UI Library** | Shadcn/ui (49 components) |
| **Port** | 8080 |
| **Path Alias** | `@/` → `src/` |

---

## 📁 Cấu Trúc Project

```
frontend/client/
├── 📄 index.html                     # HTML entry
├── 📄 package.json                   # Dependencies
├── 📄 vite.config.ts                 # Vite config (port 8080, alias @)
├── 📄 tailwind.config.ts             # Tailwind với custom theme
├── 📄 postcss.config.js              # PostCSS plugins
├── 📄 tsconfig.json                  # TypeScript config
├── 📄 components.json                # Shadcn/ui config
├── 📂 public/                        # Static assets
└── 📂 src/
    ├── 📄 main.tsx                   # App entry point
    ├── 📄 App.tsx                    # Router setup
    ├── 📄 index.css                  # Global styles
    ├── 📂 assets/                    # Images
    ├── 📂 components/
    │   ├── 📄 Header.tsx
    │   ├── 📄 Footer.tsx
    │   ├── 📄 HeroSection.tsx
    │   ├── 📄 CategoriesSection.tsx
    │   ├── 📄 CollectionBanner.tsx
    │   ├── 📄 ProductGrid.tsx
    │   ├── 📄 ServicesSection.tsx
    │   ├── 📄 NavLink.tsx
    │   └── 📂 ui/                    # 49 Shadcn components
    ├── 📂 hooks/
    │   └── use-mobile.tsx
    ├── 📂 lib/
    │   └── utils.ts
    └── 📂 pages/
        ├── Index.tsx
        └── NotFound.tsx
```

---

## 🎨 Design System

### Typography

| Type | Font | Usage |
|------|------|-------|
| Headings | Cormorant Garamond | H1-H6, titles |
| Body | Montserrat | Paragraphs, buttons |

### Color Palette

```css
/* Light Mode */
--background: 0 0% 100%;
--foreground: 0 0% 3.9%;
--primary: 0 0% 9%;
--accent: 43 36% 53%;     /* Dior Gold #B4975A */

/* Custom Colors */
--dior-black: 0 0% 0%;
--dior-gold: 43 36% 53%;
--dior-cream: 36 50% 96%;
```

### Animations

| Name | Effect |
|------|--------|
| `fade-in` | Opacity 0 → 1 |
| `fade-in-up` | Fade + translate Y |
| `slide-up` | Slide from bottom |
| `scale-in` | Scale 0.95 → 1 |

---

## 🧩 Components

### Custom Components (8)

#### Header.tsx (~123 lines)
```typescript
interface HeaderProps {
  isTransparent?: boolean;
}
```
- Transparent header khi scroll ở top
- Top banner với message
- Logo DIOR centered
- Navigation icons: Menu, Search, User, Cart
- Mobile-responsive overlay menu

#### Footer.tsx (~157 lines)
- Newsletter subscription form
- 4 link columns: Services, About Dior, Legal, Social
- Copyright section
- Responsive grid layout

#### HeroSection.tsx (~86 lines)
- Split-screen layout (2 columns)
- Fashion & Accessories / Fragrance & Beauty
- Hover zoom effect trên images
- Fade-in animations on load

#### CategoriesSection.tsx (~71 lines)
- 4 featured categories grid
- Gradient overlay effect
- Hover zoom animation
- Link to category pages

#### CollectionBanner.tsx (~32 lines)
- Text-only banner
- Cream background
- CTA button

#### ProductGrid.tsx (~105 lines)
- New Arrivals section
- 4-column product grid
- Product card với:
  - Image
  - Name
  - Category
  - Price
  - Quick View button (hover)

#### ServicesSection.tsx (~42 lines)
- 4 service icons
- Free Shipping, Gift Wrapping, Easy Returns, Style Consultation

#### NavLink.tsx (~29 lines)
- Wrapper cho React Router NavLink
- Active/pending state styling

### Shadcn/ui Components (49)

```
accordion, alert-dialog, alert, aspect-ratio, avatar, 
badge, breadcrumb, button, calendar, card, carousel, 
chart, checkbox, collapsible, command, context-menu, 
dialog, drawer, dropdown-menu, form, hover-card, 
input-otp, input, label, menubar, navigation-menu, 
pagination, popover, progress, radio-group, resizable, 
scroll-area, select, separator, sheet, sidebar, skeleton, 
slider, sonner, switch, table, tabs, textarea, toast, 
toaster, toggle-group, toggle, tooltip
```

---

## 📄 Pages

### Index.tsx (Homepage)
```typescript
const Index = () => {
  return (
    <div className="min-h-screen">
      <Header isTransparent />
      <main>
        <HeroSection />
        <CategoriesSection />
        <CollectionBanner />
        <ProductGrid />
        <ServicesSection />
      </main>
      <Footer />
    </div>
  );
};
```

### NotFound.tsx (404)
- Error message
- Back to home link
- Simple centered layout

---

## 🔗 Routing

```typescript
// src/App.tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Index />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>
```

### Planned Routes

| Route | Page | Status |
|-------|------|--------|
| `/` | Homepage | ✅ Done |
| `/products` | Product listing | ❌ TODO |
| `/products/:slug` | Product detail | ❌ TODO |
| `/categories/:slug` | Category page | ❌ TODO |
| `/cart` | Shopping cart | ❌ TODO |
| `/checkout` | Checkout | ❌ TODO |
| `/account` | User account | ❌ TODO |
| `/account/orders` | Order history | ❌ TODO |
| `/search` | Search results | ❌ TODO |
| `*` | 404 Not Found | ✅ Done |

---

## 🪝 Hooks

### useIsMobile (`hooks/use-mobile.tsx`)
```typescript
const useIsMobile = (): boolean => {
  // Returns true if viewport < 768px
  // Uses window.matchMedia
};
```

---

## 🛠️ Utilities

### cn (`lib/utils.ts`)
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

## 📦 Dependencies

### Production
| Package | Version | Purpose |
|---------|---------|---------|
| react | ^18.3.1 | UI library |
| react-dom | ^18.3.1 | DOM rendering |
| react-router-dom | ^6.30.1 | Routing |
| @tanstack/react-query | ^5.83.0 | Data fetching |
| lucide-react | ^0.462.0 | Icons |
| tailwind-merge | ^2.6.0 | Tailwind utilities |
| class-variance-authority | ^0.7.1 | Component variants |
| clsx | ^2.1.1 | Class names |
| react-hook-form | ^7.61.1 | Form handling |
| zod | ^3.25.76 | Validation |
| date-fns | ^3.6.0 | Date utilities |
| sonner | ^1.7.4 | Toast notifications |
| recharts | ^2.15.4 | Charts |
| 20+ @radix-ui/* | - | UI primitives |

### Development
| Package | Version |
|---------|---------|
| vite | ^5.4.19 |
| typescript | ^5.8.3 |
| tailwindcss | ^3.4.17 |
| autoprefixer | ^10.4.21 |
| @vitejs/plugin-react-swc | ^3.11.0 |

---

## ⚙️ Configuration

### Vite (vite.config.ts)
```typescript
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 8080,
  },
});
```

### Tailwind (tailwind.config.ts)
- Dark mode: class-based
- Custom fonts: Cormorant Garamond, Montserrat
- Extended colors: primary, dior-black, dior-gold, dior-cream
- Custom animations: fade-in, fade-in-up, slide-up, scale-in

---

## 🚀 Scripts

```bash
npm run dev       # Start dev server (port 8080)
npm run build     # Production build
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

---

## 📋 TODO List

### High Priority
- [ ] Tích hợp Backend API
- [ ] Product detail page
- [ ] Product listing với filters
- [ ] Shopping cart functionality
- [ ] User authentication

### Medium Priority
- [ ] Category pages
- [ ] Search functionality
- [ ] Wishlist
- [ ] User account pages

### Low Priority
- [ ] Checkout flow
- [ ] Order tracking
- [ ] Reviews system
- [ ] Related products

---

*Tạo bởi Antigravity AI - 2025-12-11*
