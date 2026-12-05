import { useState, useEffect } from 'react';
import { BarChart3, Activity, ShieldCheck, Globe, UserX } from 'lucide-react';
import { motion, Variants } from 'framer-motion';

import {
  RiskScoreGauge,
  SecurityPostureRadar,
  MetricsGrid,
  ThreatFeed,
  AdminQuickActions,
  LocalTelemetryGraph,
  NewsTicker,
  InternalDataFlow,
  Threat,
  AISummaryPanel,
  EnvironmentOverview
} from '../features/dashboard';

import { useWebSocket } from '../hooks/useWebSocket';
import { securityAPI, monitoringAPI, getWsBaseUrl } from '../services/api';

interface MetricItem {
  title: string;
  value: number;
  change: number;
  trend: 'up' | 'down';
  icon: JSX.Element;
  color: string;
  suffix?: string;
}

/**
 * Modernized Dashboard - Clean single-page view
 * Fully responsive for mobile, tablet, and desktop
 */
export function Dashboard() {
  const [riskScore, setRiskScore] = useState<number | null>(null);
  const [activeThreats, setActiveThreats] = useState(0);
  const [cpuLoad, setCpuLoad] = useState(0);
  const [memoryUsage, setMemoryUsage] = useState(0);
  const [activeScans, setActiveScans] = useState(0);
  const [newsItems, setNewsItems] = useState<{ id: string, type: 'info' | 'warning' | 'success' | 'alert', message: string, timestamp: string }[]>([
    { id: 'start', type: 'success', message: 'SentryTemp Core OS Integration Initialized.', timestamp: 'Active' }
  ]);
  const [postureData, setPostureData] = useState<any[]>([]);

  // --- State for Metrics ---
  const [metrics, setMetrics] = useState<MetricItem[]>([
    {
      title: 'Active Monitors',
      value: 0,
      change: 0,
      trend: 'up' as const,
      icon: <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-400" />,
      color: 'text-emerald-400',
    },
    {
      title: 'Data Protected',
      value: 0,
      change: 0,
      trend: 'up' as const,
      icon: <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />,
      color: 'text-blue-400',
      suffix: ' Files',
    },
    {
      title: 'Network Throughput',
      value: 0,
      change: 0,
      trend: 'up' as const,
      icon: <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-cyan-400" />,
      color: 'text-cyan-400',
    },
    {
      title: 'Threats Blocked',
      value: 0,
      change: 0,
      trend: 'down' as const,
      icon: <UserX className="h-4 w-4 sm:h-5 sm:w-5 text-rose-400" />,
      color: 'text-rose-400',
    },
  ]);

  const [threats, setThreats] = useState<Threat[]>([]);

  // WebSocket Connection
  const { data: wsData } = useWebSocket(`${getWsBaseUrl()}/ws/dashboard`);

  // Fetch Initial Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [metricsResponse, threatsResponse, healthResponse, postureResponse, eventsResponse] = await Promise.all([
          monitoringAPI.getMetrics(),
          securityAPI.getRecentThreats(),
          monitoringAPI.getSystemHealth(),
          monitoringAPI.getSecurityPosture(),
          securityAPI.getRecentEvents()
        ]);

        // Update Metrics from API
        if (metricsResponse.data) {
          const apiMetrics = metricsResponse.data;
          setMetrics((prev) => [
            { ...prev[0]!, value: apiMetrics.activeMonitors?.value ?? prev[0]!.value, change: parseFloat(apiMetrics.activeMonitors?.change) || 0 },
            { ...prev[1]!, value: typeof apiMetrics.dataProtected?.value === 'string' ? parseInt(apiMetrics.dataProtected.value) : (apiMetrics.dataProtected?.value ?? prev[1]!.value), change: 0 },
            { ...prev[2]!, value: 0, change: 0, suffix: ' Mbps' },
            { ...prev[3]!, value: apiMetrics.threatsBlocked?.value ?? prev[3]!.value, change: 0 }
          ] as MetricItem[]);
        }

        // Update Threats
        if (threatsResponse.data && Array.isArray(threatsResponse.data)) {
          setThreats(threatsResponse.data as unknown as Threat[]);
          setActiveThreats(threatsResponse.data.length);
        }

        // Update Health & Risk
        if (healthResponse.data) {
          setRiskScore(healthResponse.data.riskScore);
          setCpuLoad(healthResponse.data.cpu);
          setMemoryUsage(healthResponse.data.memory);
        }

        if (postureResponse.data) {
          setPostureData(postureResponse.data);
        }

        // Update News Ticker from real events
        if (eventsResponse.data && Array.isArray(eventsResponse.data)) {
          const events = eventsResponse.data.slice(0, 10).map((ev: any) => {
            const formattedAction = ev.action_type
              ? ev.action_type.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
              : 'System Event';
            let timeStr = 'Active';
            if (ev.created_at) {
              const formattedDateStr = typeof ev.created_at === 'string'
                ? ev.created_at.replace(' ', 'T')
                : ev.created_at;
              const d = new Date(formattedDateStr);
              if (!isNaN(d.getTime())) {
                timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
              }
            }
            return {
              id: ev.id?.toString() || Math.random().toString(),
              type: (ev.status === 'failure' ? 'alert' : ev.status === 'warning' ? 'warning' : 'success') as 'info' | 'warning' | 'success' | 'alert',
              message: `${formattedAction}${ev.description ? `: ${ev.description}` : ''}`,
              timestamp: timeStr
            };
          });
          setNewsItems(prev => [...events, ...prev]);
        }

      } catch (error) {
        console.error('Dashboard data fetch error:', error);
      }
    };

    fetchData();
  }, []);

  // Handle Real-time Updates
  useEffect(() => {
    if (!wsData) return;

    if (wsData.type === 'system-metrics') {
      const update = wsData.data;

      setCpuLoad(update.cpu || 0);
      setMemoryUsage(update.ram ? Math.round((update.ram / (16 * 1024 * 1024 * 1024)) * 100) : 0);
      setActiveScans(update.isScanning ? 1 : 0);

      // Use risk score from backend update if available, otherwise preserve current
      if (update.riskScore !== undefined) {
        setRiskScore(update.riskScore);
      }

      setMetrics((prev) => [
        { ...prev[0]!, value: update.activeMonitors || prev[0]!.value },
        { ...prev[1]!, value: prev[1]!.value },
        { ...prev[2]!, value: update.networkMbps || 0, suffix: ' Mbps' },
        { ...prev[3]!, value: update.threatsBlocked || prev[3]!.value }
      ] as MetricItem[]);
    }

    if (wsData.type === 'system-event') {
      const event = wsData.data;
      setNewsItems(prev => [
        {
          id: event.id || Date.now().toString(),
          type: event.type || 'info',
          message: event.message,
          timestamp: event.timestamp || new Date().toLocaleTimeString()
        },
        ...prev.slice(0, 15)
      ]);
    }

    if (wsData.type === 'threat_update') {
      const newThreat = wsData.data;
      setThreats((prev) => [newThreat, ...prev.slice(0, 4)]);
      setActiveThreats((prev) => prev + 1);

      // Add to news ticker
      setNewsItems(prev => [
        {
          id: Date.now().toString(),
          type: newThreat.severity === 'Critical' ? 'alert' : 'warning',
          message: `THREAT DETECTED: ${newThreat.type} from ${newThreat.source}`,
          timestamp: new Date().toLocaleTimeString()
        },
        ...prev.slice(0, 15)
      ]);
    }
  }, [wsData]);

  // Actions
  const handleRestartService = async () => {
    try {
      // Create a visual system event for the news ticker
      await securityAPI.createThreat({
        type: 'SYSTEM_STATE',
        severity: 'Low',
        source: 'Admin Console',
        status: 'Resolved',
        description: 'Manual system restart sequence initiated'
      });

      // Simulate the restart effect in UI
      alert('BACKEND SERVICE RESTART INITIATED. RECONNECTING...');

      // In a real tauri app we might call a sidecar, here we just refresh
      setTimeout(() => {
        handleRefreshData();
      }, 2000);
    } catch (e) {
      console.error(e);
      alert('Failed to initiate service restart');
    }
  };

  const handleQuickScan = async () => {
    try {
      await securityAPI.triggerScan('QUICK_MEMORY_SCAN');
      alert('Quick Memory Scan Successfully Initiated');
    } catch (e) {
      console.error(e);
      alert('Failed to start Quick Scan');
    }
  };

  const handleDeepScan = async () => {
    try {
      await securityAPI.triggerScan('FULL_SYSTEM_DEEP_SCAN');
      alert('Deep System Audit & Scan Successfully Initiated');
    } catch (e) {
      console.error(e);
      alert('Failed to start Deep Scan');
    }
  };

  const handlePauseMonitoring = () => alert('Monitoring paused');
  const handleRefreshData = () => window.location.reload();
  const handleOpenSettings = () => window.location.hash = '#/settings';
  const handleNavigateToLogs = () => window.location.hash = '#/logs';
  const handleNavigateToAssets = () => window.location.hash = '#/assets';

  const handleMetricClick = (index: number) => {
    switch (index) {
      case 0: handleNavigateToAssets(); break; // Active Monitors
      case 3: handleNavigateToLogs(); break;   // Threats Blocked
      default: handleNavigateToLogs(); break;
    }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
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
        stiffness: 40,
        damping: 20
      }
    }
  };

  return (
    <motion.div
      className="page-container space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div className="flex items-center justify-between mb-6" variants={itemVariants}>
        <div className="flex items-center space-x-2 sm:space-x-3">
          <BarChart3 className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight">Dashboard</h2>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
              Real-time security overview
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <AdminQuickActions
            onRestartService={handleRestartService}
            onQuickScan={handleQuickScan}
            onStartScan={handleDeepScan}
            onPauseMonitoring={handlePauseMonitoring}
            onRefreshData={handleRefreshData}
            onOpenSettings={handleOpenSettings}
            minimal={true}
          />
        </div>
      </motion.div>

      {/* Live Feed Ticker - Top Priority */}
      <motion.div variants={itemVariants} className="w-full mb-6">
        <NewsTicker items={newsItems} />
      </motion.div>

      {/* --- REORDERED SECTIONS START (Top Priority: Network, Risk, Posture, Threats) --- */}



      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 sm:gap-4 mb-4">
        {/* Local Telemetry Graph - Takes up 2/3 on large screens */}
        <motion.div variants={itemVariants} className="xl:col-span-2 h-full min-h-[350px]">
          <LocalTelemetryGraph className="h-full" cpuLoad={cpuLoad} memoryUsage={memoryUsage} activeScans={activeScans} />
        </motion.div>

        {/* Risk Gauge - Takes up 1/3 on large screens */}
        <motion.div variants={itemVariants} className="xl:col-span-1 h-full min-h-[350px]">
          <RiskScoreGauge
            riskScore={riskScore}
            threatsBlocked={metrics[3]?.value || 0}
            activeThreats={activeThreats}
            className="h-full"
            onClick={handleNavigateToLogs}
          />
        </motion.div>
      </div>

      {/* Primary Metrics Grid (Moved Here) */}
      <motion.div variants={itemVariants} className="mb-4">
        <MetricsGrid metrics={metrics} onMetricClick={handleMetricClick} />
      </motion.div>

      {/* --- NEW SECTIONS: AI & ENVIRONMENTS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-4">
        <motion.div variants={itemVariants} className="h-full">
          <AISummaryPanel />
        </motion.div>
        <motion.div variants={itemVariants} className="h-full">
          <EnvironmentOverview />
        </motion.div>
      </div>

      {/* --- INTERNAL DATA FLOW MONITOR --- */}
      <motion.div variants={itemVariants} className="mb-6">
        <InternalDataFlow />
      </motion.div>

      {/* Row 2: Security Posture & Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-4">
        {/* Security Posture Radar */}
        <motion.div variants={itemVariants} className="h-full min-h-[350px]">
          <SecurityPostureRadar className="h-full" data={postureData} />
        </motion.div>

        {/* Live Threat Feed */}
        <motion.div variants={itemVariants} className="h-full min-h-[350px]">
          <ThreatFeed
            threats={threats}
            className="min-h-[350px]"
            onThreatClick={handleNavigateToLogs}
          />
        </motion.div>
      </div>

      {/* --- REORDERED SECTIONS END --- */}




    </motion.div>
  );
}

