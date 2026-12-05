interface PulsingDotProps {
  color?: 'green' | 'red' | 'yellow' | 'blue' | 'primary';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

/**
 * Animated pulsing dot for status indicators
 * Shows live/active states with smooth pulse animation
 */
export function PulsingDot({
  color = 'primary',
  size = 'md',
  label,
  className = '',
}: PulsingDotProps) {
  const colorClasses = {
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    blue: 'bg-blue-500',
    primary: 'bg-primary',
  };

  const sizeClasses = {
    sm: 'h-2 w-2',
    md: 'h-3 w-3',
    lg: 'h-4 w-4',
  };

  const baseColor = colorClasses[color];
  const dotSize = sizeClasses[size];

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <div className="relative">
        {/* Pulsing ring */}
        <span
          className={`absolute inset-0 ${baseColor} rounded-full opacity-75 animate-ping`}
        />
        {/* Solid dot */}
        <span className={`relative block ${dotSize} ${baseColor} rounded-full`} />
      </div>
      {label && (
        <span className="text-sm text-foreground">{label}</span>
      )}
    </div>
  );
}

