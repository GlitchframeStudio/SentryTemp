/**
 * Unit Tests for SecurityEventService
 * Tests all 6 methods of the SecurityEventService
 */

import { SecurityEventService } from '../../services/SecurityEventService';
import {
  mockQuery,
  resetMockQuery,
  createMockQueryResult,
  createMockSecurityEvent,
} from '../utils/mockDatabase';

describe('SecurityEventService', () => {
  beforeEach(() => {
    resetMockQuery();
  });

  describe('getRecentThreats', () => {
    it('should return recent threats with default limit', async () => {
      const mockEvents = [
        createMockSecurityEvent({ id: 1, severity: 'High' }),
        createMockSecurityEvent({ id: 2, severity: 'Critical' }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockEvents));

      const result = await SecurityEventService.getRecentThreats();

      expect(result).toEqual(mockEvents);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE status IN'),
        [10]
      );
    });

    it('should return recent threats with custom limit', async () => {
      const mockEvents = [
        createMockSecurityEvent({ id: 1 }),
        createMockSecurityEvent({ id: 2 }),
        createMockSecurityEvent({ id: 3 }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockEvents));

      const result = await SecurityEventService.getRecentThreats(3);

      expect(result).toEqual(mockEvents);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('LIMIT $1'),
        [3]
      );
    });

    it('should return empty array when no threats exist', async () => {
      mockQuery.mockResolvedValueOnce(createMockQueryResult([]));

      const result = await SecurityEventService.getRecentThreats();

      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });

    it('should only return Active and Investigating threats', async () => {
      const mockEvents = [
        createMockSecurityEvent({ status: 'Active' }),
        createMockSecurityEvent({ status: 'Investigating' }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockEvents));

      await SecurityEventService.getRecentThreats();

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("WHERE status IN ('Active', 'Investigating')"),
        expect.any(Array)
      );
    });
  });

  describe('getActiveCriticalThreat', () => {
    it('should return active critical threat', async () => {
      const mockEvent = createMockSecurityEvent({ 
        severity: 'Critical', 
        status: 'Active' 
      });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([mockEvent]));

      const result = await SecurityEventService.getActiveCriticalThreat();

      expect(result).toEqual(mockEvent);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("severity = 'Critical' AND status = 'Active'")
      );
    });

    it('should return null when no critical threat exists', async () => {
      mockQuery.mockResolvedValueOnce(createMockQueryResult([]));

      const result = await SecurityEventService.getActiveCriticalThreat();

      expect(result).toBeNull();
    });

    it('should return only the most recent critical threat', async () => {
      const mockEvent = createMockSecurityEvent({ 
        id: 1, 
        severity: 'Critical',
        created_at: new Date('2025-10-30T12:00:00Z')
      });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([mockEvent]));

      const result = await SecurityEventService.getActiveCriticalThreat();

      expect(result).toEqual(mockEvent);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('LIMIT 1')
      );
    });
  });

  describe('getThreatQueue', () => {
    it('should return threats sorted by severity and date', async () => {
      const mockEvents = [
        createMockSecurityEvent({ severity: 'Critical', created_at: new Date('2025-10-30T10:00:00Z') }),
        createMockSecurityEvent({ severity: 'High', created_at: new Date('2025-10-30T11:00:00Z') }),
        createMockSecurityEvent({ severity: 'Medium', created_at: new Date('2025-10-30T09:00:00Z') }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockEvents));

      const result = await SecurityEventService.getThreatQueue();

      expect(result).toEqual(mockEvents);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY')
      );
    });

    it('should return empty array when no threats in queue', async () => {
      mockQuery.mockResolvedValueOnce(createMockQueryResult([]));

      const result = await SecurityEventService.getThreatQueue();

      expect(result).toEqual([]);
    });
  });

  describe('createSecurityEvent', () => {
    it('should create a new security event with all fields', async () => {
      const newEvent = {
        event_type: 'Phishing Attempt',
        severity: 'High' as const,
        source_ip: '192.168.1.200',
        target_ip: '10.0.0.100',
        description: 'Suspicious email detected',
        details: { email: 'phishing@bad.com' },
      };

      const createdEvent = createMockSecurityEvent({
        ...newEvent,
        id: 10,
        status: 'Active',
      });

      mockQuery.mockResolvedValueOnce(createMockQueryResult([createdEvent]));

      const result = await SecurityEventService.createSecurityEvent(newEvent);

      expect(result).toEqual(createdEvent);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO security_events'),
        expect.arrayContaining([
          newEvent.event_type,
          newEvent.severity,
          newEvent.source_ip,
          newEvent.target_ip,
          newEvent.description,
          JSON.stringify(newEvent.details),
          'Active'
        ])
      );
    });

    it('should create event with minimal required fields', async () => {
      const minimalEvent = {
        event_type: 'Intrusion',
        severity: 'Medium' as const,
        source_ip: '192.168.1.150',
        description: 'Port scan detected',
      };

      const createdEvent = createMockSecurityEvent(minimalEvent);
      mockQuery.mockResolvedValueOnce(createMockQueryResult([createdEvent]));

      const result = await SecurityEventService.createSecurityEvent(minimalEvent);

      expect(result).toBeDefined();
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO security_events'),
        expect.any(Array)
      );
    });

    it('should default status to Active if not provided', async () => {
      const newEvent = {
        event_type: 'Malware',
        severity: 'Critical' as const,
        source_ip: '192.168.1.99',
        description: 'Ransomware detected',
      };

      const createdEvent = createMockSecurityEvent({ ...newEvent, status: 'Active' });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([createdEvent]));

      await SecurityEventService.createSecurityEvent(newEvent);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining(['Active'])
      );
    });

    it('should handle details as JSON', async () => {
      const newEvent = {
        event_type: 'Data Exfiltration',
        severity: 'Critical' as const,
        source_ip: '192.168.1.250',
        description: 'Large data transfer detected',
        details: { bytes: 1000000, destination: 'external' },
      };

      const createdEvent = createMockSecurityEvent(newEvent);
      mockQuery.mockResolvedValueOnce(createMockQueryResult([createdEvent]));

      await SecurityEventService.createSecurityEvent(newEvent);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([
          JSON.stringify(newEvent.details)
        ])
      );
    });
  });

  describe('updateEventStatus', () => {
    it('should update event status to Resolved with timestamp', async () => {
      const updatedEvent = createMockSecurityEvent({
        id: 1,
        status: 'Resolved',
        resolved_at: new Date('2025-10-30T15:00:00Z'),
        resolved_by: 5,
      });

      mockQuery.mockResolvedValueOnce(createMockQueryResult([updatedEvent]));

      const result = await SecurityEventService.updateEventStatus(1, 'Resolved', 5);

      expect(result).toEqual(updatedEvent);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE security_events'),
        expect.arrayContaining([
          'Resolved',
          expect.any(Date),
          5,
          1
        ])
      );
    });

    it('should update event status to Investigating without resolved timestamp', async () => {
      const updatedEvent = createMockSecurityEvent({
        id: 2,
        status: 'Investigating',
        resolved_at: null,
        resolved_by: null,
      });

      mockQuery.mockResolvedValueOnce(createMockQueryResult([updatedEvent]));

      const result = await SecurityEventService.updateEventStatus(2, 'Investigating');

      expect(result.status).toBe('Investigating');
      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([
          'Investigating',
          null,
          undefined,
          2
        ])
      );
    });

    it('should update event status to False_Positive', async () => {
      const updatedEvent = createMockSecurityEvent({
        id: 3,
        status: 'False_Positive',
        resolved_by: 10,
      });

      mockQuery.mockResolvedValueOnce(createMockQueryResult([updatedEvent]));

      const result = await SecurityEventService.updateEventStatus(3, 'False_Positive', 10);

      expect(result.status).toBe('False_Positive');
      expect(result.resolved_by).toBe(10);
    });

    it('should handle status update without resolver', async () => {
      const updatedEvent = createMockSecurityEvent({
        id: 4,
        status: 'Active',
      });

      mockQuery.mockResolvedValueOnce(createMockQueryResult([updatedEvent]));

      await SecurityEventService.updateEventStatus(4, 'Active');

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(String),
        [
          'Active',
          null,
          undefined,
          4
        ]
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      await expect(
        SecurityEventService.getRecentThreats()
      ).rejects.toThrow('Database connection failed');
    });

    it('should handle query timeout', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Query timeout'));

      await expect(
        SecurityEventService.getActiveCriticalThreat()
      ).rejects.toThrow('Query timeout');
    });

    it('should handle invalid data in create operation', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Invalid severity value'));

      await expect(
        SecurityEventService.createSecurityEvent({
          event_type: 'Test',
          severity: 'Invalid' as any,
          source_ip: '192.168.1.1',
          description: 'Test',
        })
      ).rejects.toThrow('Invalid severity value');
    });
  });
});

