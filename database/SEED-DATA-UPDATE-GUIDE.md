# 🌱 Seed Data Update Guide - SentryTemp Enterprise

**Date:** 2025-10-30  
**Status:** Ready to Apply  
**Impact:** +105 new records across 7 tables

---

## 📊 What's Being Added

This seed data file fills all empty and low-count tables with realistic test data:

### Before → After

```
Table                Records Before → After   Status
========================================================
user_roles                0 → 12            ✅ Complete
threat_responses          0 → 15            ✅ Complete
user_sessions             0 → 18            ✅ Complete
users                     1 → 8             ✅ Enhanced
notifications             4 → 25            ✅ Enhanced
activity_logs             4 → 25            ✅ Enhanced
vulnerability_scans       4 → 15            ✅ Enhanced
========================================================
TOTAL RECORDS:          164 → 269+         +105 records
```

---

## 🚀 Quick Apply (Option 1: Direct SQL)

### Step 1: Start Docker (if not running)
```powershell
docker start SentryTemp-postgres
```

### Step 2: Apply Seed Data
```powershell
# Navigate to project root
cd "C:\Path\To\SentryTemp"

# Apply seed data
Get-Content database\seed-missing-tables.sql | docker exec -i SentryTemp-postgres psql -U SentryTemp_user -d SentryTemp_enterprise
```

### Step 3: Verify Results
```powershell
docker exec SentryTemp-postgres psql -U SentryTemp_user -d SentryTemp_enterprise -c "
SELECT tablename, 
  (xpath('/row/c/text()', query_to_xml(format('SELECT COUNT(*) as c FROM %I.%I', 
  schemaname, tablename), false, true, '')))[1]::text::int AS row_count 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;"
```

**Expected Output:** All previously empty tables should now have data.

---

## 🔄 Alternative Apply (Option 2: Copy File Method)

If direct piping doesn't work:

```powershell
# Copy file to Docker container
docker cp database\seed-missing-tables.sql SentryTemp-postgres:/tmp/

# Execute from inside container
docker exec SentryTemp-postgres psql -U SentryTemp_user -d SentryTemp_enterprise -f /tmp/seed-missing-tables.sql

# Verify
docker exec SentryTemp-postgres psql -U SentryTemp_user -d SentryTemp_enterprise -c "SELECT COUNT(*) FROM threat_responses;"
```

---

## ✅ Verification Checklist

After applying seed data, verify each table:

```powershell
# Quick verification script
docker exec SentryTemp-postgres psql -U SentryTemp_user -d SentryTemp_enterprise -c "
SELECT 'user_roles' as table_name, COUNT(*) as count FROM user_roles
UNION ALL SELECT 'threat_responses', COUNT(*) FROM threat_responses
UNION ALL SELECT 'user_sessions', COUNT(*) FROM user_sessions
UNION ALL SELECT 'users', COUNT(*) FROM users
UNION ALL SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL SELECT 'activity_logs', COUNT(*) FROM activity_logs
UNION ALL SELECT 'vulnerability_scans', COUNT(*) FROM vulnerability_scans
ORDER BY table_name;"
```

**Expected Results:**
```
      table_name      | count 
----------------------+-------
 activity_logs        |    25
 notifications        |    25
 threat_responses     |    15
 user_roles           |    12
 user_sessions        |    18
 users                |     8
 vulnerability_scans  |    15
```

---

## 👥 Test Users Created

After applying seed data, you'll have these test accounts:

| Username | Email | Role | Password | Use Case |
|----------|-------|------|----------|----------|
| admin | admin@SentryTemp.studio | admin | admin123 | System administration |
| j.martinez | j.martinez@SentryTemp.studio | analyst | admin123 | Security analyst |
| k.chen | k.chen@SentryTemp.studio | analyst | admin123 | Security analyst |
| m.patel | m.patel@SentryTemp.studio | analyst | admin123 | Security analyst |
| r.johnson | r.johnson@SentryTemp.studio | user | admin123 | Regular user |
| s.williams | s.williams@SentryTemp.studio | user | admin123 | Regular user |
| d.brown | d.brown@SentryTemp.studio | user | admin123 | Regular user |
| l.garcia | l.garcia@SentryTemp.studio | user | admin123 | Regular user |

⚠️ **IMPORTANT:** Change all passwords in production environment!

---

## 📋 What's Included in Seed Data

### Threat Responses (15 records)
- Automated responses (quarantine, block, alert)
- Manual investigations
- Various effectiveness levels
- Response time tracking
- Links to existing security events

### User Sessions (18 records)
- Active and expired sessions
- Multiple device types (desktop, laptop, mobile, tablet)
- Different browsers and user agents
- VPN and remote access sessions
- API session for monitoring

### User Roles (12 records)
- Granular permission sets
- Role-based access control (RBAC)
- Admin, analyst, and user permission levels
- JSON-formatted permission structures

### Additional Users (7 new users)
- 3 Security analysts
- 4 Regular users
- Realistic names and emails
- Pre-configured roles and permissions

### Notifications (21 new, 25 total)
- Threat alerts (critical, high severity)
- System updates
- Training reminders
- User activity notifications
- Compliance alerts
- Distributed across all users

### Activity Logs (21 new, 25 total)
- User logins
- Security event investigations
- System configuration changes
- File access and uploads
- Policy acknowledgments
- Scan initiations

### Vulnerability Scans (11 new, 15 total)
- Completed scans with results
- Running scans in progress
- Scheduled/pending scans
- Various scan types:
  - Cloud security
  - Endpoint security
  - Web application
  - Mobile devices
  - Container security
  - Penetration testing
  - SSL/TLS audits
  - Wireless network

---

## 🔍 Testing After Seed Data

Once seed data is applied, test these scenarios:

### 1. Login Testing
```bash
# Test admin login
curl -X POST http://localhost:5003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@SentryTemp.studio","password":"admin123"}'

# Test analyst login
curl -X POST http://localhost:5003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"j.martinez@SentryTemp.studio","password":"admin123"}'
```

### 2. API Endpoint Testing
```bash
# Get threat responses
curl http://localhost:5003/api/security/threat-responses

# Get user sessions
curl http://localhost:5003/api/admin/sessions

# Get notifications
curl http://localhost:5003/api/notifications

# Get activity logs
curl http://localhost:5003/api/security/logs

# Get vulnerability scans
curl http://localhost:5003/api/security/scans
```

### 3. Frontend Testing
- Login with different user accounts
- View dashboard metrics (should show realistic numbers)
- Check notifications panel (25 notifications)
- Review activity logs (25 entries)
- Inspect security events with responses
- View user management (8 users)

---

## 🐛 Troubleshooting

### Issue: "Permission denied"
```bash
# Solution: Ensure Docker is running and you have correct credentials
docker ps | grep SentryTemp-postgres
```

### Issue: "Database connection failed"
```bash
# Solution: Verify database is accessible
docker exec SentryTemp-postgres psql -U SentryTemp_user -d SentryTemp_enterprise -c "SELECT version();"
```

### Issue: "Duplicate key violation"
```bash
# Solution: Seed data already applied, or manually added records conflict
# To reset (⚠️ WARNING: This deletes all data):
docker exec SentryTemp-postgres psql -U SentryTemp_user -d SentryTemp_enterprise -c "
TRUNCATE threat_responses, user_sessions, user_roles, notifications, activity_logs RESTART IDENTITY CASCADE;
DELETE FROM users WHERE id > 1;
"
# Then re-apply seed data
```

### Issue: "File not found"
```bash
# Solution: Check you're in the correct directory
pwd  # Should show: ...SentryTemp
ls database\seed-missing-tables.sql  # Should exist
```

---

## 📈 Impact on Database

### Storage Impact
- **Before:** ~5 MB
- **After:** ~8 MB
- **Increase:** ~3 MB

### Query Performance
- All indexes already exist
- No performance degradation expected
- Response times should remain < 200ms

---

## ✨ Next Steps

After applying seed data:

1. **Verify completeness:**
   ```bash
   # Run verification script above
   # Confirm all tables have expected counts
   ```

2. **Test frontend:**
   ```bash
   # Start backend if not running
   cd backend
   npm run start:dev
   
   # Start frontend
   cd frontend
   npm run dev
   
   # Login and explore with test users
   ```

3. **Update backend documentation:**
   - Update `BACKEND-PROGRESS.md` with new seed counts
   - Update `BACKEND-STATUS-REPORT.md` completion percentage

4. **Consider next priorities:**
   - ✅ Seed data: COMPLETE (269+ records)
   - ⏭️ Testing suite: HIGH PRIORITY
   - ⏭️ API documentation: MEDIUM PRIORITY

---

## 🎯 Success Criteria

✅ **Seed data applied successfully if:**
- No SQL errors during execution
- All 7 tables show increased record counts
- Can login with new test users
- Frontend displays realistic data
- API endpoints return populated results

---

**File:** `database/seed-missing-tables.sql`  
**Size:** ~15 KB  
**Records:** +105 new records  
**Execution Time:** ~5 seconds  
**Reversible:** Yes (with caution)

---

*Created: 2025-10-30*  
*Author: Senior System Architect*  
*Project: SentryTemp Enterprise*  
*Status: ✅ Ready to Apply*


