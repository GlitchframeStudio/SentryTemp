import { useState } from 'react';
import { useSettings } from './SettingsContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Switch } from '../../components/ui/Switch';
import { Badge } from '../../components/ui/Badge';
import { Key, Lock, Eye, EyeOff, AlertTriangle } from 'lucide-react';

export function SecuritySettings() {
    const { settings, updateNestedSetting } = useSettings();
    const { securityPolicies } = settings;
    const [showApiKey, setShowApiKey] = useState(false);

    return (
        <div className="space-y-6">





            {/* User API Keys */}
            <Card className="glass-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Key className="h-5 w-5 text-primary" />
                        <span>User API Keys</span>
                    </CardTitle>
                    <CardDescription>Manage your personal access tokens for external integrations.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-2 items-center">
                        <div className="relative flex-1">
                            <Input
                                type={showApiKey ? "text" : "password"}
                                value="sk_live_51MzSentryTempSecureKey_88x92"
                                readOnly
                                className="font-mono bg-card/50 pr-10"
                            />
                            <div className="absolute right-3 top-2.5 text-xs text-emerald-500 font-bold">ACTIVE</div>
                        </div>
                        <Button variant="outline" size="icon" onClick={() => setShowApiKey(!showApiKey)}>
                            {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button variant="destructive">Revoke</Button>
                    </div>
                    <div className="bg-card/30 p-3 rounded text-xs text-muted-foreground flex items-center gap-2 border border-white/5">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        Never share your API key. It allows full access to your SentryTemp account.
                    </div>
                </CardContent>
            </Card>

            {/* Admin Policies */}
            <section className="glass-card p-6 space-y-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-lg font-medium flex items-center gap-2">
                            <Lock className="w-5 h-5 text-primary" />
                            Global Security Policies
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">Enforce rules for all users in your organization.</p>
                    </div>
                    <Badge className="bg-primary/20 text-primary border-primary/20">Admin</Badge>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <div className="text-base font-medium">Enforce 2FA</div>
                            <div className="text-sm text-muted-foreground">Require two-factor auth for all logins</div>
                        </div>
                        <Switch
                            checked={securityPolicies.twoFactorEnforced}
                            onCheckedChange={(c) => updateNestedSetting('securityPolicies.twoFactorEnforced', c)}
                        />
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <div className="text-base font-medium">Strict Password Complexity</div>
                            <div className="text-sm text-muted-foreground">Min 12 chars, Symbols & Numbers</div>
                        </div>
                        <Switch
                            checked={securityPolicies.passwordComplexity === 'high'}
                            onCheckedChange={(c) => updateNestedSetting('securityPolicies.passwordComplexity', c ? 'high' : 'medium')}
                        />
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <div className="text-base font-medium">Aggressive Session Limits</div>
                            <div className="text-sm text-muted-foreground">Auto-logout after 15 mins inactivity</div>
                        </div>
                        <Switch
                            checked={securityPolicies.sessionTimeout <= 15}
                            onCheckedChange={(c) => updateNestedSetting('securityPolicies.sessionTimeout', c ? 15 : 60)}
                        />
                    </div>
                </div>
            </section>

            {/* Audit Log Preview */}
            <Card className="glass-card">
                <CardHeader>
                    <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Recent Security Events</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {[
                            { action: 'Policy Updated', user: 'Admin', time: '2 mins ago', ip: '192.168.1.1' },
                            { action: 'API Key Revoked', user: 'System', time: '1 hour ago', ip: '10.0.0.5' },
                            { action: 'Failed Login', user: 'Unknown', time: '3 hours ago', ip: '45.33.22.11' },
                        ].map((log, i) => (
                            <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-white/5 last:border-0">
                                <span className="font-medium">{log.action}</span>
                                <div className="flex gap-4 text-xs text-muted-foreground">
                                    <span>{log.user}</span>
                                    <span className="font-mono">{log.ip}</span>
                                    <span>{log.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button variant="link" className="w-full mt-2 text-primary">View Full Security Audit Log</Button>
                </CardContent>
            </Card>

        </div>
    );
}

