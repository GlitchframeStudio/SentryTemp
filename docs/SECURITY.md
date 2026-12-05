# Security Policy

## Supported Versions

The following versions of SentryTemp are currently supported with security updates:

| Version | Supported          |
| ------- | ------------------ |
| 3.0.x   | :white_check_mark: |
| 2.9.x   | :white_check_mark: |
| 2.8.x   | :x:                |
| < 2.8   | :x:                |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security issue in SentryTemp, please report it responsibly.

### How to Report

1. **Email**: Send details to security@sentrytemp.studio
2. **Include**: 
   - Detailed description of the vulnerability
   - Steps to reproduce the issue
   - Potential impact assessment
   - Any proof-of-concept code (if applicable)

### What to Expect

- **Acknowledgment**: Within 24 hours
- **Initial Assessment**: Within 72 hours
- **Regular Updates**: Every 7 days until resolution
- **Fix Timeline**: Critical issues within 7 days, others within 30 days

### Responsible Disclosure

Please allow us reasonable time to address the issue before public disclosure. We will coordinate with you on the disclosure timeline.

## Security Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Multi-factor authentication support
- Session management and timeout

### Data Protection
- End-to-end encryption for sensitive data
- Secure password hashing (bcrypt)
- Database encryption at rest
- Secure communication (HTTPS/TLS)

### Monitoring & Auditing
- Comprehensive audit logging
- Failed login attempt monitoring
- Security event correlation
- Real-time threat detection

### Infrastructure Security
- Regular security updates
- Dependency vulnerability scanning
- Container security scanning
- Network segmentation support

## Security Best Practices

### For Administrators
1. Use strong, unique passwords for all accounts
2. Enable multi-factor authentication
3. Regularly update the system and dependencies
4. Monitor audit logs for suspicious activity
5. Implement proper network segmentation
6. Configure secure backup procedures

### For Developers
1. Follow secure coding practices
2. Regularly update dependencies
3. Use static code analysis tools
4. Implement proper input validation
5. Conduct security code reviews
6. Test for common vulnerabilities (OWASP Top 10)

## Compliance

SentryTemp is designed to help organizations meet various compliance requirements:

- **SOC 2 Type II**
- **ISO 27001**
- **GDPR**
- **HIPAA** (with proper configuration)
- **PCI DSS** (with proper configuration)

## Security Updates

Security updates are released as needed and distributed through:
- GitHub releases
- Package manager updates
- Enterprise customer notifications
- Security advisories on our website

## Contact

For security-related questions or concerns:
- Email: security@sentrytemp.studio



