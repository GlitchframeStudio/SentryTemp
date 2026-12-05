import { cn } from '../../components/ui/utils';

export interface TerminalMessage {
    id: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'json' | 'table';
    content: any;
    timestamp: string;
    command?: string;
}

interface TerminalOutputProps {
    message: TerminalMessage;
}

export function TerminalOutput({ message }: TerminalOutputProps) {
    const { type, content, timestamp, command } = message;

    const getBorderColor = () => {
        switch (type) {
            case 'error': return 'border-red-500 text-red-400';
            case 'warning': return 'border-yellow-500 text-yellow-500';
            case 'success': return 'border-green-500 text-green-400';
            case 'json': return 'border-purple-500 text-purple-300';
            case 'table': return 'border-cyan-500 text-cyan-300';
            default: return 'border-blue-500 text-blue-300';
        }
    };

    const renderContent = () => {
        if (type === 'json') {
            return (
                <pre className="text-xs bg-black/50 p-2 rounded overflow-x-auto text-purple-300">
                    {JSON.stringify(content, null, 2)}
                </pre>
            );
        }

        if (type === 'table' && Array.isArray(content) && content.length > 0) {
            const keys = Object.keys(content[0]);
            return (
                <div className="overflow-x-auto">
                    <table className="min-w-full text-xs text-left">
                        <thead className="border-b border-cyan-500/30 text-cyan-500">
                            <tr>
                                {keys.map(k => <th key={k} className="px-2 py-1 uppercase">{k}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {content.map((row: any, i: number) => (
                                <tr key={i} className="border-b border-cyan-500/10 hover:bg-cyan-500/5">
                                    {keys.map(k => (
                                        <td key={k} className="px-2 py-1 align-top relative group">
                                            {typeof row[k] === 'object' ? JSON.stringify(row[k]) : String(row[k])}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        }

        return <pre className="whitespace-pre-wrap font-inherit text-sm leading-relaxed">{String(content)}</pre>;
    };

    return (
        <div className="space-y-1 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 opacity-60 text-xs select-none">
                <span>[{timestamp}]</span>
                {command && (
                    <>
                        <span className="text-green-500 font-bold">âžœ</span>
                        <span>{command}</span>
                    </>
                )}
            </div>
            <div className={cn("pl-4 border-l-2 py-1", getBorderColor())}>
                {renderContent()}
            </div>
        </div>
    );
}

