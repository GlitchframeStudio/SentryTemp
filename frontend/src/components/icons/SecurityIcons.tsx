import React from 'react';
import { StaticGreenIcon } from './StaticGreenIcon';

// Base props type for all icon components (without children)
export interface BaseIconProps {
  size?: number | string;
  className?: string;
  strokeWidth?: number;
  color?: string;
}

// Security Shield Icon
export const SecurityShield: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M20 4L12 2L4 4v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V4z"/>
    <path d="M10 12l2 2 4-4"/>
  </StaticGreenIcon>
);

// Threat Alert
export const ThreatAlert: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </StaticGreenIcon>
);

// Network Activity
export const NetworkPulse: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <rect x="18" y="3" width="4" height="18" rx="1"/>
    <rect x="10" y="8" width="4" height="13" rx="1"/>
    <rect x="2" y="13" width="4" height="8" rx="1"/>
  </StaticGreenIcon>
);

// Scanning Eye
export const ScanningEye: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </StaticGreenIcon>
);

// Data Lock
export const DataLock: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <circle cx="12" cy="16" r="1"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </StaticGreenIcon>
);

// CPU Processing
export const ProcessingSpin: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <circle cx="12" cy="12" r="1"/>
    <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65z"/>
  </StaticGreenIcon>
);

// Server Status
export const ServerBounce: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
    <line x1="8" y1="21" x2="16" y2="21"/>
    <line x1="12" y1="17" x2="12" y2="21"/>
    <circle cx="6" cy="10" r="1"/>
    <circle cx="18" cy="10" r="1"/>
  </StaticGreenIcon>
);

// Firewall Protection
export const FirewallProtection: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M12 2L2 7h10v15h8V7L12 2z"/>
    <path d="M8 13h8"/>
    <path d="M8 17h8"/>
    <path d="M8 9h8"/>
  </StaticGreenIcon>
);

// WiFi Signal
export const WiFiSignal: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
    <path d="M1.42 9a16 16 0 0 1 21.16 0"/>
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
    <line x1="12" y1="20" x2="12.01" y2="20"/>
  </StaticGreenIcon>
);

// Database Activity
export const DatabaseActivity: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <ellipse cx="12" cy="5" rx="9" ry="3"/>
    <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
    <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>
  </StaticGreenIcon>
);

// Notification Bell
export const NotificationBell: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </StaticGreenIcon>
);

// Loading Spinner
export const LoadingSpinner: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M21 12a9 9 0 11-6.219-8.56"/>
  </StaticGreenIcon>
);

// Success Check
export const SuccessCheck: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22,4 12,14.01 9,11.01"/>
  </StaticGreenIcon>
);

// Error X
export const ErrorX: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </StaticGreenIcon>
);

// Heartbeat Monitor
export const HeartbeatMonitor: React.FC<BaseIconProps> = (props) => (
  <StaticGreenIcon {...props}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
  </StaticGreenIcon>
);

