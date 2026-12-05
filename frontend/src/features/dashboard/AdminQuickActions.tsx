import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import {
  PlayCircle,
  PauseCircle,
  RefreshCw,
  Settings
} from 'lucide-react';

interface AdminQuickActionsProps {
  onRestartService?: () => void;
  onQuickScan?: () => void;
  onStartScan?: () => void;
  onPauseMonitoring?: () => void;
  onRefreshData?: () => void;
  onOpenSettings?: () => void;
  className?: string;
  minimal?: boolean;
}

/**
 * Quick access admin controls for immediate actions
 * Fully responsive for mobile, tablet, and desktop
 */
export function AdminQuickActions({
  onRestartService,
  onQuickScan,
  onStartScan,
  onPauseMonitoring,
  onRefreshData,
  onOpenSettings,
  className = '',
  minimal = false,
}: AdminQuickActionsProps) {
  const actions = [
    { label: 'Restart', fullLabel: 'Restart Service', icon: RefreshCw, onClick: onRestartService, variant: 'destructive' as const, description: 'Reboot local backend' },
    { label: 'Quick Scan', fullLabel: 'Quick Scan', icon: PlayCircle, onClick: onQuickScan, variant: 'default' as const, description: 'Scan active memory' },
    { label: 'Deep Scan', fullLabel: 'Start Full Scan', icon: PlayCircle, onClick: onStartScan, variant: 'outline' as const, description: 'Deep system scan' },
    { label: 'Pause', fullLabel: 'Pause Monitoring', icon: PauseCircle, onClick: onPauseMonitoring, variant: 'outline' as const, description: 'Temporary pause' },
    { label: 'Refresh', fullLabel: 'Refresh Data', icon: RefreshCw, onClick: onRefreshData, variant: 'outline' as const, description: 'Update metrics' },
    { label: 'Settings', fullLabel: 'Settings', icon: Settings, onClick: onOpenSettings, variant: 'outline' as const, description: 'Configure system' },
  ];

  if (minimal) {
    return (
      <div className={`flex items-center gap-1 sm:gap-2 ${className}`}>
        {actions.slice(0, 4).map((action) => { // Show fewer actions in minimal header
          const Icon = action.icon;
          return (
            <Button
              key={action.label}
              variant={action.variant === 'destructive' ? 'destructive' : 'ghost'}
              size="sm"
              onClick={action.onClick}
              className="h-8 w-8 p-0 sm:w-auto sm:px-2"
              title={action.fullLabel}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">{action.label}</span>
            </Button>
          );
        })}
      </div>
    );
  }

  return (
    <Card className={`bg-gradient-to-br from-card/60 to-card/30 backdrop-blur-xl border-primary/20 ${className}`}>
      <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
        <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base">
          <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
          <span>Quick System Actions</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-2 sm:gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.label}
                variant={action.variant}
                onClick={action.onClick}
                className="flex flex-col items-center gap-1 sm:gap-2 h-auto py-2 sm:py-3 px-1.5 sm:px-2"
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                <div className="text-center">
                  <span className="text-[10px] sm:text-xs font-medium block truncate">
                    <span className="sm:hidden">{action.label}</span>
                    <span className="hidden sm:inline">{action.fullLabel}</span>
                  </span>
                  <span className="text-[9px] sm:text-xs text-muted-foreground hidden md:block">{action.description}</span>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

