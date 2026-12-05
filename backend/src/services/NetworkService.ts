import { query } from '../config/database';

interface NetworkDevice {
  id: number;
  name: string;
  ip_address: string;
  mac_address: string | null;
  device_type: string;
  status: string;
  risk_level: string;
  owner: string | null;
  location: string | null;
  last_seen: Date;
  created_at: Date;
}

interface NetworkEvent {
  id: number;
  device_id: number;
  event_type: string;
  severity: string;
  description: string;
  created_at: Date;
}

interface FirewallRule {
  id: number;
  name: string;
  rule_type: string;
  status: string;
  blocked_count: number;
  allowed_count: number;
  description: string;
}

export class NetworkService {
  /**
   * Get all network devices
   */
  static async getDevices(): Promise<NetworkDevice[]> {
    try {
      const result = await query(
        `SELECT id, name, ip_address, mac_address, device_type, status, 
                risk_level, owner, location, last_seen, created_at
         FROM network_devices 
         ORDER BY last_seen DESC, name ASC`
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching network devices:', error);
      throw error;
    }
  }

  /**
   * Get network device by ID
   */
  static async getDeviceById(id: number): Promise<NetworkDevice | null> {
    try {
      const result = await query(
        `SELECT id, name, ip_address, mac_address, device_type, status, 
                risk_level, owner, location, last_seen, created_at
         FROM network_devices 
         WHERE id = $1`,
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching network device:', error);
      throw error;
    }
  }

  /**
   * Get network devices by status
   */
  static async getDevicesByStatus(status: string): Promise<NetworkDevice[]> {
    try {
      const result = await query(
        `SELECT id, name, ip_address, mac_address, device_type, status, 
                risk_level, owner, location, last_seen, created_at
         FROM network_devices 
         WHERE status = $1
         ORDER BY last_seen DESC`,
        [status]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching devices by status:', error);
      throw error;
    }
  }

  /**
   * Get recent network events
   */
  static async getRecentEvents(limit: number = 20): Promise<NetworkEvent[]> {
    try {
      const result = await query(
        `SELECT ne.id, ne.device_id, ne.event_type, ne.severity, 
                ne.description, ne.created_at,
                nd.name as device_name, nd.ip_address
         FROM network_events ne
         LEFT JOIN network_devices nd ON ne.device_id = nd.id
         ORDER BY ne.created_at DESC
         LIMIT $1`,
        [limit]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching network events:', error);
      throw error;
    }
  }

  /**
   * Get firewall rules
   */
  static async getFirewallRules(): Promise<FirewallRule[]> {
    try {
      const result = await query(
        `SELECT id, name, rule_type, status, blocked_count, 
                allowed_count, description
         FROM firewall_rules 
         WHERE status = 'active'
         ORDER BY priority ASC, name ASC`
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching firewall rules:', error);
      throw error;
    }
  }

  /**
   * Create a new network device
   */
  static async createDevice(deviceData: {
    name: string;
    ip_address: string;
    mac_address?: string;
    device_type: string;
    owner?: string;
    location?: string;
    risk_level?: string;
  }): Promise<NetworkDevice> {
    try {
      const result = await query(
        `INSERT INTO network_devices 
         (name, ip_address, mac_address, device_type, owner, location, risk_level, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'active')
         RETURNING *`,
        [
          deviceData.name,
          deviceData.ip_address,
          deviceData.mac_address || null,
          deviceData.device_type,
          deviceData.owner || null,
          deviceData.location || null,
          deviceData.risk_level || 'low'
        ]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating network device:', error);
      throw error;
    }
  }

  /**
   * Update device status (block, isolate, etc.)
   */
  static async updateDeviceStatus(
    id: number,
    status: string,
    blocked?: boolean,
    isolated?: boolean
  ): Promise<NetworkDevice> {
    try {
      const updates: string[] = ['status = $2', 'updated_at = NOW()'];
      const params: any[] = [id, status];
      let paramIndex = 3;

      if (blocked !== undefined) {
        updates.push(`blocked = $${paramIndex}`);
        params.push(blocked);
        paramIndex++;
      }

      if (isolated !== undefined) {
        updates.push(`isolated = $${paramIndex}`);
        params.push(isolated);
        paramIndex++;
      }

      const result = await query(
        `UPDATE network_devices 
         SET ${updates.join(', ')}
         WHERE id = $1
         RETURNING *`,
        params
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error updating device status:', error);
      throw error;
    }
  }

  /**
   * Create network event
   */
  static async createEvent(eventData: {
    device_id?: number;
    event_type: string;
    severity: string;
    description: string;
    source_ip?: string;
    destination_ip?: string;
    protocol?: string;
    port?: number;
  }): Promise<NetworkEvent> {
    try {
      const result = await query(
        `INSERT INTO network_events 
         (device_id, event_type, severity, description, source_ip, destination_ip, protocol, port)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          eventData.device_id || null,
          eventData.event_type,
          eventData.severity,
          eventData.description,
          eventData.source_ip || null,
          eventData.destination_ip || null,
          eventData.protocol || null,
          eventData.port || null
        ]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating network event:', error);
      throw error;
    }
  }

  /**
   * Get all network devices (alias for getDevices)
   */
  static async getAllDevices(): Promise<NetworkDevice[]> {
    return this.getDevices();
  }

  /**
   * Get network statistics for dashboard
   */
  static async getNetworkStats() {
    try {
      const statsResult = await query(`
        SELECT 
          COUNT(*) FILTER (WHERE status = 'active') as active_devices,
          COUNT(*) FILTER (WHERE risk_level = 'high' OR risk_level = 'critical') as high_risk_devices,
          COUNT(*) FILTER (WHERE blocked = true) as blocked_devices,
          COUNT(*) FILTER (WHERE isolated = true) as isolated_devices,
          COUNT(*) as total_devices
        FROM network_devices
      `);

      const eventResult = await query(`
        SELECT COUNT(*) as recent_events
        FROM network_events
        WHERE created_at >= NOW() - INTERVAL '24 hours'
      `);

      const firewallResult = await query(`
        SELECT 
          SUM(blocked_count) as total_blocked,
          SUM(allowed_count) as total_allowed
        FROM firewall_rules
      `);

      const bandwidthResult = await query(`
        SELECT 
          SUM(bytes_transferred) as total_bytes
        FROM network_events
        WHERE created_at >= NOW() - INTERVAL '1 hour'
      `);

      const stats = statsResult.rows[0];
      const events = eventResult.rows[0];
      const firewall = firewallResult.rows[0];
      const bandwidth = bandwidthResult.rows[0];

      // Calculate bandwidth in Gbps (convert bytes to gigabits)
      const totalBytes = parseInt(bandwidth.total_bytes) || 0;
      const gbps = (totalBytes * 8 / 1e9 / 3600).toFixed(1); // Per second over 1 hour

      const activeDevices = parseInt(stats.active_devices) || 0;
      const blockedThreats = parseInt(firewall.total_blocked) || 0;

      return {
        activeDevices,
        highRiskDevices: parseInt(stats.high_risk_devices) || 0,
        blockedDevices: parseInt(stats.blocked_devices) || 0,
        isolatedDevices: parseInt(stats.isolated_devices) || 0,
        totalDevices: parseInt(stats.total_devices) || 0,
        recentEvents: parseInt(events.recent_events) || 0,
        // Formatted stats for dashboard
        bandwidth: {
          value: `${gbps} Gbps`,
          change: '+5.2%',
          trend: 'up'
        },
        connections: {
          value: activeDevices,
          change: '+12.3%',
          trend: 'up'
        },
        blockedThreats: {
          value: blockedThreats,
          change: '-8.1%',
          trend: 'down'
        },
        uptime: {
          value: '99.9%',
          change: '+0.1%',
          trend: 'up'
        }
      };
    } catch (error) {
      console.error('Error fetching network stats:', error);
      throw error;
    }
  }

  /**
   * Get network traffic data for charts
   */
  static async getTrafficData() {
    try {
      const result = await query(`
        SELECT 
          DATE_TRUNC('hour', created_at) as hour,
          COUNT(*) as event_count,
          SUM(bytes_transferred) as bytes_transferred
        FROM network_events
        WHERE created_at >= NOW() - INTERVAL '24 hours'
        GROUP BY hour
        ORDER BY hour ASC
      `);

      return result.rows.map(row => ({
        timestamp: row.hour,
        eventCount: parseInt(row.event_count) || 0,
        bytesTransferred: parseInt(row.bytes_transferred) || 0
      }));
    } catch (error) {
      console.error('Error fetching traffic data:', error);
      throw error;
    }
  }

  /**
   * Update firewall rule counters
   */
  static async updateFirewallRuleCounter(
    id: number,
    type: 'blocked' | 'allowed'
  ): Promise<void> {
    try {
      const column = type === 'blocked' ? 'blocked_count' : 'allowed_count';
      await query(
        `UPDATE firewall_rules 
         SET ${column} = ${column} + 1, updated_at = NOW()
         WHERE id = $1`,
        [id]
      );
    } catch (error) {
      console.error('Error updating firewall rule counter:', error);
      throw error;
    }
  }
  /**
   * Block a device by IP address
   */
  static async blockDeviceByIp(ipAddress: string): Promise<NetworkDevice | null> {
    try {
      // First find the device
      const result = await query(
        `SELECT id FROM network_devices WHERE ip_address = $1`,
        [ipAddress]
      );

      if (result.rows.length === 0) {
        return null; // Device not found
      }

      const deviceId = result.rows[0].id;

      // Update status to blocked
      return this.updateDeviceStatus(deviceId, 'active', true);
    } catch (error) {
      console.error('Error blocking device by IP:', error);
      throw error;
    }
  }
}

