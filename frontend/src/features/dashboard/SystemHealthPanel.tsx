import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Progress } from '../../components/ui/Progress';
import { Activity, Cpu, HardDrive, Network } from 'lucide-react';

interface SystemHealth {
  cpu: number;
  memory: number;
  network: number;
  storage: number;
}

interface SystemHealthPanelProps {
  health: SystemHealth;
  className?: string;
}

/**
 * System health metrics with visual progress bars
 * Fully responsive for mobile, tablet, and desktop
 */
export function SystemHealthPanel({ health, className = '' }: SystemHealthPanelProps) {
  const getHealthColor = (value: number) => {
    if (value >= 90) return 'text-red-500';
    if (value >= 70) return 'text-yellow-500';
    return 'text-primary';
  };

  const metrics = [
    { label: 'CPU Usage', value: health.cpu, icon: Cpu },
    { label: 'Memory', value: health.memory, icon: Activity },
    { label: 'Network', value: health.network, icon: Network },
    { label: 'Storage', value: health.storage, icon: HardDrive },
  ];

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
        <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base">
          <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
          <span>System Health</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="space-y-3 sm:space-y-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const colorClass = getHealthColor(metric.value);

            return (
              <div key={metric.label} className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${colorClass} flex-shrink-0`} />
                    <span className="text-xs sm:text-sm text-foreground">{metric.label}</span>
                  </div>
                  <span className={`text-xs sm:text-sm font-semibold ${colorClass}`}>
                    {metric.value}%
                  </span>
                </div>
                <Progress value={metric.value} className="h-1.5 sm:h-2" />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

