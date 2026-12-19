import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { AuroraBackground } from '../components/ui/AuroraBackground';
import { Shield, Mail, ArrowRight, Heart, Coffee, LockOpen, Lock } from 'lucide-react';
import { settingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { CreateLoginForm } from '../features/settings/CreateLoginForm';
import { MonitoringEditor, MonitoringValue } from '../features/settings/MonitoringEditor';

type Step = 'optin' | 'login' | 'monitoring';
const STEPS: Step[] = ['optin', 'login', 'monitoring'];

export function SetupWizard() {
    const navigate = useNavigate();
    const { isOpenMode, isAuthenticated, isLoading } = useAuth();
    const [step, setStep] = useState<Step>('optin');

    // Step 1: optional email
    const [email, setEmail] = useState(() => localStorage.getItem('SentryTemp_subscribed_email') || '');
    const [emailError, setEmailError] = useState('');

    // Step 2: optional login
    const [creatingLogin, setCreatingLogin] = useState(false);

    // Step 3: what to watch
    const [monitoring, setMonitoring] = useState<MonitoringValue>({ watchPaths: [], networks: [] });
    const [suggestedNetworks, setSuggestedNetworks] = useState<Array<{ name: string; cidr: string }>>([]);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

    useEffect(() => {
        if (step !== 'monitoring' || !isAuthenticated) return;
        (async () => {
            const [current, detected] = await Promise.all([settingsAPI.getMonitoring(), settingsAPI.detectMonitoring()]);
            if (current.data) setMonitoring({ watchPaths: current.data.watchPaths, networks: current.data.networks });
            if (detected.data) setSuggestedNetworks(detected.data.networks);
        })();
    }, [step, isAuthenticated]);

    const finish = () => {
        localStorage.setItem('SentryTemp_mode', 'server');
        localStorage.setItem('SentryTemp_onboarded', '1');
        navigate('/dashboard', { replace: true });
    };

    const handleOptIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setEmailError('');
        const trimmed = email.trim();
        if (trimmed) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
                setEmailError('Please enter a valid email address or leave it blank.');
                return;
            }
            localStorage.setItem('SentryTemp_subscribed_email', trimmed);
            const webhookUrl = (import.meta as any).env?.VITE_UPDATES_WEBHOOK_URL || 'https://glitchframe.studio/api/subscribe';
            try {
                await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    signal: AbortSignal.timeout(4000),
                    body: JSON.stringify({
                        email: trimmed,
                        source: 'sentrytemp-opensource',
                        segment: 'open-source-tools',
                        subscribedAt: new Date().toISOString(),
                    }),
                });
            } catch {
                // Never block the setup if offline
            }
        }
        setStep('login');
    };

    const handleSaveMonitoring = async () => {
        setSaving(true);
        setSaveError('');
        const res = await settingsAPI.updateMonitoring(monitoring);
        setSaving(false);
        if (res.error) {
            setSaveError(res.error);
            return;
        }
        finish();
    };

    const stepIndex = STEPS.indexOf(step);

    return (
        <div className="min-h-screen bg-background relative flex items-center justify-center p-4 overflow-hidden">
            <AuroraBackground />
            <div className="absolute inset-0 bg-background/60"></div>

            <div className="w-full max-w-4xl relative z-10">
                <div className="text-center mb-5">
                    <h1 className="text-2xl sm:text-3xl font-bold text-primary tracking-wider">Welcome to SentryTemp</h1>
                    <p className="text-sm text-muted-foreground mt-2 tracking-wide">
                        Open-source cybersecurity monitoring. Step {stepIndex + 1} of {STEPS.length}
                    </p>
                </div>

                <Card className="bg-card/90 max-w-md mx-auto border-border">
                    {step === 'optin' && (
                        <>
                            <CardHeader>
                                <CardTitle className="text-center flex items-center justify-center gap-2 text-lg">
                                    <Mail className="w-5 h-5 text-primary" /> Stay in the loop
                                </CardTitle>
                                <CardDescription className="text-center">
                                    Optional. Get updates and new free open-source tools from Glitchframe Studio.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleOptIn} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="optin-email" className="text-xs uppercase tracking-wider">Email (optional)</Label>
                                        <Input
                                            id="optin-email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@domain.com (or leave blank)"
                                            className="text-sm"
                                        />
                                    </div>
                                    {emailError && <div className="p-2.5 rounded bg-destructive/10 text-destructive text-xs border border-destructive/20 text-center">{emailError}</div>}
                                    <Button type="submit" className="w-full group">
                                        {email.trim() ? 'Subscribe and continue' : 'Continue without email'}
                                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </form>
                            </CardContent>
                        </>
                    )}

                    {step === 'login' && (
                        <>
                            <CardHeader>
                                <CardTitle className="text-center flex items-center justify-center gap-2 text-lg">
                                    <Shield className="w-5 h-5 text-primary" /> Do you want a login?
                                </CardTitle>
                                <CardDescription className="text-center">
                                    Without a login, anyone using this computer has full access. With one, SentryTemp asks you to sign in.
                                    You can change this any time in Settings.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {isLoading ? (
                                    <p className="text-center text-sm text-muted-foreground">Connecting to the SentryTemp backend...</p>
                                ) : !isAuthenticated ? (
                                    <div className="p-3 rounded bg-destructive/10 text-destructive text-xs border border-destructive/20 text-center">
                                        Could not reach the backend on port 5003. Start it and reload this page.
                                    </div>
                                ) : !creatingLogin ? (
                                    <div className="space-y-3">
                                        <Button variant="outline" className="w-full justify-start gap-3 h-auto py-3" onClick={() => setStep('monitoring')}>
                                            <LockOpen className="w-5 h-5 text-primary shrink-0" />
                                            <span className="text-left">
                                                <span className="block text-sm font-medium">No, keep it open</span>
                                                <span className="block text-xs text-muted-foreground">Full access, no sign-in. Only this computer can use it.</span>
                                            </span>
                                        </Button>
                                        <Button variant="outline" className="w-full justify-start gap-3 h-auto py-3" onClick={() => setCreatingLogin(true)} disabled={!isOpenMode}>
                                            <Lock className="w-5 h-5 text-primary shrink-0" />
                                            <span className="text-left">
                                                <span className="block text-sm font-medium">Yes, create a login</span>
                                                <span className="block text-xs text-muted-foreground">You become the admin. Add worker profiles later in Settings.</span>
                                            </span>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <CreateLoginForm onDone={() => setStep('monitoring')} submitLabel="Create admin login" />
                                        <Button variant="ghost" size="sm" className="w-full" onClick={() => setCreatingLogin(false)}>Back</Button>
                                    </div>
                                )}
                            </CardContent>
                        </>
                    )}

                    {step === 'monitoring' && (
                        <>
                            <CardHeader>
                                <CardTitle className="text-center text-lg">What should SentryTemp watch?</CardTitle>
                                <CardDescription className="text-center">
                                    Pick the folders and networks to monitor and protect. The defaults are a safe start and you can change them in Settings.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <MonitoringEditor value={monitoring} onChange={setMonitoring} suggestedNetworks={suggestedNetworks} />
                                {saveError && <div className="p-2.5 rounded bg-destructive/10 text-destructive text-xs border border-destructive/20 text-center">{saveError}</div>}
                                <Button className="w-full group" onClick={handleSaveMonitoring} disabled={saving}>
                                    {saving ? 'Saving...' : 'Finish and open SentryTemp'}
                                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </Button>
                                <Button variant="ghost" size="sm" className="w-full" onClick={finish}>Skip for now</Button>
                            </CardContent>
                        </>
                    )}

                    <div className="px-6 pb-5">
                        <div className="pt-3 border-t border-border/60 flex items-center justify-center gap-4 text-xs text-muted-foreground">
                            <a href="https://github.com/sponsors/GlitchframeStudio" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
                                <Heart className="w-3.5 h-3.5 text-rose-500" /> GitHub Sponsors
                            </a>
                            <span className="opacity-30">•</span>
                            <a href="https://ko-fi.com/glitchframestudio" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
                                <Coffee className="w-3.5 h-3.5 text-primary" /> Ko-fi
                            </a>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
