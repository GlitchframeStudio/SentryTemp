import { useSettings } from './SettingsContext';
import { useAuth } from '../../contexts/AuthContext';
import {
    Bell,
    Mail,
    Shield,
    Info
} from 'lucide-react';

import { Switch } from '../../components/ui/Switch';
import { Label } from '../../components/ui/Label';
import { Badge } from '../../components/ui/Badge';

export function NotificationPreferences() {
    const { settings, updateNestedSetting } = useSettings();
    const { notifications } = settings;
    const { user } = useAuth(); // Assuming AuthContext has user info

    const handleToggle = (category: 'email' | 'push' | 'sms', key: string) => {
        // Construct path like 'notifications.email.security'
        const path = `notifications.${category}.${key}`;
        // Get current value
        // @ts-ignore
        const currentValue = notifications[category][key];
        updateNestedSetting(path, !currentValue);
    };

    return (
        <div className="max-w-4xl space-y-12 pb-12">

            {/* Notification Channels */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Bell className="w-5 h-5 text-primary" />
                        Notification Channels
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Control how you receive alerts and updates across different devices.</p>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base text-foreground">Email Notifications</Label>
                            <p className="text-sm text-muted-foreground">Receive detailed reports and critical security alerts via email.</p>
                        </div>
                        <Switch
                            checked={notifications.email.security}
                            onCheckedChange={() => handleToggle('email', 'security')}
                        />
                    </div>
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base text-foreground">Push Notifications</Label>
                            <p className="text-sm text-muted-foreground">Real-time alerts on your desktop browser and mobile device.</p>
                        </div>
                        <Switch
                            checked={notifications.push.security}
                            onCheckedChange={() => handleToggle('push', 'security')}
                        />
                    </div>
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base text-foreground">SMS Alerts</Label>
                            <p className="text-sm text-muted-foreground">Receive critical security alerts via text message (Rates may apply).</p>
                        </div>
                        <Switch
                            checked={notifications.sms.security}
                            onCheckedChange={() => handleToggle('sms', 'security')}
                        />
                    </div>
                </div>
            </section>

            {/* Email Configurations */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Mail className="w-5 h-5 text-primary" />
                        Email Configurations
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Fine-tune your email alert frequency and types.</p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-3 px-2">
                        <Label>Alert frequency</Label>
                        <select
                            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={notifications.email.summaries}
                            onChange={(e) => updateNestedSetting('notifications.email.summaries', e.target.value)}
                        >
                            <option value="realtime">Real-time (High Volume)</option>
                            <option value="daily">Daily Summary</option>
                            <option value="weekly">Weekly Digest</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base text-foreground">Product Updates</Label>
                            <p className="text-sm text-muted-foreground">New features and improvements.</p>
                        </div>
                        <Switch
                            checked={notifications.email.updates}
                            onCheckedChange={() => handleToggle('email', 'updates')}
                        />
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base text-foreground">Marketing & Tips</Label>
                            <p className="text-sm text-muted-foreground">Tutorials and promotional offers.</p>
                        </div>
                        <Switch
                            checked={notifications.email.marketing}
                            onCheckedChange={() => handleToggle('email', 'marketing')}
                        />
                    </div>
                </div>
            </section>

            {/* Security & Critical Events */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Shield className="w-5 h-5 text-emerald-400" />
                        Security & Critical Events
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Manage high-severity alert behavior.</p>
                </div>

                <div className="space-y-4 px-2">
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <div className="flex gap-2">
                            <Info className="h-4 w-4 text-red-400 mt-0.5" />
                            <div className="text-sm">
                                <p className="text-red-300 font-medium font-sm">Critical Override</p>
                                <p className="text-muted-foreground text-xs mt-1">High-severity threat alerts will bypass mute settings.</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Alert Destination</Label>
                        <div className="relative">
                            <input
                                className="flex h-9 w-full rounded-md border border-input bg-background/50 px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 border-white/10"
                                value={user?.email || 'user@example.com'}
                                readOnly
                            />
                            <Badge variant="outline" className="hidden sm:inline-flex absolute right-2 top-2 h-5 text-[10px] text-green-500 border-green-500/30">Verified</Badge>
                        </div>
                        <div className="relative mt-2">
                            <input
                                className="flex h-9 w-full rounded-md border border-input bg-background/50 px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 border-white/10"
                                value="+1 (555) 123-4567"
                                readOnly
                            />
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
}

