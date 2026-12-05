import { User, Search, LogOut, Menu, Shield, Activity, Network, FileText, AlertTriangle, Database, Cog, X, Bell, Sparkles, Users, Heart } from 'lucide-react';
import { useState, useEffect } from 'react';
import { NotificationBell } from '../components/icons';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useIsMobile } from '../components/ui/UseMobile';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { SupportUpdatesModal } from '../components/SupportUpdatesModal';

interface HeaderProps {
  onNavigate: (tab: string) => void;
  onLogout: () => void;
  isSidebarCollapsed?: boolean;
}

export function Header({ onNavigate, onLogout, isSidebarCollapsed = true }: HeaderProps) {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showText, setShowText] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const isMobile = useIsMobile();

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Typewriter effect for Logo
  const targetText = isSidebarCollapsed ? 'ST' : 'SentryTemp';
  
  useEffect(() => {
    const delay = isSidebarCollapsed ? 50 : 150;
    const textTimeout = setTimeout(() => setShowText(true), delay);
    setDisplayedText('');
    let currentIndex = 0;

    const typeInterval = setInterval(() => {
      if (currentIndex <= targetText.length) {
        setDisplayedText(targetText.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(typeInterval);
      }
    }, 40);

    return () => {
      clearTimeout(textTimeout);
      clearInterval(typeInterval);
    };
  }, [isSidebarCollapsed, targetText]);

  if (!mounted) {
    return null;
  }

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'ai', label: 'SentryTemp AI', icon: Sparkles },
    { id: 'threats', label: 'Threat Monitor', icon: Shield },
    { id: 'network', label: 'Network Monitor', icon: Network },
    { id: 'assets', label: 'Asset Manager', icon: Database },
    { id: 'logs', label: 'Security Logs', icon: FileText },
    { id: 'surveillance', label: 'Data Surveillance', icon: AlertTriangle },
    { id: 'dlp', label: 'Data Loss Prevention', icon: Shield },
    { id: 'admin', label: 'Admin Panel', icon: Cog },
    { id: 'customers', label: 'Customers', icon: Users },
  ];

  const { user } = useAuth();
  const filteredNavigationItems = navigationItems.filter(item => {
    if (item.id === 'admin' && user?.role !== 'admin') {
      return false;
    }
    if (user?.role === 'analyst') {
      // Workers get a lighter version of the app
      const workerTabs = ['dashboard', 'threats', 'logs', 'dlp'];
      if (!workerTabs.includes(item.id)) {
        return false;
      }
    }
    return true;
  });

  const handleNavItemClick = (tabId: string) => {
    onNavigate(tabId);
    setIsNavOpen(false);
  };

  const handleLogoutClick = () => {
    onLogout();
    setIsNavOpen(false);
  };

  const handleResetApp = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout during reset failed:', error);
    }
    localStorage.removeItem('SentryTemp_mode');
    localStorage.removeItem('SentryTemp_server_ip');
    window.location.assign('/setup');
  };

  return (
    <>
    <header className="h-14 sm:h-16 bg-card border-border flex items-center justify-between px-3 sm:px-4 relative z-50">
      {/* Logo Section - Aligned with Sidebar */}
      <div 
        className={`flex items-center flex-shrink-0 h-full transition-all duration-300 -ml-3 sm:-ml-4 ${
          isSidebarCollapsed 
            ? "w-16 sm:w-20 justify-center" 
            : "w-56 sm:w-64 justify-start pl-[20px] sm:pl-[30px]"
        }`}
      >
        <div className="relative flex items-center">
          {showText && (
            <div className={`font-bold text-primary uppercase tracking-wider animate-fadeIn flex items-center ${
              isSidebarCollapsed ? "text-xl" : "text-lg sm:text-xl"
            }`}>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-cyan-400">
                {displayedText}
              </span>
              <span className="animate-pulse text-primary/50 ml-[1px]">_</span>
            </div>
          )}
        </div>
      </div>

      {/* Search Section - Hidden on mobile, expandable */}
      {!isMobile ? (
        <div className="flex-1 max-w-md mx-4 md:mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-primary" />
            <Input
              placeholder="Search threats, logs, or assets..."
              className="pl-10 text-sm"
            />
          </div>
        </div>
      ) : isSearchOpen ? (
        <div className="absolute inset-x-0 top-0 h-14 bg-card px-3 flex items-center gap-2 z-50">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-primary" />
            <Input
              placeholder="Search..."
              className="pl-10 text-sm h-10"
              autoFocus
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 flex-shrink-0"
            onClick={() => setIsSearchOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      {/* Actions Section */}
      <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
        {/* Mobile Search Toggle */}
        {isMobile && !isSearchOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 sm:h-10 sm:w-10 hover:bg-accent transition-all duration-200"
            onClick={() => setIsSearchOpen(true)}
          >
            <Search className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          </Button>
        )}



        {/* Support & Updates Button */}
        <Button
          variant="ghost"
          size="sm"
          className="h-9 px-2.5 sm:px-3 hover:bg-accent transition-all duration-200 flex items-center gap-1.5 text-xs font-medium border border-border/60"
          onClick={() => setIsSupportOpen(true)}
          title="Support & Free Updates"
        >
          <Heart className="h-3.5 w-3.5 text-rose-500" />
          <span className="hidden sm:inline">Support</span>
        </Button>

        {/* Notifications Button */}
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 sm:h-10 sm:w-10 hover:bg-accent transition-all duration-200"
          onClick={() => onNavigate('notifications')}
        >
          <NotificationBell size={isMobile ? 18 : 20} />
          <span className="sr-only">View notifications</span>
        </Button>

        {/* User Profile Button */}
        {user?.role === 'admin' && (
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 sm:h-10 sm:w-10 hover:bg-accent transition-all duration-200"
            onClick={() => onNavigate('profile')}
            title="Profile Settings"
          >
            <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <span className="sr-only">Go to profile settings</span>
          </Button>
        )}

        {/* Navigation Menu (Burger) */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 sm:h-10 sm:w-10 hover:bg-accent transition-all duration-200"
            onClick={() => setIsNavOpen(!isNavOpen)}
          >
            {isNavOpen ? (
              <X className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            ) : (
              <Menu className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            )}
            <span className="sr-only">Toggle navigation menu</span>
          </Button>

          {/* Navigation Dropdown */}
          {isNavOpen && (
            <div className="absolute right-0 mt-2 w-64 sm:w-72 bg-card border border-border rounded-md shadow-lg z-50 max-h-[80vh] overflow-y-auto">
              <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-border">
                <p className="text-xs sm:text-sm font-semibold text-foreground">Navigation</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  Quick access to all security modules
                </p>
              </div>

              <div className="p-2 sm:p-3 space-y-0.5 sm:space-y-1">
                {filteredNavigationItems.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavItemClick(item.id)}
                      className="w-full px-2 sm:px-3 py-2 sm:py-2.5 rounded-md transition-all duration-200 flex items-center text-left text-muted-foreground hover:text-foreground hover:bg-accent text-sm"
                    >
                      <IconComponent className="mr-2 sm:mr-3 h-4 w-4 flex-shrink-0 text-primary" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-border p-2 sm:p-3 space-y-0.5 sm:space-y-1">
                {user?.role !== 'analyst' && (
                  <button
                    onClick={() => handleNavItemClick('settings')}
                    className="w-full px-2 sm:px-3 py-2 sm:py-2.5 rounded-md transition-all duration-200 flex items-center text-left text-muted-foreground hover:text-foreground hover:bg-accent text-sm"
                  >
                    <Cog className="mr-2 sm:mr-3 h-4 w-4 flex-shrink-0 text-primary" />
                    <span>Settings</span>
                  </button>
                )}

                <button
                  onClick={() => handleNavItemClick('notifications')}
                  className="w-full px-2 sm:px-3 py-2 sm:py-2.5 rounded-md transition-all duration-200 flex items-center text-left text-muted-foreground hover:text-foreground hover:bg-accent text-sm"
                >
                  <Bell className="mr-2 sm:mr-3 h-4 w-4 flex-shrink-0 text-primary" />
                  <span>Notifications</span>
                </button>
              </div>

              <div className="border-t border-border p-2 sm:p-3 space-y-0.5 sm:space-y-1">
                <button
                  onClick={handleLogoutClick}
                  className="w-full px-2 sm:px-3 py-2 sm:py-2.5 rounded-md transition-all duration-200 flex items-center text-left text-foreground hover:bg-accent text-sm"
                >
                  <LogOut className="mr-2 sm:mr-3 h-4 w-4 flex-shrink-0" />
                  <span>Sign Out</span>
                </button>
                <button
                  onClick={handleResetApp}
                  className="w-full px-2 sm:px-3 py-2 sm:py-2.5 rounded-md transition-all duration-200 flex items-center text-left text-destructive hover:text-destructive hover:bg-destructive/10 text-sm font-medium"
                >
                  <AlertTriangle className="mr-2 sm:mr-3 h-4 w-4 flex-shrink-0" />
                  <span>Reset Initialization</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Backdrop to close dropdowns */}
      {(isNavOpen || isSearchOpen) && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => { setIsNavOpen(false); setIsSearchOpen(false); }}
        />
      )}
    </header>
    <SupportUpdatesModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </>
  );
}


