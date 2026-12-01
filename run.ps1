param(
    [switch]$CliOnly
)

$ErrorActionPreference = "SilentlyContinue"
New-Item -ItemType Directory -Force -Path "build" | Out-Null

if (Get-Command g++ -ErrorAction SilentlyContinue) {
    Write-Host "Compiling C++ sorting engine..." -ForegroundColor Cyan
    & g++ -std=c++14 -O2 -Wall -Wextra "cpp/main.cpp" -o "build/sort_engine.exe"
}

if ($CliOnly) {
    if (Test-Path "build/sort_engine.exe") {
        & ".\build\sort_engine.exe"
    } else {
        Write-Error "C++ binary not built. Install g++ and try again."
    }
    exit
}

if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host "Starting Web Visualizer at http://localhost:3000 ..." -ForegroundColor Green
    Start-Process "http://localhost:3000"
    & node server.js
} elseif (Test-Path "build/sort_engine.exe") {
    Write-Host "Node.js not found. Launching C++ Terminal Visualizer..." -ForegroundColor Yellow
    & ".\build\sort_engine.exe"
} else {
    Write-Error "Neither Node.js nor g++ was found in PATH."
}
