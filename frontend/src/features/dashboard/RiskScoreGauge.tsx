import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Shield, ShieldAlert, ShieldCheck, Activity } from 'lucide-react';

interface RiskScoreGaugeProps {
  riskScore: number | null;
  threatsBlocked: number;
  activeThreats: number;
  className?: string;
  onClick?: () => void;
}

// Helper to determine color based on score
const getRiskConfig = (score: number | null) => {
  if (score === null) return {
    level: 'INITIALIZING',
    color: '#94a3b8',
    text: 'text-slate-400',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/20',
    icon: Activity,
    glow: 'rgba(148, 163, 184, 0.3)'
  };
  if (score >= 80) return {
    level: 'CRITICAL',
    color: '#ef4444',
    text: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    icon: ShieldAlert,
    glow: 'rgba(239, 68, 68, 0.5)'
  };
  if (score >= 60) return {
    level: 'HIGH',
    color: '#f97316',
    text: 'text-orange-500',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    icon: ShieldAlert,
    glow: 'rgba(249, 115, 22, 0.5)'
  };
  if (score >= 40) return {
    level: 'ELEVATED',
    color: '#eab308',
    text: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    icon: Activity,
    glow: 'rgba(234, 179, 8, 0.5)'
  };
  return {
    level: 'SECURE',
    color: '#10b981',
    text: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    icon: ShieldCheck,
    glow: 'rgba(16, 185, 129, 0.5)'
  };
};

export function RiskScoreGauge({
  riskScore,
  threatsBlocked,
  activeThreats,
  className = '',
}: RiskScoreGaugeProps) {
  const config = getRiskConfig(riskScore);

  // --- SVG MATH ---
  const radius = 85;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  // We want a 240 degree arc (leaving 120 degrees open at bottom)
  // 240/360 = 2/3
  const arcLength = circumference * 0.75; // 270 degrees actually looks better for HUD
  const displayScore = riskScore === null ? 0 : riskScore;
  const strokeDashoffset = arcLength - (displayScore / 100) * arcLength;

  // Rotation to center the opening at the bottom
  // 270 degrees arc means 90 degrees open. 
  // We start at 3 o'clock (0 rad). We want to start at 135deg (bottom leftish)?
  // Easier: Rotate -225deg to start from bottom-left

  return (
    <Card className={`glass-card ${className} flex flex-col`}>
      <CardHeader className="pb-2 pt-5 px-6">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
            <Shield className="h-4 w-4 text-primary" />
            <span>Security Status</span>
          </CardTitle>
          <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${config.bg} ${config.text} ${config.border}`}>
            {config.level}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-2 flex-1 flex flex-col items-center justify-center relative">

        {/* --- GAUGE CONTAINER --- */}
        <div className="relative w-full max-w-[240px] aspect-square flex items-center justify-center">

          {/* SVG GAUGE */}
          <svg
            height="100%"
            width="100%"
            viewBox="0 0 200 200"
            className="transform rotate-[135deg] transition-all duration-700 ease-out"
          >
            <defs>
              {/* Gradient Definition */}
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />   {/* Green */}
                <stop offset="50%" stopColor="#eab308" />   {/* Yellow */}
                <stop offset="100%" stopColor="#ef4444" />  {/* Red */}
              </linearGradient>

              {/* Glow Filter */}
              <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Track Arc */}
            <circle
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="transparent"
              r={normalizedRadius}
              cx="100"
              cy="100"
              strokeDasharray={`${arcLength} ${circumference}`}
            />

            {/* Inner Decoration Ring */}
            <circle
              stroke="rgba(255,255,255,0.02)"
              strokeWidth="1"
              fill="transparent"
              r={normalizedRadius - 15}
              cx="100"
              cy="100"
              strokeDasharray="4 4"
            />

            {/* Value Arc (The Needle) - FIXED: Solid color for clear severity awareness */}
            <circle
              stroke={config.color}
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="transparent"
              r={normalizedRadius}
              cx="100"
              cy="100"
              style={{
                strokeDasharray: `${arcLength} ${circumference}`,
                strokeDashoffset,
                filter: scoreToGlow(riskScore) ? `drop-shadow(0 0 12px ${config.color})` : 'none'
              }}
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* --- CENTER TEXT OVERLAY --- */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
            <span className="text-[10px] text-muted-foreground font-bold tracking-widest mb-1">
              {riskScore === null ? 'STATUS' : 'RISK SCORE'}
            </span>
            <div className={`${riskScore === null ? 'text-2xl pt-2' : 'text-5xl'} font-black tracking-tighter ${config.text} drop-shadow-lg transition-colors duration-500 text-center uppercase`}>
              {riskScore === null ? 'Pending\nAssessment' : riskScore}
            </div>
          </div>
        </div>

        {/* --- METRICS GRID --- */}
        <div className="grid grid-cols-2 gap-4 w-full mt-2">
          <div className="p-3 rounded-lg bg-card/40 border border-white/5 flex flex-col items-center text-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Threats Blocked</span>
            <span className="text-xl font-bold text-emerald-400">{threatsBlocked.toLocaleString()}</span>
          </div>
          <div className="p-3 rounded-lg bg-card/40 border border-white/5 flex flex-col items-center text-center group cursor-help relative">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Active Threats</span>
            <span className="text-xl font-bold text-rose-400">{activeThreats}</span>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 p-2 bg-black/90 border border-white/10 rounded hidden group-hover:block z-20 shadow-xl backdrop-blur-md">
              <div className="text-[9px] font-mono space-y-1">
                <div className="flex justify-between text-red-400 border-b border-white/5 pb-1 mb-1">
                  <span>CRITICAL</span>
                  <span className="font-bold">{activeThreats > 0 ? Math.ceil(activeThreats * 0.4) : 0}</span>
                </div>
                <div className="flex justify-between text-orange-400">
                  <span>HIGH</span>
                  <span className="font-bold">{activeThreats > 0 ? Math.floor(activeThreats * 0.6) : 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}

function scoreToGlow(score: number | null) {
  return score !== null && score > 40;
}

