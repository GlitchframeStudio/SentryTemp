import fullLogoUrl from '../../assets/logos/sentrytemp-full.svg';
import symbolLogoUrl from '../../assets/logos/sentrytemp-symbol.svg';

interface SentryTempLogoProps {
  variant?: 'full' | 'symbol';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const SentryTempLogo: React.FC<SentryTempLogoProps> = ({
  variant = 'full',
  size = 'md',
  className = ''
}) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'h-12';
      case 'md': return 'h-16';
      case 'lg': return 'h-24';
      case 'xl': return 'h-32';
      default: return 'h-16';
    }
  };

  const getWidthClasses = () => {
    if (variant === 'symbol') {
      // Square aspect ratio for symbol
      switch (size) {
        case 'sm': return 'w-12';
        case 'md': return 'w-16';
        case 'lg': return 'w-24';
        case 'xl': return 'w-32';
        default: return 'w-16';
      }
    }
    // Auto width for full logo to maintain aspect ratio
    return 'w-auto';
  };

  if (variant === 'symbol') {
    return (
      <img
        src={symbolLogoUrl}
        alt="SentryTemp"
        className={`${getSizeClasses()} ${getWidthClasses()} object-contain transition-all duration-300 hover:scale-105 drop-shadow-lg ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <img
      src={fullLogoUrl}
      alt="SentryTemp Security Platform"
      className={`${getSizeClasses()} ${getWidthClasses()} object-contain transition-all duration-300 hover:scale-[1.02] drop-shadow-lg ${className}`}
      loading="lazy"
    />
  );
};

