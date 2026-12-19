import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Command } from '@tauri-apps/plugin-shell';
import { useAuth, AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './features/notifications/NotificationProvider';
import { SettingsProvider } from './features/settings/SettingsContext';
import { AIProvider } from './features/ai-integration/AIContext';
import { Header } from './layouts/Header';
import { Sidebar } from './layouts/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { ThreatMonitor } from './pages/ThreatMonitor';
import { DataProtection } from './pages/DataProtection';
import { NetworkMonitor } from './pages/NetworkMonitor';
import { AssetManager } from './pages/AssetManager';
import { SecurityLogs } from './pages/SecurityLogs';
import { Settings } from './pages/Settings';
import { AdminPanel } from './pages/AdminPanel';
import { AIIntegration } from './pages/AIIntegration';
import { Notifications } from './pages/Notifications';
import { SetupWizard } from './pages/SetupWizard';
import { Login } from './pages/Login';
import Customers from './pages/Customers';
import { ScrollToTop } from './components/ScrollToTop';
import { ErrorBoundary } from './components/ErrorBoundary';

// Layout component to wrap authenticated pages
const AppLayout = () => {
  const { logout, isOpenMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  // Determine active tab based on current path
  const getActiveTab = (path: string) => {
    const parts = path.substring(1).split('/');
    const p = parts[0] || '';
    if (['dlp', 'surveillance'].includes(p)) return 'data-protection';
    if (!p) return 'dashboard';
    if (p === 'profile') return 'settings';
    return p;
  };

  const activeTab = getActiveTab(location.pathname);

  // Handle navigation from Sidebar/Header
  const handleNavigate = (tab: string) => {
    if (tab === 'profile') {
      navigate('/profile');
    } else {
      navigate(`/${tab}`);
    }
  };

  const handleLogout = async () => {
    // Open mode has no session to end.
    if (isOpenMode) {
      navigate('/dashboard');
      return;
    }
    await logout();
    navigate('/login');
  };

  return (
    <div className="h-screen bg-background dark flex flex-col overflow-hidden">
      <Header onNavigate={handleNavigate} onLogout={handleLogout} isSidebarCollapsed={isSidebarCollapsed} />
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar activeTab={activeTab} onTabChange={handleNavigate} onCollapsedChange={setIsSidebarCollapsed} />
        <main id="main-content" className="flex-1 overflow-auto relative z-0 w-full min-w-0 pl-16 sm:pl-20 md:pl-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Protected Route Wrapper
const ProtectedRoute = () => {
  const { isAuthenticated, isLoading, isOpenMode } = useAuth();

  // Effect to spawn the backend sidecar if applicable
  const sidecarRef = useRef<Awaited<ReturnType<typeof Command.prototype.spawn>> | null>(null);

  useEffect(() => {
    const mode = localStorage.getItem('SentryTemp_mode');
    if (isAuthenticated && (window as any).__TAURI_INTERNALS__ && mode && mode !== 'client') {
      const spawnSidecar = async () => {
        try {
          const command = Command.sidecar('binaries/SentryTemp-enterprise-api');
          const child = await command.spawn();
          sidecarRef.current = child;
          console.log('SentryTemp Enterprise API Sidecar Spawned (PID:', child.pid, ')');

          // Poll for backend readiness (up to 10 retries × 500ms = 5s)
          const baseUrl = localStorage.getItem('SentryTemp_server_ip')
            ? `http://${localStorage.getItem('SentryTemp_server_ip')}:5003`
            : 'http://localhost:5003';

          for (let attempt = 0; attempt < 10; attempt++) {
            try {
              const res = await fetch(`${baseUrl}/api/health`, { signal: AbortSignal.timeout(800) });
              if (res.ok) { console.log('Backend ready after', attempt + 1, 'attempt(s)'); break; }
            } catch {
              // Not ready yet — wait before retrying
            }
            await new Promise(r => setTimeout(r, 500));
          }
        } catch (err) {
          console.error('Failed to spawn sidecar backend:', err);
        }
      };

      spawnSidecar();

      // Kill sidecar when the app window is closed
      const handleBeforeUnload = () => {
        sidecarRef.current?.kill().catch(() => {});
      };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
    return undefined;
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-sm sm:text-base text-muted-foreground">Loading SentryTemp...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // Open mode, first launch: walk through the setup first.
  if (isOpenMode && !localStorage.getItem('SentryTemp_onboarded')) return <Navigate to="/setup" replace />;
  return <AppLayout />;
};

function AppContent() {
  const { user } = useAuth();
  // Block restricted routes for both 'analyst' and 'user' roles — only 'admin' gets full access
  const isRestrictedRole = user?.role === 'analyst' || user?.role === 'user';
  const isAdmin = user?.role === 'admin';

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/setup" element={<SetupWizard />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<ErrorBoundary pageName="Dashboard"><Dashboard /></ErrorBoundary>} />
          <Route path="/threats" element={<ErrorBoundary pageName="Threat Monitor"><ThreatMonitor /></ErrorBoundary>} />
          <Route path="/data-protection" element={<ErrorBoundary pageName="Data Protection"><DataProtection /></ErrorBoundary>} />
          <Route path="/dlp" element={<ErrorBoundary pageName="Data Protection"><DataProtection /></ErrorBoundary>} />
          <Route path="/surveillance" element={<ErrorBoundary pageName="Data Protection"><DataProtection /></ErrorBoundary>} />
          <Route path="/ai" element={<ErrorBoundary pageName="AI Integration"><AIIntegration /></ErrorBoundary>} />
          <Route path="/notifications" element={<ErrorBoundary pageName="Notifications"><Notifications /></ErrorBoundary>} />
          <Route path="/logs" element={<ErrorBoundary pageName="Security Logs"><SecurityLogs /></ErrorBoundary>} />

          {/* Admin-only restricted routes — analyst and user are blocked */}
          <Route path="/network" element={!isRestrictedRole ? <ErrorBoundary pageName="Network Monitor"><NetworkMonitor /></ErrorBoundary> : <Navigate to="/dashboard" replace />} />
          <Route path="/assets" element={!isRestrictedRole ? <ErrorBoundary pageName="Asset Manager"><AssetManager /></ErrorBoundary> : <Navigate to="/dashboard" replace />} />
          <Route path="/customers" element={!isRestrictedRole ? <ErrorBoundary pageName="Customers"><Customers /></ErrorBoundary> : <Navigate to="/dashboard" replace />} />
          <Route path="/settings" element={!isRestrictedRole ? <ErrorBoundary pageName="Settings"><Settings initialTab="general" /></ErrorBoundary> : <Navigate to="/dashboard" replace />} />

          {/* Admin Only Routes */}
          <Route path="/admin" element={isAdmin ? <ErrorBoundary pageName="Admin Panel"><AdminPanel /></ErrorBoundary> : <Navigate to="/dashboard" replace />} />
          {/* Profile accessible to all authenticated users */}
          <Route path="/profile" element={<ErrorBoundary pageName="Profile"><Settings initialTab="profile" /></ErrorBoundary>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <NotificationProvider>
          <AIProvider>
            <AppContent />
          </AIProvider>
        </NotificationProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}


