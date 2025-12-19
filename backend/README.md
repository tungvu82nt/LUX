# DIOR Clone - Backend API

Express.js + TypeScript API server cho DIOR Clone e-commerce platform.

## 🚀 Quick Start

```bash
# Cài đặt dependencies
npm install

# Copy environment file
cp .env.example .env

# Chạy development server
npm run dev
```

## 📁 Cấu Trúc Thư Mục

```
backend/
├── src/
│   ├── config/          # Configuration & environment
│   ├── controllers/     # Request handlers
│   ├── middlewares/     # Express middlewares
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── dist/                # Compiled JavaScript (generated)
├── .env.example         # Environment variables template
├── .gitignore
├── package.json
└── tsconfig.json
```

## 🛠️ Scripts

| Script          | Description                              |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript         |
| `npm start`     | Run production server                    |
| `npm run lint`  | Run ESLint                               |

## 🔗 API Endpoints

| Method | Endpoint             | Description             |
| ------ | -------------------- | ----------------------- |
| GET    | `/`                  | API info                |
| GET    | `/api/v1`            | API documentation       |
| GET    | `/api/v1/health`     | Health check            |
| GET    | `/api/v1/products`   | List products (TODO)    |
| GET    | `/api/v1/categories` | List categories (TODO)  |
| GET    | `/api/v1/users`      | User management (TODO)  |
| GET    | `/api/v1/orders`     | Order management (TODO) |

## ⚙️ Environment Variables

| Variable       | Description            | Default     |
| -------------- | ---------------------- | ----------- |
| `PORT`         | Server port            | 3000        |
| `NODE_ENV`     | Environment            | development |
| `DATABASE_URL` | MongoDB connection URL | -           |
| `JWT_SECRET`   | JWT signing secret     | -           |
| `CORS_ORIGIN`  | Allowed CORS origins   | localhost   |

## 📦 Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 5
- **Language**: TypeScript 5
- **Security**: Helmet, CORS
- **Logging**: Morgan
