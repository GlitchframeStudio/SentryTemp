import { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ScrollArea } from '../../components/ui/ScrollArea';
import { motion, AnimatePresence } from 'framer-motion';

import {
  ShieldAlert,
  Globe,
  Mail,
  FileWarning,
  Cpu,
  Wifi,
  AlertTriangle,
  Bot,
  Activity
} from 'lucide-react';

export interface Threat {
  id: number;
  type: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  source: string;
  time: string;
  status: string;
  location?: string;
}

interface ThreatFeedProps {
  threats: Threat[];
  className?: string;
  onThreatClick?: (threat: Threat) => void;
}

export function ThreatFeed({ threats, className = '', onThreatClick }: ThreatFeedProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  const getThreatIcon = (type: string) => {
    const lower = (type ?? '').toLowerCase();
    if (lower.includes('malware')) return <FileWarning className="w-4 h-4" />;
    if (lower.includes('phishing')) return <Mail className="w-4 h-4" />;
    if (lower.includes('ddos')) return <Globe className="w-4 h-4" />;
    if (lower.includes('brute')) return <Cpu className="w-4 h-4" />;
    if (lower.includes('injection')) return <Wifi className="w-4 h-4" />;
    return <AlertTriangle className="w-4 h-4" />;
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'Critical': return { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
      case 'High': return { color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
      case 'Medium': return { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' };
      default: return { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
    }
  };

  return (
    <Card className={`glass-card ${className} flex flex-col relative overflow-hidden`}>
      {/* Decorative Scan Line */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-scan-line opacity-50"></div>

      <CardHeader className="pb-2 pt-5 px-6 shrink-0 z-10">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4 text-primary" />
            <span>Live Threat Feed</span>
          </CardTitle>
          <div className="flex items-center gap-1.5 animate-pulse">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
            <span className="text-[10px] font-bold text-red-500 font-mono">LIVE</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-3 pb-3 pt-0 flex-1 min-h-0 relative">
        <ScrollArea className="h-full pr-3" viewportRef={viewportRef}>
          <div className="space-y-2 pt-2 pb-2">
            {threats.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-10 opacity-50 grayscale">
                <ShieldAlert className="h-10 w-10 mb-2" />
                <span className="text-xs font-mono uppercase">NO ACTIVE THREATS</span>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {threats.map((threat) => {
                  const styles = getSeverityStyles(threat.severity);
                  return (
                    <motion.div
                      key={threat.id}
                      initial={{ opacity: 0, x: -20, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: 'auto' }}
                      exit={{ opacity: 0, x: 20, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`relative p-3 rounded border ${styles.bg} ${styles.border} group transition-colors ${onThreatClick ? 'cursor-pointer hover:bg-card/80' : ''}`}
                      onClick={() => onThreatClick?.(threat)}
                    >
                      {/* Left Border Accent */}
                      <div className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-l ${styles.color.replace('text', 'bg')}`}></div>

                      <div className="flex items-start justify-between gap-3 pl-2">
                        {/* ICON & TYPE */}
                        <div className="flex items-start gap-3 flex-1 overflow-hidden">
                          <div className={`mt-0.5 p-1.5 rounded bg-black/40 border border-white/5 ${styles.color}`}>
                            {getThreatIcon(threat.type)}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-bold text-foreground truncate flex items-center gap-2">
                              {threat.type}
                              {(threat.severity === 'Critical' || threat.severity === 'High') && (
                                <Badge variant="outline" className="h-4 px-1 text-[9px] gap-1 border-purple-500/50 text-purple-400 bg-purple-500/10">
                                  <Bot size={10} /> AI DETECTED
                                </Badge>
                              )}
                            </span>
                            <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground mt-0.5">
                              <span className="truncate max-w-[120px] font-bold text-foreground/70">{threat.source}</span>
                              <span className="text-white/20">|</span>
                              <span>{threat.time}</span>
                            </div>
                          </div>
                        </div>

                        {/* STATUS BADGE */}
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant="outline" className={`text-[10px] font-mono uppercase border-white/10 ${styles.color}`}>
                            {threat.severity}
                          </Badge>
                          <span className="text-[10px] font-medium text-muted-foreground/80 lowercase">
                            {threat.status}
                          </span>
                        </div>
                      </div>

                      {/* ACTION BUTTONS (Visible on Hover) */}
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          className="p-1.5 bg-black/50 hover:bg-red-500/20 text-muted-foreground hover:text-red-400 rounded transition-colors border border-white/5 hover:border-red-500/30"
                          title="Isolate Device"
                          onClick={(e) => {
                            e.stopPropagation();
                            alert(`Isolated device at ${threat.source}`);
                          }}
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                        </button>
                        <button
                          className="p-1.5 bg-black/50 hover:bg-blue-500/20 text-muted-foreground hover:text-blue-400 rounded transition-colors border border-white/5 hover:border-blue-500/30"
                          title="Investigate"
                          onClick={(e) => {
                            e.stopPropagation();
                            onThreatClick?.(threat);
                          }}
                        >
                          <Activity className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

