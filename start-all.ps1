# DIOR Clone - Start All Servers Script
# PowerShell script to start Backend, Frontend Client, and Frontend Admin

Write-Host "Starting DIOR Clone Servers..." -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Function to check if port is in use
function Test-Port {
    param([int]$Port)
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    return $null -ne $connection
}

# Check ports
Write-Host "Checking ports..." -ForegroundColor Yellow
$backendPort = 3000
$clientPort = 8080
$adminPort = 5173

if (Test-Port -Port $backendPort) {
    Write-Host "Port $backendPort (Backend) is already in use" -ForegroundColor Yellow
} else {
    Write-Host "Port $backendPort (Backend) is available" -ForegroundColor Green
}

if (Test-Port -Port $clientPort) {
    Write-Host "Port $clientPort (Frontend Client) is already in use" -ForegroundColor Yellow
} else {
    Write-Host "Port $clientPort (Frontend Client) is available" -ForegroundColor Green
}

if (Test-Port -Port $adminPort) {
    Write-Host "Port $adminPort (Frontend Admin) is already in use" -ForegroundColor Yellow
} else {
    Write-Host "Port $adminPort (Frontend Admin) is available" -ForegroundColor Green
}

Write-Host ""
Write-Host "Starting servers..." -ForegroundColor Cyan
Write-Host ""

# Get script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $scriptDir "backend"
$clientDir = Join-Path $scriptDir "frontend\client"
$adminDir = Join-Path $scriptDir "frontend\admin"

# Start Backend
Write-Host "Starting Backend Server (Port 3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; Write-Host 'Backend Server' -ForegroundColor Cyan; npm run dev" -WindowStyle Normal

# Wait a bit
Start-Sleep -Seconds 2

# Start Frontend Client
Write-Host "Starting Frontend Client (Port 8080)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$clientDir'; Write-Host 'Frontend Client' -ForegroundColor Cyan; npm run dev" -WindowStyle Normal

# Wait a bit
Start-Sleep -Seconds 2

# Start Frontend Admin
Write-Host "Starting Frontend Admin (Port 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$adminDir'; Write-Host 'Frontend Admin' -ForegroundColor Cyan; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "All servers are starting in separate windows!" -ForegroundColor Green
Write-Host ""
Write-Host "Server URLs:" -ForegroundColor Cyan
Write-Host "   Backend API:     http://localhost:3000/api/v1" -ForegroundColor White
Write-Host "   Frontend Client: http://localhost:8080" -ForegroundColor White
Write-Host "   Frontend Admin:  http://localhost:5173" -ForegroundColor White
Write-Host ""
Write-Host "Tip: Close the PowerShell windows to stop the servers" -ForegroundColor Yellow
Write-Host ""
