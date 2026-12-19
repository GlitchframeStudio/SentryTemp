# Changelog

All notable changes to SentryTemp will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security
- All `/api/security`, `/api/monitoring`, `/api/assets` and `/api/customers` routes now require a valid login. Writes need an admin or analyst role.
- Self-registration can no longer create admins. The first account on a fresh install becomes the admin; later sign-up is off unless `ENABLE_USER_REGISTRATION=true`, and always creates plain users.
- Removed the shared default admin password. The welcome screen now creates your own admin account (or signs you in). Demo accounts have sign-in disabled.
- Removed the hardcoded JWT secret fallback. Without `JWT_SECRET`, a random per-install secret is generated and stored next to the database. Placeholder secrets are rejected.
- Live telemetry sockets require a valid token. Socket origins follow `CORS_ORIGINS`.
- Swagger UI is hidden in production unless `ENABLE_API_DOCS=true`.
- New admin users get a random one-time password instead of a shared constant.
- Fonts are bundled instead of loaded from Google Fonts.
- Updated dependencies with non-breaking security fixes.

### Fixed
- The database schema is created automatically on first start (Docker, desktop and `npm start` no longer need a manual `db:setup`).
- `DB_FILE` is honoured.
- Log search, DLP stats, breach lists, failed-login list, admin user search, admin stats, system health, network stats and traffic no longer fail on SQLite.
- Active-threat endpoint no longer crashes on SQLite timestamps.
- Frontend lockfile was out of sync, which broke `npm ci` and the Docker build.
- Dockerfile and Compose rewritten for what the app really uses (SQLite, one container). Postgres and Redis were never used at runtime.
- Garbled emoji in server logs.

### Added
- Access-control and SQL compatibility regression tests (`npm run test:security` in `backend`).
- CI workflow: type-check, build and tests on every push and pull request.

### Removed
- Leftover debug scripts.

## [1.0.0] - 2026-12-05

### Added
- **Open-Source Release (MIT License)** by Glitchframe Studio (Bern, Switzerland).
- **Unified Web + Desktop Repository**: Full React + Node.js/Express web stack, Docker Compose, and Tauri native desktop app in one repo.
- **Support & Updates Panel**: Integrated Ko-fi, GitHub Sponsors, and optional email opt-in for release updates and free upcoming tools.
- **Complete UI Redesign**: Modern, responsive cybersecurity-focused interface
- **Real-time Threat Monitoring**: Live threat detection and visualization
- **Advanced Network Monitoring**: Interactive network topology and bandwidth analysis
- **Data Loss Prevention (DLP)**: Comprehensive data protection and policy management
- **Animated Security Icons**: Custom animated icons for enhanced user experience
- **WebSocket Support**: Real-time data updates across all dashboard components
- **Multi-factor Authentication**: Enhanced security with MFA support
- **Role-based Access Control**: Granular permissions system
- **Docker Support**: Complete containerization for easy deployment
- **API Documentation**: Comprehensive REST API documentation
- **Security Audit Logging**: Detailed audit trails for compliance
- **Performance Monitoring**: System health and performance metrics
- **Export Capabilities**: Data export for reporting and compliance

### Enhanced
- **Dashboard Performance**: Optimized rendering and data loading
- **Mobile Responsiveness**: Full mobile device support
- **Database Architecture**: Improved schema and query optimization
- **Security Features**: Enhanced encryption and authentication
- **Error Handling**: Better error messages and recovery mechanisms
- **Code Quality**: TypeScript throughout, comprehensive testing
- **Documentation**: Complete setup and deployment guides

### Technical Improvements
- **Frontend**: React 18 + TypeScript with modern hooks and state management
- **Backend**: Node.js + Express with TypeScript and security middleware
- **Database**: PostgreSQL with TypeORM and migrations
- **Testing**: Jest testing framework with coverage requirements
- **CI/CD**: Build and deployment automation
- **Monitoring**: Application performance monitoring with SentryTemp
- **Security**: Helmet.js, rate limiting, input validation

### Breaking Changes
- **API Endpoints**: Updated to v3 with new authentication requirements
- **Database Schema**: Migration required from previous versions
- **Configuration**: New environment variable structure
- **Dependencies**: Node.js 18+ now required

## [2.9.0] - 2024-09-15

### Added
- Enhanced threat intelligence feeds
- Improved dashboard analytics
- Better error reporting

### Fixed
- Memory leak in real-time updates
- Dashboard loading performance
- Authentication token expiration handling

## [2.8.0] - 2024-08-01

### Added
- Basic threat monitoring
- Network status indicators
- User management system

### Changed
- Updated UI components
- Improved API response times

## [2.7.0] - 2024-07-01

### Added
- Initial dashboard implementation
- Basic authentication system
- Database integration

## [1.0.0] - 2024-05-01

### Added
- Initial release
- Basic security monitoring
- Simple dashboard interface
- User authentication

---

## Version Support

| Version | Supported | End of Life |
|---------|-----------|-------------|
| 3.0.x   | ✅        | TBD         |
| 2.9.x   | ✅        | 2025-03-01  |
| 2.8.x   | ❌        | 2024-12-01  |
| < 2.8   | ❌        | Deprecated  |

## Migration Guides

- [Migrating from v2.9 to v3.0](docs/migration/v2.9-to-v3.0.md)
- [Migrating from v2.8 to v2.9](docs/migration/v2.8-to-v2.9.md)

## Security Updates

Security vulnerabilities are addressed in patch releases. Please see [SECURITY.md](SECURITY.md) for our security policy and reporting procedures.

