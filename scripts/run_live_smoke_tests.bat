@echo off
setlocal
for %%I in ("%~dp0..") do set "REPO_ROOT=%%~fI"
cd /d "%REPO_ROOT%" || exit /b 1

if "%~1"=="" (
  echo Usage: scripts\run_live_smoke_tests.bat ^<frontend-url^> ^<api-url^> [dataset-id]
  exit /b 1
)

if "%~2"=="" (
  echo Usage: scripts\run_live_smoke_tests.bat ^<frontend-url^> ^<api-url^> [dataset-id]
  exit /b 1
)

set "FRONTEND_URL=%~1"
set "API_URL=%~2"
set "DATASET_ID=%~3"
if "%DATASET_ID%"=="" set "DATASET_ID=sales_csv"

"%REPO_ROOT%\.venv\Scripts\python.exe" "%REPO_ROOT%\scripts\smoke_test_live_deployment.py" --frontend-url "%FRONTEND_URL%" --api-url "%API_URL%" --dataset-id "%DATASET_ID%"
exit /b %errorlevel%