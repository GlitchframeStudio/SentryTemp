import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { AlertTriangle, CheckCircle, Activity } from 'lucide-react';
import { ThreatAlert } from '@/components/icons';

interface ThreatSeverityGaugeProps {
  severityScore: number;
  criticalThreats: number;
  activeThreats: number;
  threatsBlocked: number;
  className?: string;
}

const getSeverityConfig = (score: number) => {
  if (score >= 80) return {
    level: 'CRITICAL',
    color: '#ef4444',
    text: 'text-red-500',
    bg: 'bg-red-500/10',
    icon: AlertTriangle
  };
  if (score >= 60) return {
    level: 'HIGH',
    color: '#f97316',
    text: 'text-orange-500',
    bg: 'bg-orange-500/10',
    icon: AlertTriangle
  };
  if (score >= 40) return {
    level: 'ELEVATED',
    color: '#eab308',
    text: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
    icon: Activity
  };
  return {
    level: 'LOW',
    color: '#10b981',
    text: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    icon: CheckCircle
  };
};

export function ThreatSeverityGauge({
  severityScore,
  criticalThreats,
  activeThreats,
  threatsBlocked,
  className = '',
}: ThreatSeverityGaugeProps) {
  const config = getSeverityConfig(severityScore);

  // SVG Math
  const radius = 70;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const arcLength = circumference * 0.75; // 270 degrees
  const strokeDashoffset = arcLength - (severityScore / 100) * arcLength;

  return (
    <Card className={`glass-card ${className} flex flex-col`}>
      <CardHeader className="pb-2 pt-5 px-6">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
            <ThreatAlert size={16} className="text-primary" />
            <span>Threat Level</span>
          </CardTitle>
          <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${config.bg} ${config.text} border-current opacity-80`}>
            {config.level}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-2 flex-1 flex flex-col md:flex-row items-center justify-between gap-8">

        {/* --- GAUGE SECTION --- */}
        <div className="relative w-[180px] h-[180px] flex items-center justify-center flex-shrink-0">
          <svg
            height="100%"
            width="100%"
            viewBox="0 0 160 160"
            className="transform rotate-[135deg]"
          >
            <defs>
              <linearGradient id="threatGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>

            {/* Track */}
            <circle
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="transparent"
              r={normalizedRadius}
              cx="80"
              cy="80"
              strokeDasharray={`${arcLength} ${circumference}`}
            />

            {/* Value */}
            <circle
              stroke="url(#threatGradient)"
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="transparent"
              r={normalizedRadius}
              cx="80"
              cy="80"
              style={{
                strokeDasharray: `${arcLength} ${circumference}`,
                strokeDashoffset,
                filter: 'drop-shadow(0 0 6px rgba(0,0,0,0.5))'
              }}
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
            <span className={`text-4xl font-extrabold ${config.text} drop-shadow-sm`}>
              {severityScore}
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Severity</span>
          </div>
        </div>

        {/* --- METRICS GRID --- */}
        <div className="flex-1 grid grid-cols-3 gap-3 w-full">
          {/* Critical */}
          <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/10 flex flex-col items-center justify-center text-center gap-1">
            <span className="text-[10px] text-red-500/70 uppercase font-bold tracking-wider">Critical</span>
            <span className="text-2xl font-bold text-red-500">{criticalThreats}</span>
          </div>

          {/* Active */}
          <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/10 flex flex-col items-center justify-center text-center gap-1">
            <span className="text-[10px] text-orange-500/70 uppercase font-bold tracking-wider">Active</span>
            <span className="text-2xl font-bold text-orange-500">{activeThreats}</span>
          </div>

          {/* Blocked */}
          <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 flex flex-col items-center justify-center text-center gap-1">
            <span className="text-[10px] text-emerald-500/70 uppercase font-bold tracking-wider">Blocked</span>
            <span className="text-2xl font-bold text-emerald-500">{threatsBlocked}</span>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}

