[CmdletBinding(SupportsShouldProcess=$true)]
param()

$ErrorActionPreference = 'Stop'
$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$backendLauncher = Join-Path $repoRoot '.venv\Scripts\uvicorn.exe'
$backendPython = Join-Path $repoRoot '.venv\Scripts\python.exe'
$frontendDependencies = (Join-Path $repoRoot 'modules\frontend\node_modules') + '\'

# Match only processes started from this checkout, never all Node or Uvicorn processes.
function Test-OpsightProcess($process) {
    $command = [string]$process.CommandLine
    $exe = [string]$process.ExecutablePath
    $comparison = [StringComparison]::OrdinalIgnoreCase
    if ($process.Name -ieq 'uvicorn.exe') {
        return ($exe.Equals($backendLauncher, $comparison) -or $command.IndexOf($backendLauncher, $comparison) -ge 0) -and $command.Contains('modules.api.app:app')
    }
    if ($process.Name -ieq 'python.exe') {
        return ($exe.Equals($backendPython, $comparison) -or $command.IndexOf($backendPython, $comparison) -ge 0) -and $command.Contains('modules.api.app:app') -and $command.Contains('uvicorn')
    }
    if ($process.Name -ieq 'node.exe') {
        return $command.IndexOf($frontendDependencies, $comparison) -ge 0 -and $command -match '(?i)[\\/]vite[\\/]bin[\\/]vite\.js(?:["\s]|$)'
    }
    return $false
}

$processes = @(Get-CimInstance Win32_Process)
$owned = @($processes | Where-Object { Test-OpsightProcess $_ })
if ($owned.Count -eq 0) {
    Write-Output 'No Opsight-owned servers are running.'
    exit 0
}

# Stop a confirmed parent once, including its own reload children.
$ownedIds = @($owned | ForEach-Object { $_.ProcessId })
$failed = $false
foreach ($process in $owned) {
    if ($ownedIds -contains $process.ParentProcessId) { continue }
    $current = Get-CimInstance Win32_Process -Filter "ProcessId = $($process.ProcessId)" -ErrorAction SilentlyContinue
    if (-not $current -or $current.CreationDate -ne $process.CreationDate -or -not (Test-OpsightProcess $current)) { continue }
    if ($PSCmdlet.ShouldProcess("$($process.Name) PID $($process.ProcessId)", 'Stop Opsight process tree')) {
        & taskkill.exe /PID $process.ProcessId /T /F | Out-Null
        if ($LASTEXITCODE -ne 0) {
            if (Get-CimInstance Win32_Process -Filter "ProcessId = $($process.ProcessId)" -ErrorAction SilentlyContinue) { $failed = $true }
        }
    }
}
if ($failed) { Write-Error 'Unable to stop one or more Opsight processes.'; exit 1 }
if (-not $WhatIfPreference) { Write-Output 'Opsight processes stopped.' }
