# Changelog

All notable changes to SentryTemp will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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

