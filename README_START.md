# 🚀 QUICK START - DIOR CLONE

> **Cách nhanh nhất để khởi động tất cả servers**

---

## ⚡ CÁCH NHANH NHẤT

### Windows (PowerShell)
```powershell
.\start-all.ps1
```

### Windows (Command Prompt)
```cmd
start-all.bat
```

---

## 📋 CÁCH THỦ CÔNG

### 1. Backend (Terminal 1)
```bash
cd backend
npm run dev
```
→ Chạy tại: `http://localhost:3000`

### 2. Frontend Client (Terminal 2)
```bash
cd frontend/client
npm run dev
```
→ Chạy tại: `http://localhost:8080`

### 3. Frontend Admin (Terminal 3)
```bash
cd frontend/admin
npm run dev
```
→ Chạy tại: `http://localhost:5173`

---

## ✅ KIỂM TRA

Sau khi khởi động, truy cập:
- **Backend API:** http://localhost:3000/api/v1
- **Frontend Client:** http://localhost:8080
- **Frontend Admin:** http://localhost:5173

---

## 🐛 NẾU CÓ LỖI

1. **Port đã được sử dụng:**
   ```powershell
   # Tìm và kill process
   netstat -ano | findstr ":3000"
   taskkill /PID <PID> /F
   ```

2. **Thiếu dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend/client && npm install
   cd ../admin && npm install
   ```

3. **Database connection error:**
   - Kiểm tra file `.env` trong `backend/`
   - Kiểm tra `DATABASE_URL` có đúng không

---

**Xem chi tiết tại:** `START_SERVERS.md`

