import React from 'react';
import { cn } from '../ui/utils';

export type AnimationType = 'none' | 'pulse' | 'spin' | 'bounce' | 'shake' | 'swing' | 'fade' | 'scale';

export interface StaticGreenIconProps {
  size?: number | string;
  className?: string;
  strokeWidth?: number;
  color?: string;
  children?: React.ReactNode;
}

// Base props type for all icon components (without children)
export interface BaseIconProps extends Omit<StaticGreenIconProps, 'children'> {}

export const StaticGreenIcon: React.FC<StaticGreenIconProps> = ({
  size = 24,
  className,
  strokeWidth = 2,
  color = '#10b981',
  children,
}) => {
  const iconSize = typeof size === 'number' ? `${size}px` : size;
  
  // Force no animations for static icons
  const getAnimationClass = () => {
    return ''; // Always return empty string to ensure no animations
  };
  
  return (
    <div
      className={cn("inline-flex items-center justify-center", getAnimationClass(), className)}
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

