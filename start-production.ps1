# SentryTemp Enterprise - Production Startup Script (Windows)
# This script starts both the backend API and serves the built frontend

param(
    [Parameter(Position=0)]
    [ValidateSet("start", "health", "stop", "health-check")]
    [string]$Action = "start"
)

# Configuration
$env:FRONTEND_PORT = if ($env:FRONTEND_PORT) { $env:FRONTEND_PORT } else { "3000" }
$env:BACKEND_PORT = if ($env:BACKEND_PORT) { $env:BACKEND_PORT } else { "5003" }
$env:NODE_ENV = if ($env:NODE_ENV) { $env:NODE_ENV } else { "production" }

# Color functions for output
function Write-Status {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARN] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Write-Header {
    param([string]$Message)
    Write-Host "[SentryTemp] $Message" -ForegroundColor Blue
}

# Check if required commands exist
function Test-Dependencies {
    Write-Status "Checking dependencies..."
    
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Error "Node.js is not installed. Please install Node.js 18+ and try again."
        exit 1
    }
    
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        Write-Error "npm is not installed. Please install npm and try again."
        exit 1
    }
    
    # Check Node.js version
    $nodeVersion = node -v
    $majorVersion = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($majorVersion -lt 18) {
        Write-Error "Node.js version 18+ is required. Current version: $nodeVersion"
        exit 1
    }
    
    Write-Status "Dependencies check passed"
}

# Check if build files exist
function Test-Build {
    Write-Status "Checking build files..."
    
    if (-not (Test-Path "frontend\build")) {
        Write-Error "Frontend build not found. Please run 'npm run build' first."
        exit 1
    }
    
    if (-not (Test-Path "backend\dist")) {
        Write-Error "Backend build not found. Please run 'npm run build' first."
        exit 1
    }
    
    Write-Status "Build files found"
}

# Start the application
function Start-Application {
    Write-Header "Starting SentryTemp Enterprise v3.0.0"
    Write-Status "Environment: $($env:NODE_ENV)"
    Write-Status "Frontend Port: $($env:FRONTEND_PORT)"
    Write-Status "Backend Port: $($env:BACKEND_PORT)"
    
    # Start backend
    Write-Status "Starting backend API server..."
    Set-Location backend
    $backendProcess = Start-Process -FilePath "npm" -ArgumentList "start" -PassThru -WindowStyle Hidden
    $backendProcess.Id | Out-File -FilePath "..\backend.pid"
    Set-Location ..
    
    # Wait a moment for backend to start
    Start-Sleep -Seconds 3
    
    # Start frontend (serve static files)
    Write-Status "Starting frontend server..."
    Set-Location frontend
    
    # Check if serve is installed globally, if not use npx
    if (Get-Command serve -ErrorAction SilentlyContinue) {
        $frontendProcess = Start-Process -FilePath "serve" -ArgumentList "-s", "build", "-l", $env:FRONTEND_PORT -PassThru -WindowStyle Hidden
    } else {
        $frontendProcess = Start-Process -FilePath "npx" -ArgumentList "serve", "-s", "build", "-l", $env:FRONTEND_PORT -PassThru -WindowStyle Hidden
    }
    
    $frontendProcess.Id | Out-File -FilePath "..\frontend.pid"
    Set-Location ..
    
    Write-Status "Application started successfully!"
    Write-Status "Frontend: http://localhost:$($env:FRONTEND_PORT)"
    Write-Status "Backend API: http://localhost:$($env:BACKEND_PORT)"
    Write-Status ""
    Write-Status "Press Ctrl+C to stop the application"
    
    # Wait for user interrupt
    try {
        while ($true) {
            Start-Sleep -Seconds 1
        }
    }
    catch {
        Stop-Application
    }
}

# Cleanup function
function Stop-Application {
    Write-Status "Shutting down SentryTemp Enterprise..."
    
    if (Test-Path "backend.pid") {
        $backendPid = Get-Content "backend.pid"
        try {
            Stop-Process -Id $backendPid -Force -ErrorAction SilentlyContinue
            Remove-Item "backend.pid"
            Write-Status "Backend server stopped"
        }
        catch {
            Write-Warning "Could not stop backend process"
        }
    }
    
    if (Test-Path "frontend.pid") {
        $frontendPid = Get-Content "frontend.pid"
        try {
            Stop-Process -Id $frontendPid -Force -ErrorAction SilentlyContinue
            Remove-Item "frontend.pid"
            Write-Status "Frontend server stopped"
        }
        catch {
            Write-Warning "Could not stop frontend process"
        }
    }
    
    Write-Status "Application stopped successfully"
    exit 0
}

# Health check function
function Test-ApplicationHealth {
    Write-Status "Performing health check..."
    
    # Check backend health
    try {
        $backendResponse = Invoke-WebRequest -Uri "http://localhost:$($env:BACKEND_PORT)/health" -UseBasicParsing -TimeoutSec 5
        if ($backendResponse.StatusCode -eq 200) {
            Write-Status "Backend API: Healthy"
        } else {
            Write-Warning "Backend API: Not healthy"
        }
    }
    catch {
        Write-Warning "Backend API: Not responding"
    }
    
    # Check frontend
    try {
        $frontendResponse = Invoke-WebRequest -Uri "http://localhost:$($env:FRONTEND_PORT)" -UseBasicParsing -TimeoutSec 5
        if ($frontendResponse.StatusCode -eq 200) {
            Write-Status "Frontend: Healthy"
        } else {
            Write-Warning "Frontend: Not healthy"
        }
    }
    catch {
        Write-Warning "Frontend: Not responding"
    }
}

# Main execution
switch ($Action) {
    "start" {
        Test-Dependencies
        Test-Build
        Start-Application
    }
    { $_ -in @("health", "health-check") } {
        Test-ApplicationHealth
    }
    "stop" {
        Stop-Application
    }
    default {
        Write-Host "Usage: .\start-production.ps1 [start|health|stop]"
        Write-Host "  start       Start the application (default)"
        Write-Host "  health      Check application health"
        Write-Host "  stop        Stop the application"
        exit 1
    }
}

