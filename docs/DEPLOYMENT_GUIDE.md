# 🚀 DEPLOYMENT GUIDE - DIOR CLONE

> **Hướng dẫn deploy dự án DIOR Clone lên production**

---

## 📋 YÊU CẦU

### Backend
- Node.js 18+
- PostgreSQL database (Neon, Supabase, hoặc tự host)
- Environment variables

### Frontend
- Node.js 18+
- Build tool: Vite

---

## 🔧 BACKEND DEPLOYMENT

### 1. Environment Variables

Tạo file `.env` trong `backend/` với các biến sau:

```env
# Server
PORT=3000
NODE_ENV=production

# Database
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=https://your-frontend-domain.com,https://your-admin-domain.com

# API
API_PREFIX=/api/v1
```

### 2. Build Backend

```bash
cd backend
npm install
npm run build
```

### 3. Database Migration

```bash
npm run db:push
# Hoặc
npm run db:migrate
```

### 4. Deploy Options

#### Option A: Railway
1. Connect GitHub repository
2. Add environment variables
3. Set build command: `npm run build`
4. Set start command: `npm start`
5. Deploy!

#### Option B: Render
1. Create new Web Service
2. Connect repository
3. Set build command: `npm run build`
4. Set start command: `npm start`
5. Add environment variables
6. Deploy!

#### Option C: VPS (Ubuntu/Debian)
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone repository
git clone <your-repo-url>
cd dior-clone/backend

# Install dependencies
npm install --production

# Build
npm run build

# Start with PM2
pm2 start dist/server.js --name dior-backend
pm2 save
pm2 startup
```

---

## 🎨 FRONTEND CLIENT DEPLOYMENT

### 1. Environment Variables

Tạo file `.env` trong `frontend/client/`:

```env
VITE_API_BASE_URL=https://your-backend-api.com/api/v1
```

### 2. Build

```bash
cd frontend/client
npm install
npm run build
```

### 3. Deploy Options

#### Option A: Vercel
1. Connect GitHub repository
2. Set root directory: `frontend/client`
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variables
6. Deploy!

#### Option B: Netlify
1. Connect GitHub repository
2. Set base directory: `frontend/client`
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variables
6. Deploy!

#### Option C: VPS (Nginx)
```bash
# Build
cd frontend/client
npm install
npm run build

# Copy to Nginx directory
sudo cp -r dist/* /var/www/html/

# Nginx config
sudo nano /etc/nginx/sites-available/dior-client
```

Nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 🎛️ FRONTEND ADMIN DEPLOYMENT

### 1. Environment Variables

Tạo file `.env` trong `frontend/admin/`:

```env
VITE_API_BASE_URL=https://your-backend-api.com/api/v1
```

### 2. Build

```bash
cd frontend/admin
npm install
npm run build
```

### 3. Deploy

Tương tự như Frontend Client, có thể deploy trên:
- Vercel (subdomain: admin.your-domain.com)
- Netlify
- VPS với Nginx

---

## 🔒 SECURITY CHECKLIST

- [ ] Đổi `JWT_SECRET` thành một giá trị ngẫu nhiên mạnh
- [ ] Đảm bảo `DATABASE_URL` sử dụng SSL
- [ ] Cấu hình CORS đúng với domain production
- [ ] Enable HTTPS/SSL certificates
- [ ] Setup rate limiting (đã có trong code)
- [ ] Review và disable debug logging trong production
- [ ] Setup database backups
- [ ] Review file permissions

---

## 📊 MONITORING

### Backend Logs
- Winston logs được lưu trong `logs/` directory
- Error logs: `logs/error.log`
- Combined logs: `logs/combined.log`

### Health Check
```bash
curl https://your-api.com/api/v1/health
```

---

## 🔄 CI/CD (Optional)

### GitHub Actions Example

`.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd backend && npm install && npm run build
      - run: # Deploy to Railway/Render
```

---

## ✅ POST-DEPLOYMENT CHECKLIST

- [ ] Test API health endpoint
- [ ] Test authentication (register, login)
- [ ] Test product listing
- [ ] Test checkout flow
- [ ] Test admin login
- [ ] Test admin CRUD operations
- [ ] Check error logs
- [ ] Monitor performance
- [ ] Setup domain DNS
- [ ] Setup SSL certificates

---

**Lưu ý:** Đảm bảo tất cả environment variables đã được cấu hình đúng trước khi deploy!

