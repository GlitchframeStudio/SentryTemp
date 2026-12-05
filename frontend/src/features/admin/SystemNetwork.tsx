import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { Network, Server, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function SystemNetwork() {
    const { user } = useAuth();
    const [localIp, setLocalIp] = useState('0.0.0.0');
    const [port, setPort] = useState('5003');
    const [smtpServer, setSmtpServer] = useState('');
    const [smtpPort, setSmtpPort] = useState('587');
    const [smtpUser, setSmtpUser] = useState('');

    // Strict RBAC Check
    if (user?.role !== 'admin') {
        return (
            <Card className="border-destructive/50 bg-destructive/10">
                <CardContent className="flex flex-col items-center justify-center py-12">
                    <ShieldAlert className="h-12 w-12 text-destructive mb-4" />
                    <h2 className="text-xl font-bold text-destructive">Access Denied</h2>
                    <p className="text-muted-foreground mt-2">You do not have permission to view network settings.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <Card className="glass-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Server className="h-5 w-5 text-primary" />
                        Local Server Configuration
                    </CardTitle>
                    <CardDescription>Configure the network binding for this Enterprise Server node.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="ip">Bind Address</Label>
                            <Input id="ip" value={localIp} onChange={(e) => setLocalIp(e.target.value)} />
                            <p className="text-xs text-muted-foreground">0.0.0.0 allows all incoming LAN connections.</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="port">Port</Label>
                            <Input id="port" value={port} onChange={(e) => setPort(e.target.value)} />
                        </div>
                    </div>
                    <Button variant="outline" className="mt-4">Save Server Config</Button>
                </CardContent>
            </Card>

            <Card className="glass-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Network className="h-5 w-5 text-primary" />
                        SMTP & Notifications (Custom)
                    </CardTitle>
                    <CardDescription>Override default email settings with your company's SMTP relay.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="smtp-server">SMTP Server</Label>
                            <Input id="smtp-server" value={smtpServer} onChange={(e) => setSmtpServer(e.target.value)} placeholder="mail.company.com" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="smtp-port">SMTP Port</Label>
                            <Input id="smtp-port" value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="smtp-user">SMTP Username / Address</Label>
                            <Input id="smtp-user" value={smtpUser} onChange={(e) => setSmtpUser(e.target.value)} placeholder="alerts@company.com" />
                        </div>
                    </div>
                    <div className="flex gap-4 mt-4">
                        <Button variant="outline">Test Connection</Button>
                        <Button>Save SMTP Config</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

