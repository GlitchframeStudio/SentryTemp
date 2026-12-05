import { Card, CardContent } from '../../components/ui/Card';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { HardDrive, Shield, AlertTriangle, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';

interface AssetStat {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down';
  status: 'good' | 'warning' | 'alert';
  suffix?: string;
}

interface AssetStatsGridProps {
  stats: AssetStat[];
  className?: string;
}

/**
 * Asset statistics grid with animated values
 * Fully responsive for mobile, tablet, and desktop
 */
export function AssetStatsGrid({ stats, className = '' }: AssetStatsGridProps) {
  const icons = [HardDrive, Shield, AlertTriangle, CheckCircle];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-primary';
      case 'warning': return 'text-yellow-500';
      case 'alert': return 'text-red-500';
      default: return 'text-foreground';
    }
  };

  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 ${className}`}>
      {stats.map((stat, index) => {
        const Icon = icons[index % icons.length] as React.ElementType;
        const statusColor = getStatusColor(stat.status);

        return (
          <Card
            key={index}
            className="glass-card hover:scale-[1.02] transition-all duration-300"
          >
            <CardContent className="p-2.5 sm:p-3 md:p-4">
              {/* Icon & Change */}
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <div className={`p-1.5 sm:p-2 rounded-lg ${statusColor} bg-opacity-10`}>
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${statusColor}`} />
                </div>
                <div className={`flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs font-medium ${stat.trend === 'up' ? 'text-primary' : 'text-muted-foreground'}`}>
                  {stat.trend === 'up' ? (
                    <TrendingUp className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  ) : (
                    <TrendingDown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  )}
                  <span>{Math.abs(stat.change)}</span>
                </div>
              </div>

              {/* Value */}
              <div className="mb-0.5 sm:mb-1">
                <AnimatedCounter
                  value={stat.value}
                  className="text-base sm:text-lg md:text-2xl font-bold text-foreground"
                  suffix={stat.suffix || ''}

                />
              </div>

              {/* Label */}
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{stat.label}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

