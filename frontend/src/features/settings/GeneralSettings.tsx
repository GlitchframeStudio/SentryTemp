import { useSettings } from './SettingsContext';
import { Label } from '../../components/ui/Label';
import { Switch } from '../../components/ui/Switch';
import { Eye } from 'lucide-react';

export function GeneralSettings() {
    const { settings, updateNestedSetting } = useSettings();
    const { accessibility } = settings;

    return (
        <div className="max-w-4xl space-y-12 pb-12">
            {/* Accessibility */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Eye className="w-5 h-5 text-purple-400" />
                        Accessibility
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Adjust visibility and motion settings.</p>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base">Reduce Motion</Label>
                            <p className="text-sm text-muted-foreground">Minimize animations across the dashboard.</p>
                        </div>
                        <Switch
                            checked={accessibility.reduceMotion}
                            onCheckedChange={(c) => updateNestedSetting('accessibility.reduceMotion', c)}
                        />
                    </div>
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base">High Contrast</Label>
                            <p className="text-sm text-muted-foreground">Increase visual distinction between elements.</p>
                        </div>
                        <Switch
                            checked={accessibility.highContrast}
                            onCheckedChange={(c) => updateNestedSetting('accessibility.highContrast', c)}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}

