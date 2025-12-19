# 📦 INSTALLED PACKAGES - DIOR CLONE

> **Danh sách các thư viện đã được cài đặt và sử dụng trong dự án**

---

## 🔧 BACKEND (`dior-clone/backend`)

### Dependencies (Production)
- **express** `^5.2.1` - Web framework
- **express-rate-limit** `^8.2.1` - Rate limiting middleware
- **winston** `^3.19.0` - Logging library
- **compression** `^x.x.x` - Gzip compression middleware
- **cors** `^2.8.5` - CORS middleware
- **helmet** `^8.1.0` - Security headers
- **morgan** `^1.10.1` - HTTP request logger
- **bcryptjs** `^3.0.3` - Password hashing
- **jsonwebtoken** `^9.0.3` - JWT authentication
- **zod** `^4.1.13` - Schema validation
- **drizzle-orm** `^0.45.1` - TypeScript ORM
- **postgres** `^3.4.7` - PostgreSQL driver
- **dotenv** `^17.2.3` - Environment variables

### DevDependencies
- **@types/express** `^5.0.6` - TypeScript types for Express
- **@types/express-rate-limit** `^x.x.x` - TypeScript types for express-rate-limit
- **@types/compression** `^x.x.x` - TypeScript types for compression
- **@types/cors** `^2.8.19` - TypeScript types for CORS
- **@types/morgan** `^1.9.10` - TypeScript types for Morgan
- **@types/bcryptjs** `^2.4.6` - TypeScript types for bcryptjs
- **@types/jsonwebtoken** `^9.0.10` - TypeScript types for JWT
- **@types/node** `^25.0.0` - TypeScript types for Node.js
- **typescript** `^5.9.3` - TypeScript compiler
- **tsx** `^4.21.0` - TypeScript execution
- **drizzle-kit** `^0.31.8` - Drizzle ORM CLI
- **ts-node** `^10.9.2` - TypeScript Node.js execution
- **nodemon** `^3.1.11` - Development server auto-reload

---

## 🎨 FRONTEND CLIENT (`dior-clone/frontend/client`)

### Dependencies (Production)
- **react** `^18.3.1` - React library
- **react-dom** `^18.3.1` - React DOM renderer
- **react-router-dom** `^6.30.1` - Client-side routing
- **@tanstack/react-query** `^5.83.0` - Data fetching and caching
- **zustand** `^5.0.9` - State management
- **sonner** `^1.7.4` - Toast notifications
- **zod** `^3.25.76` - Schema validation
- **lucide-react** `^0.462.0` - Icon library
- **@radix-ui/react-*** - UI component primitives
- **tailwindcss** `^3.4.17` - Utility-first CSS framework
- **class-variance-authority** `^0.7.1` - Component variants
- **clsx** `^2.1.1` - Conditional class names
- **tailwind-merge** `^2.6.0` - Merge Tailwind classes
- **react-hook-form** `^7.61.1` - Form handling
- **@hookform/resolvers** `^3.10.0` - Form validation resolvers
- **date-fns** `^3.6.0` - Date utilities
- **next-themes** `^0.3.0` - Theme management (installed but not actively used)

### DevDependencies
- **@types/react** `^18.3.23` - TypeScript types for React
- **@types/react-dom** `^18.3.7` - TypeScript types for React DOM
- **@types/node** `^22.16.5` - TypeScript types for Node.js
- **typescript** `^5.8.3` - TypeScript compiler
- **vite** `^5.4.19` - Build tool
- **@vitejs/plugin-react-swc** `^3.11.0` - Vite React plugin
- **eslint** `^9.32.0` - Linter
- **tailwindcss** `^3.4.17` - CSS framework
- **autoprefixer** `^10.4.21` - CSS vendor prefixing
- **postcss** `^8.5.6` - CSS processor

---

## 🎛️ FRONTEND ADMIN (`dior-clone/frontend/admin`)

### Dependencies (Production)
- **react** `^19.2.0` - React library
- **react-dom** `^19.2.0` - React DOM renderer
- **react-router-dom** `^7.10.1` - Client-side routing
- **@tanstack/react-query** `^5.90.12` - Data fetching and caching
- **zustand** `^5.0.9` - State management
- **lucide-react** `^0.559.0` - Icon library
- **tailwindcss** `^4.1.17` - Tailwind CSS v4
- **@tailwindcss/postcss** `^4.1.17` - Tailwind PostCSS plugin

### DevDependencies
- **@types/react** `^19.2.5` - TypeScript types for React
- **@types/react-dom** `^19.2.3` - TypeScript types for React DOM
- **@types/node** `^24.10.1` - TypeScript types for Node.js
- **typescript** `~5.9.3` - TypeScript compiler
- **vite** `^7.2.4` - Build tool
- **@vitejs/plugin-react** `^5.1.1` - Vite React plugin
- **eslint** `^9.39.1` - Linter
- **autoprefixer** `^10.4.22` - CSS vendor prefixing
- **postcss** `^8.5.6` - CSS processor

---

## 📝 NOTES

### Backend
- **Winston** có built-in TypeScript types, không cần `@types/winston`
- **Compression** được thêm để tối ưu performance (gzip responses)
- **Rate limiting** được cấu hình cho API, auth, và password change endpoints

### Frontend Client
- **next-themes** được cài đặt nhưng hiện không được sử dụng (có thể dùng sau cho dark mode)
- **Sonner** được sử dụng cho toast notifications
- **React.lazy** được sử dụng cho code splitting

### Frontend Admin
- Sử dụng **Tailwind CSS v4** (mới nhất)
- Sử dụng **React 19** (mới nhất)

---

## 🔄 CẬP NHẬT

Để cập nhật các packages:

```bash
# Backend
cd backend
npm update

# Frontend Client
cd frontend/client
npm update

# Frontend Admin
cd frontend/admin
npm update
```

---

**Lưu ý:** Luôn kiểm tra breaking changes trước khi update major versions!

