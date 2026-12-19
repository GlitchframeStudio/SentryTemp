
import { useState } from 'react';
import {
  AIConfiguration,
  ProfileSettings,
  NotificationPreferences,
  SystemSettings,
  GeneralSettings,
  SecuritySettings,
  UserManagement,
  MonitoringSettings
} from '../features/settings';
import { Button } from '../components/ui/Button';
import { AnimatePresence, motion } from 'framer-motion';
import {
  User,
  Bell,
  Shield,
  Database,
  Save,
  RefreshCw,
  Monitor,
  Layout,
  Settings as SettingsIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../features/settings/SettingsContext';

export function Settings({ initialTab: propInitialTab }: { initialTab?: string }) {
  const searchParams = new URLSearchParams(window.location.search);
  const urlTab = searchParams.get('tab');

  // Priority: Prop > URL > Default
  const [activeTab, setActiveTab] = useState(propInitialTab || urlTab || 'general');

  const { user } = useAuth();
  const { saveSettingsToBackend } = useSettings();

  // Navigation Config
  const menuItems = [
    { id: 'general', label: 'General', icon: Layout, component: GeneralSettings },
    ...(user?.role === 'admin' ? [{ id: 'profile', label: 'Profile', icon: User, component: ProfileSettings }] : []),
    { id: 'security', label: 'Security', icon: Shield, component: SecuritySettings },
    { id: 'notifications', label: 'Notifications', icon: Bell, component: NotificationPreferences },
    ...(user?.role === 'admin' ? [
      { id: 'monitoring', label: 'Monitoring', icon: Monitor, component: MonitoringSettings },
      { id: 'users', label: 'Profiles & Login', icon: User, component: UserManagement },
      { id: 'system', label: 'System', icon: Database, component: SystemSettings }
    ] : []),
    { id: 'ai', label: 'AI Assistance', icon: Monitor, component: AIConfiguration }
  ];

  /* 
     Ensure activeMenuItem is always defined. 
     If the tab isn't found, default to 'general' (index 0). 
     This resolves "possibly undefined" TS errors.
  */
  const activeMenuItem = menuItems.find(item => item.id === activeTab) || menuItems[0]!;
  const ActiveComponent = activeMenuItem.component;

  return (
    <div className="page-container flex flex-col space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 pt-2">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <SettingsIcon className="h-6 w-6 sm:h-7 sm:w-7 text-primary animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              Settings
            </h1>
            <p className="text-muted-foreground text-sm flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Manage workspace configuration and preferences
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2 h-9 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </Button>
          <Button
            className="gap-2 shadow-lg shadow-primary/20 h-9 text-xs"
            onClick={async () => {
              try {
                await saveSettingsToBackend();
                toast.success("All settings saved successfully");
              } catch (error) {
                toast.error("Failed to save settings");
              }
            }}
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Save Changes</span>
          </Button>
        </div>
      </div>

      {/* Navigation - Responsive Tabs */}
      <div className="bg-background/95 backdrop-blur-sm py-2 border-b border-white/5">
        <div className="flex flex-wrap items-center gap-2 max-w-full overflow-x-hidden md:overflow-visible">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`
                flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap border
                ${activeTab === item.id
                  ? 'bg-primary/10 text-primary border-primary/20 ring-1 ring-primary/20'
                  : 'text-muted-foreground border-transparent hover:bg-white/5 hover:text-foreground hover:border-white/10'}
              `}
            >
              <item.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="relative mt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-6xl mx-auto space-y-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <activeMenuItem.icon className="h-5 w-5 text-primary" />
                  {activeMenuItem.label} Settings
                </h2>
                <p className="text-sm text-muted-foreground">Configure your {activeMenuItem.label.toLowerCase()} preferences.</p>
              </div>
            </div>

            <ActiveComponent />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
