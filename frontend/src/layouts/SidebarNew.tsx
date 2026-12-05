import {
  Activity,
  FileText,
  Settings,
  BarChart3,
  Eye,
  HardDrive,
  Lock
} from 'lucide-react';
import { ThreatAlert } from '@/components/icons';

import { Button } from '@/components/ui/Button';

import { cn } from '@/components/ui/utils';



interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'threats', label: 'Threat Monitor', icon: ThreatAlert, isCustomIcon: true },
  { id: 'network', label: 'Network Activity', icon: Activity },
  { id: 'surveillance', label: 'Data Surveillance', icon: Eye },
  { id: 'dlp', label: 'Data Loss Prevention', icon: Lock },
  { id: 'assets', label: 'Asset Management', icon: HardDrive },
  { id: 'logs', label: 'Security Logs', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="w-72 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6">
        <div className="text-xs font-medium text-white uppercase tracking-wider mb-4">
          Security Center
        </div>
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start text-left text-white hover:text-white",
                  isActive && "bg-primary/10 text-primary hover:text-primary"
                )}
                onClick={() => onTabChange(item.id)}
              >
                {item.isCustomIcon ? (
                  <Icon size={16} className="mr-3 flex-shrink-0" />
                ) : (
                  <Icon className="mr-3 h-4 w-4 flex-shrink-0" />
                )}
                <span className="whitespace-nowrap text-sm">{item.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="mt-auto p-6 border-t border-sidebar-border">
        <div className="bg-sidebar-accent rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
            <span className="text-sm font-medium text-white">System Status</span>
          </div>
          <div className="text-xs text-white/70">All systems operational</div>
        </div>
      </div>
    </aside>
  );
}

