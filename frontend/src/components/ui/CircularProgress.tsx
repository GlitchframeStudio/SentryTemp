import { useEffect, useState } from 'react';

interface CircularProgressProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  showValue?: boolean;
  label?: string;
  className?: string;
  valueClassName?: string;
  labelClassName?: string;
}

/**
 * Modern circular progress ring with smooth animations
 * Perfect for risk scores, completion percentages, and health metrics
 */
export function CircularProgress({
  value,
  size = 120,
  strokeWidth = 8,
  showValue = true,
  label,
  className = '',
  valueClassName = '',
  labelClassName = '',
}: CircularProgressProps) {
  const [animatedValue, setAnimatedValue] = useState(0);

  // Smooth animation on mount/value change
  useEffect(() => {
    const timeout = setTimeout(() => {
      setAnimatedValue(value);
    }, 100);
    return () => clearTimeout(timeout);
  }, [value]);

  // Calculate circle dimensions
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedValue / 100) * circumference;

  // Dynamic color based on value
  const getColor = () => {
    if (value >= 80) return 'text-red-500';
    if (value >= 60) return 'text-orange-500';
    if (value >= 40) return 'text-yellow-500';
    return 'text-primary';
  };

  const colorClass = getColor();

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/20"
        />

        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${colorClass} transition-all duration-1000 ease-out`}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
        {showValue && (
          <span className={`text-2xl font-bold ${colorClass} ${valueClassName}`}>
            {Math.round(animatedValue)}
          </span>
        )}
        {label && (
          <span className={`text-xs text-muted-foreground mt-1 text-center px-2 ${labelClassName}`}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

