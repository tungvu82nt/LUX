# 🔧 Backend API Documentation
> DIOR Clone - Backend API Server

---

## Thông Tin Tổng Quan

| Thuộc Tính | Giá Trị |
|------------|---------|
| **Base URL** | `http://localhost:3000` |
| **API Version** | v1 |
| **API Prefix** | `/api/v1` |
| **Framework** | Express.js 5.x |
| **Language** | TypeScript |
| **Database** | Neon PostgreSQL |
| **ORM** | Drizzle ORM |

---

## 🗄️ Database Schema

### ENUMs

```sql
-- User roles
CREATE TYPE user_role AS ENUM ('customer', 'admin', 'super_admin');

-- Order statuses
CREATE TYPE order_status AS ENUM ('pending', 'processing', 'shipped', 'delivered', 'cancelled');

-- Product statuses
CREATE TYPE product_status AS ENUM ('active', 'draft', 'out_of_stock');
```

### Tables

#### Users
```typescript
users {
  id: UUID (PK, auto-generated)
  email: VARCHAR(255) NOT NULL UNIQUE
  password: VARCHAR(255) NOT NULL
  first_name: VARCHAR(100)
  last_name: VARCHAR(100)
  phone: VARCHAR(20)
  role: user_role DEFAULT 'customer'
  avatar: TEXT
  is_active: BOOLEAN DEFAULT true
  created_at: TIMESTAMP DEFAULT NOW()
  updated_at: TIMESTAMP DEFAULT NOW()
}
```

#### Categories
```typescript
categories {
  id: UUID (PK, auto-generated)
  name: VARCHAR(100) NOT NULL
  slug: VARCHAR(120) NOT NULL UNIQUE
  description: TEXT
  image: TEXT
  parent_id: UUID (FK -> categories.id)
  sort_order: INTEGER DEFAULT 0
  is_active: BOOLEAN DEFAULT true
  created_at: TIMESTAMP DEFAULT NOW()
  updated_at: TIMESTAMP DEFAULT NOW()
}
```

#### Products
```typescript
products {
  id: UUID (PK, auto-generated)
  name: VARCHAR(255) NOT NULL
  slug: VARCHAR(280) NOT NULL UNIQUE
  description: TEXT
  short_description: VARCHAR(500)
  price: DECIMAL(10,2) NOT NULL
  compare_at_price: DECIMAL(10,2)
  sku: VARCHAR(50) UNIQUE
  stock: INTEGER DEFAULT 0
  category_id: UUID (FK -> categories.id)
  status: product_status DEFAULT 'active'
  is_featured: BOOLEAN DEFAULT false
  created_at: TIMESTAMP DEFAULT NOW()
  updated_at: TIMESTAMP DEFAULT NOW()
}
```

#### Product Images
```typescript
product_images {
  id: UUID (PK, auto-generated)
  product_id: UUID NOT NULL (FK -> products.id)
  url: TEXT NOT NULL
  alt: VARCHAR(255)
  sort_order: INTEGER DEFAULT 0
  is_primary: BOOLEAN DEFAULT false
  created_at: TIMESTAMP DEFAULT NOW()
}
```

#### Addresses
```typescript
addresses {
  id: UUID (PK, auto-generated)
  user_id: UUID NOT NULL (FK -> users.id)
  full_name: VARCHAR(200) NOT NULL
  phone: VARCHAR(20) NOT NULL
  address_line_1: VARCHAR(255) NOT NULL
  address_line_2: VARCHAR(255)
  city: VARCHAR(100) NOT NULL
  state: VARCHAR(100)
  postal_code: VARCHAR(20)
  country: VARCHAR(100) DEFAULT 'Vietnam'
  is_default: BOOLEAN DEFAULT false
  created_at: TIMESTAMP DEFAULT NOW()
  updated_at: TIMESTAMP DEFAULT NOW()
}
```

#### Orders
```typescript
orders {
  id: UUID (PK, auto-generated)
  order_number: VARCHAR(50) NOT NULL UNIQUE
  user_id: UUID NOT NULL (FK -> users.id)
  status: order_status DEFAULT 'pending'
  subtotal: DECIMAL(10,2) NOT NULL
  shipping_fee: DECIMAL(10,2) DEFAULT 0
  discount: DECIMAL(10,2) DEFAULT 0
  total: DECIMAL(10,2) NOT NULL
  shipping_address_id: UUID (FK -> addresses.id)
  notes: TEXT
  paid_at: TIMESTAMP
  shipped_at: TIMESTAMP
  delivered_at: TIMESTAMP
  cancelled_at: TIMESTAMP
  created_at: TIMESTAMP DEFAULT NOW()
  updated_at: TIMESTAMP DEFAULT NOW()
}
```

#### Order Items
```typescript
order_items {
  id: UUID (PK, auto-generated)
  order_id: UUID NOT NULL (FK -> orders.id)
  product_id: UUID NOT NULL (FK -> products.id)
  product_name: VARCHAR(255) NOT NULL
  product_image: TEXT
  price: DECIMAL(10,2) NOT NULL
  quantity: INTEGER NOT NULL
  subtotal: DECIMAL(10,2) NOT NULL
  created_at: TIMESTAMP DEFAULT NOW()
}
```

---

## 📡 API Endpoints

### Root Endpoints

#### GET /
Trả về thông tin cơ bản của server.

**Response:**
```json
{
  "success": true,
  "message": "DIOR Clone API v1.0.0",
  "documentation": "/api/v1"
}
```

#### GET /api/v1
Trả về danh sách các endpoints có sẵn.

**Response:**
```json
{
  "success": true,
  "message": "Welcome to DIOR Clone API",
  "version": "1.0.0",
  "endpoints": {
    "health": "GET /api/v1/health",
    "categories": {
      "list": "GET /api/v1/categories",
      "single": "GET /api/v1/categories/:slug"
    },
    "products": {
      "list": "GET /api/v1/products",
      "featured": "GET /api/v1/products/featured",
      "single": "GET /api/v1/products/:slug"
    }
  }
}
```

#### GET /api/v1/health
Health check endpoint.

**Response:**
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2025-12-11T00:00:00.000Z"
}
```

---

### Categories Endpoints

#### GET /api/v1/categories
Lấy danh sách tất cả categories.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "53877cf4-afce-4ec9-9566-44d39bd6f370",
      "name": "Bags",
      "slug": "bags",
      "description": "Luxury handbags and accessories",
      "image": null,
      "parentId": null,
      "sortOrder": 0,
      "isActive": true,
      "createdAt": "2025-12-10T22:20:16.340Z",
      "updatedAt": "2025-12-10T22:20:16.340Z"
    }
  ],
  "count": 6
}
```

#### GET /api/v1/categories/:slug
Lấy thông tin một category theo slug.

**Parameters:**
- `slug` (string): Category slug

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "53877cf4-afce-4ec9-9566-44d39bd6f370",
    "name": "Bags",
    "slug": "bags",
    "description": "Luxury handbags and accessories",
    ...
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": { "message": "Category not found" }
}
```

---

### Products Endpoints

#### GET /api/v1/products
Lấy danh sách sản phẩm với pagination và filtering.

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 12 | Items per page |
| `status` | string | "active" | Filter by status |
| `featured` | boolean | - | Filter featured products |
| `search` | string | - | Search by product name |
| `category` | string | - | Filter by category slug |

**Example:**
```
GET /api/v1/products?page=1&limit=10&status=active&featured=true
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "cc61a54d-1c46-4cbe-bd46-8a3b6ef2c72f",
      "name": "Lady Dior Medium Bag",
      "slug": "lady-dior-medium-bag",
      "description": "The iconic Lady Dior bag...",
      "shortDescription": null,
      "price": "5500.00",
      "compareAtPrice": null,
      "sku": null,
      "stock": 12,
      "status": "active",
      "isFeatured": true,
      "createdAt": "2025-12-10T22:20:16.457Z",
      "category": {
        "id": "53877cf4-afce-4ec9-9566-44d39bd6f370",
        "name": "Bags",
        "slug": "bags"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 4,
    "totalPages": 1
  }
}
```

#### GET /api/v1/products/featured
Lấy danh sách sản phẩm featured (giới hạn 8).

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "name": "Lady Dior Medium Bag",
      "slug": "lady-dior-medium-bag",
      "price": "5500.00",
      "compareAtPrice": null,
      "category": {
        "id": "...",
        "name": "Bags",
        "slug": "bags"
      }
    }
  ]
}
```

#### GET /api/v1/products/:slug
Lấy chi tiết sản phẩm theo slug (bao gồm images).

**Parameters:**
- `slug` (string): Product slug

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "cc61a54d-1c46-4cbe-bd46-8a3b6ef2c72f",
    "name": "Lady Dior Medium Bag",
    "slug": "lady-dior-medium-bag",
    "description": "The iconic Lady Dior bag in medium size...",
    "shortDescription": null,
    "price": "5500.00",
    "compareAtPrice": null,
    "sku": null,
    "stock": 12,
    "status": "active",
    "isFeatured": true,
    "createdAt": "2025-12-10T22:20:16.457Z",
    "updatedAt": "2025-12-10T22:20:16.457Z",
    "category": {
      "id": "53877cf4-afce-4ec9-9566-44d39bd6f370",
      "name": "Bags",
      "slug": "bags"
    },
    "images": []
  }
}
```

---

## 🔐 Authentication (Chưa Implement)

### Planned Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | User registration |
| POST | `/api/v1/auth/login` | User login |
| POST | `/api/v1/auth/logout` | User logout |
| GET | `/api/v1/auth/me` | Get current user |
| POST | `/api/v1/auth/refresh` | Refresh token |
| POST | `/api/v1/auth/forgot-password` | Request password reset |
| POST | `/api/v1/auth/reset-password` | Reset password |

---

## ⚙️ Configuration

### Environment Variables (.env)

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://user:pass@host/database?sslmode=require

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173,http://localhost:8080

# API Settings
API_PREFIX=/api/v1
```

---

## 🛠️ Scripts

```bash
# Development
npm run dev           # Start dev server with hot reload

# Build
npm run build         # Compile TypeScript
npm run start         # Start production server

# Database
npm run db:push       # Push schema to database
npm run db:generate   # Generate migrations
npm run db:migrate    # Run migrations
npm run db:studio     # Open Drizzle Studio
```

---

## 📦 Sample Data

### Categories (6 records)
1. Bags - Luxury handbags and accessories
2. Ready-to-Wear - Couture fashion and clothing
3. Shoes - Designer footwear collection
4. Accessories - Luxury accessories and jewelry
5. Fragrance - Exclusive perfumes and scents
6. Beauty - Makeup and skincare products

### Products (4 records)
1. Lady Dior Medium Bag - $5,500 (Bags)
2. Lady Dior Mini Bag - $4,200 (Bags)
3. Silk Evening Dress - $8,200 (Ready-to-Wear)
4. Couture Gown - $12,500 (Ready-to-Wear)

---

*Tạo bởi Antigravity AI - 2025-12-11*
