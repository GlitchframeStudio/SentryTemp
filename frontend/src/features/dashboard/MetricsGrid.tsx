import { Card, CardContent } from '../../components/ui/Card';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface Metric {
  title: string;
  value: number;
  change: number;
  trend: 'up' | 'down';
  icon: React.ReactNode;
  color: string;
  suffix?: string;
  prefix?: string;
  onClick?: () => void;
}

interface MetricsGridProps {
  metrics: Metric[];
  className?: string;
  onMetricClick?: (index: number) => void;
}

/**
 * Grid of key security metrics with animated counters
 * Fully responsive for mobile, tablet, and desktop
 */
export function MetricsGrid({ metrics, className = '', onMetricClick }: MetricsGridProps) {
  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 ${className}`}>
      {metrics.map((metric, index) => (
        <Card
          key={index}
          className={`glass-card hover:scale-[1.02] transition-all duration-300 ${metric.onClick || onMetricClick ? 'cursor-pointer hover:border-primary/40' : ''}`}
          onClick={() => metric.onClick?.() || onMetricClick?.(index)}
        >
          <CardContent className="p-2.5 sm:p-3 md:p-4">
            {/* Icon & Title */}
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className={`p-1.5 sm:p-2 rounded-lg ${metric.color} bg-opacity-10`}>
                {metric.icon}
              </div>
              <div
                className={`flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs font-medium ${metric.trend === 'up' ? 'text-primary' : 'text-muted-foreground'
                  }`}
              >
                {metric.trend === 'up' ? (
                  <TrendingUp className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                ) : (
                  <TrendingDown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                )}
                <span>{Math.abs(metric.change)}%</span>
              </div>
            </div>

            {/* Value */}
            <div className="mb-0.5 sm:mb-1">
              <AnimatedCounter
                value={metric.value}
                className="text-lg sm:text-xl md:text-2xl font-bold text-foreground"
                prefix={metric.prefix || ''}
                suffix={metric.suffix || ''}

              />
            </div>

            {/* Label */}
            <p className="text-xs text-muted-foreground line-clamp-2 md:truncate">{metric.title}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

