import { useState } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { MapPin, Clock, Server, Ban, Bot, ChevronDown, ChevronUp, Terminal, Activity } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface Threat {
  id: string;
  type: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  source: string;
  location?: string;
  firstSeen: string;
  lastActivity: string;
  affectedSystems: number;
  description: string;
  status: string;
}

interface ActiveThreatCardProps {
  threat: Threat;
  onBlock?: (id: string) => void;
  onInvestigate?: (id: string) => void;
  onResolve?: (id: string) => void;
  className?: string;
}

export function ActiveThreatCard({
  threat, onBlock, onInvestigate, onResolve, className = '',
}: ActiveThreatCardProps) {
  const [showAiAnalysis, setShowAiAnalysis] = useState(false);

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'Critical': return { border: 'border-red-500/40', text: 'text-red-500', bg: 'bg-red-500/10' };
      case 'High': return { border: 'border-orange-500/40', text: 'text-orange-500', bg: 'bg-orange-500/10' };
      case 'Medium': return { border: 'border-yellow-500/40', text: 'text-yellow-500', bg: 'bg-yellow-500/10' };
      default: return { border: 'border-emerald-500/40', text: 'text-emerald-500', bg: 'bg-emerald-500/10' };
    }
  };

  const style = getSeverityStyles(threat.severity);

  // Safe date formatter - handles both ISO strings and formatted strings
  const formatTimestamp = (ts: string | undefined) => {
    if (!ts) return 'N/A';
    try {
      return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return ts.split(' ').pop() || ts;
    }
  };

  const shadowColor = threat.severity === 'Critical' ? 'hover:shadow-red-500/10'
    : threat.severity === 'High' ? 'hover:shadow-orange-500/10'
    : threat.severity === 'Medium' ? 'hover:shadow-yellow-500/10'
    : 'hover:shadow-emerald-500/10';

  return (
    <Card className={`glass-card ${style.border} group relative overflow-hidden transition-all duration-300 hover:shadow-lg ${shadowColor} ${className} flex flex-col h-full`}>

      {/* Top Accent Line */}
      <div className={`absolute top-0 left-0 w-full h-[3px] ${style.bg.replace('/10', '/70')}`} />

      <CardContent className="p-5 flex flex-col flex-1">
        {/* --- HEADER --- */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className={`font-mono text-[10px] rounded-sm px-1.5 py-0.5 border ${style.border} ${style.text}`}>
                {threat.id}
              </Badge>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/40 border border-white/5">
                <div className={`w-1.5 h-1.5 rounded-full ${style.bg.replace('/10', '/80')} animate-pulse`} />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">LIVE</span>
              </div>
            </div>
            <h3 className="text-lg font-bold text-foreground leading-tight tracking-tight">{threat.type}</h3>
          </div>

          {/* Severity Badge */}
          <div className={`px-3 py-1 rounded text-xs font-mono font-bold uppercase tracking-wider border ${style.border} ${style.bg} ${style.text}`}>
            {threat.severity}
          </div>
        </div>

        {/* --- DESCRIPTION --- */}
        <p className="text-xs text-muted-foreground/80 mb-5 leading-relaxed bg-black/20 p-3 rounded border border-white/5">
          {threat.description}
        </p>

        {/* --- METRICS GRID --- */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Source */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              <Server size={10} />
              <span>Source Origin</span>
            </div>
            <div className="font-mono text-xs text-foreground bg-white/5 px-2 py-1.5 rounded border border-white/5 truncate">
              {threat.source}
            </div>
          </div>

          {/* Location */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              <MapPin size={10} />
              <span>Geo-Location</span>
            </div>
            <div className="font-mono text-xs text-foreground bg-white/5 px-2 py-1.5 rounded border border-white/5 truncate">
              {threat.location || 'Unknown'}
            </div>
          </div>

          {/* Time */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              <Clock size={10} />
              <span>Last Activity</span>
            </div>
            <div className="font-mono text-xs text-foreground bg-white/5 px-2 py-1.5 rounded border border-white/5 truncate">
              {formatTimestamp(threat.lastActivity)}
            </div>
          </div>

          {/* Systems */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              <Terminal size={10} />
              <span>Impact Scope</span>
            </div>
            <div className="font-mono text-xs text-foreground bg-white/5 px-2 py-1.5 rounded border border-white/5 truncate">
              {threat.affectedSystems} Systems
            </div>
          </div>
        </div>

        {/* --- SPACER (Pushes content down) --- */}
        <div className="flex-1"></div>

        {/* --- AI ANALYSIS TOGGLE --- */}
        <div className="mb-4 mt-auto">
          <button
            onClick={() => setShowAiAnalysis(!showAiAnalysis)}
            className="group flex items-center justify-between gap-2 text-xs font-medium text-purple-400 hover:text-purple-300 transition-all w-full p-2.5 rounded bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/20 active:scale-[0.99]"
          >
            <div className="flex items-center gap-2">
              <Bot size={14} className="group-hover:animate-bounce" />
              <span>AI Threat Analysis</span>
            </div>
            {showAiAnalysis ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          <AnimatePresence>
            {showAiAnalysis && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-2 p-3 rounded bg-purple-500/5 border border-purple-500/10 text-xs text-muted-foreground font-mono leading-relaxed">
                  <p className="mb-2"><span className="text-purple-400 font-bold">Log [AX-99]:</span> Pattern matches APT-29 signature (98% confidence).</p>
                  <div className="flex items-center gap-2 text-purple-300">
                    <Activity size={10} />
                    <span>Action Recommneded: Immediate Isolation</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* --- ACTIONS --- */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onBlock?.(threat.id)}
            className="w-full text-xs h-8 font-bold tracking-wide uppercase shadow-lg shadow-red-500/20"
          >
            <Ban size={12} className="mr-1.5" /> Block
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onInvestigate?.(threat.id)}
            className="w-full text-xs h-8 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20 font-bold tracking-wide uppercase"
          >
            Audit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onResolve?.(threat.id)}
            className="w-full text-xs h-8 font-bold tracking-wide uppercase hover:bg-white/5 border-white/10"
          >
            Done
          </Button>
        </div>

      </CardContent>
    </Card>
  );
}

