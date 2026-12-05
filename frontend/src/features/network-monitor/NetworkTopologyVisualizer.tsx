import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Globe, Wifi, Server, Cpu } from 'lucide-react';
import { Reorder } from 'framer-motion';
import { monitoringAPI } from '../../services/api';

interface RegionNode {
    id: string;
    name: string;
    code: string;
    status: 'online' | 'degraded' | 'offline';
    latency: number;
    load: number;
    connections: number;
}

export function NetworkTopologyVisualizer({ className = '' }: { className?: string }) {
    const [regions, setRegions] = useState<RegionNode[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch Real Network Nodes (or show empty if none)
    useEffect(() => {
        let mounted = true;
        const fetchNodes = async () => {
            try {
                // In a real local deployment, we might not have "Global Regions".
                // We'll fetch active network interfaces or known remote endpoints if available.
                // For now, we STRICTLY show real data. If empty, we show empty.
                const response = await monitoringAPI.getNetworkStats();

                if (mounted && response.data && response.data.regions) {
                    setRegions(response.data.regions);
                } else if (mounted) {
                    // Fallback: If no "regions" data exists in backend yet, we show NOTHING artificially.
                    // We can verify if there are any active connections to map.
                    setRegions([]);
                }
            } catch (error) {
                console.error("Failed to fetch topology data", error);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        fetchNodes();

        // Poll for updates every 10s
        const interval = setInterval(fetchNodes, 10000);
        return () => {
            mounted = false;
            clearInterval(interval);
        };
    }, []);

    // deleted getStatusColor

    if (loading) {
        return <div className={`h-32 flex items-center justify-center text-muted-foreground ${className}`}>Loading Topology...</div>;
    }

    if (regions.length === 0) {
        return (
            <div className={`p-6 border border-white/5 rounded-lg bg-black/20 text-center space-y-2 ${className}`}>
                <Globe className="w-8 h-8 text-muted-foreground mx-auto opacity-50" />
                <h3 className="text-sm font-medium text-muted-foreground">No Active Global Nodes Detected</h3>
                <p className="text-xs text-slate-500">Local environment is isolated. Connect remote agents to visualize global topology.</p>
            </div>
        );
    }

    return (
        <div className={`flex flex-col space-y-4 ${className}`}>
            {/* Header Section */}
            <div className="flex items-center justify-between px-1">
                <h3 className="flex items-center gap-2 text-lg font-medium text-foreground uppercase tracking-widest">
                    <Globe className="h-5 w-5 text-primary animate-pulse" />
                    <span className="text-primary/90 font-mono">Global Node Status</span>
                </h3>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-mono text-muted-foreground">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    NETWORK SYNCHRONIZED
                </div>
            </div>

            {/* Draggable Region Grid */}
            <Reorder.Group
                axis="x"
                values={regions}
                onReorder={setRegions}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
            >
                {regions.map((region) => (
                    <Reorder.Item
                        key={region.id}
                        value={region}
                        className="h-full touch-none"
                        whileDrag={{ scale: 1.05, zIndex: 50, cursor: 'grabbing' }}
                    >
                        <Card className="glass-card h-full hover:bg-white/[0.03] transition-colors border-white/5 group relative overflow-hidden cursor-grab active:cursor-grabbing">
                            {/* Top Status Bar */}
                            <div className={`absolute top-0 left-0 w-full h-1 ${region.status === 'online' ? 'bg-emerald-500' : region.status === 'degraded' ? 'bg-amber-500' : 'bg-red-500'}`} />

                            <CardContent className="p-4 pt-6 space-y-4">
                                {/* Header */}
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="text-xs font-mono text-muted-foreground mb-1">{region.code}</div>
                                        <h4 className="font-bold text-sm text-foreground/90">{region.name}</h4>
                                    </div>
                                    <div className={`p-1.5 rounded-md ${region.status === 'online' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                        <Server size={16} />
                                    </div>
                                </div>

                                {/* Metrics Grid */}
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div className="p-2 rounded bg-white/5 border border-white/5 space-y-1">
                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                            <Wifi size={10} /> Latency
                                        </div>
                                        <div className="font-mono text-sm font-semibold text-foreground">
                                            {(region.latency ?? 0).toFixed(0)} <span className="text-[10px] text-muted-foreground">ms</span>
                                        </div>
                                    </div>
                                    <div className="p-2 rounded bg-white/5 border border-white/5 space-y-1">
                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                            <Cpu size={10} /> Load
                                        </div>
                                        <div className="font-mono text-sm font-semibold text-foreground">
                                            {(region.load ?? 0).toFixed(1)} <span className="text-[10px] text-muted-foreground">%</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom Info */}
                                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-muted-foreground font-mono">
                                    <span>CONN: {region.connections}</span>
                                    <span className={`px-1.5 py-0.5 rounded ${region.status === 'online' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                        {(region.status ?? 'unknown').toUpperCase()}
                                    </span>
                                </div>
                            </CardContent>

                            {/* Scanning Effect Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none" />
                        </Card>
                    </Reorder.Item>
                ))}
            </Reorder.Group>
        </div>
    );
}

