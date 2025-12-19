# 🚀 HƯỚNG DẪN KHỞI ĐỘNG SERVERS

> **Cách khởi động Backend và Frontend cho dự án DIOR Clone**

---

## 📋 YÊU CẦU

- Node.js 18+ đã được cài đặt
- PostgreSQL database đã được cấu hình (Neon hoặc local)
- Environment variables đã được setup

---

## 🔧 BACKEND SERVER

### 1. Cài đặt Dependencies (nếu chưa có)
```bash
cd dior-clone/backend
npm install
```

### 2. Cấu hình Environment Variables
Tạo file `.env` trong `backend/` dựa trên `.env.example`:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=your-postgresql-connection-string
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:8080,http://localhost:5173
API_PREFIX=/api/v1
```

### 3. Khởi động Backend
```bash
cd dior-clone/backend
npm run dev
```

**Backend sẽ chạy tại:** `http://localhost:3000`
**API Base URL:** `http://localhost:3000/api/v1`

---

## 🎨 FRONTEND CLIENT

### 1. Cài đặt Dependencies (nếu chưa có)
```bash
cd dior-clone/frontend/client
npm install
```

### 2. Cấu hình Environment Variables (Optional)
Tạo file `.env` trong `frontend/client/`:
```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

### 3. Khởi động Frontend Client
```bash
cd dior-clone/frontend/client
npm run dev
```

**Frontend Client sẽ chạy tại:** `http://localhost:8080`

---

## 🎛️ FRONTEND ADMIN

### 1. Cài đặt Dependencies (nếu chưa có)
```bash
cd dior-clone/frontend/admin
npm install
```

### 2. Cấu hình Environment Variables (Optional)
Tạo file `.env` trong `frontend/admin/`:
```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

### 3. Khởi động Frontend Admin
```bash
cd dior-clone/frontend/admin
npm run dev
```

**Frontend Admin sẽ chạy tại:** `http://localhost:5173` hoặc `http://localhost:5174`

---

## 🚀 KHỞI ĐỘNG TẤT CẢ (PowerShell)

### Option 1: Chạy từng terminal riêng
Mở 3 terminal windows và chạy:
```powershell
# Terminal 1 - Backend
cd dior-clone/backend
npm run dev

# Terminal 2 - Frontend Client
cd dior-clone/frontend/client
npm run dev

# Terminal 3 - Frontend Admin
cd dior-clone/frontend/admin
npm run dev
```

### Option 2: Sử dụng PowerShell Jobs (Background)
```powershell
# Start Backend
Start-Job -ScriptBlock { cd D:\Tool\WEB\LOVABLE\dior-clone\backend; npm run dev }

# Start Frontend Client
Start-Job -ScriptBlock { cd D:\Tool\WEB\LOVABLE\dior-clone\frontend\client; npm run dev }

# Start Frontend Admin
Start-Job -ScriptBlock { cd D:\Tool\WEB\LOVABLE\dior-clone\frontend\admin; npm run dev }

# Xem status
Get-Job

# Xem output
Receive-Job -Id <JobId>
```

### Option 3: Sử dụng npm-run-all (nếu đã cài)
```bash
# Cài đặt npm-run-all globally
npm install -g npm-run-all

# Tạo script trong root package.json
# Sau đó chạy:
npm run dev:all
```

---

## ✅ KIỂM TRA SERVERS ĐÃ CHẠY

### Kiểm tra Ports
```powershell
# PowerShell
Get-NetTCPConnection -LocalPort 3000,8080,5173 -ErrorAction SilentlyContinue | Select-Object LocalPort,State

# Hoặc
netstat -ano | findstr ":3000 :8080 :5173"
```

### Kiểm tra Health
- **Backend:** `http://localhost:3000/api/v1` hoặc `http://localhost:3000`
- **Frontend Client:** `http://localhost:8080`
- **Frontend Admin:** `http://localhost:5173`

---

## 🐛 TROUBLESHOOTING

### Backend không khởi động
1. Kiểm tra `.env` file có đúng không
2. Kiểm tra database connection
3. Kiểm tra port 3000 có bị chiếm không
4. Xem logs trong console

### Frontend không kết nối được Backend
1. Kiểm tra `VITE_API_BASE_URL` trong `.env`
2. Kiểm tra CORS settings trong backend
3. Kiểm tra backend đã chạy chưa

### Port đã được sử dụng
```powershell
# Tìm process đang dùng port
netstat -ano | findstr ":3000"

# Kill process (thay <PID> bằng Process ID)
taskkill /PID <PID> /F
```

---

## 📝 NOTES

- Backend sử dụng **tsx watch** để auto-reload khi code thay đổi
- Frontend sử dụng **Vite** với HMR (Hot Module Replacement)
- Tất cả servers sẽ tự động reload khi có thay đổi code

---

**Happy Coding! 🎉**

