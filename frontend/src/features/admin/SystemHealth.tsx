import { Server, Activity, Database, Cloud, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

// Mock Data
const CPU_DATA = Array.from({ length: 20 }, (_, i) => ({
    time: `10:${i < 10 ? '0' + i : i}`,
    usage: Math.floor(Math.random() * 40) + 20, // 20-60% base
}));

const MEMORY_DATA = [
    { name: 'Redis Cache', value: 45, color: '#3b82f6' },
    { name: 'App Heap', value: 72, color: '#8b5cf6' },
    { name: 'Database Buffer', value: 30, color: '#10b981' },
    { name: 'OS Reserved', value: 15, color: '#64748b' },
];

const SERVICES = [
    { name: 'API Gateway', status: 'Operational', latency: '45ms', uptime: '99.98%' },
    { name: 'Auth Service', status: 'Operational', latency: '22ms', uptime: '99.99%' },
    { name: 'PostgreSQL DB', status: 'Degraded', latency: '120ms', uptime: '99.95%' },
    { name: 'Redis Cluster', status: 'Operational', latency: '5ms', uptime: '100%' },
];

export function SystemHealth() {
    return (
        <div className="space-y-6">
            {/* KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-4 space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">System CPU</p>
                    <div className="flex items-center gap-2">
                        <Activity className="text-primary w-5 h-5" />
                        <span className="text-2xl font-bold">34%</span>
                    </div>
                </div>
                <div className="glass-card p-4 space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Memory</p>
                    <div className="flex items-center gap-2">
                        <Server className="text-purple-500 w-5 h-5" />
                        <span className="text-2xl font-bold">8.2 GB</span>
                    </div>
                </div>
                <div className="glass-card p-4 space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Storage IOPS</p>
                    <div className="flex items-center gap-2">
                        <Database className="text-emerald-500 w-5 h-5" />
                        <span className="text-2xl font-bold">4.2k</span>
                    </div>
                </div>
                <div className="glass-card p-4 space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Active Nodes</p>
                    <div className="flex items-center gap-2">
                        <Cloud className="text-blue-500 w-5 h-5" />
                        <span className="text-2xl font-bold">12/12</span>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[300px]">
                <div className="glass-card p-4 flex flex-col">
                    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-primary" /> Real-time CPU Load
                    </h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={CPU_DATA}>
                                <defs>
                                    <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="usage" stroke="#3b82f6" fillOpacity={1} fill="url(#colorUsage)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card p-4 flex flex-col">
                    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                        <Server className="w-4 h-4 text-purple-500" /> Memory Allocation
                    </h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={MEMORY_DATA} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                                    {MEMORY_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Service Status List */}
            <div className="glass-card p-4">
                <h3 className="text-sm font-semibold mb-4 text-foreground">Core Services</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {SERVICES.map((svc) => (
                        <div key={svc.name} className="p-3 border border-primary/10 rounded-lg bg-card/30 flex items-center justify-between">
                            <div>
                                <div className="font-medium text-sm">{svc.name}</div>
                                <div className="text-xs text-muted-foreground">Latency: {svc.latency}</div>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <span className={`flex items-center gap-1.5 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${svc.status === 'Operational'
                                        ? 'bg-green-500/10 border-green-500/20 text-green-500'
                                        : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
                                    }`}>
                                    {svc.status === 'Degraded' && <AlertTriangle className="w-3 h-3" />}
                                    {svc.status}
                                </span>
                                <span className="text-[10px] text-muted-foreground">{svc.uptime}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

