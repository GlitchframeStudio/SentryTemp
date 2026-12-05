import { Toaster } from '../../components/ui/Sonner';
import { toast } from 'sonner';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';
import { useWebSocket } from '../../hooks/useWebSocket';
import { getWsBaseUrl } from '../../services/api';
import { useEffect } from 'react';

// Helper to push native OS notifications
const pushNative = async (title: string, body: string) => {
  try {
    let permissionGranted = await isPermissionGranted();
    if (!permissionGranted) {
      const permission = await requestPermission();
      permissionGranted = permission === 'granted';
    }
    if (permissionGranted) {
      sendNotification({ title, body });
    }
  } catch (error) {
    console.error('Failed to send native notification:', error);
  }
};

// Notification provider component
export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { data: wsData } = useWebSocket(`${getWsBaseUrl()}/ws/dashboard`);

  useEffect(() => {
    if (wsData?.type === 'threat_update' || wsData?.type === 'threat-detected') {
      const threat = wsData.data;
      // Trigger the specialized toaster and native OS notification simultaneously
      notify.threat(threat.type || 'Unknown Threat', threat.severity || 'Medium', threat.source || 'System');
    }
  }, [wsData]);

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'bg-card border-border text-foreground',
          style: {
            background: 'rgb(var(--card))',
            border: '1px solid var(--border)',
            color: 'var(--foreground)'
          }
        }}
      />
    </>
  );
}

// Notification service for easy usage throughout the app
export const notify = {
  success: (message: string, description?: string) => {
    toast.success(message, {
      description,
      duration: 4000
    });
  },

  error: (message: string, description?: string) => {
    toast.error(message, {
      description,
      duration: 5000
    });
    pushNative('Error', message);
  },

  warning: (message: string, description?: string) => {
    toast.warning(message, {
      description,
      duration: 4500
    });
  },

  info: (message: string, description?: string) => {
    toast.info(message, {
      description,
      duration: 4000
    });
  },

  threat: (type: string, severity: string, source: string) => {
    toast.error(`Threat Detected: ${type}`, {
      description: `Severity: ${severity} | Source: ${source}`,
      duration: 6000
    });
    pushNative('CRITICAL: Threat Detected', `${type} (Severity: ${severity}) from ${source}`);
  },

  custom: (message: string, options?: any) => {
    toast(message, options);
  }
};

