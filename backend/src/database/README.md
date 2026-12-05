# Database Setup Guide

## Overview
SentryTemp Enterprise uses PostgreSQL as its primary database. This guide will help you set up and configure the database.

## Prerequisites

### 1. Install PostgreSQL
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- **macOS**: `brew install postgresql@14`
- **Linux**: `sudo apt install postgresql postgresql-contrib`

### 2. Verify Installation
```bash
psql --version
# Should show: psql (PostgreSQL) 12.x or higher
```

## Quick Setup (Development)

### Option 1: Automated Setup Script (Recommended)

1. **Start PostgreSQL service**
   ```bash
   # Windows (as Administrator)
   net start postgresql-x64-14
   
   # macOS
   brew services start postgresql@14
   
   # Linux
   sudo systemctl start postgresql
   ```

2. **Create database and user**
   ```bash
   # Connect as postgres superuser
   psql -U postgres
   
   # In psql prompt:
   CREATE DATABASE SentryTemp_enterprise;
   CREATE USER SentryTemp_user WITH PASSWORD 'SentryTemp_secure_2024';
   GRANT ALL PRIVILEGES ON DATABASE SentryTemp_enterprise TO SentryTemp_user;
   \q
   ```

3. **Run initialization script**
   ```bash
   cd backend
   npm run db:init        # Schema only
   npm run db:init:seed   # Schema + sample data
   ```

### Option 2: Manual Setup

1. **Create database** (as shown above)

2. **Run schema manually**
   ```bash
   psql -U SentryTemp_user -d SentryTemp_enterprise -f src/database/schema.sql
   ```

3. **Run seed data (optional)**
   ```bash
   psql -U SentryTemp_user -d SentryTemp_enterprise -f src/database/seed.sql
   ```

## Environment Configuration

Ensure your `.env` file has the correct database settings:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=SentryTemp_enterprise
DB_USER=SentryTemp_user
DB_PASSWORD=SentryTemp_secure_2024
```

## Database Schema

### Core Tables
- **users** - User accounts and authentication
- **assets** - IT infrastructure assets
- **security_events** - Security incident tracking
- **data_breaches** - Industry breach intelligence
- **dlp_policies** - Data loss prevention rules
- **dlp_violations** - DLP policy violations
- **network_devices** - Network infrastructure
- **firewall_rules** - Firewall configurations
- **network_events** - Network traffic events
- **maintenance_records** - Asset maintenance history
- **audit_logs** - User activity logging

### Default Test Users (with seed data)
- **Admin**: `admin` / `Admin@123`
- **User**: `jsmith` / `Admin@123`
- **Viewer**: `bdavis` / `Admin@123`

## NPM Scripts

Add these to `package.json` scripts:

```json
"db:init": "ts-node src/database/init.ts",
"db:init:seed": "ts-node src/database/init.ts --seed",
"db:reset": "npm run db:init:seed"
```

## Verification

Test database connection:
```bash
npm run dev
# Should show: ✅ Database connected successfully
```

## Troubleshooting

### Connection Refused
- Ensure PostgreSQL is running: `pg_isready`
- Check port: `netstat -an | grep 5432`

### Authentication Failed
- Verify credentials in `.env`
- Check `pg_hba.conf` for authentication method

### Permission Denied
```sql
GRANT ALL PRIVILEGES ON DATABASE SentryTemp_enterprise TO SentryTemp_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO SentryTemp_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO SentryTemp_user;
```

## Production Considerations

### Security
1. Change default passwords
2. Use environment variables
3. Enable SSL connections
4. Implement connection pooling limits
5. Regular backups

### Performance
- Configure `shared_buffers` (25% of RAM)
- Set `effective_cache_size` (50-75% of RAM)
- Enable query logging for slow queries
- Create appropriate indexes

### Backup Strategy
```bash
# Backup
pg_dump -U SentryTemp_user SentryTemp_enterprise > backup.sql

# Restore
psql -U SentryTemp_user SentryTemp_enterprise < backup.sql
```

## Next Steps

After database setup:
1. ✅ Database configured
2. 🔄 Run backend: `npm run dev`
3. 🔄 Test API endpoints
4. 🔄 Connect frontend to backend

## Support

For issues, check:
- PostgreSQL logs: `/var/log/postgresql/`
- Backend logs: console output
- Connection pool status: Query database directly


