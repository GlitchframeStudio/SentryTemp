import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { AuroraBackground } from '../components/ui/AuroraBackground';
import { Shield, Mail, ArrowRight, Heart, Coffee } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export function SetupWizard() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState(() => localStorage.getItem('SentryTemp_subscribed_email') || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLaunch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const trimmedEmail = email.trim();
            if (trimmedEmail) {
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
                    throw new Error('Please enter a valid email address or leave it blank.');
                }

                localStorage.setItem('SentryTemp_subscribed_email', trimmedEmail);

                const webhookUrl =
                    (import.meta as any).env?.VITE_UPDATES_WEBHOOK_URL ||
                    'https://glitchframe.studio/api/subscribe';
                try {
                    await fetch(webhookUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                        signal: AbortSignal.timeout(4000),
                        body: JSON.stringify({
                            email: trimmedEmail,
                            source: 'sentrytemp-opensource',
                            segment: 'open-source-tools',
                            subscribedAt: new Date().toISOString(),
                        }),
                    });
                } catch {
                    // Don't block app launch if offline or endpoint unreachable
                }
            }

            // Full access mode for all open-source users
            localStorage.setItem('SentryTemp_mode', 'server');

            const target = {
                email: 'admin@sentrytemp.studio',
                pass: 'SecureAdmin@123!',
                user: 'admin',
                first: 'SentryTemp',
                last: 'User',
                role: 'admin',
            };

            const regRes = await authAPI.register({
                email: target.email,
                password: target.pass,
                username: target.user,
                firstName: target.first,
                lastName: target.last,
                role: target.role,
            });

            if (regRes.error && regRes.error !== 'Email already registered' && regRes.error !== 'Username already taken') {
                throw new Error(regRes.error);
            }

            const ok = await login(target.email, target.pass);
            if (!ok) {
                throw new Error('Could not sign in. Make sure the backend is running on port 5003.');
            }

            navigate('/dashboard', { replace: true });
        } catch (err: any) {
            setError(err.message || 'Initialization failed. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background relative flex items-center justify-center p-4 overflow-hidden">
            <AuroraBackground />
            <div className="absolute inset-0 bg-background/60"></div>

            <div className="w-full max-w-4xl relative z-10">
                <div className="text-center mb-5">
                    <h1 className="text-2xl sm:text-3xl font-bold text-primary tracking-wider drop-shadow-lg">
                        Welcome to SentryTemp
                    </h1>
                    <p className="text-sm text-muted-foreground mt-2 tracking-wide">
                        v1.0.0 · Open-Source Cybersecurity Telemetry &amp; Threat Diagnostics (Full Access)
                    </p>
                </div>

                <Card className="glass-card bg-card/85 max-w-md mx-auto border-primary/20">
                    <CardHeader>
                        <CardTitle className="text-center flex items-center justify-center gap-2 text-lg">
                            <Shield className="w-5 h-5 text-primary" />
                            Ready to Launch
                        </CardTitle>
                        <CardDescription className="text-center">
                            All 16+ security modules, AI triage, and admin tools are unlocked.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleLaunch} className="space-y-5">
                            {/* Optional Email Opt-In */}
                            <div className="bg-primary/5 p-4 rounded-lg border border-primary/15 space-y-2.5">
                                <Label htmlFor="optin-email" className="flex items-center gap-2 text-xs uppercase tracking-wider text-foreground">
                                    <Mail className="w-3.5 h-3.5 text-primary" />
                                    Updates &amp; Free Upcoming Tools (Optional)
                                </Label>
                                <Input
                                    id="optin-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@domain.com (or leave blank)"
                                    className="bg-background/60 border-primary/20 text-sm"
                                />
                                <p className="text-[11px] text-muted-foreground leading-snug">
                                    Get notified about SentryTemp updates and new free open-source releases from Glitchframe Studio.
                                </p>
                            </div>

                            {error && (
                                <div className="p-2.5 rounded bg-destructive/10 text-destructive text-xs border border-destructive/20 text-center">
                                    {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full bg-primary/20 hover:bg-primary text-white hover:text-black transition-colors group shadow-none"
                                disabled={loading}
                            >
                                {loading
                                    ? 'Launching...'
                                    : email.trim()
                                      ? 'Subscribe & Open SentryTemp'
                                      : 'Open SentryTemp'}
                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>

                            {/* Support Links */}
                            <div className="pt-3 border-t border-border/60 flex items-center justify-center gap-4 text-xs text-muted-foreground">
                                <a
                                    href="https://github.com/sponsors/GlitchframeStudio"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                                >
                                    <Heart className="w-3.5 h-3.5 text-rose-500" /> GitHub Sponsors
                                </a>
                                <span className="opacity-30">•</span>
                                <a
                                    href="https://ko-fi.com/glitchframestudio"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                                >
                                    <Coffee className="w-3.5 h-3.5 text-primary" /> Ko-fi
                                </a>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
