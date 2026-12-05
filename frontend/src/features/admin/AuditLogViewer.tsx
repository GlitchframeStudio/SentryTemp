import { useState, useEffect } from 'react';
import { Search, Download, ShieldAlert, UserCog, Settings, Key, RefreshCw, Loader2, Server } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { securityAPI } from '../../services/api';
import { toast } from 'sonner';

export function AuditLogViewer() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await securityAPI.getAuditLogs();
            if (res.data) {
                // Ensure we map standard fields just in case backend format varies slightly
                const mappedLogs = res.data.map((l: any, i: number) => ({
                    id: l.id || `temp-${i}`,
                    action: l.action || l.event_type || 'Unknown Action',
                    target: l.target || l.resource || '-',
                    user: l.user || l.actor || 'System',
                    ip: l.ip || l.source_ip || 'localhost',
                    timestamp: l.timestamp || l.created_at || new Date().toISOString(),
                    type: l.type || l.category || 'system'
                }));
                setLogs(mappedLogs);
            }
        } catch (e) {
            console.error('Failed to fetch audit logs', e);
            toast.error('Failed to fetch live audit logs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const filteredLogs = logs.filter(log => {
        const matchesSearch = (log.action ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.user ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.target ?? '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterType === 'all' || log.type === filterType;
        return matchesSearch && matchesFilter;
    });

    const getIcon = (type: string) => {
        switch (type) {
            case 'user': return <UserCog className="w-4 h-4 text-primary" />;
            case 'security': return <ShieldAlert className="w-4 h-4 text-red-500" />;
            case 'settings': return <Settings className="w-4 h-4 text-blue-500" />;
            case 'system': return <Server className="w-4 h-4 text-muted-foreground" />;
            default: return <Key className="w-4 h-4 text-muted-foreground" />;
        }
    };

    // Format timestamp nicely
    const formatTime = (ts: string) => {
        try {
            const d = new Date(ts);
            return {
                date: d.toLocaleDateString(),
                time: d.toLocaleTimeString()
            };
        } catch (e) {
            return { date: ts, time: '' };
        }
    }

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="flex items-center gap-2 flex-1 max-w-lg">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search audit trail..."
                            className="w-full bg-card/50 border border-primary/20 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 text-foreground"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex bg-card/50 rounded-lg border border-primary/10 p-1">
                        <button
                            className={`px-3 py-1 text-xs rounded-md transition-all ${filterType === 'all' ? 'bg-primary/20 text-primary' : 'hover:bg-primary/10 text-muted-foreground'}`}
                            onClick={() => setFilterType('all')}
                        >
                            All
                        </button>
                        <button
                            className={`px-3 py-1 text-xs rounded-md transition-all ${filterType === 'security' ? 'bg-primary/20 text-primary' : 'hover:bg-primary/10 text-muted-foreground'}`}
                            onClick={() => setFilterType('security')}
                        >
                            Security
                        </button>
                        <button
                            className={`px-3 py-1 text-xs rounded-md transition-all ${filterType === 'user' ? 'bg-primary/20 text-primary' : 'hover:bg-primary/10 text-muted-foreground'}`}
                            onClick={() => setFilterType('user')}
                        >
                            Users
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading} className="gap-2">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </Button>
                    <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" /> Export CSV
                    </Button>
                </div>
            </div>

            {/* Logs List */}
            <div className="space-y-2">
                {loading && logs.length === 0 ? (
                    <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary/50 mb-4" />
                        <p>Loading live audit logs...</p>
                    </div>
                ) : filteredLogs.map(log => {
                    const timeCtx = formatTime(log.timestamp);
                    return (
                        <div key={log.id} className="glass-card p-3 flex items-center justify-between hover:border-primary/30 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className={`p-2 rounded-full bg-card border border-primary/10 ${log.type === 'security' ? 'bg-red-500/10 border-red-500/20' : ''
                                    }`}>
                                    {getIcon(log.type)}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-sm text-foreground">{log.action}</span>
                                        <span className="text-xs px-1.5 py-0.5 rounded bg-white/5 text-muted-foreground">{log.target}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-0.5 flex gap-3">
                                        <span>by <span className="text-foreground">{log.user}</span></span>
                                        <span>â€¢</span>
                                        <span>{log.ip}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-mono text-muted-foreground">{timeCtx.date}</div>
                                <div className="text-xs font-mono text-primary/70">{timeCtx.time}</div>
                            </div>
                        </div>
                    )
                })}

                {!loading && filteredLogs.length === 0 && (
                    <div className="p-12 text-center border border-dashed border-primary/20 rounded-lg">
                        <p className="text-muted-foreground">No audit logs match your search.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

