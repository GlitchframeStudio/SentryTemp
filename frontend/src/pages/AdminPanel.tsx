import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Terminal, LayoutDashboard } from 'lucide-react';
import { AdminProvider } from '../features/admin/AdminContext';
import { SystemOperations } from '../features/admin/SystemOperations';
import { SecurityManagement } from '../features/admin/SecurityManagement';
import { AdminTerminal } from '../features/admin/AdminTerminal';
import { SystemNetwork } from '../features/admin/SystemNetwork';
import { Network } from 'lucide-react';

function AdminPanelContent() {
  const [activeTab, setActiveTab] = useState<'operations' | 'security' | 'terminal' | 'network'>('operations');

  return (
    <motion.div
      className="page-container space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <Shield className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight">Admin Control Panel</h2>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Centralized system administration and security monitoring
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-card/50 p-1 rounded-lg border border-primary/10">
          <button
            onClick={() => setActiveTab('operations')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'operations' ? 'bg-primary/20 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
              }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">System Operations</span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'security' ? 'bg-primary/20 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
              }`}
          >
            <Shield className="w-4 h-4" />
            <span className="hidden sm:inline">Identity & Security</span>
          </button>
          <button
            onClick={() => setActiveTab('network')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'network' ? 'bg-primary/20 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
              }`}
          >
            <Network className="w-4 h-4" />
            <span className="hidden sm:inline">System & Network</span>
          </button>
          <button
            onClick={() => setActiveTab('terminal')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'terminal' ? 'bg-primary/20 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
              }`}
          >
            <Terminal className="w-4 h-4" />
            <span className="hidden sm:inline">Command Terminal</span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="min-h-[600px]">
        <AnimatePresence mode="wait">
          {activeTab === 'operations' && (
            <motion.div
              key="operations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SystemOperations />
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SecurityManagement />
            </motion.div>
          )}

          {activeTab === 'network' && (
            <motion.div
              key="network"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SystemNetwork />
            </motion.div>
          )}

          {activeTab === 'terminal' && (
            <motion.div
              key="terminal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-[calc(100vh-250px)]"
            >
              <AdminTerminal />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function AdminPanel() {
  return (
    <AdminProvider>
      <AdminPanelContent />
    </AdminProvider>
  );
}

