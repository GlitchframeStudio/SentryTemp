import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Sparkles, Brain, Activity } from 'lucide-react';
import { useState, useEffect } from 'react';
import { monitoringAPI } from '../../services/api';

export function AISummaryPanel() {
    const [summary, setSummary] = useState({ status: 'Inactive', activeModels: 0, lastAction: 'None', confidence: 0, recentAnomalies: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const response = await monitoringAPI.getAISummary();
                if (response.data) {
                    setSummary(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch AI summary', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSummary();
        const interval = setInterval(fetchSummary, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="glass-card bg-black/40 border-white/5 h-full relative overflow-hidden">
            {/* Animated Background glow for AI */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />

            <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-sm font-medium">
                    <div className="flex items-center gap-2 text-muted-foreground uppercase tracking-widest">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span>SentryTemp AI</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                        {summary.status}
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {loading ? (
                    <div className="text-center text-xs text-muted-foreground py-4">Loading AI Status...</div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Avg Confidence</p>
                                <div className="flex items-baseline gap-1">
                                    <h3 className="text-2xl font-bold text-foreground">{summary.confidence}%</h3>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                    <Brain className="h-3 w-3" /> Models
                                </p>
                                <h3 className="text-xl font-bold text-foreground">{summary.activeModels}</h3>
                            </div>
                        </div>

                        <div className="bg-black/20 rounded p-2 border border-white/5">
                            <p className="text-[10px] text-muted-foreground mb-1 uppercase">Latest Action</p>
                            <p className="text-xs text-foreground truncate">{summary.lastAction}</p>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1">
                            <span className="text-muted-foreground flex items-center gap-1">
                                <Activity className="h-3 w-3" /> Anomalies Analyzed (24h)
                            </span>
                            <span className="font-mono text-primary font-bold">{summary.recentAnomalies}</span>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}


