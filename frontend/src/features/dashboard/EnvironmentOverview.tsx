import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Network, Server, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { monitoringAPI } from '../../services/api';

export function EnvironmentOverview() {
    const [stats, setStats] = useState({ total: 0, active: 0, critical: 0, warning: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await monitoringAPI.getEnvironmentsSummary();
                if (response.data) {
                    setStats(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch environments summary', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="glass-card bg-black/40 border-white/5 h-full">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-widest">
                    <Network className="h-4 w-4 text-purple-500" />
                    <span>Environments</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {loading ? (
                    <div className="text-center text-xs text-muted-foreground py-4">Loading Environments...</div>
                ) : (
                    <>
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Total Managed</p>
                                <div className="flex items-baseline gap-2">
                                    <h3 className="text-2xl font-bold text-foreground">{stats.total}</h3>
                                    <span className="text-xs text-emerald-500 font-medium">{stats.active} Active</span>
                                </div>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                                <Server className="h-5 w-5 text-purple-500" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className={`p-2 rounded border flex flex-col items-center justify-center ${stats.critical > 0 ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-white/5 border-white/5 text-muted-foreground'}`}>
                                <AlertCircle className="h-4 w-4 mb-1" />
                                <span className="text-lg font-bold">{stats.critical}</span>
                                <span className="text-[10px] uppercase">Critical</span>
                            </div>
                            <div className={`p-2 rounded border flex flex-col items-center justify-center ${stats.warning > 0 ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-white/5 border-white/5 text-muted-foreground'}`}>
                                <AlertCircle className="h-4 w-4 mb-1" />
                                <span className="text-lg font-bold">{stats.warning}</span>
                                <span className="text-[10px] uppercase">Warning</span>
                            </div>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

