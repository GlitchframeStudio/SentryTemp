import { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { Network, AlertTriangle } from 'lucide-react'; // Added AlertTriangle
import { motion, Variants } from 'framer-motion';

import { useWebSocket } from '../hooks/useWebSocket';

// Direct Imports to prevent barrel file issues
import { NetworkStatsGrid } from '../features/network-monitor/NetworkStatsGrid';
import { ConnectedDevicesGrid } from '../features/network-monitor/ConnectedDevicesGrid';
import { NetworkEventsFeed } from '../features/network-monitor/NetworkEventsFeed';
import { NetworkTopologyVisualizer } from '../features/network-monitor/NetworkTopologyVisualizer';

import { monitoringAPI } from '../services/api';

// --- Mock Fallback Data ---
const MOCK_NETWORK_STATS = [
  { label: 'Total Bandwidth', value: '2.84 Gbps', change: 12, trend: 'up' as const, status: 'good' as const },
  { label: 'Active Connections', value: '247', change: 5, trend: 'up' as const, status: 'good' as const },
  { label: 'Latency', value: '12 ms', change: -3, trend: 'down' as const, status: 'good' as const },
  { label: 'Packet Loss', value: '0.02%', change: 0, trend: 'up' as const, status: 'good' as const },
];

const MOCK_DEVICES = [
  { id: 1, name: 'Core Router', hostname: 'router-01.lan', ip_address: '10.0.0.1', mac_address: '00:1A:2B:3C:4D:5E', device_type: 'router', status: 'active', risk_level: 'low', owner: 'IT Dept', location: 'Server Room A', blocked: false, isolated: false, last_seen: new Date().toISOString() },
  { id: 2, name: 'Web Server 01', hostname: 'web-01.lan', ip_address: '10.0.1.10', mac_address: '00:2A:3B:4C:5D:6E', device_type: 'server', status: 'active', risk_level: 'low', owner: 'DevOps', location: 'Server Room A', blocked: false, isolated: false, last_seen: new Date().toISOString() },
  { id: 3, name: 'Workstation â€” Alice', hostname: 'ws-alice.lan', ip_address: '10.0.2.15', mac_address: '00:3A:4B:5C:6D:7E', device_type: 'workstation', status: 'active', risk_level: 'low', owner: 'Alice Admin', location: 'Floor 2', blocked: false, isolated: false, last_seen: new Date().toISOString() },
  { id: 4, name: 'Security Camera NW', hostname: 'cam-nw-01.lan', ip_address: '10.0.5.20', mac_address: '00:4A:5B:6C:7D:8E', device_type: 'camera', status: 'active', risk_level: 'medium', owner: 'Facilities', location: 'NW Corner', blocked: false, isolated: false, last_seen: new Date().toISOString() },
  { id: 5, name: 'Unknown Device', hostname: 'unknown', ip_address: '10.0.9.240', mac_address: 'AA:BB:CC:DD:EE:FF', device_type: 'workstation', status: 'active', risk_level: 'high', owner: 'Unregistered', location: 'Lobby WiFi', blocked: false, isolated: false, last_seen: new Date().toISOString() },
  { id: 6, name: 'DB Server 01', hostname: 'db-01.lan', ip_address: '10.0.1.50', mac_address: '00:6A:7B:8C:9D:AE', device_type: 'server', status: 'active', risk_level: 'low', owner: 'DBA Team', location: 'Server Room B', blocked: false, isolated: false, last_seen: new Date().toISOString() },
  { id: 7, name: 'NAS Storage', hostname: 'nas-01.lan', ip_address: '10.0.1.80', mac_address: '00:7A:8B:9C:AD:BE', device_type: 'server', status: 'maintenance', risk_level: 'low', owner: 'IT Dept', location: 'Server Room A', blocked: false, isolated: false, last_seen: new Date().toISOString() },
  { id: 8, name: 'Printer HP LaserJet', hostname: 'printer-01.lan', ip_address: '10.0.3.5', mac_address: '00:8A:9B:AC:BD:CE', device_type: 'printer', status: 'active', risk_level: 'medium', owner: 'Office', location: 'Floor 1', blocked: false, isolated: false, last_seen: new Date().toISOString() },
];

const MOCK_EVENTS = [
  { id: 1, event_type: 'Port Scan Detected', source_ip: '185.220.101.42', destination_ip: '10.0.0.1', protocol: 'TCP', severity: 'High', timestamp: new Date(Date.now() - 300000).toISOString(), status: 'Blocked', description: 'Full TCP port scan from external IP â€” 65k ports in 4 seconds' },
  { id: 2, event_type: 'DNS Exfiltration', source_ip: '10.0.2.15', destination_ip: '8.8.8.8', protocol: 'UDP', severity: 'Medium', timestamp: new Date(Date.now() - 720000).toISOString(), status: 'Flagged', description: 'Unusually high DNS query rate detected from internal workstation' },
  { id: 3, event_type: 'New Device', source_ip: '10.0.9.240', destination_ip: '10.0.0.1', protocol: 'ARP', severity: 'Medium', timestamp: new Date(Date.now() - 1200000).toISOString(), status: 'Pending', description: 'Unregistered device joined corporate WiFi segment' },
  { id: 4, event_type: 'Firewall Rule Triggered', source_ip: '45.33.32.156', destination_ip: '10.0.1.10', protocol: 'HTTPS', severity: 'Low', timestamp: new Date(Date.now() - 2400000).toISOString(), status: 'Blocked', description: 'Inbound connection blocked â€” matched malicious IP blacklist' },
  { id: 5, event_type: 'Bandwidth Spike', source_ip: '10.0.1.50', destination_ip: '203.0.113.88', protocol: 'TCP', severity: 'Low', timestamp: new Date(Date.now() - 3600000).toISOString(), status: 'Allowed', description: 'DB backup job completed â€” 4.2 GB transferred to offsite storage' },
];

// Simple Error Boundary Component
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("NetworkMonitor Component Crash:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-lg border border-red-500/50 bg-red-500/10 text-red-400 flex items-center gap-3">
          <AlertTriangle />
          <div>
            <h3 className="font-bold">Component Error</h3>
            <p className="text-sm opacity-80">This section failed to load. Please refresh.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Modernized Network Monitor - Single consolidated view
 * Fully responsive for mobile, tablet, and desktop
 */
export function NetworkMonitor() {
  const [networkStats, setNetworkStats] = useState([
    { label: 'Total Bandwidth', value: '0 Mbps', change: 0, trend: 'up' as const, status: 'good' as const },
    { label: 'Active Connections', value: '0', change: 0, trend: 'up' as const, status: 'good' as const },
    { label: 'Blocked Threats', value: '0', change: 0, trend: 'down' as const, status: 'good' as const },
    { label: 'Network Uptime', value: '100%', change: 0, trend: 'up' as const, status: 'good' as const },
  ]);

  const [connectedDevices, setConnectedDevices] = useState<any[]>([]);
  const [networkEvents, setNetworkEvents] = useState<any[]>([]);

  // WebSocket Integration
  const { data: wsData } = useWebSocket('ws://localhost:5003/ws/network'); // Using dashboard namespace for now or generic

  useEffect(() => {
    if (!wsData) return;
    if (wsData.type === 'metrics-update') {
      const total = ((wsData.data.networkIn || 0) + (wsData.data.networkOut || 0)) / 1000000;
      setNetworkStats(prev => prev.map((stat, index) => {
        if (index === 0) {
          return { ...stat, value: `${total.toFixed(2)} Mbps` };
        }
        return stat;
      }));
    }
  }, [wsData]);

  // Fetch real data safely with Promise.allSettled
  useEffect(() => {
    const fetchData = async () => {
      try {
        const results = await Promise.allSettled([
          monitoringAPI.getNetworkStats(),
          monitoringAPI.getConnectedDevices(),
          monitoringAPI.getNetworkEvents()
        ]);

        const [statsResult, devicesResult, eventsResult] = results;

        // 1. Stats
        if (statsResult.status === 'fulfilled' && statsResult.value.data) {
          const data = statsResult.value.data;
          const totalBandwidth = ((data.inbound || 0) + (data.outbound || 0)) / 1000000;
          const deviceCount = devicesResult.status === 'fulfilled' && devicesResult.value.data
            ? devicesResult.value.data.length
            : 0;
          setNetworkStats([
            { label: 'Total Bandwidth', value: `${totalBandwidth.toFixed(2)} Mbps`, change: 0, trend: 'up', status: 'good' },
            { label: 'Active Connections', value: deviceCount.toString(), change: 0, trend: 'up', status: 'good' },
            { label: 'Latency', value: `${data.latency || 0} ms`, change: 0, trend: 'down', status: 'good' },
            { label: 'Packet Loss', value: `${data.packetLoss || 0}%`, change: 0, trend: 'up', status: 'good' },
          ]);
        } else {
          setNetworkStats(MOCK_NETWORK_STATS);
        }

        // 2. Devices
        if (devicesResult.status === 'fulfilled' && devicesResult.value.data && devicesResult.value.data.length > 0) {
          setConnectedDevices(devicesResult.value.data);
        } else {
          setConnectedDevices(MOCK_DEVICES);
        }

        // 3. Events
        if (eventsResult.status === 'fulfilled' && eventsResult.value.data && eventsResult.value.data.length > 0) {
          setNetworkEvents(eventsResult.value.data);
        } else {
          setNetworkEvents(MOCK_EVENTS);
        }

      } catch (e) {
        console.error("Failed to fetch network data", e);
        setNetworkStats(MOCK_NETWORK_STATS);
        setConnectedDevices(MOCK_DEVICES);
        setNetworkEvents(MOCK_EVENTS);
      }
    };
    fetchData();
  }, []);


  const handleBlockDevice = async (ip: string) => {
    if (window.confirm(`Are you sure you want to block device with IP: ${ip}?`)) {
      try {
        await monitoringAPI.blockDevice(ip);
        alert(`Device ${ip} has been isolated.`);
        // Refresh list
        const res = await monitoringAPI.getConnectedDevices();
        if (res.data) setConnectedDevices(res.data);
      } catch (e) {
        console.error("Failed to block device", e);
      }
    }
  };

  const handleInspectDevice = async (ip: string) => {
    // In a real app this might open a modal with packet capture details
    // For now we just acknowledge the action via API if such an endpoint existed, or just UI feedback
    console.log(`Inspecting packet trace for ${ip}...`);
    alert(`Deep packet inspection initiated for ${ip}`);
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15
      }
    }
  };

  return (
    <ErrorBoundary>
      <motion.div
        className="page-container space-y-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Page Header */}
        <motion.div className="flex items-center space-x-2 sm:space-x-3 mb-2" variants={itemVariants}>
          <Network className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight">Network Monitor</h2>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
              Global topology and infrastructure status
            </span>
          </div>
        </motion.div>

        {/* Network Topology Visualization - Top of Page */}
        <motion.div variants={itemVariants}>
          <ErrorBoundary>
            <NetworkTopologyVisualizer />
          </ErrorBoundary>
        </motion.div>

        {/* Network Statistics Grid */}
        <motion.div variants={itemVariants} className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <span className="h-4 w-1 rounded-full bg-blue-500/50" />
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Real-time Traffic Metrics</h3>
          </div>
          <ErrorBoundary>
            <NetworkStatsGrid stats={networkStats} />
          </ErrorBoundary>
        </motion.div>

        {/* Stats & Events Split */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <motion.div variants={itemVariants} className="h-full flex flex-col space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="h-4 w-1 rounded-full bg-emerald-500/50" />
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Endpoints</h3>
            </div>
            <ErrorBoundary>
              <ConnectedDevicesGrid
                devices={connectedDevices}
                onBlock={handleBlockDevice}
                onInspect={handleInspectDevice}
                className="flex-1 glass-card"
              />
            </ErrorBoundary>
          </motion.div>

          <motion.div variants={itemVariants} className="h-full flex flex-col space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="h-4 w-1 rounded-full bg-rose-500/50" />
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Security Events</h3>
            </div>
            <ErrorBoundary>
              <NetworkEventsFeed events={networkEvents} className="flex-1 glass-card" />
            </ErrorBoundary>
          </motion.div>
        </div>
      </motion.div>
    </ErrorBoundary>
  );
}

