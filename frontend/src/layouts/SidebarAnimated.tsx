import {
  Settings,
  FileText,
} from 'lucide-react';
import {
  NetworkPulse,
  ThreatAlert,
  ScanningEye,
  DataLock,
  DatabaseActivity,
  RadarScan,
  HeartbeatMonitor,
  AnimationType
} from '@/components/icons';

import { Button } from '@/components/ui/Button';


import { cn } from '@/components/ui/utils';



interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  isAnimated: boolean;
  animationType?: AnimationType;
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: RadarScan,
    isAnimated: true,
    animationType: 'none'
  },
  {
    id: 'threats',
    label: 'Threat Monitor',
    icon: ThreatAlert,
    isAnimated: true,
    animationType: 'shake'
  },
  {
    id: 'network',
    label: 'Network Activity',
    icon: NetworkPulse,
    isAnimated: true,
    animationType: 'pulse'
  },
  {
    id: 'surveillance',
    label: 'Data Surveillance',
    icon: ScanningEye,
    isAnimated: true,
    animationType: 'swing'
  },
  {
    id: 'dlp',
    label: 'Data Loss Prevention',
    icon: DataLock,
    isAnimated: true,
    animationType: 'fade'
  },
  {
    id: 'assets',
    label: 'Asset Management',
    icon: DatabaseActivity,
    isAnimated: true,
    animationType: 'pulse'
  },
  {
    id: 'logs',
    label: 'Security Logs',
    icon: FileText,
    isAnimated: false
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    isAnimated: false
  },
];

export function SidebarAnimated({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
      </div>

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
                {item.isAnimated && item.animationType ? (
                  <Icon
                    size={16}
                    color="currentColor"
                    animate={isActive}
                    animationType={item.animationType}
                    className="mr-3"
                  />
                ) : (
                  <Icon className="mr-3 h-4 w-4" />
                )}
                {item.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="mt-auto p-6 border-t border-sidebar-border">
        <div className="bg-sidebar-accent rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <HeartbeatMonitor
              size={16}
            />
            <span className="text-sm font-medium text-white">System Status</span>
          </div>
          <div className="text-xs text-white/70">All systems operational</div>
        </div>
      </div>
    </aside>
  );
}
