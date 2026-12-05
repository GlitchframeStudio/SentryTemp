#!/bin/bash

# SentryTemp Enterprise - Production Startup Script
# This script starts both the backend API and serves the built frontend

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
FRONTEND_PORT=${FRONTEND_PORT:-3000}
BACKEND_PORT=${BACKEND_PORT:-5003}
NODE_ENV=${NODE_ENV:-production}

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}[SentryTemp]${NC} $1"
}

# Check if required commands exist
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ and try again."
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm and try again."
        exit 1
    fi
    
    # Check Node.js version
    NODE_VERSION=$(node -v | sed 's/v//' | cut -d '.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node -v)"
        exit 1
    fi
    
    print_status "Dependencies check passed"
}

# Check if build files exist
check_build() {
    print_status "Checking build files..."
    
    if [ ! -d "frontend/build" ]; then
        print_error "Frontend build not found. Please run 'npm run build' first."
        exit 1
    fi
    
    if [ ! -d "backend/dist" ]; then
        print_error "Backend build not found. Please run 'npm run build' first."
        exit 1
    fi
    
    print_status "Build files found"
}

# Start the application
start_application() {
    print_header "Starting SentryTemp Enterprise v3.0.0"
    print_status "Environment: $NODE_ENV"
    print_status "Frontend Port: $FRONTEND_PORT"
    print_status "Backend Port: $BACKEND_PORT"
    
    # Start backend
    print_status "Starting backend API server..."
    cd backend
    NODE_ENV=$NODE_ENV npm start &
    BACKEND_PID=$!
    cd ..
    
    # Wait a moment for backend to start
    sleep 3
    
    # Start frontend (serve static files)
    print_status "Starting frontend server..."
    cd frontend
    npx serve -s build -l $FRONTEND_PORT &
    FRONTEND_PID=$!
    cd ..
    
    # Store PIDs for cleanup
    echo $BACKEND_PID > .backend.pid
    echo $FRONTEND_PID > .frontend.pid
    
    print_status "Application started successfully!"
    print_status "Frontend: http://localhost:$FRONTEND_PORT"
    print_status "Backend API: http://localhost:$BACKEND_PORT"
    print_status ""
    print_status "Press Ctrl+C to stop the application"
    
    # Wait for user interrupt
    trap cleanup_and_exit INT
    wait
}

# Cleanup function
cleanup_and_exit() {
    print_status "Shutting down SentryTemp Enterprise..."
    
    if [ -f .backend.pid ]; then
        BACKEND_PID=$(cat .backend.pid)
        kill $BACKEND_PID 2>/dev/null || true
        rm .backend.pid
        print_status "Backend server stopped"
    fi
    
    if [ -f .frontend.pid ]; then
        FRONTEND_PID=$(cat .frontend.pid)
        kill $FRONTEND_PID 2>/dev/null || true
        rm .frontend.pid
        print_status "Frontend server stopped"
    fi
    
    print_status "Application stopped successfully"
    exit 0
}

# Health check function
health_check() {
    print_status "Performing health check..."
    
    # Check backend health
    if curl -f -s http://localhost:$BACKEND_PORT/health > /dev/null; then
        print_status "Backend API: Healthy"
    else
        print_warning "Backend API: Not responding"
    fi
    
    # Check frontend
    if curl -f -s http://localhost:$FRONTEND_PORT > /dev/null; then
        print_status "Frontend: Healthy"
    else
        print_warning "Frontend: Not responding"
    fi
}

# Main execution
main() {
    case "${1:-start}" in
        start)
            check_dependencies
            check_build
            start_application
            ;;
        health|health-check)
            health_check
            ;;
        stop)
            cleanup_and_exit
            ;;
        *)
            echo "Usage: $0 [start|health|stop]"
            echo "  start       Start the application (default)"
            echo "  health      Check application health"
            echo "  stop        Stop the application"
            exit 1
            ;;
    esac
}

main "$@"

