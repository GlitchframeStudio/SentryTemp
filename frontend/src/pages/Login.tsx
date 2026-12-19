import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { AuroraBackground } from '../components/ui/AuroraBackground';
import { Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
    const navigate = useNavigate();
    const { login, isAuthenticated, isLoading, error } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');

    if (isAuthenticated && !isLoading) return <Navigate to="/dashboard" replace />;

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setMessage('');
        const ok = await login(email.trim(), password);
        setBusy(false);
        if (ok) navigate('/dashboard', { replace: true });
        else setMessage('Wrong email or password, or the backend is not running.');
    };

    return (
        <div className="min-h-screen bg-background relative flex items-center justify-center p-4 overflow-hidden">
            <AuroraBackground />
            <div className="absolute inset-0 bg-background/60"></div>
            <Card className="relative z-10 w-full max-w-sm bg-card/90 border-border">
                <CardHeader>
                    <CardTitle className="text-center flex items-center justify-center gap-2 text-lg">
                        <Shield className="w-5 h-5 text-primary" /> Sign in to SentryTemp
                    </CardTitle>
                    <CardDescription className="text-center">This installation is protected by a login.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                        </div>
                        {(message || error) && (
                            <div className="p-2.5 rounded bg-destructive/10 text-destructive text-xs border border-destructive/20 text-center">{message || error}</div>
                        )}
                        <Button type="submit" className="w-full" disabled={busy}>
                            {busy ? 'Signing in...' : 'Sign in'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
