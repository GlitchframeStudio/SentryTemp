import { motion } from 'framer-motion';
import { Card, CardContent } from '../../components/ui/Card';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { Activity, Wifi, Shield, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';

interface NetworkStat {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down';
  status: 'good' | 'warning' | 'alert';
}

interface NetworkStatsGridProps {
  stats: NetworkStat[];
  className?: string;
}

export function NetworkStatsGrid({ stats, className = '' }: NetworkStatsGridProps) {
  const icons = [Activity, Wifi, Shield, CheckCircle];

  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 ${className}`}>
      {stats.map((stat, index) => {
        const Icon = icons[index % icons.length] as React.ElementType;
        const isUp = stat.trend === 'up';
        const colorClass = stat.status === 'warning' ? 'text-amber-400'
          : stat.status === 'alert' ? 'text-rose-400'
            : 'text-emerald-400';

        // Extract numeric part for animation (Safe string conversion)
        const strValue = String(stat.value || '');
        const numericValue = parseFloat(strValue.replace(/[^0-9.]/g, ''));
        const suffix = strValue.replace(/[0-9.]/g, '');

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="glass-card hover:bg-white/5 transition-all duration-300 border-white/5 group">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-lg bg-opacity-10 ${colorClass.replace('text-', 'bg-')}`}>
                    <Icon className={`h-5 w-5 ${colorClass}`} />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-white/5 ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    <span>{Math.abs(stat.change)}%</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground/90">
                    {!isNaN(numericValue) ? (
                      <AnimatedCounter value={numericValue} suffix={suffix} decimals={numericValue % 1 !== 0 ? 1 : 0} />
                    ) : (
                      stat.value
                    )}
                  </h3>
                  <p className="text-sm font-medium text-muted-foreground/80">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

