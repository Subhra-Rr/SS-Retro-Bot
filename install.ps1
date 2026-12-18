# SS Retro Bot CLI Installer for Windows (Command Prompt & PowerShell)
param(
    [string]$InstallDir = "$env:LOCALAPPDATA\SSRetroBot\bin"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$VenvPython = Join-Path $RepoRoot ".venv\Scripts\python.exe"

Write-Host "Installing SS Retro Bot CLI for Windows..." -ForegroundColor Cyan

if (-not (Test-Path $VenvPython)) {
    Write-Host "Creating virtual environment..."
    python -m venv (Join-Path $RepoRoot ".venv")
}

& $VenvPython -m pip install -r (Join-Path $RepoRoot "requirements.txt")

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

# Create global cmd shim for Command Prompt & PowerShell
$CmdShim = Join-Path $InstallDir "ss-retro.cmd"
$CmdContent = "@echo off`r`n`"$VenvPython`" `"$RepoRoot\cli.py`" %*`r`n"
Set-Content -Path $CmdShim -Value $CmdContent -Encoding ASCII

# Add InstallDir to User PATH once
$CurrentUserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $CurrentUserPath) { $CurrentUserPath = "" }
$PathParts = $CurrentUserPath.Split(";", [System.StringSplitOptions]::RemoveEmptyEntries)
if ($PathParts -notcontains $InstallDir) {
    $NewPath = ($PathParts + $InstallDir) -join ";"
    [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
    $env:Path = "$env:Path;$InstallDir"
    Write-Host "Added $InstallDir to User PATH." -ForegroundColor Green
}

Write-Host "`nDone! Open a new Command Prompt or PowerShell window and run: ss-retro" -ForegroundColor Green
