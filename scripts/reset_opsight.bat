@echo off
setlocal
call "%~dp0stop_opsight.bat"
if errorlevel 1 exit /b %errorlevel%
timeout /t 2 >nul
call "%~dp0start_opsight.bat"
exit /b %errorlevel%
