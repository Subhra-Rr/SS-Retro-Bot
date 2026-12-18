param(
    [string]$InstallDir = "$env:LOCALAPPDATA\SSRetroBot\bin"
)

$CmdShim = Join-Path $InstallDir "ss-retro.cmd"
if (Test-Path $CmdShim) {
    Remove-Item $CmdShim -Force
    Write-Host "Removed $CmdShim" -ForegroundColor Yellow
}

$CurrentUserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($CurrentUserPath) {
    $Filtered = $CurrentUserPath.Split(";", [System.StringSplitOptions]::RemoveEmptyEntries) | Where-Object { $_ -ne $InstallDir }
    [Environment]::SetEnvironmentVariable("Path", ($Filtered -join ";"), "User")
}

Write-Host "SS Retro Bot CLI uninstalled. Downloaded music and database were preserved." -ForegroundColor Green
