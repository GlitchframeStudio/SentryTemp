
import { useSettings } from './SettingsContext';
import { Button } from '../../components/ui/Button';
import { Label } from '../../components/ui/Label';
import { Switch } from '../../components/ui/Switch';
import { Separator } from '../../components/ui/Separator';
import {
    Globe,
    Database,
    HardDrive,
    Terminal,
    Archive,
    Trash2
} from 'lucide-react';
import { toast } from 'sonner';

export function SystemSettings() {
    const { settings, updateNestedSetting } = useSettings();
    const { system } = settings;

    const handleClearCache = () => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 2000)),
            {
                loading: 'Clearing system cache...',
                success: 'Cache cleared successfully (Released 450MB)',
                error: 'Failed to clear cache'
            }
        );
    };

    return (
        <div className="max-w-4xl space-y-12 pb-12">

            {/* Regional & Time */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Globe className="w-5 h-5 text-blue-400" />
                        Regional & Time
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Configure system timezones and date formats.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                        <Label>System Timezone</Label>
                        <select
                            className="w-full px-3 py-2 bg-transparent border border-white/10 rounded-lg text-sm transition-colors focus:border-primary/50 focus:outline-none"
                            value={system.timezone}
                            onChange={(e) => updateNestedSetting('system.timezone', e.target.value)}
                        >
                            <option value="UTC" className="bg-card">UTC (Coordinated Universal Time)</option>
                            <option value="EST" className="bg-card">EST (Eastern Standard Time)</option>
                            <option value="PST" className="bg-card">PST (Pacific Standard Time)</option>
                            <option value="CET" className="bg-card">CET (Central European Time)</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <Label>Date Format</Label>
                        <select
                            className="w-full px-3 py-2 bg-transparent border border-white/10 rounded-lg text-sm transition-colors focus:border-primary/50 focus:outline-none"
                            value={system.dateFormat}
                            onChange={(e) => updateNestedSetting('system.dateFormat', e.target.value)}
                        >
                            <option value="YYYY-MM-DD" className="bg-card">ISO 8601 (2024-03-24)</option>
                            <option value="DD/MM/YYYY" className="bg-card">European (24/03/2024)</option>
                            <option value="MM/DD/YYYY" className="bg-card">US (03/24/2024)</option>
                        </select>
                    </div>
                </div>
            </section>

            <Separator className="bg-white/5" />

            {/* Performance & Maintenance */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Terminal className="w-5 h-5 text-amber-500" />
                        System Maintenance
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Manage logs, cache, and system health.</p>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <div className="text-base font-medium">Debug Mode</div>
                            <div className="text-sm text-muted-foreground">Enable verbose logging for troubleshooting.</div>
                        </div>
                        <Switch
                            checked={system.debugMode}
                            onCheckedChange={(c) => updateNestedSetting('system.debugMode', c)}
                        />
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <div className="text-base font-medium">Maintenance Mode</div>
                            <div className="text-sm text-muted-foreground">Restrict access to administrators only.</div>
                        </div>
                        <Switch
                            checked={system.maintenanceMode}
                            onCheckedChange={(c) => updateNestedSetting('system.maintenanceMode', c)}
                        />
                    </div>

                    <div className="pt-4">
                        <div className="mb-2 flex justify-between">
                            <Label>Log Retention ({system.logRetentionDays} Days)</Label>
                        </div>
                        <input
                            type="range"
                            min="30"
                            max="365"
                            step="30"
                            value={system.logRetentionDays}
                            onChange={(e) => updateNestedSetting('system.logRetentionDays', parseInt(e.target.value))}
                            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                    </div>

                    <div className="pt-2">
                        <Button variant="outline" className="text-amber-500 border-amber-500/20 hover:bg-amber-500/10" onClick={handleClearCache}>
                            <HardDrive className="h-4 w-4 mr-2" /> Clear System Cache
                        </Button>
                    </div>
                </div>
            </section>

            <Separator className="bg-white/5" />

            {/* Data Persistence */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Database className="w-5 h-5 text-emerald-500" />
                        Data & Backup
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Configure automated database snapshots.</p>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between py-4 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <div className="text-base font-medium">Automated Backups</div>
                            <div className="text-sm text-muted-foreground">Perform daily database snapshots.</div>
                        </div>
                        <Switch
                            checked={system.autoBackup}
                            onCheckedChange={(c) => updateNestedSetting('system.autoBackup', c)}
                        />
                    </div>

                    <div className="bg-card/30 p-4 rounded-xl border border-white/5">
                        <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-4">Storage Usage</h4>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span>Database</span>
                                    <span className="text-emerald-400">1.2 GB / 50 GB</span>
                                </div>
                                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-[2.4%]"></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span>Logs & Artifacts</span>
                                    <span className="text-blue-400">4.8 GB / 100 GB</span>
                                </div>
                                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-[4.8%]"></div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Button variant="outline" size="sm" className="h-8 text-xs">
                                <Archive className="h-3 w-3 mr-2" /> Download Backup
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 text-xs text-red-400 hover:text-red-300 hover:bg-red-400/10">
                                <Trash2 className="h-3 w-3 mr-2" /> Prune Old Logs
                            </Button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

