
import si from 'systeminformation';
import { query } from '../../config/database';
import { socketService } from '../../services/SocketService';

export class SystemCollector {
    private intervalId: NodeJS.Timeout | null = null;
    private readonly POLL_INTERVAL = 5000;
    private polling = false;
    private lastPrune = 0;
    private readonly PRUNE_EVERY_MS = 60 * 60 * 1000;
    private readonly KEEP_DAYS = 7;

    public start() {
        console.log('🖥️ POSI System Collector: Started');
        this.poll(); // Initial poll
        this.intervalId = setInterval(() => this.poll(), this.POLL_INTERVAL);
    }

    public stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
            console.log('🛑 OSI System Collector: Stopped');
        }
    }

    private async poll() {
        // A slow poll (e.g. the latency probe) must never overlap the next one.
        if (this.polling) return;
        this.polling = true;
        try {
            const cpu = await si.currentLoad();
            const mem = await si.mem();
            const net = await si.networkStats();
            const disk = await si.fsSize();
            const latency = await si.inetLatency('8.8.8.8').catch(() => 20); // Fallback to 20ms if offline

            // Aggregate network I/O

            // Aggregate network I/O
            const rx = net.reduce((acc, iface) => acc + iface.rx_sec, 0);
            const tx = net.reduce((acc, iface) => acc + iface.tx_sec, 0);

            // Using a static agent_id "SEARCH_HOST" since this is internal monitoring
            const agentId = 'LOCAL_HOST';
            const diskUsage = disk[0]?.use || 0;

            // Insert into SQLite
            await query(`
                INSERT INTO system_metrics (agent_id, cpu_usage, ram_usage, network_in, network_out, disk_usage, latency)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [agentId, cpu.currentLoad, mem.used, rx, tx, diskUsage, latency]);

            // Calculate Mbps (bits per second / 1,000,000)
            const networkMbps = Number(((rx + tx) * 8 / 1000000).toFixed(2));

            // Broadcast to Front-end / AI
            socketService.broadcast('system-metrics', {
                cpu: cpu.currentLoad,
                ram: mem.used,
                networkIn: rx,
                networkOut: tx,
                networkMbps: networkMbps,
                disk: diskUsage,
                latency: latency,
                isScanning: cpu.currentLoad > 80, // Simulation of scanning load for visuals
                timestamp: new Date().toISOString()
            });

            // Emit significant system events to the News Ticker
            if (cpu.currentLoad > 90) {
                socketService.broadcast('system-event', {
                    id: `cpu-${Date.now()}`,
                    type: 'alert',
                    message: `CRITICAL LOAD: Host CPU usage exceeded 90% (${cpu.currentLoad.toFixed(1)}%)`,
                    timestamp: new Date().toLocaleTimeString()
                });
            } else if (cpu.currentLoad > 75) {
                socketService.broadcast('system-event', {
                    id: `cpu-${Date.now()}`,
                    type: 'warning',
                    message: `HEAVY LOAD: System core under pressure (${cpu.currentLoad.toFixed(1)}%)`,
                    timestamp: new Date().toLocaleTimeString()
                });
            }

            // Keep the metrics table small: drop rows older than KEEP_DAYS, checked hourly.
            if (Date.now() - this.lastPrune > this.PRUNE_EVERY_MS) {
                this.lastPrune = Date.now();
                await query(`DELETE FROM system_metrics WHERE recorded_at < datetime('now', '-${this.KEEP_DAYS} days')`);
            }

        } catch (error) {
            console.error('OSI System Poll Error:', error);
        } finally {
            this.polling = false;
        }
    }
}

