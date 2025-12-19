@echo off
REM DIOR Clone - Start All Servers Script (Batch)
REM Simple batch script to start all servers

echo.
echo ========================================
echo   DIOR Clone - Starting All Servers
echo ========================================
echo.

REM Start Backend
echo [1/3] Starting Backend Server (Port 3000)...
start "DIOR Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

REM Start Frontend Client
echo [2/3] Starting Frontend Client (Port 8080)...
start "DIOR Frontend Client" cmd /k "cd frontend\client && npm run dev"

timeout /t 3 /nobreak >nul

REM Start Frontend Admin
echo [3/3] Starting Frontend Admin (Port 5173)...
start "DIOR Frontend Admin" cmd /k "cd frontend\admin && npm run dev"

echo.
echo ========================================
echo   All servers are starting!
echo ========================================
echo.
echo Server URLs:
echo   Backend API:     http://localhost:3000/api/v1
echo   Frontend Client: http://localhost:8080
echo   Frontend Admin:  http://localhost:5173
echo.
echo Close the command windows to stop the servers.
echo.
pause

