import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Database, Archive, RefreshCw, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export function BackupStatusCard({
    className = '',
    lastBackup = '12m ago',
    retentionDays = 90,
    storageUsedGB = 1200,
    totalStorageGB = 5120
}: {
    className?: string,
    lastBackup?: string,
    retentionDays?: number,
    storageUsedGB?: number,
    totalStorageGB?: number
}) {
    const storagePercent = Math.round((storageUsedGB / totalStorageGB) * 100);
    return (
        <Card className={`glass-card ${className}`}>
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                    <Database className="h-5 w-5 text-blue-400" />
                    <span>Immutable Backups</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1 uppercase tracking-wider">
                            <RefreshCw className="h-3 w-3" />
                            Last Backup
                        </div>
                        <div className="text-lg font-mono font-bold text-white">{lastBackup}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1 uppercase tracking-wider">
                            <Archive className="h-3 w-3" />
                            Retention
                        </div>
                        <div className="text-lg font-mono font-bold text-emerald-400">{retentionDays} Days</div>
                    </div>
                </div>

                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-blue-400 flex items-center gap-1.5">
                            <CheckCircle className="h-3 w-3" />
                            INTEGRITY VERIFIED
                        </span>
                        <span className="text-xs font-mono text-muted-foreground">SHA-256</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-blue-500"
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 1.5, ease: "circOut" }}
                        />
                    </div>
                    <div className="mt-2 text-[10px] text-muted-foreground font-mono truncate">
                        Hash: 8a9f...3b21 verified at 09:45:00 UTC
                    </div>
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Storage Used</span>
                        <span className="text-white font-mono">{(storageUsedGB / 1024).toFixed(1)} TB / {(totalStorageGB / 1024).toFixed(1)} TB</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-600 to-cyan-500" style={{ width: `${storagePercent}%` }} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

