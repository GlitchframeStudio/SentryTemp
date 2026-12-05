import React from 'react';
import { cn } from '../ui/utils';

export interface StaticIconProps {
  size?: number | string;
  className?: string;
  strokeWidth?: number;
  color?: string;
  children?: React.ReactNode;
}

// Base props type for all icon components (without children)
export interface BaseStaticIconProps extends Omit<StaticIconProps, 'children'> {}

export const StaticIcon: React.FC<StaticIconProps> = ({
  size = 24,
  className,
  strokeWidth = 2,
  color = '#10b981',
  children,
}) => {
  const iconSize = typeof size === 'number' ? `${size}px` : size;
  
  return (
    <div
      className={cn("inline-flex items-center justify-center", className)}
      style={{ width: iconSize, height: iconSize }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </div>
  );
};

