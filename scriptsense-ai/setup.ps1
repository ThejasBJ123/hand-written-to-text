# ScriptSense AI - Full Project Setup Script
# Run this in PowerShell from anywhere

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ScriptSense AI - Project Setup" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = "c:\hand-written- text\scriptsense-ai"
$frontendDir = Join-Path $projectRoot "frontend"
$backendDir  = Join-Path $projectRoot "backend"

# ---- Frontend ----
Write-Host "[1/2] Installing Frontend npm dependencies..." -ForegroundColor Yellow
Set-Location $frontendDir
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: npm install failed. Make sure Node.js is installed." -ForegroundColor Red
    exit 1
}
Write-Host "Frontend dependencies installed!" -ForegroundColor Green
Write-Host ""

# ---- Backend ----
Write-Host "[2/2] Installing Backend Python dependencies..." -ForegroundColor Yellow
Set-Location $backendDir
pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: pip install failed. Make sure Python 3.9+ is installed." -ForegroundColor Red
    exit 1
}
Write-Host "Backend dependencies installed!" -ForegroundColor Green
Write-Host ""

Write-Host "============================================" -ForegroundColor Green
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start the app:" -ForegroundColor White
Write-Host "  Terminal 1 (Backend):  cd '$backendDir' && python app.py" -ForegroundColor Cyan
Write-Host "  Terminal 2 (Frontend): cd '$frontendDir' && npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "Then open: http://localhost:3000" -ForegroundColor Green
Write-Host ""
