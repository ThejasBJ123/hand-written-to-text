@echo off
echo ============================================
echo  ScriptSense AI - Frontend Setup
echo ============================================
echo.
echo Installing npm dependencies...
cd /d "%~dp0frontend"
npm install
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] npm install failed. Make sure Node.js is installed.
    pause
    exit /b 1
)
echo.
echo ============================================
echo  Starting Frontend Dev Server...
echo  Open: http://localhost:3000
echo ============================================
npm run dev
pause
