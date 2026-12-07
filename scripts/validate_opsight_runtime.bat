@echo off
setlocal
for %%I in ("%~dp0..") do set "REPO_ROOT=%%~fI"
cd /d "%REPO_ROOT%" || exit /b 1

if not exist "%REPO_ROOT%\.venv\Scripts\python.exe" (
  echo [ERROR] Missing virtual environment Python at "%REPO_ROOT%\.venv\Scripts\python.exe"
  exit /b 1
)

set "ENV_FILE=%~1"
if "%ENV_FILE%"=="" set "ENV_FILE=%REPO_ROOT%\configs\production.env"

echo Validating Opsight Azure Container Apps runtime using "%ENV_FILE%"...
"%REPO_ROOT%\.venv\Scripts\python.exe" "%REPO_ROOT%\scripts\validate_azure_container_app_runtime.py" --env-file "%ENV_FILE%"
exit /b %errorlevel%