import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { authAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
    onDone: () => void;
    submitLabel?: string;
}

/**
 * Creates the first admin login. Doing so locks the app: from then on, signing in is required.
 */
export function CreateLoginForm({ onDone, submitLabel = 'Create login and lock the app' }: Props) {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (password !== confirm) {
            setError('The two passwords do not match.');
            return;
        }
        setBusy(true);
        const res = await authAPI.register({ username: username.trim(), email: email.trim(), password, firstName: username.trim() });
        if (res.error) {
            setBusy(false);
            setError(res.error);
            return;
        }
        const ok = await login(email.trim(), password);
        setBusy(false);
        if (!ok) {
            setError('The account was created, but signing in failed. Try the login page.');
            return;
        }
        onDone();
    };

    return (
        <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1.5">
                <Label htmlFor="login-username">Username</Label>
                <Input id="login-username" required minLength={3} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
            </div>
            <div className="space-y-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <Input id="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                <p className="text-[11px] text-muted-foreground">At least 8 characters with upper and lower case, a number and a symbol.</p>
            </div>
            <div className="space-y-1.5">
                <Label htmlFor="login-confirm">Repeat password</Label>
                <Input id="login-confirm" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </div>
            {error && <div className="rounded border border-destructive/20 bg-destructive/10 p-2.5 text-center text-xs text-destructive">{error}</div>}
            <Button type="submit" className="w-full" disabled={busy}>
                {busy ? 'Creating...' : submitLabel}
            </Button>
        </form>
    );
}
