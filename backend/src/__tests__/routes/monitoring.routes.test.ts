import request from 'supertest';
import express from 'express';
import monitoringRoutes from '../../routes/monitoring.routes';
import { SecurityEventService } from '../../services/SecurityEventService';
import { DataBreachService } from '../../services/DataBreachService';
import { NetworkService } from '../../services/NetworkService';

// Mock all services
jest.mock('../../services/SecurityEventService');
jest.mock('../../services/DataBreachService');
jest.mock('../../services/NetworkService');

const app = express();
app.use(express.json());
app.use('/api/monitoring', monitoringRoutes);

describe('Monitoring Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/monitoring/metrics', () => {
    it('should return dashboard metrics', async () => {
      const mockSecurityMetrics = {
        threatsBlocked: 156,
        resolvedToday: 12,
        criticalAlerts: 3
      };

      const mockBreachStats = {
        activeBreaches: 0
      };

      const mockNetworkStats = {
        activeDevices: 45
      };

      (SecurityEventService.getSecurityMetrics as jest.Mock).mockResolvedValue(mockSecurityMetrics);
      (DataBreachService.getBreachStats as jest.Mock).mockResolvedValue(mockBreachStats);
      (NetworkService.getNetworkStats as jest.Mock).mockResolvedValue(mockNetworkStats);

      const response = await request(app).get('/api/monitoring/metrics');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('threatsBlocked');
      expect(response.body.threatsBlocked).toHaveProperty('value', 156);
      expect(response.body.threatsBlocked).toHaveProperty('change', '+12');
      expect(response.body).toHaveProperty('activeMonitors');
      expect(response.body.activeMonitors).toHaveProperty('value', 45);
      expect(response.body).toHaveProperty('criticalAlerts');
      expect(response.body.criticalAlerts).toHaveProperty('value', 3);
      expect(response.body).toHaveProperty('dataProtected');
      expect(response.body.dataProtected).toHaveProperty('value', '99.8%');

      expect(SecurityEventService.getSecurityMetrics).toHaveBeenCalled();
      expect(DataBreachService.getBreachStats).toHaveBeenCalled();
      expect(NetworkService.getNetworkStats).toHaveBeenCalled();
    });

    it('should handle security metrics errors', async () => {
      (SecurityEventService.getSecurityMetrics as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/monitoring/metrics');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch metrics');
    });

    it('should calculate trends based on data', async () => {
      const mockSecurityMetrics = {
        threatsBlocked: 200,
        resolvedToday: 15,
        criticalAlerts: 0
      };

      const mockBreachStats = {
        activeBreaches: 2
      };

      const mockNetworkStats = {
        activeDevices: 50
      };

      (SecurityEventService.getSecurityMetrics as jest.Mock).mockResolvedValue(mockSecurityMetrics);
      (DataBreachService.getBreachStats as jest.Mock).mockResolvedValue(mockBreachStats);
      (NetworkService.getNetworkStats as jest.Mock).mockResolvedValue(mockNetworkStats);

      const response = await request(app).get('/api/monitoring/metrics');

      expect(response.status).toBe(200);
      expect(response.body.criticalAlerts.trend).toBe('down');
      expect(response.body.dataProtected.trend).toBe('down'); // because activeBreaches > 0
    });
  });

  describe('GET /api/monitoring/network/devices', () => {
    it('should return all network devices', async () => {
      const mockDevices = [
        {
          id: 1,
          device_name: 'Router-01',
          ip_address: '192.168.1.1',
          mac_address: '00:11:22:33:44:55',
          device_type: 'router',
          status: 'active',
          last_seen: new Date()
        },
        {
          id: 2,
          device_name: 'Switch-01',
          ip_address: '192.168.1.2',
          mac_address: '00:11:22:33:44:66',
          device_type: 'switch',
          status: 'active',
          last_seen: new Date()
        }
      ];

      (NetworkService.getAllDevices as jest.Mock).mockResolvedValue(mockDevices);

      const response = await request(app).get('/api/monitoring/network/devices');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('device_name', 'Router-01');
      expect(response.body[1]).toHaveProperty('device_type', 'switch');
      expect(NetworkService.getAllDevices).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      (NetworkService.getAllDevices as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/monitoring/network/devices');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch network devices');
    });

    it('should return empty array when no devices', async () => {
      (NetworkService.getAllDevices as jest.Mock).mockResolvedValue([]);

      const response = await request(app).get('/api/monitoring/network/devices');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe('GET /api/monitoring/network/stats', () => {
    it('should return network statistics', async () => {
      const mockStats = {
        activeDevices: 48,
        totalDevices: 50,
        bandwidthUsage: 75.5,
        packetsTransferred: 1000000,
        averageLatency: 25
      };

      (NetworkService.getNetworkStats as jest.Mock).mockResolvedValue(mockStats);

      const response = await request(app).get('/api/monitoring/network/stats');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('activeDevices', 48);
      expect(response.body).toHaveProperty('totalDevices', 50);
      expect(response.body).toHaveProperty('bandwidthUsage', 75.5);
      expect(NetworkService.getNetworkStats).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      (NetworkService.getNetworkStats as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/monitoring/network/stats');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch network stats');
    });

    it('should return stats with zero values when no data', async () => {
      const mockStats = {
        activeDevices: 0,
        totalDevices: 0,
        bandwidthUsage: 0,
        packetsTransferred: 0,
        averageLatency: 0
      };

      (NetworkService.getNetworkStats as jest.Mock).mockResolvedValue(mockStats);

      const response = await request(app).get('/api/monitoring/network/stats');

      expect(response.status).toBe(200);
      expect(response.body.activeDevices).toBe(0);
      expect(response.body.totalDevices).toBe(0);
    });
  });

  describe('GET /api/monitoring/network/traffic', () => {
    it('should return network traffic data', async () => {
      const mockTraffic = [
        {
          timestamp: new Date('2025-01-01T10:00:00Z'),
          inbound: 1500,
          outbound: 1200,
          total: 2700
        },
        {
          timestamp: new Date('2025-01-01T11:00:00Z'),
          inbound: 1800,
          outbound: 1400,
          total: 3200
        }
      ];

      (NetworkService.getTrafficData as jest.Mock).mockResolvedValue(mockTraffic);

      const response = await request(app).get('/api/monitoring/network/traffic');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('inbound', 1500);
      expect(response.body[0]).toHaveProperty('outbound', 1200);
      expect(response.body[1]).toHaveProperty('total', 3200);
      expect(NetworkService.getTrafficData).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      (NetworkService.getTrafficData as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app).get('/api/monitoring/network/traffic');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Failed to fetch network traffic');
    });

    it('should return empty array when no traffic data', async () => {
      (NetworkService.getTrafficData as jest.Mock).mockResolvedValue([]);

      const response = await request(app).get('/api/monitoring/network/traffic');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should handle traffic data with varying volumes', async () => {
      const mockTraffic = [
        {
          timestamp: new Date('2025-01-01T10:00:00Z'),
          inbound: 0,
          outbound: 0,
          total: 0
        },
        {
          timestamp: new Date('2025-01-01T11:00:00Z'),
          inbound: 5000,
          outbound: 4500,
          total: 9500
        }
      ];

      (NetworkService.getTrafficData as jest.Mock).mockResolvedValue(mockTraffic);

      const response = await request(app).get('/api/monitoring/network/traffic');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0].total).toBe(0);
      expect(response.body[1].total).toBe(9500);
    });
  });

  describe('Integration scenarios', () => {
    it('should handle multiple concurrent requests', async () => {
      const mockDevices = [{ id: 1, device_name: 'Test' }];
      const mockStats = { activeDevices: 1 };
      const mockTraffic = [{ timestamp: new Date(), inbound: 100, outbound: 100 }];

      (NetworkService.getAllDevices as jest.Mock).mockResolvedValue(mockDevices);
      (NetworkService.getNetworkStats as jest.Mock).mockResolvedValue(mockStats);
      (NetworkService.getTrafficData as jest.Mock).mockResolvedValue(mockTraffic);

      const [devicesRes, statsRes, trafficRes] = await Promise.all([
        request(app).get('/api/monitoring/network/devices'),
        request(app).get('/api/monitoring/network/stats'),
        request(app).get('/api/monitoring/network/traffic')
      ]);

      expect(devicesRes.status).toBe(200);
      expect(statsRes.status).toBe(200);
      expect(trafficRes.status).toBe(200);
    });

    it('should handle partial service failures gracefully', async () => {
      // Security metrics fails but breach stats succeeds
      (SecurityEventService.getSecurityMetrics as jest.Mock).mockRejectedValue(
        new Error('Security metrics unavailable')
      );
      (DataBreachService.getBreachStats as jest.Mock).mockResolvedValue({
        activeBreaches: 0
      });
      (NetworkService.getNetworkStats as jest.Mock).mockResolvedValue({
        activeDevices: 45
      });

      const response = await request(app).get('/api/monitoring/metrics');

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error');
    });

    it('should validate metrics calculation logic', async () => {
      const mockSecurityMetrics = {
        threatsBlocked: 100,
        resolvedToday: 5,
        criticalAlerts: 10
      };

      const mockBreachStats = {
        activeBreaches: 0
      };

      const mockNetworkStats = {
        activeDevices: 30
      };

      (SecurityEventService.getSecurityMetrics as jest.Mock).mockResolvedValue(mockSecurityMetrics);
      (DataBreachService.getBreachStats as jest.Mock).mockResolvedValue(mockBreachStats);
      (NetworkService.getNetworkStats as jest.Mock).mockResolvedValue(mockNetworkStats);

      const response = await request(app).get('/api/monitoring/metrics');

      expect(response.status).toBe(200);

      // Verify calculated values
      expect(response.body.threatsBlocked.value).toBe(100);
      expect(response.body.threatsBlocked.change).toBe('+5');
      expect(response.body.criticalAlerts.value).toBe(10);
      expect(response.body.criticalAlerts.change).toBe('+10');
      expect(response.body.criticalAlerts.trend).toBe('up');
      
      // Verify active monitors calculation (should include 3% increase)
      const expectedMonitorChange = Math.floor(30 * 0.03);
      expect(response.body.activeMonitors.change).toBe(`+${expectedMonitorChange}`);
      
      // Data protected should be positive trend when no active breaches
      expect(response.body.dataProtected.trend).toBe('up');
      expect(response.body.dataProtected.change).toBe('+0.1%');
    });
  });
});

