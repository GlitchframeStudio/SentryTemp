import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Radar, Scan } from 'lucide-react';
import { motion } from 'framer-motion';

interface Metric {
    label: string;
    value: number; // 0-100
    fullMark: number;
}

export function SecurityPostureRadar({ className = '', data = [] }: { className?: string, data?: Metric[] }) {
    const metrics = data.length > 0 ? data : [
        { label: 'Threat Detect', value: 0, fullMark: 100 },
        { label: 'Response', value: 0, fullMark: 100 },
        { label: 'Compliance', value: 0, fullMark: 100 },
        { label: 'User Risk', value: 0, fullMark: 100 },
        { label: 'Network', value: 0, fullMark: 100 },
    ];

    // --- MATH HELPERS ---
    const numPoints = metrics.length;
    const radius = 80;
    const center = 100;

    // Calculate polar coordinates
    const getPoint = (value: number, index: number, max: number = 100) => {
        const angle = (Math.PI * 2 * index) / numPoints - Math.PI / 2; // Start at top (-90deg)
        const r = (value / max) * radius;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        return `${x},${y}`;
    };

    // Generate Polygon Path
    const getPath = (data: Metric[]) => {
        return data.map((m, i) => getPoint(m.value, i)).join(' ') + ' Z';
    };

    // --- NO SIMULATION ---
    // Real data should be passed via props or fetched here.
    // Preserving static structure for now, but stopping the "fake drift".
    useEffect(() => {
        // No-op for simulation.
        // In a real usage, we would fetch securityAPI.getPosture() here.
    }, []);

    return (
        <Card className={`glass-card flex flex-col ${className}`}>
            <CardHeader className="pb-2 pt-5 px-6">
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        <Radar className="h-4 w-4 text-primary" />
                        <span>Security Posture</span>
                    </CardTitle>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                        <Scan className="h-3 w-3 text-primary animate-pulse" />
                        <span className="text-[10px] font-bold text-primary">SCANNING</span>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col items-center justify-center relative p-4 min-h-[300px]">

                {/* --- RADAR VISUALIZATION --- */}
                <div className="relative w-full h-full max-w-[280px] aspect-square">

                    {/* SVG Layer */}
                    <svg viewBox="0 0 200 200" className="w-full h-full">
                        {/* --- GRID (Concentric Pentagons) --- */}
                        {[20, 40, 60, 80, 100].map((level, i) => (
                            <polygon
                                key={i}
                                points={metrics.map((_, idx) => getPoint(level, idx)).join(' ')}
                                fill="none"
                                stroke="rgba(255,255,255,0.05)"
                                strokeWidth="1"
                            />
                        ))}

                        {/* --- AXES LINES --- */}
                        {metrics.map((_, i) => (
                            <line
                                key={i}
                                x1={center}
                                y1={center}
                                x2={getPoint(100, i).split(',')[0]}
                                y2={getPoint(100, i).split(',')[1]}
                                stroke="rgba(255,255,255,0.05)"
                                strokeWidth="1"
                            />
                        ))}

                        {/* --- DATA POLYGON (Animated) --- */}
                        <motion.polygon
                            points={getPath(metrics)}
                            fill="rgba(16, 185, 129, 0.2)"
                            stroke="#10b981"
                            strokeWidth="2"
                            strokeLinejoin="round"
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{
                                points: getPath(metrics),
                                opacity: 1,
                                scale: 1
                            }}
                            transition={{
                                duration: 1.5,
                                ease: "anticipate"
                            }}
                            style={{ filter: "drop-shadow(0 0 10px rgba(16, 185, 129, 0.3))" }}
                        />

                        {/* --- CORNER DOTS --- */}
                        {metrics.map((m, i) => {
                            const [x, y] = getPoint(m.value, i).split(',').map(Number);
                            return (
                                <motion.circle
                                    key={i}
                                    r="3"
                                    fill="#10b981"
                                    animate={{ cx: x, cy: y } as any}
                                    transition={{ duration: 1.5 }}
                                />
                            );
                        })}
                    </svg>

                    {/* --- LABELS (HTML Overlay for crisp text) --- */}
                    {metrics.map((m, i) => {
                        const positions = [
                            'top-0 left-1/2 -translate-x-1/2 -translate-y-2', // Top
                            'top-[30%] right-[-10px] translate-x-3', // Top Right (shifted for better spacing)
                            'bottom-[20%] right-[-5px] translate-x-2', // Bottom Right
                            'bottom-[20%] left-[-5px] -translate-x-2', // Bottom Left
                            'top-[30%] left-[-10px] -translate-x-2', // Top Left
                        ];

                        return (
                            <div key={i} className={`absolute ${positions[i]} text-[10px] font-medium text-muted-foreground flex flex-col items-center pointer-events-none`}>
                                <span className="text-foreground/80 whitespace-nowrap">{m.label}</span>
                                <span className="text-[9px] text-emerald-500 font-mono">{m.value > 0 ? `${m.value.toFixed(0)}%` : 'PENDING'}</span>
                            </div>
                        );
                    })}

                    {/* --- RADAR SCANNER EFFECT --- */}
                    <div className="absolute inset-0 pointer-events-none animate-spin-slow opacity-20">
                        <div className="w-full h-1/2 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent transform origin-bottom rotate-[0deg] blur-sm"></div>
                    </div>

                </div>

            </CardContent>
        </Card>
    );
}

