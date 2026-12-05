import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
    Laptop,
    Smartphone,
    Server,
    MonitorSpeaker,
    Eye,
    Ban,
} from 'lucide-react';

interface Device {
    name: string;
    ip: string;
    type: 'server' | 'desktop' | 'laptop' | 'mobile';
    status: 'active' | 'idle' | 'offline';
    risk: 'low' | 'medium' | 'high';
    bandwidth?: string;
    uptime?: string;
}

interface ConnectedDevicesGridProps {
    devices: Device[];
    onInspect?: (ip: string) => void;
    onBlock?: (ip: string) => void;
    className?: string;
}

export function ConnectedDevicesGrid({
    devices,
    onInspect,
    onBlock,
    className = '',
}: ConnectedDevicesGridProps) {
    const getDeviceIcon = (type: string) => {
        switch (type) {
            case 'server': return Server;
            case 'desktop': return MonitorSpeaker;
            case 'laptop': return Laptop;
            case 'mobile': return Smartphone;
            default: return Server;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-emerald-500';
            case 'idle': return 'bg-yellow-500';
            case 'offline': return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    };

    const getRiskStyles = (risk: string) => {
        switch (risk) {
            case 'high': return 'text-red-500 bg-red-500/10 border-red-500/20';
            case 'medium': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
            default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
        }
    };

    return (
        <Card className={`glass-card ${className} flex flex-col relative overflow-hidden`}>
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.02] pointer-events-none"></div>

            <CardHeader className="pb-3 pt-5 px-6 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground uppercase tracking-wider">
                        <Server className="h-4 w-4 text-primary" />
                        <span className="text-primary/90">Connected Devices</span>
                    </CardTitle>
                    <div className="flex items-center gap-2 text-[10px] font-mono">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-emerald-500 font-bold tracking-wider">LIVE STATUS</span>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="px-6 pb-6 pt-4 flex-1 overflow-auto custom-scrollbar">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 pb-3 border-b border-white/10 text-[10px] uppercase font-bold text-muted-foreground tracking-widest pl-2">
                    <div className="col-span-4">Device Name</div>
                    <div className="col-span-3">IP Address</div>
                    <div className="col-span-2">Status</div>
                    <div className="col-span-3 text-right">Actions</div>
                </div>

                <div className="space-y-1 mt-2">
                    {devices?.map((device, index) => {
                        const DeviceIcon = getDeviceIcon(device.type);
                        const statusColor = getStatusColor(device.status);
                        const riskStyle = getRiskStyles(device.risk);

                        return (
                            <div
                                key={index}
                                className="grid grid-cols-12 gap-4 items-center p-3 rounded-md hover:bg-white/5 transition-all duration-300 text-xs border border-transparent hover:border-white/10 group cursor-default"
                            >
                                {/* Name */}
                                <div className="col-span-4 flex items-center gap-3">
                                    <div className={`p-1.5 rounded bg-black/40 border border-white/5 text-muted-foreground group-hover:text-primary transition-colors`}>
                                        <DeviceIcon size={12} />
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="font-medium text-foreground truncate group-hover:translate-x-1 transition-transform">{device.name}</span>
                                        <span className="text-[9px] text-muted-foreground uppercase">{device.type}</span>
                                    </div>
                                </div>

                                {/* IP */}
                                <div className="col-span-3 font-mono text-muted-foreground group-hover:text-white transition-colors">
                                    {device.ip}
                                </div>

                                {/* Status */}
                                <div className="col-span-2 flex flex-col gap-1">
                                    <div className="flex items-center gap-1.5">
                                        <span className={`w-1.5 h-1.5 rounded-full ${statusColor} shadow-[0_0_8px_currentColor]`} />
                                        <span className="text-[9px] uppercase font-bold text-muted-foreground">{device.status}</span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="col-span-3 flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0 hover:bg-blue-500/10 hover:text-blue-400 rounded-sm" onClick={() => onInspect?.(device.ip)} title="Inspect">
                                        <Eye size={12} />
                                    </Button>
                                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0 hover:bg-red-500/10 hover:text-red-500 rounded-sm" onClick={() => onBlock?.(device.ip)} title="Block">
                                        <Ban size={12} />
                                    </Button>
                                    {device.risk && device.risk !== 'low' && (
                                        <Badge variant="outline" className={`text-[9px] px-1 py-0 ml-1 border ${riskStyle}`}>
                                            {(device.risk ?? 'low').toUpperCase()}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

