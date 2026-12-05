#!/bin/bash

# SentryTemp Enterprise - Production Build Script
# This script builds both frontend and backend for production deployment

set -e  # Exit on any error

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() {
    echo -e "${GREEN}[BUILD]${NC} $1"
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

# Check prerequisites
check_prerequisites() {
    print_status "Checking build prerequisites..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | sed 's/v//' | cut -d '.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current: $(node -v)"
        exit 1
    fi
    
    print_status "Prerequisites check passed"
}

# Clean previous builds
clean_builds() {
    print_status "Cleaning previous builds..."
    
    # Clean frontend build
    if [ -d "frontend/build" ]; then
        rm -rf frontend/build
        print_status "Cleaned frontend build directory"
    fi
    
    # Clean backend dist
    if [ -d "backend/dist" ]; then
        rm -rf backend/dist
        print_status "Cleaned backend dist directory"
    fi
    
    print_status "Build directories cleaned"
}

# Install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    
    # Install root dependencies
    npm ci --production=false
    
    # Install backend dependencies
    print_status "Installing backend dependencies..."
    cd backend
    npm ci --production=false
    cd ..
    
    # Install frontend dependencies
    print_status "Installing frontend dependencies..."
    cd frontend
    npm ci --production=false
    cd ..
    
    print_status "Dependencies installed successfully"
}

# Build backend
build_backend() {
    print_status "Building backend..."
    cd backend
    
    # Type check first
    npm run type-check
    
    # Build for production
    npm run build:production
    
    if [ ! -d "dist" ]; then
        print_error "Backend build failed - dist directory not created"
        exit 1
    fi
    
    cd ..
    print_status "Backend build completed"
}

# Build frontend
build_frontend() {
    print_status "Building frontend..."
    cd frontend
    
    # Type check first
    npm run type-check
    
    # Build for production
    npm run build:production
    
    if [ ! -d "build" ]; then
        print_error "Frontend build failed - build directory not created"
        exit 1
    fi
    
    cd ..
    print_status "Frontend build completed"
}

# Run security audit
security_audit() {
    print_status "Running security audit..."
    
    cd backend
    npm audit --audit-level moderate
    cd ..
    
    cd frontend
    npm audit --audit-level moderate
    cd ..
    
    print_status "Security audit completed"
}

# Verify builds
verify_builds() {
    print_status "Verifying builds..."
    
    # Check backend dist
    if [ ! -f "backend/dist/server.js" ]; then
        print_error "Backend build verification failed - server.js not found"
        exit 1
    fi
    
    # Check frontend build
    if [ ! -f "frontend/build/index.html" ]; then
        print_error "Frontend build verification failed - index.html not found"
        exit 1
    fi
    
    # Check build sizes
    BACKEND_SIZE=$(du -sh backend/dist | cut -f1)
    FRONTEND_SIZE=$(du -sh frontend/build | cut -f1)
    
    print_status "Backend build size: $BACKEND_SIZE"
    print_status "Frontend build size: $FRONTEND_SIZE"
    print_status "Build verification completed"
}

# Create deployment package
create_deployment_package() {
    print_status "Creating deployment package..."
    
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    PACKAGE_NAME="SentryTemp-enterprise-v3.0.0-$TIMESTAMP"
    
    # Create deployment directory
    mkdir -p "deploy/$PACKAGE_NAME"
    
    # Copy necessary files
    cp -r backend/dist "deploy/$PACKAGE_NAME/backend/"
    cp backend/package.json "deploy/$PACKAGE_NAME/backend/"
    cp -r frontend/build "deploy/$PACKAGE_NAME/frontend/"
    cp -r database "deploy/$PACKAGE_NAME/"
    cp docker-compose.yml "deploy/$PACKAGE_NAME/"
    cp Dockerfile "deploy/$PACKAGE_NAME/"
    cp .env.example "deploy/$PACKAGE_NAME/"
    cp README.md "deploy/$PACKAGE_NAME/"
    cp QUICKSTART.md "deploy/$PACKAGE_NAME/"
    cp DEPLOYMENT-CHECKLIST.md "deploy/$PACKAGE_NAME/"
    cp start-production.sh "deploy/$PACKAGE_NAME/"
    cp start-production.ps1 "deploy/$PACKAGE_NAME/"
    
    # Create deployment archive
    cd deploy
    tar -czf "$PACKAGE_NAME.tar.gz" "$PACKAGE_NAME"
    cd ..
    
    print_status "Deployment package created: deploy/$PACKAGE_NAME.tar.gz"
}

# Main build process
main() {
    print_header "Starting SentryTemp Enterprise Production Build"
    
    case "${1:-all}" in
        clean)
            clean_builds
            ;;
        deps|dependencies)
            install_dependencies
            ;;
        backend)
            build_backend
            ;;
        frontend)
            build_frontend
            ;;
        audit)
            security_audit
            ;;
        package)
            create_deployment_package
            ;;
        all)
            check_prerequisites
            clean_builds
            install_dependencies
            build_backend
            build_frontend
            security_audit
            verify_builds
            create_deployment_package
            print_header "Production build completed successfully!"
            ;;
        *)
            echo "Usage: $0 [all|clean|deps|backend|frontend|audit|package]"
            echo "  all         Complete production build (default)"
            echo "  clean       Clean previous builds"
            echo "  deps        Install dependencies"
            echo "  backend     Build backend only"
            echo "  frontend    Build frontend only"
            echo "  audit       Run security audit"
            echo "  package     Create deployment package"
            exit 1
            ;;
    esac
}

main "$@"

