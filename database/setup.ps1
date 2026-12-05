# Database setup script for SentryTemp Enterprise (Windows)

Write-Host "🔧 Setting up SentryTemp Database..." -ForegroundColor Green

# Database configuration
$DB_NAME = "SentryTemp_enterprise"
$DB_USER = "SentryTemp_user"
$DB_PASSWORD = "SentryTemp_secure_2024"
$DB_HOST = "localhost"
$DB_PORT = "5432"

# Check if PostgreSQL is installed
try {
    $null = Get-Command psql -ErrorAction Stop
} catch {
    Write-Host "❌ PostgreSQL is not installed. Please install PostgreSQL first." -ForegroundColor Red
    Write-Host "   Visit: https://www.postgresql.org/download/" -ForegroundColor Yellow
    exit 1
}

Write-Host "📦 Creating database and user..." -ForegroundColor Blue

# Create SQL commands
$createUserSql = @"
DO `$`$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '$DB_USER') THEN
        CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';
    END IF;
END
`$`$;

DO `$`$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_database WHERE datname = '$DB_NAME') THEN
        PERFORM dblink_exec('dbname=postgres', 'CREATE DATABASE $DB_NAME OWNER $DB_USER');
    END IF;
EXCEPTION
    WHEN undefined_function THEN
        -- dblink not available, create database directly
        NULL;
END
`$`$;

GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER USER $DB_USER CREATEDB;
"@

# Save SQL to temp file
$tempSqlFile = [System.IO.Path]::GetTempFileName() + ".sql"
$createUserSql | Out-File -FilePath $tempSqlFile -Encoding UTF8

try {
    # Execute as postgres superuser
    $env:PGPASSWORD = "postgres"
    & psql -h $DB_HOST -p $DB_PORT -U postgres -f $tempSqlFile
    
    Write-Host "📋 Running database initialization script..." -ForegroundColor Blue
    
    # Run the initialization script
    $env:PGPASSWORD = $DB_PASSWORD
    & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "init.sql"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database setup completed successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📊 Database Details:" -ForegroundColor Cyan
        Write-Host "   Host: $DB_HOST" -ForegroundColor White
        Write-Host "   Port: $DB_PORT" -ForegroundColor White
        Write-Host "   Database: $DB_NAME" -ForegroundColor White
        Write-Host "   User: $DB_USER" -ForegroundColor White
        Write-Host ""
        Write-Host "🔗 Connection URL:" -ForegroundColor Cyan
        Write-Host "   postgresql://$DB_USER`:$DB_PASSWORD@$DB_HOST`:$DB_PORT/$DB_NAME" -ForegroundColor White
        Write-Host ""
        Write-Host "⚠️  IMPORTANT: Change the default admin password after first login!" -ForegroundColor Yellow
        Write-Host "   Default credentials: admin / admin123" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Database setup failed. Please check the error messages above." -ForegroundColor Red
        exit 1
    }
} finally {
    # Clean up temp file
    Remove-Item $tempSqlFile -ErrorAction SilentlyContinue
    # Clear password from environment
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
}

