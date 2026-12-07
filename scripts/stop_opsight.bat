@echo off
setlocal
powershell -NoProfile -File "%~dp0stop_opsight.ps1" %*
exit /b %errorlevel%
