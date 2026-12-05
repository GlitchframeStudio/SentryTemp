// Base icon components
export { StaticGreenIcon } from './StaticGreenIcon';
export { StaticIcon } from './StaticIcon';
export type { StaticGreenIconProps, BaseIconProps, AnimationType } from './StaticGreenIcon';
export type { StaticIconProps, BaseStaticIconProps } from './StaticIcon';

// Security-themed static green icons
export {
  SecurityShield,
  ThreatAlert,
  NetworkPulse,
  ScanningEye,
  DataLock,
  ProcessingSpin,
  ServerBounce,
  FirewallProtection,
  WiFiSignal,
  DatabaseActivity,
  NotificationBell,
  LoadingSpinner,
  SuccessCheck,
  ErrorX,
  HeartbeatMonitor
} from './SecurityIcons';

// Advanced static green icons
export {
  RadarScan,
  ShieldScan,
  NetworkNodes,
  DataFlow,
  CPULoad,
  LockSecure
} from './AdvancedAnimatedIcons';

// Common icon sizes for consistency
export const IconSizes = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
  '2xl': 48
} as const;

// Static green color constant for all icons
export const SecurityColors = {
  primary: '#10b981',    // Static Green
  success: '#10b981',    // Static Green
  warning: '#10b981',    // Static Green
  danger: '#10b981',     // Static Green
  info: '#10b981',       // Static Green
  neutral: '#10b981'     // Static Green
} as const;

