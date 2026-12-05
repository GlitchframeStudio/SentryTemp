import { NetworkService } from '../../services/NetworkService';
import { query } from '../../config/database';

// Mock the database query function
jest.mock('../../config/database', () => ({
  query: jest.fn()
}));

describe('NetworkService', () => {
  const mockDevice = {
    id: 1,
    name: 'Server-01',
    ip_address: '192.168.1.10',
    mac_address: '00:11:22:33:44:55',
    device_type: 'server',
    status: 'active',
    risk_level: 'low',
    owner: 'IT Department',
    location: 'Data Center A',
    last_seen: new Date('2025-01-15'),
    created_at: new Date('2025-01-01')
  };

  const mockEvent = {
    id: 1,
    device_id: 1,
    event_type: 'connection',
    severity: 'info',
    description: 'Device connected to network',
    created_at: new Date('2025-01-15'),
    device_name: 'Server-01',
    ip_address: '192.168.1.10'
  };

  const mockFirewallRule = {
    id: 1,
    name: 'Block Malicious IPs',
    rule_type: 'deny',
    status: 'active',
    blocked_count: 150,
    allowed_count: 0,
    description: 'Block known malicious IP addresses'
  };

  const mockQueryResult = {
    rows: [mockDevice],
    rowCount: 1,
    command: 'SELECT',
    oid: 0,
    fields: []
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getDevices', () => {
    it('should get all network devices', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await NetworkService.getDevices();

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, name, ip_address')
      );
      expect(result).toEqual([mockDevice]);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));


      await expect(NetworkService.getDevices()).rejects.toThrow('Database error');
    });
  });

  describe('getDeviceById', () => {
    it('should get device by id', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await NetworkService.getDeviceById(1);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE id = $1'),
        [1]
      );
      expect(result).toEqual(mockDevice);
    });

    it('should return null if device not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await NetworkService.getDeviceById(999);

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

      await expect(NetworkService.getDeviceById(1)).rejects.toThrow('Fetch failed');
    });
  });

  describe('getDevicesByStatus', () => {
    it('should get devices by status', async () => {
      const activeDevices = [mockDevice, { ...mockDevice, id: 2 }];
      (query as jest.Mock).mockResolvedValue({ ...mockQueryResult, rows: activeDevices });

      const result = await NetworkService.getDevicesByStatus('active');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE status = $1'),
        ['active']
      );
      expect(result).toHaveLength(2);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Status fetch failed'));

      await expect(NetworkService.getDevicesByStatus('active')).rejects.toThrow('Status fetch failed');
    });
  });

  describe('getRecentEvents', () => {
    it('should get recent network events with default limit', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockEvent] });

      const result = await NetworkService.getRecentEvents();

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('FROM network_events'),
        [20]
      );
      expect(result).toEqual([mockEvent]);
    });

    it('should get events with custom limit', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockEvent] });


      const result = await NetworkService.getRecentEvents(50);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        [50]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Events fetch failed'));

      await expect(NetworkService.getRecentEvents()).rejects.toThrow('Events fetch failed');
    });
  });

  describe('getFirewallRules', () => {
    it('should get active firewall rules', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockFirewallRule] });

      const result = await NetworkService.getFirewallRules();

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE status = 'active'")
      );
      expect(result).toEqual([mockFirewallRule]);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Rules fetch failed'));

      await expect(NetworkService.getFirewallRules()).rejects.toThrow('Rules fetch failed');
    });
  });

  describe('createDevice', () => {
    it('should create a new device with all fields', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const newDevice = {
        name: 'New-Server',
        ip_address: '192.168.1.20',
        mac_address: '00:AA:BB:CC:DD:EE',
        device_type: 'server',
        owner: 'Admin',
        location: 'Data Center B',
        risk_level: 'medium'
      };

      const result = await NetworkService.createDevice(newDevice);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO network_devices'),
        [
          'New-Server',
          '192.168.1.20',
          '00:AA:BB:CC:DD:EE',
          'server',
          'Admin',
          'Data Center B',
          'medium'
        ]
      );
      expect(result).toEqual(mockDevice);
    });

    it('should create device with minimal fields', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const minimalDevice = {
        name: 'Minimal-Device',
        ip_address: '192.168.1.30',
        device_type: 'workstation'
      };

      const result = await NetworkService.createDevice(minimalDevice);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining(['Minimal-Device', '192.168.1.30', null, 'workstation', null, null, 'low'])
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Create failed'));

      await expect(NetworkService.createDevice({
        name: 'Test',
        ip_address: '192.168.1.1',
        device_type: 'server'
      })).rejects.toThrow('Create failed');
    });
  });

  describe('updateDeviceStatus', () => {
    it('should update device status only', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await NetworkService.updateDeviceStatus(1, 'offline');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE network_devices'),
        [1, 'offline']
      );
    });

    it('should update status with blocked flag', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);


      const result = await NetworkService.updateDeviceStatus(1, 'blocked', true);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('blocked = $3'),
        [1, 'blocked', true]
      );
    });

    it('should update status with both blocked and isolated flags', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await NetworkService.updateDeviceStatus(1, 'quarantine', true, true);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('blocked = $3'),
        [1, 'quarantine', true, true]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(NetworkService.updateDeviceStatus(1, 'offline'))
        .rejects.toThrow('Update failed');
    });
  });

  describe('createEvent', () => {
    it('should create event with all fields', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockEvent] });

      const eventData = {
        device_id: 1,
        event_type: 'intrusion',
        severity: 'high',
        description: 'Unauthorized access attempt',
        source_ip: '10.0.0.100',
        destination_ip: '192.168.1.10',
        protocol: 'TCP',
        port: 22
      };

      const result = await NetworkService.createEvent(eventData);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO network_events'),
        [1, 'intrusion', 'high', 'Unauthorized access attempt', '10.0.0.100', '192.168.1.10', 'TCP', 22]
      );
    });

    it('should create event with minimal fields', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockEvent] });

      const minimalEvent = {
        event_type: 'info',
        severity: 'low',
        description: 'System event'
      };

      const result = await NetworkService.createEvent(minimalEvent);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        [null, 'info', 'low', 'System event', null, null, null, null]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Event creation failed'));

      await expect(NetworkService.createEvent({
        event_type: 'test',
        severity: 'low',
        description: 'Test event'
      })).rejects.toThrow('Event creation failed');
    });
  });

  describe('getAllDevices', () => {
    it('should call getDevices method', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await NetworkService.getAllDevices();

      expect(query).toHaveBeenCalled();
      expect(result).toEqual([mockDevice]);
    });
  });

  describe('getNetworkStats', () => {
    it('should get comprehensive network statistics', async () => {
      (query as jest.Mock)
        .mockResolvedValueOnce({ rows: [{ 
          active_devices: '100', 
          high_risk_devices: '5', 
          blocked_devices: '2',
          isolated_devices: '1',
          total_devices: '150'
        }] })
        .mockResolvedValueOnce({ rows: [{ recent_events: '25' }] })
        .mockResolvedValueOnce({ rows: [{ total_blocked: '50', total_allowed: '1000' }] })
        .mockResolvedValueOnce({ rows: [{ total_bytes: '10000000' }] });


      const result = await NetworkService.getNetworkStats();

      expect(result).toHaveProperty('activeDevices', 100);
      expect(result).toHaveProperty('highRiskDevices', 5);
      expect(result).toHaveProperty('totalDevices', 150);
      expect(result).toHaveProperty('bandwidth');
      expect(result).toHaveProperty('connections');
      expect(result).toHaveProperty('blockedThreats');
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Stats failed'));

      await expect(NetworkService.getNetworkStats()).rejects.toThrow('Stats failed');
    });
  });

  describe('getTrafficData', () => {
    it('should get traffic data for charts', async () => {
      const trafficData = [
        { hour: new Date('2025-01-15T10:00:00'), event_count: '50', bytes_transferred: '1000000' }
      ];
      (query as jest.Mock).mockResolvedValue({ rows: trafficData });

      const result = await NetworkService.getTrafficData();

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('DATE_TRUNC')
      );
      expect(result[0]).toHaveProperty('timestamp');
      expect(result[0]).toHaveProperty('eventCount', 50);
      expect(result[0]).toHaveProperty('bytesTransferred', 1000000);
    });


    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Traffic data failed'));

      await expect(NetworkService.getTrafficData()).rejects.toThrow('Traffic data failed');
    });
  });

  describe('updateFirewallRuleCounter', () => {
    it('should increment blocked counter', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      await NetworkService.updateFirewallRuleCounter(1, 'blocked');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('blocked_count = blocked_count + 1'),
        [1]
      );
    });

    it('should increment allowed counter', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      await NetworkService.updateFirewallRuleCounter(1, 'allowed');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('allowed_count = allowed_count + 1'),
        [1]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Counter update failed'));

      await expect(NetworkService.updateFirewallRuleCounter(1, 'blocked'))
        .rejects.toThrow('Counter update failed');
    });
  });
});

