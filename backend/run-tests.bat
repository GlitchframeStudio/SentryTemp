@echo off
REM Unit Test Runner for SentryTemp Enterprise Backend
REM Navigate to backend directory and run tests

cd /d "%~dp0"

echo ============================================
echo  SentryTemp Enterprise - Unit Test Runner
echo ============================================
echo.

echo [1/3] Checking environment...
if not exist "node_modules\" (
    echo ERROR: node_modules not found. Run 'npm install' first.
    pause
    exit /b 1
)

echo [2/3] Running unit tests...
echo.

call npm test -- --no-coverage

echo.
echo [3/3] Test run complete!
echo.
pause

