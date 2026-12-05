import { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Cpu, HardDrive, Cpu as MemoryIcon } from 'lucide-react';

interface LocalTelemetryGraphProps {
    className?: string;
    cpuLoad?: number;
    memoryUsage?: number;
    activeScans?: number;
}

interface Particle {
    x: number;
    y: number;
    size: number;
    baseX: number;
    baseY: number;
}

interface Pulse {
    sourceIndex: number;
    targetIndex: number;
    progress: number;
    duration: number;
}

// Gentle Easing
const easeInOutQuad = (t: number): number => {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
};

export function LocalTelemetryGraph({
    className = '',
    cpuLoad = 0,
    memoryUsage = 0,
    activeScans = 0
}: LocalTelemetryGraphProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cpuRef = useRef(cpuLoad);
    const memRef = useRef(memoryUsage);

    // Keep refs synced for anime loop without triggering re-binds
    useEffect(() => {
        cpuRef.current = cpuLoad;
        memRef.current = memoryUsage;
    }, [cpuLoad, memoryUsage]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let resizeObserver = new ResizeObserver(() => {
            const parent = canvas.parentElement;
            if (parent) {
                canvas.width = parent.clientWidth;
                canvas.height = parent.clientHeight;
            }
        });

        if (canvas.parentElement) {
            resizeObserver.observe(canvas.parentElement);
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        }

        // --- RIGID GRID SYSTEM ---
        const particles: Particle[] = [];
        const cellWidth = 60; // Fixed spacing
        const cellHeight = 50;

        // Ensure we spawn enough cols to cover wide screens + buffer
        const cols = Math.ceil(2000 / cellWidth) + 4;
        const rows = 6;

        // Generate Grid
        for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) {
                const offsetX = (Math.random() - 0.5) * 20;
                const offsetY = (Math.random() - 0.5) * 20;

                particles.push({
                    x: c * cellWidth + offsetX,
                    y: r * cellHeight + offsetY + 20,
                    size: Math.random() * 2 + 1,
                    baseX: c * cellWidth + offsetX,
                    baseY: r * cellHeight + offsetY + 20
                });
            }
        }

        let pulses: Pulse[] = [];
        let scrollOffset = 0;
        let animationFrameId: number;

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Dynamic variables based on physical telemetry load
            const cpu = cpuRef.current;
            const mem = memRef.current;

            // Hardware Mapping rules:
            // High CPU = fast scrolling mesh and highly frequent pulses
            // High RAM = denser / brighter mesh grid connection opacity

            const scrollSpeed = 0.05 + (cpu / 100) * 0.4; // 0.05 -> 0.45 horizontal drift
            const linkOpacityBase = 0.1 + (mem / 100) * 0.3; // 0.1 -> 0.4 mesh brightness
            const pulseFrequency = 0.001 + (cpu / 100) * 0.02; // Spike pulse packet frequency under CPU load
            const packetSpeed = 200 - (cpu / 100) * 120; // Lower duration = faster travel

            scrollOffset += scrollSpeed;
            const totalGridWidth = cols * cellWidth;

            // Draw Net Color - Shift red if critical
            const isCritical = cpu > 85;
            ctx.fillStyle = isCritical ? 'rgba(244, 63, 94, 0.4)' : 'rgba(16, 185, 129, 0.4)';

            const screenPoints: { x: number, y: number, p: Particle, index: number }[] = [];

            particles.forEach((p, i) => {
                let sx = p.baseX - scrollOffset;

                while (sx < -100) sx += totalGridWidth;
                while (sx > totalGridWidth - 100) sx -= totalGridWidth;

                if (sx > -100 && sx < canvas.width + 100) {
                    screenPoints.push({ x: sx, y: p.baseY, p, index: i });
                    ctx.beginPath();
                    ctx.arc(sx, p.baseY, p.size, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            // Connections & Pulses
            for (let i = 0; i < screenPoints.length; i++) {
                const p1 = screenPoints[i];
                if (!p1) continue;

                for (let j = i + 1; j < screenPoints.length; j++) {
                    const p2 = screenPoints[j];
                    if (!p2) continue;

                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;

                    if (Math.abs(dx) > 120 || Math.abs(dy) > 100) continue;

                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        const opacity = (1 - (dist / 120)) * linkOpacityBase;
                        ctx.strokeStyle = isCritical ? `rgba(244, 63, 94, ${opacity})` : `rgba(16, 185, 129, ${opacity})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();

                        // Spawn dynamic pulses matching realtime load
                        if (pulses.length < Math.max(5, (cpu / 10)) && Math.random() < pulseFrequency) {
                            const isMovingLeft = p1.x > p2.x;
                            const sourceParams = isMovingLeft ? p1 : p2;
                            const targetParams = isMovingLeft ? p2 : p1;

                            if (sourceParams && targetParams) {
                                pulses.push({
                                    sourceIndex: sourceParams.index,
                                    targetIndex: targetParams.index,
                                    progress: 0,
                                    duration: packetSpeed + Math.random() * 50
                                });
                            }
                        }
                    }
                }
            }

            // --- DRAW LOCAL PACKETS (Pulses) ---
            ctx.fillStyle = isCritical ? '#fb7185' : '#4ade80';
            for (let i = pulses.length - 1; i >= 0; i--) {
                const pulse = pulses[i];
                if (!pulse) continue;

                pulse.progress += 1 / pulse.duration;

                if (pulse.progress >= 1) {
                    pulses.splice(i, 1);
                    continue;
                }

                const p1Base = particles[pulse.sourceIndex];
                const p2Base = particles[pulse.targetIndex];

                if (p1Base && p2Base) {
                    let x1 = p1Base.baseX - scrollOffset;
                    let x2 = p2Base.baseX - scrollOffset;

                    while (x1 < -100) x1 += totalGridWidth;
                    while (x2 < -100) x2 += totalGridWidth;

                    if (Math.abs(x1 - x2) <= 500) {
                        const ease = easeInOutQuad(pulse.progress);
                        const cx = x1 + (x2 - x1) * ease;
                        const cy = p1Base.baseY + (p2Base.baseY - p1Base.baseY) * ease;

                        if (cx > -10 && cx < canvas.width + 10) {
                            ctx.shadowBlur = isCritical ? 10 : 6;
                            ctx.shadowColor = isCritical ? 'rgba(244, 63, 94, 0.8)' : 'rgba(74, 222, 128, 0.8)';
                            ctx.beginPath();
                            ctx.arc(cx, cy, isCritical ? 3 : 2, 0, Math.PI * 2);
                            ctx.fill();
                            ctx.shadowBlur = 0;
                        }
                    }
                }
            }

            animationFrameId = requestAnimationFrame(render);
        };

        animationFrameId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(animationFrameId);
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <Card className={`glass-card relative overflow-hidden flex flex-col ${className} ${cpuLoad > 85 ? 'border-rose-500/40' : 'border-emerald-500/20'}`}>
            <CardHeader className="pb-0 pt-5 px-6 z-20 relative">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                            <HardDrive className={`h-4 w-4 ${cpuLoad > 85 ? 'text-rose-500' : 'text-emerald-500'}`} />
                            <span>Local System Telemetry</span>
                        </CardTitle>
                        <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-3xl font-bold tracking-tight text-foreground">{cpuLoad.toFixed(1)}%</span>
                            <span className={`text-sm font-medium mt-1 flex items-center gap-1 ${cpuLoad > 85 ? 'text-rose-500' : 'text-emerald-500'}`}>
                                <Cpu className="h-3 w-3" /> CPU Load
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cpuLoad > 85 ? 'bg-rose-950/40 border border-rose-500/20 text-rose-500' : 'bg-emerald-950/40 border border-emerald-500/20 text-emerald-500'}`}>
                            <span className="relative flex h-2 w-2">
                                <span className={`relative inline-flex rounded-full h-2 w-2 ${cpuLoad > 85 ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`}></span>
                            </span>
                            {cpuLoad > 85 ? 'CRITICAL LOAD' : 'STABLE'}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium">
                            <span className="flex items-center gap-1.5">
                                <MemoryIcon className="h-3 w-3 text-blue-400" />
                                Mem: {memoryUsage.toFixed(1)}%
                            </span>
                            <span className="flex items-center gap-1.5">
                                {activeScans > 0 ? (
                                    <>
                                        <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse"></span>
                                        <span className="text-yellow-500">I/O Wait</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full"></span>
                                        <span>I/O Idle</span>
                                    </>
                                )}
                            </span>
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="p-0 flex-1 relative min-h-[220px]">
                <div className="absolute inset-0 w-full h-full p-2">
                    <canvas ref={canvasRef} className="w-full h-full block rounded-b-lg mix-blend-screen" />
                </div>

                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,0,0,0.4)_100%)] pointer-events-none"></div>
            </CardContent>
        </Card>
    );
}

