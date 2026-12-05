import { useState } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Lock, Clock, ShieldAlert, Brain, Save, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

export function DataProtectionSettings({ className = '' }: { className?: string }) {
    const [retention, setRetention] = useState(90);
    const [encryption, setEncryption] = useState<'standard' | 'military'>('military');
    const [policyProfile, setPolicyProfile] = useState<'standard' | 'strict' | 'custom'>('strict');
    const [autoQuarantine, setAutoQuarantine] = useState(true);
    const [aiScanning, setAiScanning] = useState(true);
    const [alertThreshold, setAlertThreshold] = useState(5);
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <Card className={`glass-card ${className}`}>
            <CardContent className="p-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Lock className="h-5 w-5 text-primary" />
                        Security Configuration
                    </h3>
                    <div className="flex items-center gap-2 bg-black/20 p-1 rounded-lg border border-white/5">
                        <span className="text-[10px] text-muted-foreground uppercase px-2">Profile:</span>
                        <select
                            value={policyProfile}
                            onChange={(e) => setPolicyProfile(e.target.value as any)}
                            className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer uppercase [&>option]:bg-slate-900"
                        >
                            <option value="standard">Standard</option>
                            <option value="strict">Strict (SecOps)</option>
                            <option value="custom">Custom</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    {/* Toggles Group */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center group p-2 hover:bg-white/5 rounded-lg transition-colors">
                            <div>
                                <label className="text-sm font-medium text-white group-hover:text-primary transition-colors">Encryption Level</label>
                                <p className="text-xs text-muted-foreground">Cipher strength for data at rest.</p>
                            </div>
                            <div className="flex bg-black/40 p-1 rounded-lg border border-white/10 w-44">
                                <button
                                    onClick={() => setEncryption('standard')}
                                    className={`flex-1 py-1.5 text-[10px] font-bold tracking-wide rounded text-center transition-all ${encryption === 'standard' ? 'bg-slate-600 text-white shadow-md' : 'text-muted-foreground hover:text-white'}`}
                                >
                                    AES-256
                                </button>
                                <button
                                    onClick={() => setEncryption('military')}
                                    className={`flex-1 py-1.5 text-[10px] font-bold tracking-wide rounded text-center transition-all ${encryption === 'military' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'text-muted-foreground hover:text-white'}`}
                                >
                                    MIL-STD
                                </button>
                            </div>
                        </div>

                        {/* AI Scanning */}
                        <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-purple-500/5 to-transparent border border-purple-500/10 hover:border-purple-500/30 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded bg-purple-500/20 text-purple-400">
                                    <Brain size={18} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-foreground">AI Neural Scanning</div>
                                    <div className="text-xs text-muted-foreground">Proactive behavior analysis</div>
                                </div>
                            </div>
                            <button
                                onClick={() => setAiScanning(!aiScanning)}
                                className={`w-10 h-5 rounded-full p-1 transition-colors relative ${aiScanning ? 'bg-purple-600' : 'bg-slate-700'}`}
                            >
                                <motion.div
                                    className="w-3 h-3 rounded-full bg-white absolute top-1"
                                    animate={{ left: aiScanning ? 24 : 4 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            </button>
                        </div>

                        {/* Auto Quarantine */}
                        <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-rose-500/5 to-transparent border border-rose-500/10 hover:border-rose-500/30 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded bg-rose-500/20 text-rose-400">
                                    <ShieldAlert size={18} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-foreground">Auto-Quarantine</div>
                                    <div className="text-xs text-muted-foreground">Instant isolation of threats</div>
                                </div>
                            </div>
                            <button
                                onClick={() => setAutoQuarantine(!autoQuarantine)}
                                className={`w-10 h-5 rounded-full p-1 transition-colors relative ${autoQuarantine ? 'bg-rose-600' : 'bg-slate-700'}`}
                            >
                                <motion.div
                                    className="w-3 h-3 rounded-full bg-white absolute top-1"
                                    animate={{ left: autoQuarantine ? 24 : 4 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            </button>
                        </div>
                    </div>

                    <div className="h-px bg-white/10" />

                    {/* Thresholds & Retention */}
                    <div className="space-y-5">
                        {/* Alert Threshold */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-end">
                                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Bell size={14} /> Alert Threshold
                                </label>
                                <span className="text-xs font-mono text-amber-400">{alertThreshold} VIOLATIONS/HR</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="20"
                                value={alertThreshold}
                                onChange={(e) => setAlertThreshold(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 hover:accent-amber-400"
                            />
                        </div>

                        {/* Retention Slider */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-end">
                                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Clock size={14} /> Audit Log Retention
                                </label>
                                <span className="text-xs font-mono text-primary">{retention} DAYS</span>
                            </div>
                            <input
                                type="range"
                                min="30"
                                max="365"
                                value={retention}
                                onChange={(e) => setRetention(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary/80"
                            />
                        </div>
                    </div>

                    {/* Action Button */}
                    <button
                        onClick={handleSave}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-xs font-bold tracking-wider transition-all mt-2 ${saved
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20'
                            }`}
                    >
                        <Save size={16} />
                        {saved ? 'CONFIGURATION SAVED' : 'SAVE CONFIGURATION'}
                    </button>
                </div>
            </CardContent>
        </Card>
    );
}

