# Animated Icons System for SentryTemp Enterprise

## Overview

This animated icons system provides a comprehensive collection of security-themed animated SVG icons built with **Framer Motion** and optimized for your cybersecurity application. The system includes:

- 🎯 **Security-focused icons** designed for cybersecurity applications
- ⚡ **High-performance animations** with customizable properties
- 🎨 **Consistent design system** with predefined colors and sizes
- 🔧 **Easy integration** with your existing React/TypeScript codebase
- 📱 **Responsive design** that works across all screen sizes

## Features

### Animation Types
- **Pulse**: Subtle scaling animation for status indicators
- **Spin**: Continuous rotation for loading/processing states
- **Bounce**: Vertical movement for attention-grabbing elements
- **Swing**: Rotational oscillation for scanning/monitoring icons
- **Shake**: Horizontal vibration for alerts and warnings
- **Fade**: Opacity transitions for breathing effects
- **Scale**: Size transitions for emphasis
- **Advanced**: Complex custom animations for specialized icons

### Icon Categories

#### Basic Security Icons
- `SecurityShield` - Protection status with pulse animation
- `ThreatAlert` - Security warnings with shake animation
- `NetworkPulse` - Network activity monitoring
- `ScanningEye` - Surveillance and monitoring
- `DataLock` - Data encryption status
- `ProcessingSpin` - System processing indicator
- `ServerBounce` - Server health monitoring
- `FirewallProtection` - Network protection
- `WiFiSignal` - Network connectivity
- `DatabaseActivity` - Database operations
- `VirusScan` - Antivirus scanning
- `NotificationBell` - Alert notifications
- `LoadingSpinner` - Loading states
- `SuccessCheck` - Success confirmations
- `ErrorX` - Error indicators
- `HeartbeatMonitor` - System heartbeat

#### Advanced Animated Icons
- `RadarScan` - Security radar with scanning beam
- `ShieldScan` - Protection shield with scanning effect
- `NetworkNodes` - Network topology with connection animations
- `DataFlow` - Data transmission visualization
- `CPULoad` - Processor activity monitor
- `LockSecure` - Security lock with pulse effects

## Installation & Setup

### 1. Dependencies
The animated icons system requires these packages (already installed in your project):
```bash
npm install framer-motion react typescript
```

### 2. Import Icons
```typescript
// Import individual icons
import { SecurityShield, ThreatAlert, RadarScan } from '@/components/icons';

// Import utilities
import { IconSizes, SecurityColors, AnimationType } from '@/components/icons';
```

## Usage Examples

### Basic Usage
```typescript
import { SecurityShield } from '@/components/icons';

function MyComponent() {
  return (
    <SecurityShield 
      size={24} 
      color="#3b82f6" 
      animate={true} 
      animationType="pulse" 
    />
  );
}
```

### With Predefined Constants
```typescript
import { ThreatAlert, IconSizes, SecurityColors } from '@/components/icons';

function AlertComponent() {
  return (
    <ThreatAlert 
      size={IconSizes.lg} 
      color={SecurityColors.danger} 
      animate={true}
      animationType="shake"
      duration={1.5}
      delay={0.5}
    />
  );
}
```

### Advanced Custom Animation
```typescript
import { RadarScan } from '@/components/icons';

function SecurityMonitor() {
  return (
    <RadarScan 
      size={48} 
      color="#10b981" 
      animate={true}
      className="security-radar"
    />
  );
}
```

### Conditional Animation
```typescript
import { NetworkPulse } from '@/components/icons';

function NetworkStatus({ isActive }: { isActive: boolean }) {
  return (
    <NetworkPulse 
      size={IconSizes.md} 
      color={isActive ? SecurityColors.success : SecurityColors.neutral}
      animate={isActive}
      animationType="pulse"
    />
  );
}
```

## API Reference

### AnimatedIconProps
```typescript
interface AnimatedIconProps {
  size?: number | string;           // Icon size (default: 24)
  className?: string;               // Additional CSS classes
  color?: string;                   // Icon color (default: "currentColor")
  strokeWidth?: number;             // SVG stroke width (default: 2)
  animate?: boolean;                // Enable/disable animation (default: true)
  animationType?: AnimationType;    // Animation type (default: 'none')
  duration?: number;                // Animation duration (default: 2)
  delay?: number;                   // Animation delay (default: 0)
}
```

### Animation Types
```typescript
type AnimationType = 
  | 'pulse' 
  | 'spin' 
  | 'bounce' 
  | 'swing' 
  | 'shake' 
  | 'fade' 
  | 'scale' 
  | 'none';
```

### Predefined Sizes
```typescript
const IconSizes = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
  '2xl': 48
} as const;
```

### Security Color Palette
```typescript
const SecurityColors = {
  primary: '#3b82f6',    // Blue
  success: '#10b981',    // Green
  warning: '#f59e0b',    // Yellow
  danger: '#ef4444',     // Red
  info: '#06b6d4',       // Cyan
  neutral: '#6b7280'     // Gray
} as const;
```

## Integration Examples

### Header Component
```typescript
import { SecurityShield, NotificationBell } from '@/components/icons';

export function Header() {
  return (
    <header className="flex items-center justify-between p-4">
      <div className="flex items-center space-x-3">
        <SecurityShield 
          size={32} 
          color="#3b82f6" 
          animate={true} 
          animationType="pulse" 
        />
        <h1>SentryTemp</h1>
      </div>
      
      <NotificationBell 
        size={20} 
        animate={true} 
        animationType="shake" 
        duration={0.5}
      />
    </header>
  );
}
```

### Sidebar Navigation
```typescript
import { ThreatAlert, NetworkPulse, DataLock } from '@/components/icons';

const menuItems = [
  { 
    id: 'threats', 
    label: 'Threat Monitor', 
    icon: ThreatAlert,
    animationType: 'shake' as const
  },
  { 
    id: 'network', 
    label: 'Network Activity', 
    icon: NetworkPulse,
    animationType: 'pulse' as const
  },
  { 
    id: 'dlp', 
    label: 'Data Protection', 
    icon: DataLock,
    animationType: 'fade' as const
  }
];

export function Sidebar({ activeTab }: { activeTab: string }) {
  return (
    <nav>
      {menuItems.map((item) => (
        <button key={item.id} className="flex items-center space-x-2">
          <item.icon 
            size={16} 
            animate={activeTab === item.id} 
            animationType={item.animationType}
          />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
```

### Dashboard Cards
```typescript
import { SecurityShield, ThreatAlert, NetworkPulse } from '@/components/icons';

const metrics = [
  {
    title: "Threats Blocked",
    value: "1,247",
    icon: SecurityShield,
    animationType: 'pulse' as const,
    color: '#3b82f6'
  },
  {
    title: "Active Alerts",
    value: "7",
    icon: ThreatAlert,
    animationType: 'shake' as const,
    color: '#ef4444'
  },
  {
    title: "Network Load",
    value: "45%",
    icon: NetworkPulse,
    animationType: 'pulse' as const,
    color: '#10b981'
  }
];

export function MetricsGrid() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {metrics.map((metric, index) => (
        <div key={index} className="bg-card p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">{metric.title}</span>
            <metric.icon 
              size={20} 
              color={metric.color}
              animate={true}
              animationType={metric.animationType}
            />
          </div>
          <div className="text-2xl font-bold">{metric.value}</div>
        </div>
      ))}
    </div>
  );
}
```

## Performance Considerations

### Animation Control
- **Conditional Animation**: Only animate when necessary (e.g., when component is active)
- **Reduced Motion**: Respect user's motion preferences
- **Performance**: Use `animate={false}` for static states

```typescript
import { useReducedMotion } from 'framer-motion';

function ResponsiveIcon() {
  const shouldReduceMotion = useReducedMotion();
  
  return (
    <SecurityShield 
      animate={!shouldReduceMotion}
      animationType="pulse"
    />
  );
}
```

### Bundle Size Optimization
- Import only the icons you need
- Use tree-shaking to eliminate unused animations
- Consider lazy loading for demo/showcase components

## Customization

### Creating Custom Animations
```typescript
import { AnimatedIcon } from '@/components/icons';

export const CustomIcon: React.FC<AnimatedIconProps> = (props) => (
  <AnimatedIcon 
    animationType="pulse" 
    duration={3}
    delay={1}
    {...props}
  >
    {/* Your custom SVG paths */}
    <path d="M12 2L2 7h10v15h8V7L12 2z"/>
  </AnimatedIcon>
);
```

### Extending Animation Types
Add new animation types to the `animationVariants` object in `AnimatedIcon.tsx`:

```typescript
const animationVariants = {
  // ... existing animations
  custom: {
    scale: [1, 1.5, 1],
    rotate: [0, 180, 0],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};
```

## Showcase & Testing

### Demo Page
Visit the icons demo page to see all available icons and test different configurations:
```typescript
import { IconsDemo } from '@/components/pages/IconsDemo';

// Navigate to /icons-demo or include in your routing
```

### Interactive Showcase
The `AnimatedIconsShowcase` component provides:
- Live preview of all icons
- Interactive controls for animation, size, and color
- Code examples for each icon
- Real-time configuration testing

## Troubleshooting

### Common Issues

**Icons not animating:**
- Check that `animate={true}` is set
- Verify Framer Motion is installed
- Ensure `animationType` is valid

**Performance issues:**
- Reduce the number of simultaneously animating icons
- Use `animate={false}` for inactive states
- Consider using CSS animations for simple effects

**TypeScript errors:**
- Ensure all imports are correctly typed
- Check that `AnimationType` values are valid
- Verify props match the `AnimatedIconProps` interface

### Browser Support
- Modern browsers with SVG and CSS animation support
- Framer Motion requirements: Chrome 60+, Firefox 55+, Safari 12+
- Graceful fallback to static icons on unsupported browsers

## Contributing

To add new animated icons:

1. Create SVG paths in the appropriate icon file
2. Add animation variants if needed
3. Export from the index file
4. Add to the showcase component
5. Update documentation

## License

This animated icons system is part of the SentryTemp Enterprise application and follows the same licensing terms.

