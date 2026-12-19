# SentryTemp - Quick Start Guide

This guide will help you get SentryTemp up and running in under 10 minutes.

## Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** and **npm 9+** installed
- **Docker** (optional, for the container setup). No database server is needed: SentryTemp uses SQLite.
- **Git** for cloning the repository
- **Modern web browser** (Chrome, Firefox, Safari, Edge)

## Quick Installation

### Option 1: Docker Deployment (Recommended)

1. **Clone and configure**
   ```bash
   git clone https://github.com/SentryTemp/SentryTemp.git
   cd SentryTemp
   cp .env.example .env
   ```

2. **Set required environment variables** in `.env`:
   ```bash
   DB_PASSWORD=your_secure_database_password
   REDIS_PASSWORD=your_secure_redis_password  
   JWT_SECRET=your_super_secure_jwt_secret_at_least_64_chars_long
   ```

3. **Start the application**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5003
   - First run: open the app and create your admin account on the welcome screen (there is no default password).

### Option 2: Manual Installation

1. **Clone and install dependencies**
   ```bash
   git clone https://github.com/SentryTemp/SentryTemp.git
   cd SentryTemp
   npm run install:all
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   # Edit .env files with your configuration
   ```

3. **Set up database**
   ```bash
   # Initialize the database schema and seed data
   npm run db:setup
   ```

4. **Build and start**
   ```bash
   npm run build
   npm start
   ```

## First Run

There are no default credentials. The first time you open the app it asks you to create the administrator account (12+ characters, upper case, lower case and a number). That first account becomes the admin; after that, public sign-up is off unless you set `ENABLE_USER_REGISTRATION=true`, and admins create further users from the Admin panel.

## Key Features Available

- **Real-time Security Dashboard**
- **Threat Detection & Analysis**
- **Network Monitoring**
- **Data Loss Prevention (DLP)**
- **User Management**
- **Security Analytics**

## Production Deployment

For production environments:

1. **Use secure passwords** in your `.env` file
2. **Enable HTTPS** with proper SSL certificates
3. **Configure firewall rules** appropriately
4. **Set up regular backups**
5. **Enable monitoring** and logging

See the complete [Deployment Guide](docs/DEPLOYMENT-CHECKLIST.md) for detailed production setup.

## Getting Help

- **Documentation**: [docs/README.md](docs/README.md)
- **API Reference**: [docs/api.md](docs/api.md)
- **Issues**: [GitHub Issues](https://github.com/SentryTemp/SentryTemp/issues)
- **Support**: support@sentrytemp.studio

## Next Steps

1. **Change default credentials**
2. **Configure your security policies**
3. **Set up threat intelligence feeds**
4. **Configure monitoring alerts**
5. **Review the user guide**: [docs/COMPLETE-TUTORIAL.md](docs/COMPLETE-TUTORIAL.md)

---

SentryTemp - Advanced cybersecurity monitoring for the modern enterprise.



