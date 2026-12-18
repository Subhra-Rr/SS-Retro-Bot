# SS Retro Studio — Zero-Git Animated Windows Installer (Command Prompt & PowerShell)
param(
    [string]$InstallBase = "$env:LOCALAPPDATA\SSRetroBot"
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$Esc = [char]27
$Mint = "$Esc[38;2;181;234;220m"
$Lilac = "$Esc[38;2;217;198;255m"
$Peach = "$Esc[38;2;255;210;184m"
$Muted = "$Esc[38;2;140;138;153m"
$White = "$Esc[38;2;239;237;241m"
$Reset = "$Esc[0m"

function Show-Step([int]$Step, [int]$Total, [string]$Label) {
    $Pct = [int](($Step / $Total) * 100)
    $Filled = [int](($Step / $Total) * 20)
    $Bar = ("#" * $Filled) + ("-" * (20 - $Filled))
    Write-Host ("  $Mint[$Bar] $Pct%$Reset $White[$Step/$Total] $Label$Reset")
}

Write-Host ""
Write-Host "$Mint  ███████╗███████╗    ██████╗ ███████╗████████╗██████╗  ██████╗ $Reset"
Write-Host "$Lilac  ██╔════╝██╔════╝    ██╔══██╗██╔════╝╚══██╔══╝██╔══██╗██╔═══██╗$Reset"
Write-Host "$Peach  ███████╗███████╗    ██████╔╝█████╗     ██║   ██████╔╝██║   ██║$Reset"
Write-Host "$Muted  Zero-Git Animated Installer for Windows$Reset"
Write-Host ""

# Detect whether running inside an existing local clone or remote one-liner
$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { "" }
$IsLocalRepo = ($ScriptDir -ne "") -and (Test-Path (Join-Path $ScriptDir "cli.py"))

if ($IsLocalRepo) {
    $AppDir = $ScriptDir
    Show-Step 1 4 "Using local SS Retro Bot directory ($AppDir)"
    Show-Step 2 4 "Verified studio source files"
} else {
    $AppDir = Join-Path $InstallBase "app"
    $ZipPath = Join-Path $env:TEMP "ss-retro-bot.zip"
    $ExtractTmp = Join-Path $env:TEMP "ss-retro-extract"
    $RepoZipUrl = "https://github.com/Subhra-Rr/SS-Retro-Bot/archive/refs/heads/master.zip"

    Show-Step 1 4 "Downloading SS Retro Studio from GitHub..."
    Invoke-WebRequest -Uri $RepoZipUrl -OutFile $ZipPath -UseBasicParsing

    Show-Step 2 4 "Extracting files to $AppDir..."
    if (Test-Path $ExtractTmp) { Remove-Item $ExtractTmp -Recurse -Force }
    Expand-Archive -Path $ZipPath -DestinationPath $ExtractTmp -Force
    $ExtractedRoot = Get-ChildItem -Path $ExtractTmp -Directory | Select-Object -First 1
    New-Item -ItemType Directory -Force -Path $InstallBase | Out-Null
    if (Test-Path $AppDir) { Remove-Item $AppDir -Recurse -Force }
    Move-Item -Path $ExtractedRoot.FullName -Destination $AppDir -Force
    Remove-Item $ZipPath -Force -ErrorAction SilentlyContinue
    Remove-Item $ExtractTmp -Recurse -Force -ErrorAction SilentlyContinue
}

# Verify Python 3.11+
$PythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $PythonCmd) {
    Write-Host "$Peach  Python 3.11+ is required. Install Python from https://www.python.org/downloads/ and re-run.$Reset"
    exit 1
}

Show-Step 3 4 "Installing Python environment & audio dependencies..."
$VenvDir = Join-Path $AppDir ".venv"
$VenvPython = Join-Path $VenvDir "Scripts\python.exe"
if (-not (Test-Path $VenvPython)) {
    & python -m venv $VenvDir
}
& $VenvPython -m pip install --quiet --upgrade pip
& $VenvPython -m pip install --quiet -r (Join-Path $AppDir "requirements.txt")

Show-Step 4 4 "Registering global 'ss-retro' command..."
$BinDir = Join-Path $InstallBase "bin"
New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
$CmdShim = Join-Path $BinDir "ss-retro.cmd"
$CmdContent = "@echo off`r`n`"$VenvPython`" `"$AppDir\cli.py`" %*`r`n"
Set-Content -Path $CmdShim -Value $CmdContent -Encoding ASCII

$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $UserPath) { $UserPath = "" }
$Parts = $UserPath.Split(";", [System.StringSplitOptions]::RemoveEmptyEntries)
if ($Parts -notcontains $BinDir) {
    [Environment]::SetEnvironmentVariable("Path", (($Parts + $BinDir) -join ";"), "User")
    $env:Path = "$env:Path;$BinDir"
}

Write-Host ""
Write-Host "$Mint  ✓ Installation complete!$Reset"
Write-Host "$Muted  • Installed to: $White$AppDir$Reset"
Write-Host "$Muted  • Downloads saved in: $White$env:USERPROFILE\Downloads\SSRetroBot$Reset"
Write-Host "$White  Open a new Command Prompt or PowerShell window and type: ${Mint}ss-retro$Reset"
Write-Host ""
