import React from 'react';
import { StaticIcon, BaseStaticIconProps } from './StaticIcon';

// Radar Scan - Static Version
export const RadarScan: React.FC<BaseStaticIconProps> = (props) => (
  <StaticIcon {...props}>
    <circle cx="12" cy="12" r="3" opacity="0.3"/>
    <circle cx="12" cy="12" r="6" opacity="0.2"/>
    <circle cx="12" cy="12" r="9" opacity="0.1"/>
    <line x1="12" y1="12" x2="12" y2="3" strokeWidth="2"/>
    <circle cx="12" cy="12" r="1" fill="#10b981"/>
  </StaticIcon>
);

// Shield Scan - Static Version
export const ShieldScan: React.FC<BaseStaticIconProps> = (props) => (
  <StaticIcon {...props}>
    <path d="M20 4L12 2L4 4v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V4z" fill="none"/>
    <path d="M10 12l2 2 4-4"/>
  </StaticIcon>
);

// Network Nodes - Static Version
export const NetworkNodes: React.FC<BaseStaticIconProps> = (props) => (
  <StaticIcon {...props}>
    <line x1="6" y1="6" x2="18" y2="18" opacity="0.5"/>
    <line x1="6" y1="18" x2="18" y2="6" opacity="0.5"/>
    <line x1="12" y1="3" x2="12" y2="21" opacity="0.5"/>
    <circle cx="6" cy="6" r="2" fill="#10b981"/>
    <circle cx="18" cy="6" r="2" fill="#10b981"/>
    <circle cx="6" cy="18" r="2" fill="#10b981"/>
    <circle cx="18" cy="18" r="2" fill="#10b981"/>
    <circle cx="12" cy="12" r="3" fill="#10b981"/>
  </StaticIcon>
);

// Data Flow - Static Version
export const DataFlow: React.FC<BaseStaticIconProps> = (props) => (
  <StaticIcon {...props}>
    <path d="M3 12h18"/>
    <path d="M3 8h18" opacity="0.6"/>
    <path d="M3 16h18" opacity="0.6"/>
    <circle cx="8" cy="12" r="2" fill="#10b981"/>
    <circle cx="6" cy="8" r="1.5" fill="#10b981" opacity="0.7"/>
    <circle cx="10" cy="16" r="1.5" fill="#10b981" opacity="0.7"/>
  </StaticIcon>
);

// CPU Load - Static Version
export const CPULoad: React.FC<BaseStaticIconProps> = (props) => (
  <StaticIcon {...props}>
    <rect x="4" y="4" width="16" height="16" rx="2" fill="none"/>
    <line x1="2" y1="8" x2="4" y2="8"/>
    <line x1="2" y1="12" x2="4" y2="12"/>
    <line x1="2" y1="16" x2="4" y2="16"/>
    <line x1="20" y1="8" x2="22" y2="8"/>
    <line x1="20" y1="12" x2="22" y2="12"/>
    <line x1="20" y1="16" x2="22" y2="16"/>
    <line x1="8" y1="2" x2="8" y2="4"/>
    <line x1="12" y1="2" x2="12" y2="4"/>
    <line x1="16" y1="2" x2="16" y2="4"/>
    <line x1="8" y1="20" x2="8" y2="22"/>
    <line x1="12" y1="20" x2="12" y2="22"/>
    <line x1="16" y1="20" x2="16" y2="22"/>
    <rect x="6" y="6" width="3" height="3" rx="0.5" fill="#10b981"/>
    <rect x="10" y="6" width="3" height="3" rx="0.5" fill="#10b981"/>
    <rect x="15" y="6" width="3" height="3" rx="0.5" fill="#10b981"/>
    <rect x="6" y="10" width="3" height="3" rx="0.5" fill="#10b981"/>
    <rect x="10" y="10" width="3" height="3" rx="0.5" fill="#10b981"/>
    <rect x="15" y="10" width="3" height="3" rx="0.5" fill="#10b981"/>
  </StaticIcon>
);

// Lock Secure - Static Version
export const LockSecure: React.FC<BaseStaticIconProps> = (props) => (
  <StaticIcon {...props}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" fill="none"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4" fill="none"/>
    <circle cx="12" cy="16" r="1" fill="#10b981"/>
  </StaticIcon>
);

