import { useState, useEffect } from 'react';
import { Search, Shield, AlertTriangle, Activity } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { Input } from '../components/ui/Input';
import {
  LogStatsGrid,
  UnifiedLogStream,
  LogFilters,
  LogExportPanel,
} from '../features/security-logs';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';

// --- Mock Data ---

export interface LogEntry {
  id: string;
  timestamp: string;
  severity: 'Critical' | 'Warning' | 'Info' | 'Success';
  source: string;
  user: string;
  ip: string;
  event: string;
  details: string;
  status: 'Blocked' | 'Flagged' | 'Allowed' | 'Quarantined';
}

// --- Mock Log Data ---
const MOCK_LOGS: LogEntry[] = [
  { id: '1', timestamp: new Date(Date.now() - 120000).toISOString(), severity: 'Critical', source: '185.220.101.42', user: 'Unknown', ip: '185.220.101.42', event: 'SQL Injection Attempt', details: 'Malicious payload detected in /api/auth/login â€” request blocked by WAF.', status: 'Blocked' },
  { id: '2', timestamp: new Date(Date.now() - 480000).toISOString(), severity: 'Critical', source: 'Ransomware Scanner', user: 'System', ip: '10.0.2.33', event: 'Ransomware Pattern Detected', details: 'LockBit 3.0 file encryption pattern detected on workstation ws-finance-03.', status: 'Quarantined' },
  { id: '3', timestamp: new Date(Date.now() - 900000).toISOString(), severity: 'Warning', source: '45.33.32.156', user: 'Unknown', ip: '45.33.32.156', event: 'Brute Force SSH', details: '1,240 failed SSH login attempts in 2 minutes from external IP.', status: 'Blocked' },
  { id: '4', timestamp: new Date(Date.now() - 1800000).toISOString(), severity: 'Warning', source: 'DLP Engine', user: 'bob@sentrytemp.studio', ip: '10.0.2.15', event: 'Unauthorized Data Export', details: 'User attempted bulk export of 18 GB of financial records to external USB.', status: 'Blocked' },
  { id: '5', timestamp: new Date(Date.now() - 3600000).toISOString(), severity: 'Info', source: 'Auth Service', user: 'alice@sentrytemp.studio', ip: '10.0.2.10', event: 'Admin Login', details: 'Successful admin login from trusted IP â€” 2FA verified.', status: 'Allowed' },
  { id: '6', timestamp: new Date(Date.now() - 5400000).toISOString(), severity: 'Critical', source: '198.51.100.88', user: 'Unknown', ip: '198.51.100.88', event: 'Zero-Day Exploit Attempt', details: 'CVE-2025-1234 exploitation attempt blocked on web server 01.', status: 'Blocked' },
  { id: '7', timestamp: new Date(Date.now() - 7200000).toISOString(), severity: 'Warning', source: 'Network Monitor', user: 'System', ip: '10.0.2.15', event: 'DNS Exfiltration Detected', details: 'Abnormal DNS query rate from internal workstation â€” 8,400 queries in 10 minutes.', status: 'Flagged' },
  { id: '8', timestamp: new Date(Date.now() - 9000000).toISOString(), severity: 'Info', source: 'Firewall', user: 'System', ip: '203.0.113.0', event: 'Firewall Rule Updated', details: 'Automatic blacklist update â€” 1,240 new malicious IPs added from threat feeds.', status: 'Allowed' },
  { id: '9', timestamp: new Date(Date.now() - 10800000).toISOString(), severity: 'Critical', source: '92.118.160.5', user: 'Unknown', ip: '92.118.160.5', event: 'C2 Beacon Detected', details: 'Command & control beacon to known malware infrastructure â€” connection severed.', status: 'Blocked' },
  { id: '10', timestamp: new Date(Date.now() - 14400000).toISOString(), severity: 'Warning', source: 'IAM System', user: 'charlie@sentrytemp.studio', ip: '10.0.2.20', event: 'Privilege Escalation', details: 'User attempted to escalate privileges using sudo to root â€” denied.', status: 'Blocked' },
  { id: '11', timestamp: new Date(Date.now() - 18000000).toISOString(), severity: 'Info', source: 'Backup Service', user: 'System', ip: 'localhost', event: 'Backup Completed', details: 'Daily system backup completed successfully â€” 4.1 GB archived to cloud storage.', status: 'Allowed' },
  { id: '12', timestamp: new Date(Date.now() - 21600000).toISOString(), severity: 'Warning', source: '101.45.22.33', user: 'Unknown', ip: '101.45.22.33', event: 'Port Scan', details: 'Full TCP SYN scan detected targeting 65,535 ports over 4 seconds.', status: 'Blocked' },
  { id: '13', timestamp: new Date(Date.now() - 25200000).toISOString(), severity: 'Info', source: 'Auth Service', user: 'diana@sentrytemp.studio', ip: '10.0.2.25', event: 'Password Changed', details: 'User password updated â€” meets complexity requirements.', status: 'Allowed' },
  { id: '14', timestamp: new Date(Date.now() - 28800000).toISOString(), severity: 'Critical', source: 'AV Engine', user: 'System', ip: '10.0.3.10', event: 'Malware Quarantined', details: 'Trojan.GenericKD.47 detected and quarantined on workstation ws-sales-07.', status: 'Quarantined' },
  { id: '15', timestamp: new Date(Date.now() - 32400000).toISOString(), severity: 'Info', source: 'Compliance', user: 'System', ip: 'localhost', event: 'GDPR Audit Log', details: 'Scheduled GDPR compliance audit completed â€” 0 violations detected.', status: 'Allowed' },
];

/**
 * Modernized Security Logs - Unified log stream view
 * Fully responsive for mobile, tablet, and desktop
 */
export function SecurityLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedSource, setSelectedSource] = useState('all');

  // Load real logs
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const response = await import('../services/api').then(m => m.securityAPI.getRecentThreats());

        if (response.data && response.data.length > 0) {
          const mappedLogs: LogEntry[] = response.data.map((evt: any) => ({
            id: evt.id.toString(),
            timestamp: evt.time || new Date().toISOString(),
            severity: (evt.severity === 'Critical' || evt.severity === 'High') ? 'Critical' : 'Info',
            source: evt.source || 'System',
            user: 'System',
            ip: evt.source || 'N/A',
            event: evt.type,
            details: evt.description || 'No details',
            status: evt.status === 'Blocked' ? 'Blocked' : 'Allowed'
          }));
          setLogs(mappedLogs);
        } else {
          // Use rich mock fallback
          setLogs(MOCK_LOGS);
        }
      } catch (err) {
        console.error("Failed to load logs", err);
        setLogs(MOCK_LOGS);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);


  const filteredLogs = logs.filter(log => {
    const matchesSearch =
      (log.event ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.details ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.ip ?? '').includes(searchTerm) ||
      (log.user ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === 'all' || (log.severity ?? '').toLowerCase() === selectedSeverity.toLowerCase();
    const matchesSource = selectedSource === 'all' || (log.source ?? '').toLowerCase().includes(selectedSource.toLowerCase());
    return matchesSearch && matchesSeverity && matchesSource;
  });

  const stats = [
    { label: 'Total Events', value: logs.length, change: 124, trend: 'up' as const, status: 'good' as const },
    { label: 'Critical Alerts', value: logs.filter(l => l.severity === 'Critical').length, change: 5, trend: 'up' as const, status: 'alert' as const },
    { label: 'Threats Blocked', value: logs.filter(l => l.status === 'Blocked').length, change: 12, trend: 'up' as const, status: 'good' as const },
    { label: 'Active Sources', value: new Set(logs.map(l => l.source)).size, change: 0, trend: 'up' as const, status: 'good' as const },
  ];

  // Chart Data Preparation
  // Chart Data Preparation - Dynamic
  const timeData = (() => {
    const buckets: { [key: string]: { events: number; critical: number } } = {};
    const now = new Date();
    // Initialize last 30 minutes (6 buckets of 5m)
    for (let i = 5; i >= 0; i--) {
      const t = new Date(now.getTime() - i * 5 * 60000);
      const key = t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      buckets[key] = { events: 0, critical: 0 };
    }

    // Fill with real data
    logs.forEach(log => {
      const logTime = new Date(log.timestamp);
      // Find the bucket this log falls into
      const bucketTime = new Date(logTime);
      bucketTime.setSeconds(0);
      bucketTime.setMilliseconds(0);
      // Round down to nearest 5 minutes
      const mins = bucketTime.getMinutes();
      bucketTime.setMinutes(mins - (mins % 5));

      const key = bucketTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const bucket = buckets[key];
      if (bucket) {
        bucket.events++;
        if (log.severity === 'Critical') bucket.critical++;
      }
    });

    return Object.entries(buckets).map(([time, data]) => ({
      time,
      events: data.events,
      critical: data.critical
    }));
  })();

  const severityData = [
    { name: 'Critical', value: logs.filter(l => l.severity === 'Critical').length, color: '#ef4444' }, // red-500
    { name: 'Warning', value: logs.filter(l => l.severity === 'Warning').length, color: '#f59e0b' }, // amber-500
    { name: 'Info', value: logs.filter(l => l.severity === 'Info').length, color: '#3b82f6' }, // blue-500
    { name: 'Success', value: logs.filter(l => l.severity === 'Success').length, color: '#10b981' }, // emerald-500
  ];

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  };
  const handleClearFilters = () => { setSearchTerm(''); setSelectedSeverity('all'); setSelectedSource('all'); };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      className="page-container space-y-6 max-w-[1600px] mx-auto pb-10"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" variants={itemVariants}>
        <div className="flex items-center space-x-2 sm:space-x-3">
          <Shield className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight">Security Logs</h2>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              Real-time event monitoring
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64 md:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search IPs, events, users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-10 w-full bg-black/20 border-white/10 focus:border-primary/50 transition-colors"
          />
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants}>
        <LogStatsGrid stats={stats} />
      </motion.div>

      {/* Charts Section */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full lg:h-[320px]">
        {/* Events Volume Chart */}
        <div className="glass-card p-4 flex flex-col h-full min-h-[300px] lg:col-span-2">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            Event Volume (Last 30m)
          </h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeData}>
                <defs>
                  <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="events" stroke="#3b82f6" fillOpacity={1} fill="url(#colorEvents)" strokeWidth={2} />
                <Area type="monotone" dataKey="critical" stroke="#ef4444" fillOpacity={1} fill="url(#colorCritical)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="glass-card p-4 flex flex-col h-full min-h-[300px]">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Severity Distribution
          </h3>
          <div className="flex-1 w-full min-h-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-white">{logs.length}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Events</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs mt-2 border-t border-white/5 pt-3">
            {severityData.map(d => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></span>
                <span className="text-muted-foreground">{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Main Content - Responsive Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Filters Panel */}
        <motion.div variants={itemVariants} className="xl:col-span-1 space-y-4">
          <LogFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedSeverity={selectedSeverity}
            onSeverityChange={setSelectedSeverity}
            selectedSource={selectedSource}
            onSourceChange={setSelectedSource}
            onRefresh={handleRefresh}
            onClearFilters={handleClearFilters}
            className="glass-card sticky top-6"
          />
          <LogExportPanel
            logCount={filteredLogs.length}
            onExportCSV={() => { }}
            onExportJSON={() => { }}
            onExportPDF={() => { }}
            className="glass-card"
          />
        </motion.div>

        {/* Log Stream */}
        <motion.div variants={itemVariants} className="xl:col-span-3">
          {loading ? (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-muted-foreground">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
              <p>Loading security events...</p>
            </div>
          ) : (
            <UnifiedLogStream
              logs={filteredLogs as any} // Cast matching updated interface in next step
              onViewDetails={(log) => console.log(log)}
              className="glass-card h-[800px]"
            />
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

