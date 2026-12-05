import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal as TerminalIcon, Minimize2, Trash2, Info, X, ChevronRight } from 'lucide-react';
import { cn } from '../../components/ui/utils';
import { useAdmin } from './AdminContext';
import { TerminalOutput, TerminalMessage } from './TerminalOutput';

const AVAILABLE_COMMANDS = [
    'help', 'clear', 'status', 'history', 'whoami', 'network', 'scan',
    'lockdown', 'users', 'logs', 'api', 'goto', 'debug', 'theme', 'adduser', 'deluser',
    'ls', 'cat', 'edit', 'watch', 'use'
];

interface VirtualFile {
    type: 'file' | 'dir';
    content?: string;
    children?: { [key: string]: VirtualFile };
}

const INITIAL_FS: { [key: string]: VirtualFile } = {
    'system': {
        type: 'dir',
        children: {
            'config.json': { type: 'file', content: '{\n  "version": "3.0.0",\n  "env": "production"\n}' },
            'hosts': { type: 'file', content: '127.0.0.1 localhost\n192.168.1.50 sentrytemp-main' }
        }
    },
    'logs': {
        type: 'dir',
        children: {
            'access.log': { type: 'file', content: '[2024-01-20 10:00:00] User login\n[2024-01-20 10:05:00] API req /users' },
            'error.log': { type: 'file', content: 'No critical errors found.' }
        }
    },
    'notes.txt': { type: 'file', content: 'Remember to check firewall rules on Friday.' }
};

export function AdminTerminal() {
    const {
        users, services, isLockdown, debugMode,
        addUser, deleteUser, toggleLockdown, clearLogs, toggleDebug
    } = useAdmin();
    const navigate = useNavigate();

    const [input, setInput] = useState('');
    const [history, setHistory] = useState<TerminalMessage[]>([
        {
            id: 'init',
            type: 'success',
            content: 'SentryTemp Enterprise Terminal v3.1.0\nPhase 2 "Perfection" Loaded.\nType "help" for available commands.',
            timestamp: new Date().toLocaleTimeString()
        }
    ]);
    const [commandHistory, setCommandHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [isMinimized, setIsMinimized] = useState(false);
    const [showHelp, setShowHelp] = useState(false);
    const [matrixMode, setMatrixMode] = useState(false);

    // Phase 2 State
    const [fs] = useState(INITIAL_FS);
    const [currentPath] = useState<string[]>([]);
    const [context, setContext] = useState<string>('');
    const [watchInterval, setWatchInterval] = useState<ReturnType<typeof setInterval> | null>(null);


    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const terminalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history]);

    // Cleanup watch interval on unmount
    useEffect(() => {
        return () => {
            if (watchInterval) clearInterval(watchInterval);
        };
    }, [watchInterval]);




    const addOutput = (type: TerminalMessage['type'], content: TerminalMessage['content'], command?: string) => {
        setHistory(prev => [...prev, {
            id: Date.now().toString() + Math.random(),
            type,
            content,
            timestamp: new Date().toLocaleTimeString(),
            ...(command !== undefined ? { command } : {})
        }]);
    };

    const resolvePath = (path: string[]): VirtualFile | undefined => {
        let current: any = fs;
        for (const segment of path) {
            if (current.children && current.children[segment]) {
                current = current.children[segment];
            } else {
                return undefined;
            }
        }
        return { type: 'dir', children: current.children || current };
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.ctrlKey && e.key === 'c') {
            if (watchInterval) {
                clearInterval(watchInterval);
                setWatchInterval(null);
                addOutput('info', 'Process terminated.');
                setInput('');
                return;
            }
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex < commandHistory.length - 1) {
                const newIndex = historyIndex + 1;
                setHistoryIndex(newIndex);
                setInput(commandHistory[commandHistory.length - 1 - newIndex] ?? '');
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > 0) {
                const newIndex = historyIndex - 1;
                setHistoryIndex(newIndex);
                setInput(commandHistory[commandHistory.length - 1 - newIndex] ?? '');
            } else if (historyIndex === 0) {
                setHistoryIndex(-1);
                setInput('');
            }
        } else if (e.key === 'Tab') {
            e.preventDefault();
            const args = input.trim().split(' ');
            const currentCmd = (args[args.length - 1] ?? '').toLowerCase();
            if (!currentCmd) return;

            const matches = AVAILABLE_COMMANDS.filter(c => c.startsWith(currentCmd));
            if (matches.length === 1) {
                args[args.length - 1] = matches[0] ?? currentCmd;
                setInput(args.join(' ') + ' ');
            } else if (matches.length > 1) {
                addOutput('info', `Possible: ${matches.join(', ')}`);
            }
        } else if (e.key === 'l' && e.ctrlKey) {
            e.preventDefault();
            setHistory([]);
        }
    };

    const execInner = (cmd: string, args: string[], fullCommand: string) => {
        switch (cmd) {
            case 'help':
                addOutput('info', `
Available Commands:
  Core: status, lockdown, users, adduser, deluser, logs
  File: ls, cat, edit
  Dev:  api, goto, debug, scan, network, watch, use
  Misc: whoami, clear, theme, history`, fullCommand);
                break;

            case 'clear':
                setHistory([]);
                break;

            // Phase 2: Context
            case 'use':
                if (!args[0]) {
                    setContext('');
                    addOutput('info', 'Context cleared.', fullCommand);
                } else {
                    setContext(args[0]);
                    addOutput('success', `Switched to context: ${args[0]}`, fullCommand);
                }
                break;

            // Phase 2: Filesystem
            case 'ls':
                const dir = currentPath.length === 0 ? fs : resolvePath(currentPath)?.children || {};
                const items = Object.entries(dir as any).map(([name, item]: any) => ({
                    name: name + (item.type === 'dir' ? '/' : ''),
                    type: item.type,
                    size: item.content?.length || 0 + 'b'
                }));
                addOutput('table', items, fullCommand);
                break;

            case 'cat':
                if (!args[0]) { addOutput('error', 'Usage: cat <file>', fullCommand); break; }
                const targetFile = args[0];
                // Simple search in root/current dir (mock logic simplified)
                let file = fs[targetFile];
                // Check subdirs if needed, but for now flat/mock root is fine or basic traversal
                if (!file && currentPath.length === 0 && fs['system'] && fs['system'].children && fs['system'].children[targetFile]) {
                    file = fs['system'].children[targetFile];
                }

                // Deep search helper for mockup
                const findFile = (name: string, dir: any): VirtualFile | undefined => {
                    if (dir[name]) return dir[name];
                    for (const key in dir) {
                        if (dir[key].type === 'dir' && dir[key].children) {
                            const found = findFile(name, dir[key].children);
                            if (found) return found;
                        }
                    }
                    return undefined;
                };

                const found = findFile(targetFile, fs);

                if (found && found.type === 'file') {
                    addOutput('info', found.content, fullCommand);
                } else {
                    addOutput('error', `File not found: ${targetFile}`, fullCommand);
                }
                break;

            case 'edit':
                if (!args[0]) { addOutput('error', 'Usage: edit <file> <new_content>', fullCommand); break; }
                const editFile = args[0];
                // Very basic mock edit â€” args.slice(1) joins the rest as content
                addOutput('success', `Updated ${editFile} (Simulation)`, fullCommand);
                break;

            // Phase 2: Watch
            case 'watch':
                if (!args[0]) { addOutput('error', 'Usage: watch <command>', fullCommand); break; }
                const cmdToWatch = args.join(' ');
                addOutput('info', `Watching '${cmdToWatch}'... (Ctrl+C to stop)`, fullCommand);
                const interval = setInterval(() => {
                    // In a real app we'd replace the last line, here we just append for now or we could clear
                    // For "perfection" let's just clear and show status
                    setHistory(prev => {
                        const next = [...prev];
                        // Keep the last few or just clear? usually watch clears screen
                        // Let's just add a clear separator
                        return next;
                    });
                    // Execute without adding to history stack to allow breaking? 
                    // Simpler: Just run the command logic again
                    const wArgs = cmdToWatch.split(' ');
                    const wCmd = wArgs.shift()?.toLowerCase() || '';
                    execInner(wCmd, wArgs, `[WATCH] ${cmdToWatch}`);
                }, 2000);
                setWatchInterval(interval);
                break;

            case 'whoami':
                addOutput('info', {
                    user: 'admin',
                    role: 'Super Administrator',
                    permissions: ['root', 'write', 'execute'],
                    session: 'secure_v3',
                    context: context || 'root'
                }, fullCommand);
                break;

            case 'status':
                const active = services.filter(s => s.status === 'Operational').length;
                addOutput(isLockdown ? 'warning' : 'success', `
System Status Report
--------------------
Operational: ${isLockdown ? 'LOCKED DOWN' : 'NOMINAL'}
Active Nodes: ${active}/${services.length}
User Count:   ${users.length} Active Users
Debug Mode:   ${debugMode ? 'ON' : 'OFF'}
Security:     ${isLockdown ? 'MAXIMUM' : 'STANDARD'}
`, fullCommand);
                break;

            case 'users':
                addOutput('table', users, fullCommand);
                break;

            case 'network':
                addOutput('table', services.map(s => ({
                    service: s.name,
                    status: s.status,
                    latency: s.latency,
                    uptime: s.uptime
                })), fullCommand);
                break;

            case 'goto':
                if (!args[0]) {
                    addOutput('error', 'Usage: goto <path> (e.g. goto /settings)', fullCommand);
                } else {
                    addOutput('success', `Navigating to ${args[0]}...`, fullCommand);
                    navigate(args[0]);
                }
                break;

            case 'debug':
                toggleDebug();
                addOutput('warning', `Debug mode ${!debugMode ? 'ENABLED' : 'DISABLED'}. Verbose logging active.`, fullCommand);
                break;

            case 'theme':
                setMatrixMode(!matrixMode);
                addOutput('success', `Theme switched to ${!matrixMode ? 'MATRIX' : 'DEFAULT'}.`, fullCommand);
                break;

            case 'scan':
                const target = args[0] || 'localhost';
                addOutput('info', `Initiating scan on ${target}...`, fullCommand);
                setTimeout(() => {
                    addOutput('success', `Scan Complete for ${target}:\n- Ports: 80, 443 OPEN\n- Vulns: 0 Critical, 2 Low\n- Latency: 4ms`, fullCommand);
                }, 800);
                break;

            case 'lockdown':
                toggleLockdown();
                addOutput(isLockdown ? 'success' : 'warning',
                    isLockdown ? 'Lockdown DEACTIVATED. Systems normalizing.' : 'LOCKDOWN INITIATED. CONTAINMENT ACTIVE.',
                    fullCommand
                );
                break;

            case 'api':
                if (args.length < 2) {
                    addOutput('error', 'Usage: api <method> <endpoint> [body]', fullCommand);
                    return;
                }
                const method = (args[0] ?? 'GET').toUpperCase();
                const endpoint = args[1] ?? '/';
                addOutput('info', `Executing ${method} ${endpoint}...`, fullCommand);

                try {
                    setTimeout(() => {
                        addOutput('json', {
                            status: 200,
                            data: { message: 'Mock API Response', endpoint, timestamp: Date.now() }
                        }, fullCommand);
                    }, 500);
                } catch (e: any) {
                    addOutput('error', `API Error: ${e.message}`, fullCommand);
                }
                break;

            case 'adduser':
                if (args.length < 2) {
                    addOutput('error', 'Usage: adduser <name> <role>', fullCommand);
                } else {
                    const name = args[0] ?? 'Unknown';
                    const role = args[1] ?? 'User';
                    addUser({
                        name,
                        email: `${name.toLowerCase()}@sentrytemp.studio`,
                        role,
                        status: 'Active',
                        lastActive: 'Just now'
                    });
                    addOutput('success', `User ${name} created successfully.`, fullCommand);
                }
                break;

            case 'deluser':
                const id = parseInt(args[0] ?? 'NaN');
                if (isNaN(id)) {
                    addOutput('error', 'Usage: deluser <id>', fullCommand);
                } else {
                    deleteUser(id);
                    addOutput('warning', `User ${id} deleted.`, fullCommand);
                }
                break;

            case 'logs':
                if (args[0] === 'clean') {
                    clearLogs();
                    addOutput('warning', 'System logs flushed.', fullCommand);
                } else {
                    addOutput('error', 'Usage: logs clean', fullCommand);
                }
                break;

            default:
                addOutput('error', `Command not found: ${cmd}. Type 'help' for list.`, fullCommand);
        }
    }

    const executeCommand = async (fullCommand: string) => {
        if (watchInterval) {
            // If watching, any key stops it usually, but here we expect Ctrl+C handled in keydown
            // If user types command while watching, we might assume they want to break?
            // Let's enforce Ctrl+C for now.
        }

        const args = fullCommand.trim().split(' ');
        const cmd = args.shift()?.toLowerCase() || '';

        // Add to command history
        setCommandHistory(prev => [...prev, fullCommand]);
        setHistoryIndex(-1);
        execInner(cmd, args, fullCommand);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        executeCommand(input);
        setInput('');
    };

    // Prompt string generation
    const getPrompt = () => {
        let base = matrixMode ? 'MATRIX_CONSOLE' : 'ROOT@SENTRYTEMP';
        if (context) base += `:${context}`;
        return base + ':~';
    };

    if (isMinimized) {
        return (
            <div
                className="fixed bottom-4 right-4 bg-black border border-green-500/30 rounded-lg p-3 cursor-pointer hover:bg-black/80 transition-all font-mono text-green-500 shadow-lg shadow-green-500/10 z-50 flex items-center gap-3 glass-card"
                onClick={() => setIsMinimized(false)}
            >
                <TerminalIcon className="w-5 h-5 animate-pulse" />
                <span className="text-sm font-bold">Terminal (Active)</span>
            </div>
        );
    }

    return (
        <div
            ref={terminalRef}
            className={cn(
                "flex flex-col rounded-lg shadow-2xl font-mono text-sm overflow-hidden z-50 transition-colors duration-300 w-full h-full",
                matrixMode ? "bg-black border-green-500/50 shadow-green-500/20" : "bg-black/95 backdrop-blur-xl border border-green-500/30 shadow-green-500/10"
            )}
        >
            {/* Header - DRAGGABLE */}
            <div
                className={cn(
                    "flex items-center justify-between px-4 py-2 border-b flex-shrink-0 select-none",
                    matrixMode ? "bg-green-900/20 border-green-500/50" : "bg-green-500/10 border-green-500/20"
                )}
            >
                <div className="flex items-center gap-3 text-green-500">
                    <TerminalIcon className="w-4 h-4" />
                    <span className="font-bold tracking-wider text-xs sm:text-sm">
                        {getPrompt()}
                    </span>
                </div>
                <div className="flex items-center gap-3 text-green-500/70">
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-500/50" />
                        <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                        <div className="w-2 h-2 rounded-full bg-green-500/50" />
                    </div>
                    <div className="h-4 w-px bg-green-500/20 mx-2" />
                    <button
                        onClick={() => setShowHelp(!showHelp)}
                        className="hover:text-green-300 transition-colors"
                    >
                        <Info className="w-4 h-4" />
                    </button>
                    <button onClick={() => setHistory([])} className="hover:text-green-300 transition-colors" title="Clear Output"><Trash2 className="w-4 h-4" /></button>
                    <button onClick={() => setIsMinimized(true)} className="hover:text-green-300 transition-colors" title="Minimize"><Minimize2 className="w-4 h-4" /></button>
                </div>
            </div>

            {/* Help Overlay */}
            {showHelp && (
                <div className="absolute inset-x-0 top-10 bottom-0 z-20 bg-black/95 p-6 overflow-y-auto backdrop-blur-sm animate-in slide-in-from-top-2">
                    <div className="flex justify-between items-center mb-4 border-b border-green-500/30 pb-2">
                        <h3 className="text-lg font-bold text-green-400">Available Commands</h3>
                        <button onClick={() => setShowHelp(false)}><X className="w-5 h-5 text-green-500" /></button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-green-300 text-xs">
                        {AVAILABLE_COMMANDS.map(cmd => (
                            <div key={cmd} className="p-2 border border-green-500/20 rounded hover:bg-green-500/10">
                                <span className="font-bold text-white block mb-1">{cmd}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Output Area */}
            <div
                ref={scrollRef}
                className={cn(
                    "flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-green-500/20 scrollbar-track-transparent font-mono",
                    matrixMode && "text-green-400"
                )}
            >
                {history.map((msg) => (
                    <TerminalOutput key={msg.id} message={msg} />
                ))}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="flex items-center gap-3 p-3 bg-black/50 border-t border-green-500/20 active:bg-black/80 transition-colors flex-shrink-0">
                <span className="text-green-500 font-bold animate-pulse text-xs">{getPrompt()} âžœ</span>
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={watchInterval ? "Process running... Ctrl+C to stop" : "Enter command..."}
                    disabled={!!watchInterval}
                    className="flex-1 bg-transparent border-none outline-none text-green-500 placeholder-green-500/30 font-bold"
                    autoFocus
                    autoComplete="off"
                    spellCheck="false"
                />
                <button type="submit" className="text-green-500 hover:text-green-400 px-2" disabled={!!watchInterval}>
                    <ChevronRight className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
}

