import { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

import { PulsingDot } from '../../components/ui/PulsingDot';
import { ScrollArea } from '../../components/ui/ScrollArea';
import { ScrollIndicator } from '../../components/ui/ScrollIndicator';
import { FileText, Clock, User, Globe, Eye, ShieldAlert, CheckCircle2, AlertOctagon } from 'lucide-react';

export interface LogEntry {
  id: string;
  timestamp: string;
  severity: 'Critical' | 'Warning' | 'Info' | 'Success';
  source: string;
  user: string;
  ip: string;
  event: string;
  details: string;
  status: 'Blocked' | 'Flagged' | 'Allowed' | 'Quarantined';
}

interface UnifiedLogStreamProps {
  logs: LogEntry[];
  onViewDetails?: (log: LogEntry) => void;
  className?: string;
}

/**
 * Unified log stream with all security events
 * Real-time log display with severity indicators
 */
export function UnifiedLogStream({
  logs,
  onViewDetails,
  className = '',
}: UnifiedLogStreamProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'Critical': return { color: 'red', icon: AlertOctagon };
      case 'Warning': return { color: 'yellow', icon: ShieldAlert };
      case 'Success': return { color: 'green', icon: CheckCircle2 };
      default: return { color: 'blue', icon: FileText };
    }
  };

  const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    Blocked: 'destructive',
    Quarantined: 'destructive',
    Flagged: 'secondary',
    Allowed: 'outline', // or default/success if available
  };

  return (
    <Card className={`glass-card ${className} flex flex-col relative`}>
      <CardHeader className="pb-3 shrink-0 border-b border-white/5 mx-6 px-0 pt-6">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <span>Event Stream</span>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="font-mono text-xs bg-black/40">
              {logs.length} Events
            </Badge>
            <PulsingDot color="green" label="Live" size="sm" />
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 min-h-0 relative p-0">
        <ScrollArea className="h-full px-6 py-4" viewportRef={viewportRef}>
          <div className="space-y-3 pb-4">
            {logs.map((log, index) => {
              const config = getSeverityConfig(log.severity);
              const StatusIcon = config.icon;

              return (
                <div
                  key={log.id || index}
                  className="group p-4 bg-card/30 border border-white/5 rounded-lg hover:bg-card/60 hover:border-primary/20 transition-all duration-200"
                >
                  {/* Header Row */}
                  <div className="flex items-start justify-between mb-3 gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`mt-1 p-1.5 rounded-md bg-${config.color}-500/10`}>
                        <StatusIcon className={`h-4 w-4 text-${config.color}-500`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-semibold text-foreground truncate">{log.event}</h4>
                          <Badge variant={statusColors[log.status] || 'outline'} className="text-[10px] h-5 px-1.5 uppercase tracking-wider">
                            {log.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{log.details}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1 bg-black/20 px-2 py-1 rounded">
                        <Clock className="h-3 w-3" />
                        {log.timestamp ? (
                          (() => {
                            try { return new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
                            catch { return String(log.timestamp).split(' ').pop() || log.timestamp; }
                          })()
                        ) : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 mt-3 border-t border-white/5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-primary/70" />
                      <span className="truncate max-w-[120px]" title={log.user}>{log.user}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-primary/70" />
                      <span className="font-mono">{log.ip}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-primary/70" />
                      <span>{log.source}</span>
                    </div>
                    <div className="flex justify-end">
                      <button
                        onClick={() => onViewDetails?.(log)}
                        className="flex items-center gap-1 text-primary hover:text-primary/80 hover:underline transition-all"
                      >
                        <Eye className="h-3 w-3" />
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            {logs.length === 0 && (
              <div className="text-center py-12 opacity-50">
                <div className="inline-flex p-4 rounded-full bg-white/5 mb-3">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm">No logs matching your filters</p>
              </div>
            )}
          </div>
        </ScrollArea>
        <ScrollIndicator scrollRef={viewportRef} />
      </CardContent>
    </Card>
  );
}

