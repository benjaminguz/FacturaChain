@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Instala Node.js LTS primero & pause & exit /b 1)
if not exist node_modules\ganache call npm install --no-audit --no-fund
if errorlevel 1 (pause & exit /b 1)
call npm start
pause
