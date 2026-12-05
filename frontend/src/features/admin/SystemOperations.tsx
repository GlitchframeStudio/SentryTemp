import { Zap, Shield, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { SystemHealth } from './SystemHealth';
import { useAdmin } from './AdminContext';

export function SystemOperations() {
    const { toggleLockdown, isLockdown, clearLogs } = useAdmin();

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Top Section: System Health Visuals */}
            <div>
                <SystemHealth />
            </div>

            {/* Bottom Section: Operations Control Center */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    Operations Command
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Button
                        variant="outline"
                        className="h-24 flex flex-col items-center justify-center gap-3 hover:border-primary hover:bg-primary/5 transition-all glass-card border-dashed"
                    >
                        <RefreshCw className="h-6 w-6 text-green-500" />
                        <div className="text-center">
                            <span className="block text-sm font-bold">Restart Services</span>
                            <span className="text-[10px] text-muted-foreground">Rolling restart of API nodes</span>
                        </div>
                    </Button>

                    <Button
                        variant="outline"
                        onClick={toggleLockdown}
                        className={`h-24 flex flex-col items-center justify-center gap-3 transition-all glass-card border-dashed ${isLockdown ? 'bg-red-500/20 border-red-500 animate-pulse' : 'hover:border-destructive hover:bg-destructive/5'
                            }`}
                    >
                        <Shield className={`h-6 w-6 ${isLockdown ? 'text-white' : 'text-destructive'}`} />
                        <div className="text-center">
                            <span className="block text-sm font-bold">{isLockdown ? 'LIFT LOCKDOWN' : 'INITIATE LOCKDOWN'}</span>
                            <span className={`text-[10px] ${isLockdown ? 'text-red-200' : 'text-muted-foreground'}`}>
                                {isLockdown ? 'System Isolated' : 'Emergency Protocol'}
                            </span>
                        </div>
                    </Button>

                    <Button
                        variant="outline"
                        onClick={clearLogs}
                        className="h-24 flex flex-col items-center justify-center gap-3 hover:border-blue-500 hover:bg-blue-500/5 transition-all glass-card border-dashed"
                    >
                        <Trash2 className="h-6 w-6 text-blue-500" />
                        <div className="text-center">
                            <span className="block text-sm font-bold">Flush Logs</span>
                            <span className="text-[10px] text-muted-foreground">Clear local audit trails</span>
                        </div>
                    </Button>

                    <Button
                        variant="outline"
                        className="h-24 flex flex-col items-center justify-center gap-3 hover:border-purple-500 hover:bg-purple-500/5 transition-all glass-card border-dashed"
                    >
                        <Zap className="h-6 w-6 text-purple-500" />
                        <div className="text-center">
                            <span className="block text-sm font-bold">Quick Scan</span>
                            <span className="text-[10px] text-muted-foreground">Run vulnerability check</span>
                        </div>
                    </Button>
                </div>
            </div>
        </div>
    );
}

