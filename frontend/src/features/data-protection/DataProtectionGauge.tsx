import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { CircularProgress } from '../../components/ui/CircularProgress';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { Shield, AlertTriangle, CheckCircle, FileText } from 'lucide-react';
import { DataLock } from '@/components/icons';

interface DataProtectionGaugeProps {
  protectionScore: number;
  filesMonitored: number;
  violationsBlocked: number;
  policiesActive: number;
  className?: string;
}

/**
 * Hero component showing overall data protection status
 */
export function DataProtectionGauge({
  protectionScore, filesMonitored, violationsBlocked, policiesActive, className = '',
}: DataProtectionGaugeProps) {
  const getProtectionLevel = (score: number) => {
    if (score >= 90) return { level: 'Excellent', color: 'text-primary', icon: CheckCircle };
    if (score >= 75) return { level: 'Good', color: 'text-blue-500', icon: Shield };
    if (score >= 60) return { level: 'Fair', color: 'text-yellow-500', icon: AlertTriangle };
    return { level: 'At Risk', color: 'text-red-500', icon: AlertTriangle };
  };

  const protection = getProtectionLevel(protectionScore);
  const ProtectionIcon = protection.icon;

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-4 pt-6 px-6">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <DataLock size={20} className="text-primary flex-shrink-0" />
            <span className="text-lg font-semibold tracking-wide">Data Protection Status</span>
          </div>
          <div className={`flex items-center gap-2 ${protection.color} bg-black/40 px-3 py-1 rounded-full border border-white/10`}>
            <ProtectionIcon className="h-5 w-5" />
            <span className="text-sm font-bold uppercase tracking-wider">{protection.level}</span>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="px-6 pb-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Large Protection Gauge */}
          <div className="flex-shrink-0 relative mx-auto md:mx-0">
            {/* Glow effect */}
            <div className={`absolute inset-0 bg-current opacity-20 blur-2xl rounded-full transform scale-75 ${protection.color.replace('text-', 'bg-')}`} />

            <CircularProgress
              value={protectionScore}
              size={130}
              strokeWidth={10}
              showValue={true}
              label="Protection Score"
              valueClassName="text-3xl font-bold font-orbitron"
            />
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mt-4 lg:mt-0">
            {/* Monitored Files */}
            <div className="bg-black/20 p-3 rounded-xl border border-white/5 backdrop-blur-sm flex flex-col justify-center min-w-[100px]">
              <div className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider mb-1 truncate flex items-center gap-1">
                <FileText size={10} /> Monitored Files
              </div>
              <div className="text-lg sm:text-xl font-bold text-white font-mono leading-none truncate">
                <AnimatedCounter value={filesMonitored} />
              </div>
            </div>

            {/* Threats Blocked */}
            <div className="bg-black/20 p-3 rounded-xl border border-white/5 backdrop-blur-sm flex flex-col justify-center min-w-[100px]">
              <div className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider mb-1 truncate flex items-center gap-1">
                <Shield size={10} /> Threats Blocked
              </div>
              <div className="text-lg sm:text-xl font-bold text-emerald-400 font-mono leading-none truncate">
                <AnimatedCounter value={violationsBlocked} />
              </div>
            </div>

            {/* Active Policies */}
            <div className="bg-black/20 p-3 rounded-xl border border-white/5 backdrop-blur-sm flex flex-col justify-center min-w-[100px]">
              <div className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider mb-1 truncate flex items-center gap-1">
                <CheckCircle size={10} /> Active Policies
              </div>
              <div className="text-lg sm:text-xl font-bold text-blue-400 font-mono leading-none truncate">
                <AnimatedCounter value={policiesActive} />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

