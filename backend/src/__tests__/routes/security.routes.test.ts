import request from 'supertest';
import express from 'express';
import securityRoutes from '../../routes/security.routes';
import { SecurityEventService } from '../../services/SecurityEventService';
import { DataBreachService } from '../../services/DataBreachService';
import { AuditLogService } from '../../services/AuditLogService';
import { DLPService } from '../../services/DLPService';

// Mock all services
jest.mock('../../services/SecurityEventService');
jest.mock('../../services/DataBreachService');
jest.mock('../../services/AuditLogService');
jest.mock('../../services/DLPService');

const app = express();
app.use(express.json());
app.use('/api/security', securityRoutes);

describe('Security Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/security/threats/recent', () => {
    it('should return recent threats', async () => {
      const mockThreats = [
        {
          id: 1,
          event_type: 'malware',
          severity: 'high',
          source_ip: '192.168.1.100',
          created_at: new Date(),
          status: 'Active',
          description: 'Malware detected'
        }
      ];

      (SecurityEventService.getRecentThreats as jest.Mock).mockResolvedValue(mockThreats);

      const response = await request(app).get('/api/security/threats/recent');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('type', 'malware');
      expect(SecurityEventService.getRecentThreats).toHaveBeenCalledWith(10);
    });

    it('should handle errors', async () => {
      (SecurityEventService.getRecentThreats as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/threats/recent');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch recent threats');
    });
  });

  describe('GET /api/security/threats/active', () => {
    it('should return active critical threat', async () => {
      const mockThreat = {
        id: 1,
        event_type: 'ransomware',
        severity: 'critical',
        source_ip: '10.0.0.5',
        created_at: new Date(),
        description: 'Active ransomware attack'
      };

      (SecurityEventService.getActiveCriticalThreat as jest.Mock).mockResolvedValue(mockThreat);

      const response = await request(app).get('/api/security/threats/active');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('type', 'ransomware');
      expect(response.body).toHaveProperty('severity', 'critical');
    });

    it('should return null when no active threat', async () => {
      (SecurityEventService.getActiveCriticalThreat as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/security/threats/active');

      expect(response.status).toBe(200);
      expect(response.body).toBeNull();
    });

    it('should handle errors', async () => {
      (SecurityEventService.getActiveCriticalThreat as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/threats/active');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch active threat');
    });
  });

  describe('GET /api/security/threats/queue', () => {
    it('should return threat queue', async () => {
      const mockQueue = [
        {
          id: 1,
          event_type: 'phishing',
          severity: 'medium',
          source_ip: '172.16.0.10',
          status: 'Active'
        }
      ];

      (SecurityEventService.getThreatQueue as jest.Mock).mockResolvedValue(mockQueue);

      const response = await request(app).get('/api/security/threats/queue');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('type', 'phishing');
    });

    it('should handle errors', async () => {
      (SecurityEventService.getThreatQueue as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/threats/queue');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch threat queue');
    });
  });

  describe('POST /api/security/threats', () => {
    it('should create new security event', async () => {
      const eventData = {
        event_type: 'intrusion',
        severity: 'high',
        source_ip: '192.168.1.50'
      };

      const mockEvent = { id: 1, ...eventData };
      (SecurityEventService.createSecurityEvent as jest.Mock).mockResolvedValue(mockEvent);

      const response = await request(app)
        .post('/api/security/threats')
        .send(eventData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id', 1);
      expect(SecurityEventService.createSecurityEvent).toHaveBeenCalledWith(eventData);
    });

    it('should handle errors', async () => {
      (SecurityEventService.createSecurityEvent as jest.Mock).mockRejectedValue(
        new Error('Creation failed')
      );

      const response = await request(app)
        .post('/api/security/threats')
        .send({ event_type: 'test' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to create security event');
    });
  });

  describe('PATCH /api/security/threats/:id/status', () => {
    it('should update threat status', async () => {
      const mockUpdatedEvent = {
        id: 1,
        status: 'Resolved',
        resolvedBy: 'admin@test.com'
      };

      (SecurityEventService.updateEventStatus as jest.Mock).mockResolvedValue(mockUpdatedEvent);

      const response = await request(app)
        .patch('/api/security/threats/1/status')
        .send({ status: 'Resolved', resolvedBy: 'admin@test.com' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'Resolved');
      expect(SecurityEventService.updateEventStatus).toHaveBeenCalledWith(
        1,
        'Resolved',
        'admin@test.com'
      );
    });

    it('should handle errors', async () => {
      (SecurityEventService.updateEventStatus as jest.Mock).mockRejectedValue(
        new Error('Update failed')
      );

      const response = await request(app)
        .patch('/api/security/threats/1/status')
        .send({ status: 'Resolved' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to update threat status');
    });
  });

  describe('GET /api/security/breaches', () => {
    it('should return recent breaches', async () => {
      const mockBreaches = [
        {
          id: 1,
          breach_type: 'data_leak',
          severity: 'high',
          status: 'active'
        }
      ];

      (DataBreachService.getRecentBreaches as jest.Mock).mockResolvedValue(mockBreaches);

      const response = await request(app).get('/api/security/breaches');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('breach_type', 'data_leak');
    });

    it('should handle errors', async () => {
      (DataBreachService.getRecentBreaches as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/breaches');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch breaches');
    });
  });

  describe('GET /api/security/breaches/active', () => {
    it('should return active breaches', async () => {
      const mockBreaches = [
        {
          id: 1,
          breach_type: 'unauthorized_access',
          status: 'active'
        }
      ];

      (DataBreachService.getActiveBreaches as jest.Mock).mockResolvedValue(mockBreaches);

      const response = await request(app).get('/api/security/breaches/active');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
    });

    it('should handle errors', async () => {
      (DataBreachService.getActiveBreaches as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/breaches/active');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch active breaches');
    });
  });

  describe('POST /api/security/breaches', () => {
    it('should create new breach', async () => {
      const breachData = {
        breach_type: 'data_leak',
        severity: 'critical'
      };

      const mockBreach = { id: 1, ...breachData };
      (DataBreachService.createBreach as jest.Mock).mockResolvedValue(mockBreach);

      const response = await request(app)
        .post('/api/security/breaches')
        .send(breachData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id', 1);
      expect(DataBreachService.createBreach).toHaveBeenCalledWith(breachData);
    });

    it('should handle errors', async () => {
      (DataBreachService.createBreach as jest.Mock).mockRejectedValue(
        new Error('Creation failed')
      );

      const response = await request(app)
        .post('/api/security/breaches')
        .send({ breach_type: 'test' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to create breach');
    });
  });

  describe('PATCH /api/security/breaches/:id/status', () => {
    it('should update breach status', async () => {
      const mockUpdatedBreach = {
        id: 1,
        status: 'resolved'
      };

      (DataBreachService.updateBreachStatus as jest.Mock).mockResolvedValue(mockUpdatedBreach);

      const response = await request(app)
        .patch('/api/security/breaches/1/status')
        .send({ status: 'resolved' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'resolved');
      expect(DataBreachService.updateBreachStatus).toHaveBeenCalledWith(1, 'resolved');
    });

    it('should handle errors', async () => {
      (DataBreachService.updateBreachStatus as jest.Mock).mockRejectedValue(
        new Error('Update failed')
      );

      const response = await request(app)
        .patch('/api/security/breaches/1/status')
        .send({ status: 'resolved' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to update breach status');
    });
  });

  describe('GET /api/security/data/surveillance', () => {
    it('should return surveillance stats', async () => {
      const response = await request(app).get('/api/security/data/surveillance');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('filesMonitored');
      expect(response.body).toHaveProperty('activeWatchers');
      expect(response.body).toHaveProperty('dataTransfers');
      expect(response.body).toHaveProperty('accessAnomalies');
    });
  });

  describe('GET /api/security/dlp/stats', () => {
    it('should return DLP stats', async () => {
      const mockStats = {
        activePolicies: 10,
        totalPolicies: 15,
        blockedAttempts: 50,
        recentViolations: 5,
        openViolations: 2
      };

      (DLPService.getDLPStats as jest.Mock).mockResolvedValue(mockStats);

      const response = await request(app).get('/api/security/dlp/stats');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('filesMonitored');
      expect(response.body).toHaveProperty('policiesActive');
      expect(response.body).toHaveProperty('violationsBlocked');
      expect(response.body).toHaveProperty('dataAtRisk');
    });

    it('should handle errors', async () => {
      (DLPService.getDLPStats as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/dlp/stats');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch DLP statistics');
    });
  });

  describe('GET /api/security/dlp/violations', () => {
    it('should return DLP violations', async () => {
      const mockViolations = [
        {
          id: 1,
          violation_type: 'unauthorized_access',
          severity: 'high',
          file_name: 'confidential.pdf',
          user_email: 'user@test.com',
          action_taken: 'blocked',
          detected_at: new Date(),
          detection_confidence: 95
        }
      ];

      (DLPService.getAllViolations as jest.Mock).mockResolvedValue(mockViolations);

      const response = await request(app).get('/api/security/dlp/violations');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('type', 'unauthorized_access');
      expect(response.body[0]).toHaveProperty('severity', 'High');
    });

    it('should accept query parameters', async () => {
      (DLPService.getAllViolations as jest.Mock).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/security/dlp/violations')
        .query({ limit: '10', status: 'open', severity: 'high' });

      expect(response.status).toBe(200);
      expect(DLPService.getAllViolations).toHaveBeenCalledWith({
        status: 'open',
        severity: 'high',
        limit: 10
      });
    });

    it('should handle errors', async () => {
      (DLPService.getAllViolations as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/dlp/violations');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch DLP violations');
    });
  });

  describe('GET /api/security/dlp/policies', () => {
    it('should return DLP policies', async () => {
      const mockPolicies = [
        {
          id: 1,
          policy_name: 'PII Protection',
          status: 'active',
          severity: 'high',
          enforcement_action: 'block',
          trigger_count: 10,
          last_triggered: new Date()
        }
      ];

      (DLPService.getAllPolicies as jest.Mock).mockResolvedValue(mockPolicies);

      const response = await request(app).get('/api/security/dlp/policies');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('name', 'PII Protection');
      expect(response.body[0]).toHaveProperty('status', 'Active');
    });

    it('should accept filter parameters', async () => {
      (DLPService.getAllPolicies as jest.Mock).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/security/dlp/policies')
        .query({ status: 'active', severity: 'high' });

      expect(response.status).toBe(200);
      expect(DLPService.getAllPolicies).toHaveBeenCalledWith({
        status: 'active',
        severity: 'high'
      });
    });

    it('should handle errors', async () => {
      (DLPService.getAllPolicies as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/dlp/policies');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch DLP policies');
    });
  });

  describe('GET /api/security/dlp/policies/:id', () => {
    it('should return policy by id', async () => {
      const mockPolicy = {
        id: 1,
        policy_name: 'Financial Data Protection',
        status: 'active'
      };

      (DLPService.getPolicyById as jest.Mock).mockResolvedValue(mockPolicy);

      const response = await request(app).get('/api/security/dlp/policies/1');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('policy_name', 'Financial Data Protection');
    });

    it('should return 404 when policy not found', async () => {
      (DLPService.getPolicyById as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/security/dlp/policies/999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Policy not found');
    });

    it('should handle errors', async () => {
      (DLPService.getPolicyById as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/dlp/policies/1');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch DLP policy');
    });
  });

  describe('GET /api/security/dlp/categories', () => {
    it('should return data categories', async () => {
      const response = await request(app).get('/api/security/dlp/categories');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('files');
      expect(response.body[0]).toHaveProperty('risk');
    });
  });

  describe('POST /api/security/dlp/policies', () => {
    it('should create DLP policy', async () => {
      const policyData = {
        policy_name: 'New Policy',
        severity: 'high',
        enforcement_action: 'block'
      };

      const mockPolicy = { id: 1, ...policyData };
      (DLPService.createPolicy as jest.Mock).mockResolvedValue(mockPolicy);

      const response = await request(app)
        .post('/api/security/dlp/policies')
        .send(policyData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id', 1);
      expect(DLPService.createPolicy).toHaveBeenCalledWith(policyData);
    });

    it('should handle errors', async () => {
      (DLPService.createPolicy as jest.Mock).mockRejectedValue(
        new Error('Creation failed')
      );

      const response = await request(app)
        .post('/api/security/dlp/policies')
        .send({ policy_name: 'Test' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to create DLP policy');
    });
  });

  describe('PATCH /api/security/dlp/policies/:id', () => {
    it('should update DLP policy', async () => {
      const updateData = {
        policy_name: 'Updated Policy',
        status: 'inactive'
      };

      const mockUpdatedPolicy = { id: 1, ...updateData };
      (DLPService.updatePolicy as jest.Mock).mockResolvedValue(mockUpdatedPolicy);

      const response = await request(app)
        .patch('/api/security/dlp/policies/1')
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('policy_name', 'Updated Policy');
      expect(DLPService.updatePolicy).toHaveBeenCalledWith(1, updateData);
    });

    it('should return 404 when policy not found', async () => {
      (DLPService.updatePolicy as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .patch('/api/security/dlp/policies/999')
        .send({ policy_name: 'Test' });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Policy not found');
    });

    it('should handle errors', async () => {
      (DLPService.updatePolicy as jest.Mock).mockRejectedValue(
        new Error('Update failed')
      );

      const response = await request(app)
        .patch('/api/security/dlp/policies/1')
        .send({ policy_name: 'Test' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to update DLP policy');
    });
  });

  describe('DELETE /api/security/dlp/policies/:id', () => {
    it('should delete DLP policy', async () => {
      (DLPService.deletePolicy as jest.Mock).mockResolvedValue(true);

      const response = await request(app).delete('/api/security/dlp/policies/1');

      expect(response.status).toBe(204);
      expect(DLPService.deletePolicy).toHaveBeenCalledWith(1);
    });

    it('should return 404 when policy not found', async () => {
      (DLPService.deletePolicy as jest.Mock).mockResolvedValue(false);

      const response = await request(app).delete('/api/security/dlp/policies/999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Policy not found');
    });

    it('should handle errors', async () => {
      (DLPService.deletePolicy as jest.Mock).mockRejectedValue(
        new Error('Delete failed')
      );

      const response = await request(app).delete('/api/security/dlp/policies/1');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to delete DLP policy');
    });
  });

  describe('PATCH /api/security/dlp/violations/:id/status', () => {
    it('should update violation status', async () => {
      const updateData = {
        status: 'resolved',
        notes: 'False positive',
        investigatedBy: 'admin@test.com'
      };

      const mockUpdatedViolation = { id: 1, ...updateData };
      (DLPService.updateViolationStatus as jest.Mock).mockResolvedValue(mockUpdatedViolation);

      const response = await request(app)
        .patch('/api/security/dlp/violations/1/status')
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'resolved');
      expect(DLPService.updateViolationStatus).toHaveBeenCalledWith(
        1,
        'resolved',
        'False positive',
        'admin@test.com'
      );
    });

    it('should return 404 when violation not found', async () => {
      (DLPService.updateViolationStatus as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .patch('/api/security/dlp/violations/999/status')
        .send({ status: 'resolved' });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Violation not found');
    });

    it('should handle errors', async () => {
      (DLPService.updateViolationStatus as jest.Mock).mockRejectedValue(
        new Error('Update failed')
      );

      const response = await request(app)
        .patch('/api/security/dlp/violations/1/status')
        .send({ status: 'resolved' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to update violation status');
    });
  });

  describe('GET /api/security/surveillance/activities', () => {
    it('should return surveillance activities', async () => {
      const response = await request(app).get('/api/security/surveillance/activities');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/security/surveillance/directories', () => {
    it('should return watched directories', async () => {
      const response = await request(app).get('/api/security/surveillance/directories');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/security/surveillance/anomalies', () => {
    it('should return surveillance anomalies', async () => {
      const response = await request(app).get('/api/security/surveillance/anomalies');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/security/logs', () => {
    it('should return recent audit logs', async () => {
      const mockLogs = [
        {
          id: 1,
          action: 'login',
          user_id: 1,
          details: 'User logged in',
          created_at: new Date()
        }
      ];

      (AuditLogService.getRecentLogs as jest.Mock).mockResolvedValue(mockLogs);

      const response = await request(app).get('/api/security/logs');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(AuditLogService.getRecentLogs).toHaveBeenCalledWith(50, 0);
    });

    it('should accept limit and offset parameters', async () => {
      (AuditLogService.getRecentLogs as jest.Mock).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/security/logs')
        .query({ limit: '20', offset: '10' });

      expect(response.status).toBe(200);
      expect(AuditLogService.getRecentLogs).toHaveBeenCalledWith(20, 10);
    });

    it('should handle errors', async () => {
      (AuditLogService.getRecentLogs as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/logs');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch audit logs');
    });
  });

  describe('GET /api/security/logs/stats', () => {
    it('should return log statistics', async () => {
      const mockStats = {
        totalLogs: 1000,
        todayLogs: 50,
        failedLogins: 5
      };

      (AuditLogService.getLogStats as jest.Mock).mockResolvedValue(mockStats);

      const response = await request(app).get('/api/security/logs/stats');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('totalLogs', 1000);
    });

    it('should handle errors', async () => {
      (AuditLogService.getLogStats as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/logs/stats');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch log statistics');
    });
  });

  describe('GET /api/security/logs/failed-logins', () => {
    it('should return failed login attempts', async () => {
      const mockFailedLogins = [
        {
          id: 1,
          username: 'test@test.com',
          ip_address: '192.168.1.1',
          created_at: new Date()
        }
      ];

      (AuditLogService.getFailedLogins as jest.Mock).mockResolvedValue(mockFailedLogins);

      const response = await request(app).get('/api/security/logs/failed-logins');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(AuditLogService.getFailedLogins).toHaveBeenCalledWith(20);
    });

    it('should accept limit parameter', async () => {
      (AuditLogService.getFailedLogins as jest.Mock).mockResolvedValue([]);

      const response = await request(app)
        .get('/api/security/logs/failed-logins')
        .query({ limit: '10' });

      expect(response.status).toBe(200);
      expect(AuditLogService.getFailedLogins).toHaveBeenCalledWith(10);
    });

    it('should handle errors', async () => {
      (AuditLogService.getFailedLogins as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/logs/failed-logins');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch failed logins');
    });
  });

  describe('GET /api/security/logs/user/:userId', () => {
    it('should return logs by user', async () => {
      const mockLogs = [
        {
          id: 1,
          action: 'login',
          user_id: 1,
          created_at: new Date()
        }
      ];

      (AuditLogService.getLogsByUser as jest.Mock).mockResolvedValue(mockLogs);

      const response = await request(app).get('/api/security/logs/user/1');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(AuditLogService.getLogsByUser).toHaveBeenCalledWith(1, 50);
    });

    it('should handle errors', async () => {
      (AuditLogService.getLogsByUser as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/logs/user/1');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch user logs');
    });
  });

  describe('GET /api/security/logs/action/:action', () => {
    it('should return logs by action', async () => {
      const mockLogs = [
        {
          id: 1,
          action: 'login',
          created_at: new Date()
        }
      ];

      (AuditLogService.getLogsByAction as jest.Mock).mockResolvedValue(mockLogs);

      const response = await request(app).get('/api/security/logs/action/login');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(AuditLogService.getLogsByAction).toHaveBeenCalledWith('login', 50);
    });

    it('should handle errors', async () => {
      (AuditLogService.getLogsByAction as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/security/logs/action/login');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch action logs');
    });
  });

  describe('POST /api/security/logs/search', () => {
    it('should search audit logs', async () => {
      const searchParams = {
        action: 'login',
        dateFrom: '2025-01-01',
        dateTo: '2025-01-31'
      };

      const mockResults = [
        {
          id: 1,
          action: 'login',
          created_at: new Date('2025-01-15')
        }
      ];

      (AuditLogService.searchLogs as jest.Mock).mockResolvedValue(mockResults);

      const response = await request(app)
        .post('/api/security/logs/search')
        .send(searchParams);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(AuditLogService.searchLogs).toHaveBeenCalledWith(searchParams);
    });

    it('should handle errors', async () => {
      (AuditLogService.searchLogs as jest.Mock).mockRejectedValue(
        new Error('Search failed')
      );

      const response = await request(app)
        .post('/api/security/logs/search')
        .send({ action: 'test' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to search logs');
    });
  });

  describe('POST /api/security/logs', () => {
    it('should create audit log entry', async () => {
      const logData = {
        action: 'user_update',
        user_id: 1,
        details: 'Updated user profile'
      };

      const mockLog = { id: 1, ...logData, created_at: new Date() };
      (AuditLogService.createLog as jest.Mock).mockResolvedValue(mockLog);

      const response = await request(app)
        .post('/api/security/logs')
        .send(logData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id', 1);
      expect(AuditLogService.createLog).toHaveBeenCalledWith(logData);
    });

    it('should handle errors', async () => {
      (AuditLogService.createLog as jest.Mock).mockRejectedValue(
        new Error('Creation failed')
      );

      const response = await request(app)
        .post('/api/security/logs')
        .send({ action: 'test' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to create audit log');
    });
  });
});

