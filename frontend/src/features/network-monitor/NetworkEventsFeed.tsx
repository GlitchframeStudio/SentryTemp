import { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ScrollArea } from '../../components/ui/ScrollArea';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity,
    ShieldAlert,
    AlertTriangle,
    Info,
    Terminal,
} from 'lucide-react';

export interface NetworkEvent {
    id?: string;
    time: string;
    event: string;
    device: string;
    severity: 'info' | 'warning' | 'alert';
    details?: string;
    type?: string;
}

interface NetworkEventsFeedProps {
    events: NetworkEvent[];
    className?: string;
}

export function NetworkEventsFeed({
    events,
    className = '',
}: NetworkEventsFeedProps) {
    const viewportRef = useRef<HTMLDivElement>(null);

    const getEventIcon = (severity: string) => {
        switch (severity) {
            case 'alert': return ShieldAlert;
            case 'warning': return AlertTriangle;
            default: return Info;
        }
    };

    const getSeverityStyles = (severity: string) => {
        switch (severity) {
            case 'alert': return { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
            case 'warning': return { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' };
            default: return { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
        }
    };

    return (
        <Card className={`glass-card ${className} flex flex-col relative overflow-hidden`}>
            {/* Decorative Scan Line */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-scan-line opacity-50"></div>

            <CardHeader className="pb-2 pt-5 px-6 shrink-0 z-10 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground uppercase tracking-wider">
                        <Activity className="h-4 w-4 text-primary" />
                        <span className="text-primary/90">Live Network Logs</span>
                    </CardTitle>
                    <div className="flex items-center gap-1.5 animate-pulse">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        <span className="text-[10px] font-bold text-emerald-500 font-mono">LIVE LOGS</span>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="px-3 pb-3 pt-0 flex-1 min-h-0 relative">
                <ScrollArea className="h-full pr-3" viewportRef={viewportRef}>
                    <div className="space-y-2 pt-2 pb-2">
                        <AnimatePresence initial={false}>
                            {events?.map((event, index) => {
                                const styles = getSeverityStyles(event.severity);
                                const Icon = getEventIcon(event.severity);
                                const uniqueKey = event.id || `${event.time}-${index}`;

                                return (
                                    <motion.div
                                        key={uniqueKey}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        transition={{ duration: 0.3 }}
                                        className={`relative p-3 rounded border ${styles.bg} ${styles.border} group hover:bg-card/80 transition-colors`}
                                    >
                                        {/* Left Border Accent */}
                                        <div className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-l ${styles.color.replace('text', 'bg')}`}></div>

                                        <div className="flex items-start justify-between gap-3 pl-2">
                                            {/* Icon & Details */}
                                            <div className="flex items-start gap-3 flex-1 overflow-hidden">
                                                <div className={`mt-0.5 p-1.5 rounded bg-black/40 border border-white/5 ${styles.color}`}>
                                                    <Icon size={14} />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-foreground truncate">{event.event}</span>
                                                        <span className="font-mono text-[10px] text-muted-foreground/60">{event.time}</span>
                                                    </div>
                                                    {event.details && (
                                                        <p className="text-[10px] text-muted-foreground leading-snug mt-1 font-mono opacity-80 line-clamp-2">
                                                            {event.details}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Device Badge */}
                                            <div className="flex flex-col items-end">
                                                <Badge variant="outline" className="text-[9px] h-5 px-1.5 gap-1 border-white/10 text-muted-foreground font-mono bg-black/20">
                                                    <Terminal size={10} />
                                                    {event.device}
                                                </Badge>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                            {(!events || events.length === 0) && (
                                <div className="p-8 text-center text-muted-foreground text-xs italic opacity-50">
                                    Waiting for network events...
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}

