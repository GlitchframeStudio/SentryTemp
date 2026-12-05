import { useState, useEffect } from 'react';
import { HardDrive, Search } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { motion, Variants } from 'framer-motion';
import {
  AssetStatsGrid,
  AssetHealthGrid,
  BulkActionsToolbar,
  UploadPanel,
} from '../features/asset-management';
import {
  formatFileSize,
  formatDate,
  assetsAPI
} from '../services/api';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// Enhanced Interface for UI stability
export interface AssetType {
  id: number;
  filename: string;
  size: number;
  mimeType: string;
  classification: 'public' | 'confidential' | 'secret' | 'top-secret';
  tags: string[];
  description?: string;
  createdAt: string;
  lastAccessed?: string;
  // Visual props (optional in API, required for View)
  health?: number;
  status?: 'healthy' | 'warning' | 'critical';
}

// Initial Mock Data - Defined outside component to persist across re-renders if needed
const MOCK_ASSETS: AssetType[] = [
  { id: 1, filename: 'Q4-2025-Financial-Report.pdf', size: 4194304, mimeType: 'application/pdf', classification: 'confidential', tags: ['finance', 'quarterly'], description: 'Q4 2025 financial summary report', createdAt: new Date(Date.now() - 86400000 * 7).toISOString(), lastAccessed: new Date(Date.now() - 3600000).toISOString(), health: 100, status: 'healthy' },
  { id: 2, filename: 'Employee-Database-Export.xlsx', size: 10485760, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', classification: 'secret', tags: ['hr', 'pii'], description: 'Full employee records export', createdAt: new Date(Date.now() - 86400000 * 14).toISOString(), lastAccessed: new Date(Date.now() - 7200000).toISOString(), health: 98, status: 'healthy' },
  { id: 3, filename: 'NDA-Template-2025.docx', size: 524288, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', classification: 'confidential', tags: ['legal', 'nda'], description: 'Standard NDA template v3', createdAt: new Date(Date.now() - 86400000 * 30).toISOString(), lastAccessed: new Date(Date.now() - 86400000).toISOString(), health: 100, status: 'healthy' },
  { id: 4, filename: 'SystemBackup-2025-12-28.tar.gz', size: 4831838208, mimeType: 'application/gzip', classification: 'secret', tags: ['backup', 'system'], description: 'Full system snapshot', createdAt: new Date(Date.now() - 86400000).toISOString(), lastAccessed: new Date(Date.now() - 86400000).toISOString(), health: 100, status: 'healthy' },
  { id: 5, filename: 'SecurityPolicy-v4.2.pdf', size: 2097152, mimeType: 'application/pdf', classification: 'public', tags: ['policy', 'security'], description: 'Company security policy document', createdAt: new Date(Date.now() - 86400000 * 60).toISOString(), lastAccessed: new Date(Date.now() - 3600000 * 48).toISOString(), health: 85, status: 'warning' },
  { id: 6, filename: 'ProductRoadmap-2026.pptx', size: 8388608, mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', classification: 'top-secret', tags: ['roadmap', 'product'], description: '2026 product strategy presentation', createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), lastAccessed: new Date(Date.now() - 1800000).toISOString(), health: 100, status: 'healthy' },
  { id: 7, filename: 'IncidentReport-IR-2025-047.pdf', size: 1048576, mimeType: 'application/pdf', classification: 'secret', tags: ['incident', 'report'], description: 'Security incident report IR-2025-047', createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), lastAccessed: new Date(Date.now() - 3600000 * 12).toISOString(), health: 60, status: 'critical' },
  { id: 8, filename: 'VendorContracts-2025.zip', size: 15728640, mimeType: 'application/zip', classification: 'confidential', tags: ['contracts', 'vendor'], description: 'All vendor contracts for 2025', createdAt: new Date(Date.now() - 86400000 * 21).toISOString(), lastAccessed: new Date(Date.now() - 86400000 * 5).toISOString(), health: 92, status: 'healthy' },
];


/**
 * Modernized Asset Manager - Single consolidated view
 * Fully responsive for mobile, tablet, and desktop
 */
export function AssetManager() {
  const [assets, setAssets] = useState<AssetType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Initial load
  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await assetsAPI.getInventory();
      if (response.data && response.data.length > 0) {
        setAssets(response.data.map((a: any) => ({
          ...a,
          tags: typeof a.tags === 'string' ? JSON.parse(a.tags) : (a.tags || []),
          size: Number(a.size),
          health: a.health || 100,
          status: a.status || 'healthy'
        })));
      } else {
        // Use mock fallback
        setAssets(MOCK_ASSETS);
      }
    } catch (err) {
      setAssets(MOCK_ASSETS);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };



  const displayAssets = assets
    .filter(asset => (asset.filename ?? '').toLowerCase().includes(searchTerm.toLowerCase()))
    .map(asset => ({
      id: String(asset.id),
      filename: asset.filename,
      classification: asset.classification,
      size: formatFileSize(asset.size),
      uploadDate: formatDate(asset.createdAt),
      health: asset.health || 100,
      status: asset.status || 'healthy' as 'healthy' | 'warning' | 'critical',
      type: asset.mimeType,
    }));

  const stats = [
    { label: 'Total Assets', value: assets.length, change: 12, trend: 'up' as const, status: 'good' as const },
    { label: 'Healthy Assets', value: displayAssets.filter(a => a.status === 'healthy').length, change: 5, trend: 'up' as const, status: 'good' as const },
    { label: 'Needs Attention', value: displayAssets.filter(a => a.status === 'warning' || a.status === 'critical').length, change: -2, trend: 'down' as const, status: 'warning' as const },
    { label: 'Protected', value: assets.filter(a => a.classification !== 'public').length, change: 8, trend: 'up' as const, status: 'good' as const },
  ];

  const handleSelectAsset = (id: string) => {
    setSelectedAssets(prev => prev.includes(id) ? prev.filter(aid => aid !== id) : [...prev, id]);
  };

  const handleUpload = async (files: File[], classification: string) => {
    try {
      setLoading(true);

      // Upload each file
      const uploadPromises = files.map(file => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('classification', classification);
        formData.append('tags', JSON.stringify(['upload', classification])); // Default tags
        return assetsAPI.uploadAsset(formData);
      });

      await Promise.all(uploadPromises);

      // Refresh list
      await loadAssets();
      setLoading(false);
    } catch (error) {
      console.error(error);
      setError('Failed to upload assets');
      setLoading(false);
    }
  };

  const handleView = (id: string) => console.log('Viewing asset:', id);

  const handleDownload = async (id: string) => {
    try {
      const asset = assets.find(a => String(a.id) === id);
      const blob = await assetsAPI.downloadAsset(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = asset ? asset.filename : `asset-${id}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) { console.error("Download failed", e); }
  };

  const handleDelete = async (id: string) => {
    try {
      if (confirm('Are you sure you want to delete this asset?')) {
        await assetsAPI.deleteAsset(id);
        // Optimistic update or reload
        setAssets(prev => prev.filter(a => String(a.id) !== id));
      }
    } catch (e) { console.error("Delete failed", e); }
  };
  const handleDownloadSelected = async () => { for (const id of selectedAssets) await handleDownload(id); };
  const handleDeleteSelected = async () => { for (const id of selectedAssets) await handleDelete(id); setSelectedAssets([]); };
  const handleProtectSelected = () => console.log('Protecting assets:', selectedAssets);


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
    <motion.div
      className="page-container space-y-6 max-w-[1600px] mx-auto pb-10"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" variants={itemVariants}>
        <div className="flex items-center space-x-2 sm:space-x-3">
          <HardDrive className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight">Asset Management</h2>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Secure file storage and monitoring
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64 md:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search assets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-10 w-full bg-black/20 border-white/10 focus:border-primary/50 transition-colors"
          />
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants}>
        <AssetStatsGrid stats={stats} className="" />
      </motion.div>

      {/* Visual Analytics */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full lg:h-[320px]">
        {/* Asset Distribution Chart */}
        <div className="glass-card p-4 flex flex-col h-full min-h-[300px]">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <span className="w-1 h-4 bg-primary rounded-full" />
            Asset Health Distribution
          </h3>
          <div className="flex-1 w-full min-h-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Healthy', value: displayAssets.filter(a => a.status === 'healthy').length, color: '#10b981' }, // em-500
                    { name: 'Warning', value: displayAssets.filter(a => a.status === 'warning').length, color: '#f59e0b' }, // amb-500
                    { name: 'Critical', value: displayAssets.filter(a => a.status === 'critical').length, color: '#ef4444' }, // red-500
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {[
                    { name: 'Healthy', value: displayAssets.filter(a => a.status === 'healthy').length, color: '#10b981' },
                    { name: 'Warning', value: displayAssets.filter(a => a.status === 'warning').length, color: '#f59e0b' },
                    { name: 'Critical', value: displayAssets.filter(a => a.status === 'critical').length, color: '#ef4444' },
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-white">{assets.length}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Total</span>
            </div>
          </div>

          <div className="flex justify-center gap-6 text-xs mt-2 border-t border-white/5 pt-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
              <span className="text-muted-foreground">Healthy</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"></span>
              <span className="text-muted-foreground">Warning</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"></span>
              <span className="text-muted-foreground">Critical</span>
            </div>
          </div>
        </div>

        {/* Weekly Upload Trends */}
        <div className="glass-card p-4 flex flex-col h-full min-h-[300px]">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <span className="w-1 h-4 bg-blue-500 rounded-full" />
            Storage Usage (MB)
          </h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(() => {
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const usageByDay = days.map(day => ({ day, usage: 0 }));

                assets.forEach(asset => {
                  const date = new Date(asset.createdAt);
                  const dayName = days[date.getDay()];
                  const dayObj = usageByDay.find(d => d.day === dayName);
                  if (dayObj) dayObj.usage += (asset.size / (1024 * 1024)); // Convert to MB
                });

                return usageByDay;
              })()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  dy={10}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  formatter={(val: number) => [`${val.toFixed(2)} MB`, 'Usage']}
                />
                <Bar
                  dataKey="usage"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Bulk Actions Toolbar */}
      <motion.div variants={itemVariants}>
        <BulkActionsToolbar
          selectedCount={selectedAssets.length}
          onDownloadSelected={handleDownloadSelected}
          onDeleteSelected={handleDeleteSelected}
          onProtectSelected={handleProtectSelected}
          onClearSelection={() => setSelectedAssets([])}
          className="glass-card border-l-4 border-l-primary"
        />
      </motion.div>

      {/* Layout - Assets & Upload */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Asset Grid */}
        <motion.div variants={itemVariants} className="xl:col-span-2 order-2 xl:order-1">
          <AssetHealthGrid
            assets={displayAssets}
            onView={handleView}
            onDownload={handleDownload}
            onDelete={handleDelete}
            selectedAssets={selectedAssets}
            onSelectAsset={handleSelectAsset}
            className="h-full glass-card min-h-[500px]"
          />
        </motion.div>

        {/* Upload Panel */}
        <motion.div variants={itemVariants} className="order-1 xl:order-2">
          <UploadPanel onUpload={handleUpload} className="h-full glass-card sticky top-6" />
        </motion.div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-3"></div>
            <p className="text-sm text-primary font-medium animate-pulse">Synchronizing Asset Inventory...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-6 sm:py-8 bg-black/20 rounded-lg border border-red-500/20">
          <p className="text-sm text-red-500">{error}</p>
          <button onClick={loadAssets} className="mt-2 text-xs text-muted-foreground hover:text-white underline">
            Retry Connection
          </button>
        </div>
      )}
    </motion.div>
  );
}

