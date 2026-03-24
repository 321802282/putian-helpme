@echo off
setlocal
cd /d "%~dp0"

echo [1/3] Preparing local environment...
if not exist ".env" (
  copy /Y ".env.example" ".env" >nul
  echo Created .env from .env.example
)

echo [2/3] Checking dependencies...
if not exist "node_modules" (
  call npm.cmd install
  if errorlevel 1 goto :fail
)

echo [3/3] Starting local API server...
echo Open http://localhost:3000/ui after the server is ready.
call npm.cmd run api
if errorlevel 1 goto :fail
goto :eof

:fail
echo.
echo Startup failed. Press any key to close this window.
pause >nul
exit /b 1
