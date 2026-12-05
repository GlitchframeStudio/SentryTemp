import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Database, ArrowRightLeft, Activity } from 'lucide-react';
import { useState, useEffect } from 'react';
import { monitoringAPI } from '../../services/api';

export function InternalDataFlow() {
    const [flows, setFlows] = useState<{ source: string; target: string; rate: string; status: string }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFlows = async () => {
            try {
                const response = await monitoringAPI.getDataFlowMetrics();
                if (response.data) {
                    setFlows(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch data flow metrics', error);
            } finally {
                setLoading(false);
            }
        };

        fetchFlows();
        // Optional: Set up an interval or WebSocket for real-time updates
        const interval = setInterval(fetchFlows, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="glass-card bg-black/40 border-white/5 overflow-hidden">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-widest">
                    <ArrowRightLeft className="h-4 w-4 text-primary" />
                    <span>Internal Data Flow Monitor</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="relative h-24 w-full flex items-center justify-between px-8 bg-black/20 rounded-lg border border-white/5 overflow-hidden">
                    {/* Animated Particles - Centered Flow */}
                    <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
                        <div className="relative w-1/3 h-[60px] overflow-visible">
                            {[...Array(6)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    className="absolute h-[1px] w-8 bg-primary/30 rounded-full"
                                    initial={{ x: '-50%', y: 10 + (i * 8), opacity: 0 }}
                                    animate={{
                                        x: ['-50%', '150%'],
                                        opacity: [0, 1, 0]
                                    }}
                                    transition={{
                                        duration: 3 + Math.random() * 2,
                                        repeat: Infinity,
                                        delay: i * 0.5,
                                        ease: "linear"
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="z-10 flex flex-col items-center">
                        <Database className="h-8 w-8 text-primary mb-1" />
                        <span className="text-[10px] font-mono text-muted-foreground">LOCAL SOURCES</span>
                    </div>

                    <div className="z-10 flex flex-col items-center">
                        <div className="flex items-center gap-1 text-emerald-500">
                            <Activity className="h-4 w-4 animate-pulse" />
                            <span className="text-xl font-bold font-mono tracking-tighter">9.8 GB/s</span>
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground underline decoration-primary/30">AGGREGATE THROUGHPUT</span>
                    </div>

                    <div className="z-10 flex flex-col items-center">
                        <ArrowRightLeft className="h-8 w-8 text-blue-500 mb-1" />
                        <span className="text-[10px] font-mono text-muted-foreground">SentryTemp CORE</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {loading ? (
                        <div className="col-span-2 text-center text-xs text-muted-foreground py-4">Loading Data Flows...</div>
                    ) : (
                        flows.map((flow, i) => (
                            <div key={i} className="flex items-center justify-between p-2 rounded bg-white/5 border border-white/5">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-muted-foreground font-bold">{flow.source} â†’ {flow.target}</span>
                                    <span className="text-xs text-foreground font-mono">{flow.rate}</span>
                                </div>
                                <div className={`text-[10px] px-1.5 py-0.5 rounded ${flow.status === 'Optimal' ? 'bg-emerald-500/10 text-emerald-500' : flow.status === 'Idle' ? 'bg-slate-500/10 text-slate-400' : 'bg-amber-500/10 text-amber-500'}`}>
                                    {flow.status}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </CardContent>
        </Card>
    );
}


