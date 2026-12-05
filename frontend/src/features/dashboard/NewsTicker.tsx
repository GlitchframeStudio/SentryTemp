import { useState } from 'react';
import { AlertCircle, CheckCircle, Info, Radio } from 'lucide-react';

interface NewsItem {
    id: string;
    type: 'info' | 'warning' | 'success' | 'alert';
    message: string;
    timestamp: string;
}

export function NewsTicker({ items: propItems }: { items?: NewsItem[] }) {
    const [localItems] = useState<NewsItem[]>([
        { id: '1', type: 'success', message: 'SentryTemp Enterprise Core OS Integration Initialized.', timestamp: 'Active' }
    ]);

    const items = propItems || localItems;

    const getIcon = (type: string) => {
        switch (type) {
            case 'alert': return <AlertCircle className="w-3 h-3 text-red-500" />;
            case 'warning': return <AlertCircle className="w-3 h-3 text-yellow-500" />;
            case 'success': return <CheckCircle className="w-3 h-3 text-green-500" />;
            default: return <Info className="w-3 h-3 text-blue-500" />;
        }
    };

    return (
        <div className="w-full glass-card h-10 overflow-hidden relative flex items-center bg-background/50">
            <div className="absolute left-0 top-0 bottom-0 bg-primary/10 px-3 flex items-center gap-2 z-10 border-r border-primary/20 backdrop-blur-sm h-full">
                <Radio className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-xs font-bold text-primary whitespace-nowrap hidden sm:block">LIVE FEED</span>
            </div>

            <div className="scroll-wrapper h-full flex-1 overflow-hidden relative">
                <div className="scroll-content absolute left-0 top-0 h-full flex gap-8 items-center whitespace-nowrap animate-marquee hover:[animation-play-state:paused] pl-4">
                    {[...items, ...items].map((item, i) => ( // Duplicate for seamless loop
                        <div key={`${item.id}-${i}`} className="flex items-center gap-2 text-xs text-muted-foreground mr-8">
                            {getIcon(item.type)}
                            <span className="font-medium text-foreground">{item.message}</span>
                            <span className="opacity-50 text-[10px]">[{item.timestamp}]</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

