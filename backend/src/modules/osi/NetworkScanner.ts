
import si from 'systeminformation';
import { query } from '../../config/database';
import { isMonitoredAddress } from '../../config/monitoringConfig';

export class NetworkScanner {
    private intervalId: NodeJS.Timeout | null = null;
    private readonly SCAN_INTERVAL = 30000; // 30 seconds

    public start() {
        console.log('📡 OSI Network Scanner: Started');
        this.scan();
        this.intervalId = setInterval(() => this.scan(), this.SCAN_INTERVAL);
    }

    public stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    private async scan() {
        try {
            // Get Network Interfaces
            const interfaces = await si.networkInterfaces();
            const ifaceList = Array.isArray(interfaces) ? interfaces : [interfaces];

            for (const iface of ifaceList) {
                if (iface.ip4 && iface.ip4 !== '127.0.0.1') {
                    // Update Self
                    await this.upsertDevice({
                        mac: iface.mac,
                        ip: iface.ip4,
                        hostname: 'SentryTemp-HOST',
                        type: 'server',
                        status: 'active'
                    });
                }
            }

            // Get Active Connections (Netstat)
            const connections = await si.networkConnections();
            for (const conn of connections) {
                if (conn.peerAddress && conn.peerAddress !== '127.0.0.1' && conn.peerAddress !== '0.0.0.0' && isMonitoredAddress(conn.peerAddress)) {
                    // Register remote peer as a device (naive discovery)
                    // In a real scanner we would ping/nmap
                    await this.upsertDevice({
                        mac: `unknown-${conn.peerAddress}`, // We don't know MAC of remote usually
                        ip: conn.peerAddress,
                        hostname: 'Unknown Remote',
                        type: 'unknown',
                        status: 'active'
                    });
                }
            }

        } catch (error) {
            console.error('❌ OSI Network Scan Error:', error);
        }
    }

    private async upsertDevice(device: any) {
        // Simple UPSERT for SQLite
        // If MAC exists, update last_seen. If not, insert.
        try {
            const existing = await query('SELECT id FROM network_devices WHERE ip_address = $1', [device.ip]);

            if (existing.rowCount > 0) {
                await query('UPDATE network_devices SET last_seen = CURRENT_TIMESTAMP, status = $1 WHERE ip_address = $2', ['active', device.ip]);
            } else {
                await query(`
                    INSERT INTO network_devices (mac_address, ip_address, hostname, device_type, status)
                    VALUES ($1, $2, $3, $4, $5)
                `, [device.mac, device.ip, device.hostname, device.type, device.status]);
            }
        } catch (error) {
            // Ignore duplicate key errors if race condition
        }
    }
}


