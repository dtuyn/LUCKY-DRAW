@echo off
echo Installing dependencies and starting Lucky Draw...
cd /d "%~dp0"
call npm install
npm run dev
pause
