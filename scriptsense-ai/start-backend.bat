@echo off
echo ============================================
echo  ScriptSense AI - Backend Setup
echo ============================================
echo.
echo Installing Python dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] pip install failed. Make sure Python 3.9+ is installed.
    pause
    exit /b 1
)
echo.
echo ============================================
echo  Starting FastAPI Backend...
echo  API: http://localhost:8000
echo  Docs: http://localhost:8000/docs
echo ============================================
echo.
echo NOTE: First run will download TrOCR model (~1.3GB)
echo       Please ensure you have internet access.
echo.
python app.py
pause
