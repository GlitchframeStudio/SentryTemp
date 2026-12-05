import { useState, useEffect } from 'react';
import { Shield, Lock } from 'lucide-react';
import { securityAPI } from '../services/api';
import { motion, Variants } from 'framer-motion';
import {
  DataProtectionGauge,
  DataActivityStream,
  DLPPoliciesGrid,
  DataCategoryCards,
  DataProtectionSettings,
  BackupStatusCard,
} from '../features/data-protection';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../components/ui/Dialog';

// --- Mock Fallback Data ---
const MOCK_ACTIVITIES = [
  { time: '14:32:10', user: 'alice@sentrytemp.studio', action: 'File Access', file: '/secure/contracts/Q4-2025.pdf', location: 'HQ Office â€” Berlin', size: '2.4 MB', risk: 'low' as const },
  { time: '14:28:55', user: 'bob@sentrytemp.studio', action: 'Bulk Export', file: '/hr/employee_records.xlsx', location: 'Remote â€” VPN', size: '18.7 MB', risk: 'high' as const },
  { time: '14:21:03', user: 'system', action: 'Scheduled Backup', file: '/backups/daily-snapshot.tar.gz', location: 'Cloud Storage', size: '4.1 GB', risk: 'low' as const },
  { time: '14:15:47', user: 'charlie@sentrytemp.studio', action: 'File Modify', file: '/legal/nda_template_v3.docx', location: 'HQ Office â€” Berlin', size: '512 KB', risk: 'medium' as const },
  { time: '14:09:22', user: 'diana@sentrytemp.studio', action: 'Unauthorized Read', file: '/finance/budget_2026.xlsx', location: 'Unknown â€” 185.23.44.11', size: '3.2 MB', risk: 'high' as const },
];

const MOCK_POLICIES = [
  { id: 1, name: 'PII Data Shield', status: 'active', filesProtected: 14823, violations: 2, lastUpdated: '2 hours ago' },
  { id: 2, name: 'Financial Records Guard', status: 'active', filesProtected: 5640, violations: 0, lastUpdated: '1 day ago' },
  { id: 3, name: 'Intellectual Property Lock', status: 'active', filesProtected: 9211, violations: 1, lastUpdated: '3 hours ago' },
  { id: 4, name: 'GDPR Compliance Shield', status: 'paused', filesProtected: 22108, violations: 5, lastUpdated: '1 week ago' },
];

const MOCK_CATEGORIES = [
  { name: 'Personally Identifiable Info', files: 14823, risk: 88, type: 'pii' as const },
  { name: 'Financial Records', files: 5640, risk: 72, type: 'financial' as const },
  { name: 'Medical & Health Data', files: 2310, risk: 91, type: 'medical' as const },
  { name: 'Intellectual Property', files: 9211, risk: 65, type: 'intellectual' as const },
  { name: 'Legal Documents', files: 3882, risk: 45, type: 'legal' as const },
];

/**
 * Unified Data Protection - Merges Surveillance + DLP
 * Fully responsive for mobile, tablet, and desktop
 */
export function DataProtection() {
  const [protectionScore, setProtectionScore] = useState(0);
  const [filesMonitored, setFilesMonitored] = useState(0);
  const [violationsBlocked, setViolationsBlocked] = useState(0);
  const [policiesActive, setPoliciesActive] = useState(0);
  const [backupStats, setBackupStats] = useState({
    lastBackup: 'Active',
    retentionDays: 30,
    storageUsedGB: 0,
    totalStorageGB: 1024
  });

  const [activities, setActivities] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add Policy State
  const [isAddPolicyOpen, setIsAddPolicyOpen] = useState(false);
  const [newPolicy, setNewPolicy] = useState({ name: '', filesProtected: 0, status: 'active' });

  const handleAddPolicy = async () => {
    if (!newPolicy.name) return;
    try {
      const policyPayload = {
        name: newPolicy.name,
        status: newPolicy.status,
        files: newPolicy.filesProtected,
        violations: 0
      };

      const res = await securityAPI.createDLPPolicy({
        ...policyPayload,
        status: policyPayload.status as 'active' | 'paused',
      });

      if (res.data) {
        setPolicies([res.data, ...policies]);
        setIsAddPolicyOpen(false);
        setNewPolicy({ name: '', filesProtected: 0, status: 'active' }); // Reset
      }
    } catch (e) {
      console.error("Failed to create policy", e);
    }
  };

  // Fetch real data, fall back to mock on empty/error
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [dlpStats, activityData, policyData, categoryData] = await Promise.all([
          securityAPI.getDLPStats(),
          securityAPI.getSurveillanceActivities(),
          securityAPI.getDLPPolicies(),
          securityAPI.getDataCategories()
        ]);

        if (dlpStats.data) {
          // Safely extract values with null guards
          const vBlocked = dlpStats.data.violationsBlocked?.value ?? 0;
          const pActive = dlpStats.data.policiesActive?.value ?? 0;
          const calcScore = Math.min(100, Math.max(0, 95 - (Number(vBlocked) * 2) + (Number(pActive) * 5)));
          setProtectionScore(calcScore);

          const rawFileVal = dlpStats.data.filesMonitored?.value;
          const fileStr = rawFileVal != null ? String(rawFileVal).replace(/[^0-9]/g, '') : '0';
          const realFileCount = parseInt(fileStr) || 0;

          setFilesMonitored(realFileCount);
          setViolationsBlocked(Number(vBlocked));
          setPoliciesActive(Number(pActive));
          setBackupStats({
            lastBackup: 'Just now',
            retentionDays: 30,
            storageUsedGB: Math.round(realFileCount * 0.5),
            totalStorageGB: 5120
          });
        } else {
          // Mock fallback for stats
          setProtectionScore(87);
          setFilesMonitored(35966);
          setViolationsBlocked(8);
          setPoliciesActive(3);
          setBackupStats({ lastBackup: 'Just now', retentionDays: 30, storageUsedGB: 17983, totalStorageGB: 5120 });
        }

        // Activities - use mock if API returns empty
        if (activityData.data && activityData.data.length > 0) {
          setActivities(activityData.data);
        } else {
          setActivities(MOCK_ACTIVITIES);
        }

        // Policies - use mock if API returns empty
        if (policyData.data && policyData.data.length > 0) {
          setPolicies(policyData.data.map((p: any) => ({
            id: p.id,
            name: p.policy_name || p.name,
            status: p.status,
            filesProtected: p.files || 0,
            violations: p.violations || 0,
            lastUpdated: p.last_triggered || 'Unknown'
          })));
        } else {
          setPolicies(MOCK_POLICIES);
        }

        // Categories - use mock if API returns empty
        if (categoryData.data && categoryData.data.length > 0) {
          setCategories(categoryData.data);
        } else {
          setCategories(MOCK_CATEGORIES);
        }

      } catch (err) {
        console.error('Failed to fetch data protection stats:', err);
        // Use mock data for a seamless demo experience
        setProtectionScore(87);
        setFilesMonitored(35966);
        setViolationsBlocked(8);
        setPoliciesActive(3);
        setBackupStats({ lastBackup: 'Just now', retentionDays: 30, storageUsedGB: 17983, totalStorageGB: 5120 });
        setActivities(MOCK_ACTIVITIES);
        setPolicies(MOCK_POLICIES);
        setCategories(MOCK_CATEGORIES);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEditPolicy = (name: string) => {
    alert(`Edit policy: ${name}`);
  };

  const handleTogglePolicy = async (name: string) => {
    const policy = policies.find(p => p.name === name);
    if (!policy) return;

    const newStatus = policy.status === 'active' ? 'paused' : 'active';

    // Optimistic update
    const updatedPolicies = policies.map(p =>
      p.name === name ? { ...p, status: newStatus } : p
    );
    setPolicies(updatedPolicies);

    try {
      if (policy.id) {
        await securityAPI.updateDLPPolicy(policy.id, { status: newStatus });
      } else {
        console.warn("Policy ID missing for toggle");
      }
    } catch (e) {
      console.error("Failed to toggle policy", e);
      setPolicies(policies);
    }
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

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#94a3b8', flexDirection: 'column', gap: 16 }}>
        <div style={{ width: 40, height: 40, border: '3px solid #334155', borderTop: '3px solid #6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <span>Loading data protection...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16, color: '#94a3b8' }}>
        <span style={{ color: '#f87171', fontSize: '1rem' }}>âš  {error}</span>
        <button
          onClick={() => { setError(null); setLoading(true); }}
          style={{ padding: '8px 20px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#f87171', cursor: 'pointer' }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <motion.div
      className="page-container space-y-6 max-w-[1600px] mx-auto pb-10"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div className="flex items-center justify-between" variants={itemVariants}>
        <div className="flex items-center space-x-2 sm:space-x-3">
          <Shield className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight">Data Protection</h2>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              DLP Systems â€¢ Data Surveillance â€¢ Backup integrity
            </span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          <Lock size={16} className="text-emerald-500" />
          <span className="text-xs font-bold text-emerald-500 tracking-wider">ENCRYPTION ACTIVE</span>
        </div>
      </motion.div>

      {/* Hero Section */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DataProtectionGauge
          protectionScore={protectionScore}
          filesMonitored={filesMonitored}
          violationsBlocked={violationsBlocked}
          policiesActive={policiesActive}
          className="lg:col-span-2 h-full"
        />
        <div className="space-y-6">
          <BackupStatusCard
            className="h-full"
            lastBackup={backupStats.lastBackup}
            retentionDays={backupStats.retentionDays}
            storageUsedGB={backupStats.storageUsedGB}
            totalStorageGB={backupStats.totalStorageGB}
          />
        </div>
      </motion.div>

      {/* Activity & Categories */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-full">
          <DataActivityStream activities={activities} className="h-full min-h-[400px]" />
        </div>

        <div className="h-full">
          <DataCategoryCards categories={categories} className="h-full min-h-[400px]" />
        </div>
      </motion.div>

      {/* Configuration Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Settings Panel */}
        <motion.div variants={itemVariants} className="xl:col-span-1">
          <DataProtectionSettings className="h-full" />
        </motion.div>

        {/* Policy Grid */}
        <motion.div variants={itemVariants} className="xl:col-span-2">
          <DLPPoliciesGrid
            policies={policies}
            onEdit={handleEditPolicy}
            onToggle={handleTogglePolicy}
            onAdd={() => setIsAddPolicyOpen(true)}
            className="glass-card h-full"
          />
        </motion.div>
      </div>

      {/* Add Policy Dialog */}
      <Dialog open={isAddPolicyOpen} onOpenChange={setIsAddPolicyOpen}>
        <DialogContent className="bg-[#0f1015] border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Add Custom DLP Rule</DialogTitle>
            <DialogDescription>
              Define a new Data Loss Prevention rule to enforce.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">Policy Name</label>
              <input
                id="name"
                className="flex h-10 w-full rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="e.g., Confidential Project X"
                value={newPolicy.name}
                onChange={(e) => setNewPolicy({ ...newPolicy, name: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="files" className="text-sm font-medium">Estimated Files to Protect</label>
              <input
                id="files"
                type="number"
                className="flex h-10 w-full rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="0"
                value={newPolicy.filesProtected}
                onChange={(e) => setNewPolicy({ ...newPolicy, filesProtected: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="status" className="text-sm font-medium">Initial Status</label>
              <select
                id="status"
                className="flex h-10 w-full rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 [&>option]:bg-slate-900"
                value={newPolicy.status}
                onChange={(e) => setNewPolicy({ ...newPolicy, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setIsAddPolicyOpen(false)}
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddPolicy}
              disabled={!newPolicy.name}
              className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Rule
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

