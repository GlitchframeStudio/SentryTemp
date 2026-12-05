/**
 * Integration Test: Security Event Workflow
 * Tests: Create Event → Monitor → Update Status → Acknowledge → Audit Log
 */

import request from 'supertest';
import express, { Express } from 'express';
import securityRoutes from '../../routes/security.routes';

describe('Security Event Integration Tests', () => {
  let app: Express;
  let createdEventId: number;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/security', securityRoutes);
  });

  describe('Complete Security Event Lifecycle', () => {
    it('should create a new security event', async () => {
      const eventData = {
        event_type: 'intrusion_attempt',
        severity: 'high',
        source_ip: '192.168.1.100',
        description: 'Multiple failed login attempts detected',
        details: { affectedAssets: ['server-01', 'web-app-01'] }
      };

      const response = await request(app)
        .post('/api/security/threats')
        .send(eventData)
        .expect(201)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('id');
      expect(response.body.event_type).toBe(eventData.event_type);
      expect(response.body.severity).toBe('high');

      createdEventId = response.body.id;
    });

    it('should retrieve recent security threats', async () => {
      const response = await request(app)
        .get('/api/security/threats/recent')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should get active critical threat', async () => {
      const response = await request(app)
        .get('/api/security/threats/active')
        .expect(200)
        .expect('Content-Type', /json/);

      // May or may not have active threat
      if (response.body) {
        expect(response.body).toHaveProperty('severity');
      }
    });

    it('should update threat status', async () => {
      const response = await request(app)
        .patch(`/api/security/threats/${createdEventId}/status`)
        .send({ status: 'investigating' })
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body.status).toBe('investigating');
    });

    it('should acknowledge and resolve threat', async () => {
      const response = await request(app)
        .patch(`/api/security/threats/${createdEventId}/status`)
        .send({
          status: 'resolved',
          resolution: 'Blocked IP address and reset passwords'
        })
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body.status).toBe('resolved');
    });
  });

  describe('Data Breach Management', () => {
    let breachId: number;

    it('should create a data breach record', async () => {
      const breachData = {
        severity: 'critical',
        affected_records: 1500,
        data_type: 'customer_pii',
        reported_date: new Date().toISOString(),
        description: 'Unauthorized access to customer database',
        organization: 'SentryTemp Internal'
      };

      const response = await request(app)
        .post('/api/security/breaches')
        .send(breachData)
        .expect(201)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('id');
      breachId = response.body.id;
    });

    it('should retrieve all breaches', async () => {
      const response = await request(app)
        .get('/api/security/breaches')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should get active breaches only', async () => {
      const response = await request(app)
        .get('/api/security/breaches/active')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should update breach containment status', async () => {
      const response = await request(app)
        .patch(`/api/security/breaches/${breachId}/status`)
        .send({
          status: 'contained',
          notes: 'Database access revoked, investigation ongoing'
        })
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body.status).toBe('contained');
    });
  });

  describe('DLP (Data Loss Prevention)', () => {
    let policyId: number;
    let violationId: number;

    it('should retrieve DLP statistics', async () => {
      const response = await request(app)
        .get('/api/security/dlp/stats')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body.policiesActive).toBeDefined();
      expect(response.body.filesMonitored).toBeDefined();
    });

    it('should create a DLP policy', async () => {
      const policyData = {
        policy_name: 'Credit Card Detection',
        description: 'Prevent sharing of credit card numbers',
        severity: 'high',
        enforcement_action: 'block',
        file_patterns: ['\\d{4}-\\d{4}-\\d{4}-\\d{4}'],
        enabled: true,
        applies_to: ['all_users']
      };

      const response = await request(app)
        .post('/api/security/dlp/policies')
        .send(policyData)
        .expect(201)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('id');
      policyId = response.body.id;
    });

    it('should retrieve all DLP policies', async () => {
      const response = await request(app)
        .get('/api/security/dlp/policies')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
      const createdPolicy = response.body.find((p: any) => p.id === policyId);
      expect(createdPolicy).toBeDefined();
    });

    it('should update DLP policy', async () => {
      const response = await request(app)
        .patch(`/api/security/dlp/policies/${policyId}`)
        .send({
          severity: 'critical',
          action: 'block_and_notify'
        })
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body.severity).toBe('critical');
    });

    it('should retrieve DLP violations', async () => {
      const response = await request(app)
        .get('/api/security/dlp/violations')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should delete DLP policy', async () => {
      await request(app)
        .delete(`/api/security/dlp/policies/${policyId}`)
        .expect(204);

      // Verify deletion
      const response = await request(app)
        .get(`/api/security/dlp/policies/${policyId}`)
        .expect(404);
    });
  });

  describe('Audit Logs', () => {
    it('should retrieve audit logs', async () => {
      const response = await request(app)
        .get('/api/security/logs')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should get log statistics', async () => {
      const response = await request(app)
        .get('/api/security/logs/stats')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('totalLogs');
    });

    it('should create an audit log entry', async () => {
      const logData = {
        userId: 1,
        action: 'policy_update',
        resource: 'dlp_policy',
        details: 'Updated DLP policy severity',
        ipAddress: '192.168.1.50'
      };

      const response = await request(app)
        .post('/api/security/logs')
        .send(logData)
        .expect(201)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('id');
    });

    it('should search audit logs', async () => {
      const response = await request(app)
        .post('/api/security/logs/search')
        .send({
          action: 'policy_update',
          startDate: new Date(Date.now() - 86400000).toISOString()
        })
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});


