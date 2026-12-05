import React from 'react';
import { Badge } from './Badge';
import { LucideIcon } from 'lucide-react';

/**
 * StatusCard Component
 * Standardized card with color-coded styling for status/risk levels
 * 
 * Usage:
 * <StatusCard
 *   type="success"
 *   icon={CheckCircle}
 *   title="Operation Complete"
 *   description="Task finished successfully"
 *   badge="Completed"
 * />
 */

export type StatusType = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface StatusCardProps {
  type: StatusType;
  icon?: LucideIcon;
  title: string;
  description?: string;
  badge?: string;
  children?: React.ReactNode;
  metadata?: { label: string; value: string }[];
  onClick?: () => void;
  className?: string;
}

const getStatusStyles = (type: StatusType) => {
  const styles = {
    success: {
      bg: 'bg-primary/5 hover:bg-primary/10',
      border: 'border-primary',
      iconBg: 'bg-primary/10 border-primary/30',
      iconColor: 'text-primary',
      badgeBg: 'bg-primary/20 text-primary border-primary/30',
    },
    warning: {
      bg: 'bg-orange-500/5 hover:bg-orange-500/10',
      border: 'border-orange-500',
      iconBg: 'bg-orange-500/10 border-orange-500/30',
      iconColor: 'text-orange-500',
      badgeBg: 'bg-orange-500/20 text-orange-500 border-orange-500/30',
    },
    danger: {
      bg: 'bg-red-500/5 hover:bg-red-500/10',
      border: 'border-red-500',
      iconBg: 'bg-red-500/10 border-red-500/30',
      iconColor: 'text-red-500',
      badgeBg: 'bg-red-500/20 text-red-500 border-red-500/30',
    },
    info: {
      bg: 'bg-blue-500/5 hover:bg-blue-500/10',
      border: 'border-blue-500',
      iconBg: 'bg-blue-500/10 border-blue-500/30',
      iconColor: 'text-blue-500',
      badgeBg: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
    },
    neutral: {
      bg: 'bg-muted/5 hover:bg-muted/10',
      border: 'border-muted',
      iconBg: 'bg-muted/10 border-muted/30',
      iconColor: 'text-muted-foreground',
      badgeBg: 'bg-muted/20 text-muted-foreground border-muted/30',
    },
  };

  return styles[type];
};

export function StatusCard({
  type,
  icon: Icon,
  title,
  description,
  badge,
  children,
  metadata,
  onClick,
  className = '',
}: StatusCardProps) {
  const styles = getStatusStyles(type);

  return (
    <div
      className={`relative p-4 rounded-lg ${styles.bg} border-l-4 ${styles.border} transition-all duration-200 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        {Icon && (
          <div className={`p-2 rounded-lg ${styles.iconBg} border flex-shrink-0`}>
            <Icon size={16} className={styles.iconColor} />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 flex flex-col gap-3">
          {/* Title and Badge */}
          <div className="flex items-center justify-between gap-2">
            <div className="font-semibold text-base text-foreground">{title}</div>
            {badge && (
              <Badge className={`${styles.badgeBg} text-xs font-medium`}>
                {badge}
              </Badge>
            )}
          </div>

          {/* Description */}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}

          {/* Metadata */}
          {metadata && metadata.length > 0 && (
            <div className="space-y-1.5">
              {metadata.map((item, index) => (
                <div key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                  <span className="text-xs text-muted-foreground/60">{item.label}:</span>
                  <span>{item.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Custom Children */}
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Example Usage:
 * 
 * import { StatusCard } from './ui/StatusCard';
 * import { Shield, CheckCircle, AlertTriangle } from 'lucide-react';
 * 
 * // Success Card
 * <StatusCard
 *   type="success"
 *   icon={Shield}
 *   title="Malware Blocked"
 *   badge="Resolved"
 *   metadata={[
 *     { label: 'Time', value: '2024-09-28 13:45:22' },
 *     { label: 'Type', value: 'Auto-response' }
 *   ]}
 * />
 * 
 * // Warning Card
 * <StatusCard
 *   type="warning"
 *   icon={AlertTriangle}
 *   title="Investigation In Progress"
 *   description="Analyzing suspicious activity"
 *   badge="In Progress"
 * />
 * 
 * // Danger Card
 * <StatusCard
 *   type="danger"
 *   icon={AlertTriangle}
 *   title="Critical Threat Detected"
 *   badge="High Priority"
 * />
 */

