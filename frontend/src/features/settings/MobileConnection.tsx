import { useState } from 'react';
import QRCode from 'react-qr-code';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Smartphone, QrCode, Wifi, CheckCircle, ShieldAlert, AlertTriangle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export function MobileConnection() {
    const [showQr, setShowQr] = useState(false);
    const [pairingStatus, setPairingStatus] = useState<'idle' | 'scanning' | 'connected'>('idle');

    const handleStartPairing = () => {
        setShowQr(true);
        setPairingStatus('scanning');
        // Simulate connection after 5 seconds
        setTimeout(() => {
            setPairingStatus('connected');
            setShowQr(false);
        }, 5000);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Connection Status Card */}
                <Card className="glass-card">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Smartphone className="h-5 w-5 text-primary" />
                            <span>Mobile App Connection</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-primary/20 rounded-lg bg-card/30 min-h-[200px]">
                            {pairingStatus === 'connected' ? (
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="text-center"
                                >
                                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <CheckCircle className="h-8 w-8 text-green-500" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground">Device Connected</h3>
                                    <p className="text-sm text-muted-foreground mt-1">iPhone 15 Pro â€¢ SentryTemp Mobile v2.1</p>
                                    <div className="flex justify-center gap-2 mt-4">
                                        <Badge variant="outline" className="text-green-400 border-green-500/30">Encrypted</Badge>
                                        <Badge variant="outline" className="text-blue-400 border-blue-500/30">Active</Badge>
                                    </div>
                                </motion.div>
                            ) : showQr ? (
                                <div className="text-center space-y-4">
                                    <div className="relative w-48 h-48 mx-auto bg-white p-2 rounded-lg flex items-center justify-center">
                                        <QRCode
                                            value={JSON.stringify({
                                                url: window.location.origin,
                                                timestamp: new Date().toISOString()
                                            })}
                                            size={176}
                                        />

                                        {/* Scan Line Animation */}
                                        <motion.div
                                            className="absolute top-0 left-0 w-full h-1 bg-primary shadow-[0_0_10px_rgba(0,255,136,0.8)]"
                                            animate={{ top: ["0%", "100%", "0%"] }}
                                            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                        />
                                    </div>
                                    <p className="text-sm text-muted-foreground animate-pulse">Scanning for device...</p>
                                    <Button variant="ghost" size="sm" onClick={() => setShowQr(false)} className="text-destructive">
                                        Cancel
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <QrCode className="h-8 w-8 text-primary" />
                                    </div>
                                    <h3 className="text-base font-semibold text-foreground">Pair New Device</h3>
                                    <p className="text-sm text-muted-foreground mt-1 mb-4 max-w-xs mx-auto">
                                        Scan a QR code from the SentryTemp Mobile App to link this dashboard for remote monitoring.
                                    </p>
                                    <Button onClick={handleStartPairing}>
                                        <Wifi className="h-4 w-4 mr-2" />
                                        Generate QR Code
                                    </Button>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Feature Overview */}
                <div className="space-y-4">
                    <Card className="glass-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <ShieldAlert className="h-5 w-5 text-primary" />
                                <span>Mobile Capabilities</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-card/50 transition-colors">
                                    <div className="p-2 bg-primary/10 rounded-md">
                                        <AlertTriangle className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-foreground">Real-time Alerts</h4>
                                        <p className="text-xs text-muted-foreground">Receive instant push notifications for critical security events.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-card/50 transition-colors">
                                    <div className="p-2 bg-primary/10 rounded-md">
                                        <Activity className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-foreground">Live Monitoring</h4>
                                        <p className="text-xs text-muted-foreground">View live network traffic and system health from anywhere.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-card/50 transition-colors">
                                    <div className="p-2 bg-primary/10 rounded-md">
                                        <Smartphone className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-foreground">Quick Actions</h4>
                                        <p className="text-xs text-muted-foreground">Trigger lockdowns or system scans remotely with biometric auth.</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card bg-primary/5 border-primary/20">
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="p-2 bg-primary/20 rounded-full">
                                <RefreshCw className="h-4 w-4 text-primary animate-spin-slow" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-primary">Sync Status</h4>
                                <p className="text-xs text-muted-foreground">Last synced: Just now</p>
                            </div>
                            <Button variant="ghost" size="sm" className="ml-auto text-xs">Force Sync</Button>
                        </CardContent>
                    </Card>
                </div>


                {/* Browser Extension Card */}
                <div className="md:col-span-2">
                    <Card className="glass-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Globe className="h-5 w-5 text-primary" />
                                <span>Browser Extension</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="space-y-2 max-w-lg">
                                    <h3 className="text-base font-medium">Connect Secure Browser</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Link the SentryTemp Browser Extension to enable real-time threat blocking and centralized logging.
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Badge variant="outline" className="text-primary border-primary/20">Chrome</Badge>
                                        <Badge variant="outline" className="text-primary border-primary/20">Edge</Badge>
                                        <Badge variant="outline" className="text-primary border-primary/20">Firefox</Badge>
                                    </div>
                                </div>

                                <BrowserConnectButton />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div >
        </div >
    );
}

function BrowserConnectButton() {
    const [code, setCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const generateCode = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5003/api/auth/link/generate', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setCode(data.code);
                // Clear code after 5 mins visually
                setTimeout(() => setCode(null), 300000);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (code) {
        return (
            <div className="flex flex-col items-center bg-primary/10 p-4 rounded-lg border border-primary/20 min-w-[200px]">
                <span className="text-xs text-muted-foreground mb-1">One-Time Link Code</span>
                <span className="text-2xl font-mono font-bold text-primary tracking-widest">{code}</span>
                <span className="text-[10px] text-muted-foreground mt-2">Expires in 5 minutes</span>
            </div>
        );
    }

    return (
        <Button onClick={generateCode} disabled={loading} className="min-w-[140px]">
            {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Link className="h-4 w-4 mr-2" />}
            Generate Link Code
        </Button>
    )
}

function Activity(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
    )
}

function Link(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
    )
}

function Globe(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    )
}

