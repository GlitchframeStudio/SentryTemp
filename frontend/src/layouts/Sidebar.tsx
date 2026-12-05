import {
  Settings,
  FileText,
  Activity,
  Lock,
  HardDrive,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Shield,
  Sparkles,
  Network
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { HeartbeatMonitor, ThreatAlert } from '../components/icons';
import { cn } from '../components/ui/utils';
import { useIsMobile } from '../components/ui/UseMobile';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isOpen?: boolean;
  onToggle?: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'ai', label: 'SentryTemp AI', icon: Sparkles },
  { id: 'threats', label: 'Threat Monitor', icon: ThreatAlert, isCustomIcon: true },
  { id: 'network', label: 'Network Monitor', icon: Activity },
  { id: 'data-protection', label: 'Data Protection', icon: Lock },
  { id: 'assets', label: 'Asset Management', icon: HardDrive },
  { id: 'logs', label: 'Security Logs', icon: FileText },
  { id: 'customers', label: 'Environments', icon: Network },
  { id: 'admin', label: 'Admin Panel', icon: Shield },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export function Sidebar({ activeTab, onTabChange, isOpen, onToggle, onCollapsedChange }: SidebarProps) {
  const isMobile = useIsMobile();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [showText, setShowText] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const fullText = 'Security Center';
  
  const { user } = useAuth();

  // Filter menu items based on access level
  const filteredMenuItems = menuItems.filter(item => {
    if (item.id === 'admin' && user?.role !== 'admin') {
      return false;
    }
    if (item.id === 'settings' && user?.role === 'analyst') {
      return false;
    }
    if (user?.role === 'analyst') {
      const workerTabs = ['dashboard', 'threats', 'logs', 'data-protection'];
      if (!workerTabs.includes(item.id)) {
        return false;
      }
    }
    return true;
  });

  // Use external control when provided, otherwise internal state
  const collapsed = isOpen !== undefined ? !isOpen : isCollapsed;
  const toggleSidebar = onToggle || (() => setIsCollapsed(!isCollapsed));

  // Notify parent of collapse state
  useEffect(() => {
    onCollapsedChange?.(collapsed);
  }, [collapsed, onCollapsedChange]);

  // Auto-collapse on mobile
  useEffect(() => {
    if (isMobile) {
      setIsCollapsed(true);
    }
  }, [isMobile]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Typewriter effect when sidebar expands
  useEffect(() => {
    if (!collapsed) {
      const textTimeout = setTimeout(() => setShowText(true), 150);
      setDisplayedText('');
      let currentIndex = 0;

      const typeInterval = setInterval(() => {
        if (currentIndex <= fullText.length) {
          setDisplayedText(fullText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typeInterval);
        }
      }, 30);

      return () => {
        clearTimeout(textTimeout);
        clearInterval(typeInterval);
      };
    } else {
      setShowText(false);
    }
    return undefined;
  }, [collapsed]);

  const handleTabClick = (tabId: string) => {
    onTabChange(tabId);
    // Auto-collapse on mobile after selection
    if (isMobile) {
      setIsCollapsed(true);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && !collapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      <aside className={cn(
        "bg-sidebar/80 backdrop-blur-md border-r border-primary/10 flex flex-col transition-all duration-300 shadow-xl",
        // Mobile: fixed overlay, Desktop: relative
        "fixed md:relative left-0 top-14 sm:top-16 md:top-0 bottom-0 md:h-full z-50 md:z-10",
        // Width based on collapsed state
        collapsed ? "w-16 sm:w-20" : "w-56 sm:w-64"
      )}>
        <div className={cn("p-3 sm:p-[18px]", collapsed && "px-0")}>
          {/* Title and Toggle Button Row */}
          <div className={cn(
            "flex items-center mb-4 sm:mb-6",
            collapsed ? "justify-center px-2.5 sm:px-3" : "justify-between px-2 sm:px-3"
          )}>
            {!collapsed && showText && (
              <div className="text-xs sm:text-sm font-medium text-sidebar-foreground/60 uppercase tracking-wider animate-fadeIn">
                {displayedText}
                <span className="animate-pulse">|</span>
              </div>
            )}
            <button
              onClick={toggleSidebar}
              className={cn(
                "p-1.5 sm:p-2 rounded-lg hover:bg-sidebar-accent/50 transition-colors",
                !collapsed ? "text-primary" : "text-sidebar-foreground/70 hover:text-primary"
              )}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </button>
          </div>

          <div className="space-y-0.5 sm:space-y-1">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  className={cn(
                    "w-full px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center transition-colors",
                    collapsed ? "justify-center" : "text-left",
                    isActive ? "text-primary" : "text-sidebar-foreground/90 hover:text-foreground"
                  )}
                  onClick={() => handleTabClick(item.id)}
                  title={collapsed ? item.label : undefined}
                >
                  {item.isCustomIcon ? (
                    <Icon
                      size={isMobile ? 18 : 20}
                      className={cn("flex-shrink-0", !collapsed && "mr-2 sm:mr-3")}
                      color={isActive ? "var(--sidebar-primary)" : "currentColor"}
                    />
                  ) : (
                    <Icon className={cn(
                      "flex-shrink-0",
                      isMobile ? "h-[18px] w-[18px]" : "h-5 w-5",
                      !collapsed && "mr-2 sm:mr-3"
                    )} />
                  )}
                  {!collapsed && showText && (
                    <span className="whitespace-nowrap text-xs sm:text-sm font-medium animate-fadeIn truncate tracking-wide">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* System Status - Only shown when expanded */}
        {!collapsed && showText && (
          <div className="mt-auto p-3 sm:p-[18px] border-t border-sidebar-border animate-fadeIn flex flex-col gap-2">
            <div className="bg-sidebar-accent/30 rounded-lg p-2 sm:p-2.5 border-sidebar-border">
              <div className="flex items-center space-x-2 mb-1.5 sm:mb-2">
                <HeartbeatMonitor size={isMobile ? 14 : 16} />
                <span className="text-xs sm:text-sm font-medium text-sidebar-foreground">System Status</span>
              </div>
              <div className="text-[10px] sm:text-xs text-sidebar-foreground/70">All systems operational</div>
            </div>
            <div className="text-[10px] text-left text-sidebar-foreground/40 mt-1 px-1">
              Made by <a href="https://glitchframe.studio" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary transition-colors font-medium">Glitchframe Studio</a>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}


