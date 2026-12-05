# API Reference

SentryTemp API Documentation

## Base URL

```
Development: http://localhost:5003/api
Production: https://api.sentrytemp.studio/api
```

## Authentication

All protected endpoints require JWT token:

```
Authorization: Bearer <token>
```

## Endpoints

### Health Check
```
GET /health
```

Returns API health status.

### Authentication (5 endpoints)

```http
POST   /api/auth/login       - User login
POST   /api/auth/register    - User registration
POST   /api/auth/logout      - User logout
GET    /api/auth/verify      - Verify JWT token
GET    /api/auth/profile     - Get user profile
```

### Monitoring (11 endpoints)

```http
GET    /api/monitoring/metrics              - Dashboard metrics
GET    /api/monitoring/system-health        - System health
GET    /api/monitoring/network-activity     - Network activity
GET    /api/monitoring/network/stats        - Network statistics
GET    /api/monitoring/network/devices      - Connected devices
GET    /api/monitoring/network/events       - Network events
GET    /api/monitoring/network/firewall     - Firewall rules
POST   /api/monitoring/network/devices/block    - Block device
POST   /api/monitoring/network/devices/isolate  - Isolate device
GET    /api/monitoring/breaches/stats       - Breach statistics
GET    /api/monitoring/breaches/trends      - Breach trends
```

### Security (18 endpoints)

```http
GET    /api/security/threats/recent         - Recent threats
GET    /api/security/threats/active         - Active threats
GET    /api/security/threats/queue          - Threat queue
POST   /api/security/threats                - Create threat
PATCH  /api/security/threats/:id/status     - Update threat status
GET    /api/security/breaches               - All breaches
GET    /api/security/breaches/active        - Active breaches
POST   /api/security/breaches               - Create breach
PATCH  /api/security/breaches/:id/status    - Update breach status
GET    /api/security/dlp/stats              - DLP statistics
GET    /api/security/dlp/violations         - DLP violations
GET    /api/security/dlp/policies           - DLP policies
GET    /api/security/dlp/categories         - Data categories
POST   /api/security/dlp/policies           - Create policy
PATCH  /api/security/dlp/policies/:id       - Update policy
GET    /api/security/surveillance/activities    - User activities
GET    /api/security/surveillance/directories   - Watched directories
GET    /api/security/surveillance/anomalies     - Detected anomalies
```

### Assets (9 endpoints)

```http
GET    /api/assets/stats          - Asset statistics
GET    /api/assets/inventory      - Asset inventory
GET    /api/assets/devices        - Device assets
GET    /api/assets/software       - Software assets
GET    /api/assets/licenses       - License information
GET    /api/assets/access-logs    - Access logs
POST   /api/assets                - Upload asset
PATCH  /api/assets/:id            - Update asset
DELETE /api/assets/:id            - Delete asset
```

## WebSocket Events

### Connection

```javascript
import io from 'socket.io-client';
const socket = io('http://localhost:5003');
```

### Events (20+ types)

```javascript
// Metrics & Health
socket.on('metrics-update', (data) => { /* ... */ });
socket.on('health-update', (data) => { /* ... */ });

// Threats
socket.on('threat-detected', (data) => { /* ... */ });
socket.on('threat:blocked', (data) => { /* ... */ });
socket.on('threat:isolated', (data) => { /* ... */ });

// Network
socket.on('network:update', (data) => { /* ... */ });
socket.on('device:connected', (data) => { /* ... */ });
socket.on('device:disconnected', (data) => { /* ... */ });

// DLP
socket.on('dlp:violation', (data) => { /* ... */ });
socket.on('dlp:policy:update', (data) => { /* ... */ });

// Surveillance
socket.on('surveillance:activity', (data) => { /* ... */ });
socket.on('surveillance:anomaly', (data) => { /* ... */ });

// Assets
socket.on('asset:added', (data) => { /* ... */ });
socket.on('asset:updated', (data) => { /* ... */ });
socket.on('asset:removed', (data) => { /* ... */ });

// Logs
socket.on('log:security', (data) => { /* ... */ });
socket.on('log:system', (data) => { /* ... */ });
socket.on('log:audit', (data) => { /* ... */ });
```

## Response Format

### Success Response

```json
{
  "success": true,
  "data": { /* ... */ }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description"
  }
}
```

## Rate Limiting

- Default: 100 requests per 15 minutes per IP
- Can be configured in backend/.env

## Examples

### Login

```bash
curl -X POST http://localhost:5003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```

### Get Metrics

```bash
curl http://localhost:5003/api/monitoring/metrics \
  -H "Authorization: Bearer <token>"
```

### Get Threats

```bash
curl http://localhost:5003/api/security/threats/recent \
  -H "Authorization: Bearer <token>"
```

For more details, see the source code in `backend/src/routes/`



