import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { ScrollArea } from '../../components/ui/ScrollArea';
import { ScrollIndicator } from '../../components/ui/ScrollIndicator';
import { Terminal, Send, Bot, User, Sparkles, Loader2, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAI } from './AIContext';

interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: Date;
    loading?: boolean;
    toolCall?: {
        name: string;
        input: string;
        status: 'running' | 'complete' | 'failed';
        result?: string;
    };
    threatCard?: {
        type: 'malware' | 'scam' | 'safe';
        score: number;
        target: string;
    };
}

export function AIChatInterface() {
    const { activePersona, isExpertMode, mcpServers, provider, baseUrl, temperature, maxTokens, apiKey, systemPromptOverride } = useAI();

    // Derived state for initial message
    const getInitialMessage = () => {
        const activeTools = mcpServers.filter(s => s.status === 'connected').map(s => s.name).join(', ');

        if (activePersona === 'red-team') {
            return `Red Team Operator active. Connected to: [${activeTools}]. Ready for offensive simulation and vulnerability modification.`;
        }
        if (activePersona === 'forensics') {
            return `Forensic Investigator ready. Artifacts loaded from: [${activeTools}]. Awaiting log files or memory dumps for analysis.`;
        }
        return `SentryTemp Analyst Online. Integrated Systems: [${activeTools}]. How can I assist with threat detection today?`;
    };

    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            role: 'ai',
            content: getInitialMessage(),
            timestamp: new Date()
        }
    ]);

    // Update welcome message if persona changes (interaction detail)
    useEffect(() => {
        // Optional: clear chat or add system note when persona changes? 
        // For now, let's just add a system note if the chat isn't empty
        if (messages.length > 1) {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'ai',
                content: `**System Update:** Persona switched to **${activePersona.toUpperCase()}**. Context re-aligned.`,
                timestamp: new Date()
            }]);
        } else {
            // Reset if it was just the welcome message
            setMessages([{
                id: 'welcome',
                role: 'ai',
                content: getInitialMessage(),
                timestamp: new Date()
            }]);
        }
    }, [activePersona]);

    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (viewportRef.current) {
            setTimeout(() => {
                viewportRef.current?.scrollTo({ top: viewportRef.current.scrollHeight, behavior: 'smooth' });
            }, 100);
        }
    }, [messages, isTyping]);

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const userInput = inputValue;
        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: userInput,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsTyping(true);

        // Command Parsing Logic
        if (userInput.startsWith('/')) {
            await handleCommand(userInput);
        } else {
            await handleStandardChat(userInput);
        }
    };

    const handleCommand = async (command: string) => {
        const [cmd, ...args] = command.split(' ');
        const target = args.join(' ');

        // 1. RESEARCH COMMAND
        if (cmd === '/research') {
            // Check if Brave Search is active
            const hasSearch = mcpServers.find(s => s.name === 'Brave Search' && s.status === 'connected');
            if (!hasSearch) {
                await new Promise(r => setTimeout(r, 600));
                addAiMessage("âš ï¸ **Error:** 'Brave Search' MCP tool is currently disconnected. Please enable it in the Control Center to perform web research.");
                setIsTyping(false);
                return;
            }

            await simulateToolCall(
                'mcp:brave-search',
                `Searching recent CVEs for: ${target}`,
                `Found 5 critical vulnerabilities related to "${target}" in the last 30 days. Top result: CVE-2025-9921 (RCE in Network Stack).`
            );
            addAiMessage(`**Research Report:**\n\nIdentified Critical Vulnerability **CVE-2025-9921**. \n\n**Impact:** Remote Code Execution.\n**Mitigation:** Verify patch level > v4.2. \nI have monitored the threat feeds and confirmed this is being actively exploited in the wild.`);
        }
        // 2. CHECK COMMAND (Malware/Scam)
        else if (cmd === '/check') {
            await simulateToolCall(
                'mcp:security_scanner',
                `Analyzing Reputation: ${target}`,
                `Reputation Score: 15/100 (High Risk)`
            );

            const isMalicious = Math.random() > 0.3; // Demo logic
            const score = isMalicious ? 95 : 10;

            addAiMessage(`Analysis Complete for \`${target}\`. Detailed threat card below.`, {
                threatCard: {
                    type: isMalicious ? 'malware' : 'safe',
                    score: score,
                    target: target
                }
            });
        }
        // 3. SCAN COMMAND
        else if (cmd === '/scan') {
            if (!isExpertMode) { // Only expert personas can scan? Just a flavor check
                // Optional flavor text
            }

            await simulateToolCall(
                'mcp:nmap',
                `Scanning ports on host: ${target}`,
                `Open Ports: 22, 80, 443, 8080. Service Detection: Apache/2.4.41`
            );
            addAiMessage(`**Network Scan Results (Target: ${target}):**\n\n- **Port 22 (SSH):** Open (Weak Cipher detected)\n- **Port 80/443:** Web Server Active\n- **Port 8080:** Tomcat Admin (Potential exposure)\n\nRecommendation: Restrict access to port 8080 immediately.`);
        }
        // DEFAULT HELP
        else {
            await new Promise(r => setTimeout(r, 600)); // Brief pause
            addAiMessage(`Command not recognized. active commands:\n- /research [topic] - Search web for intel\n- /check [url/file] - Scan for malware\n- /scan [ip] - network reconnaissance`);
        }

        setIsTyping(false);
    };

    const handleStandardChat = async (input: string) => {
        try {
            // "Thinking" indicator
            await new Promise(r => setTimeout(r, 600));

            // Setup system prompt based on persona and settings
            let systemPrompt = getInitialMessage();
            if (systemPromptOverride) {
                systemPrompt = systemPromptOverride;
            }
            if (isExpertMode) {
                systemPrompt += " Use highly technical terminology. Be concise and authoritative.";
            }

            // Prepare Endpoint
            let endpoint = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
            if (endpoint.includes('11434') && !endpoint.includes('/v1') && !endpoint.includes('/api')) {
                endpoint += '/v1/chat/completions';
            } else if (provider === 'openai' && !endpoint.includes('/v1')) {
                endpoint = 'https://api.openai.com/v1/chat/completions';
            }

            const payload = {
                model: provider === 'openai' ? 'gpt-4o' : 'llama3', // Default local model targeting
                messages: [
                    { role: 'system', content: systemPrompt },
                    // Pass last 5 context messages, wrapping to standard roles
                    ...messages.slice(-5).map(m => ({
                        role: m.role === 'ai' ? 'assistant' : 'user',
                        content: m.content
                    })),
                    { role: 'user', content: input }
                ],
                temperature: temperature,
                max_tokens: maxTokens,
            };

            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
            };
            if (apiKey) {
                headers['Authorization'] = `Bearer ${apiKey}`;
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`Model API returned ${response.status}`);
            }

            const data = await response.json();
            const reply = data.choices?.[0]?.message?.content || data.response || "No response generated by model.";

            addAiMessage(reply);
        } catch (err: any) {
            console.error('AI Request Error:', err);
            addAiMessage(`Connection to AI Model failed: ${err.message}. Local heuristics active.`);
        }
        setIsTyping(false);
    };

    // Helper to visualize "Thinking" / Tool use
    const simulateToolCall = async (toolName: string, input: string, result: string) => {
        const id = Date.now().toString() + '-tool';

        // Add "Running" Tool Message
        setMessages(prev => [...prev, {
            id,
            role: 'ai',
            content: '',
            timestamp: new Date(),
            toolCall: { name: toolName, input, status: 'running' }
        }]);

        await new Promise(r => setTimeout(r, 1500)); // Fake work time

        // Update to "Complete"
        setMessages(prev => prev.map(m =>
            m.id === id
                ? { ...m, toolCall: { ...m.toolCall!, status: 'complete', result } }
                : m
        ));
    };

    const addAiMessage = (content: string, extras?: Partial<Message>) => {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'ai',
            content,
            timestamp: new Date(),
            ...extras
        }]);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="h-full flex flex-col gap-4">


            {/* Chat Window */}
            < Card className="glass-card flex-1 flex flex-col relative overflow-hidden ring-1 ring-white/10 min-h-0" >
                <CardHeader className="pb-3 border-b border-white/5 bg-background/20 backdrop-blur-md z-10">
                    <CardTitle className="flex items-center justify-between text-base">
                        <div className="flex items-center gap-3">
                            <Sparkles className={`h-5 w-5 ${activePersona === 'red-team' ? 'text-rose-500' : activePersona === 'forensics' ? 'text-amber-500' : 'text-primary'} animate-pulse`} />
                            <span className="font-semibold tracking-wide text-white/90">AI Assistant</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className={`text-xs ${mcpServers.filter(s => s.status === 'connected').length > 0 ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${mcpServers.filter(s => s.status === 'connected').length > 0 ? 'bg-emerald-500' : 'bg-yellow-500'} animate-pulse mr-1.5`} />
                                {mcpServers.filter(s => s.status === 'connected').length} MCP Active
                            </Badge>
                        </div>
                    </CardTitle>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col p-0 min-h-0 relative bg-black/20">
                    {/* Chat Area */}
                    <ScrollArea className="flex-1 p-4" viewportRef={viewportRef}>
                        <div className="space-y-6 pb-4">
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                                >
                                    {/* Tool Call Visualization */}
                                    {msg.toolCall && (
                                        <div className="mb-2 ml-10 max-w-[80%]">
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card/40 px-3 py-2 rounded-md border border-white/5 font-mono">
                                                {msg.toolCall.status === 'running' ? (
                                                    <Loader2 className="h-3 w-3 animate-spin text-primary" />
                                                ) : (
                                                    <Terminal className="h-3 w-3 text-emerald-400" />
                                                )}
                                                <span className="text-primary opacity-80">{msg.toolCall.name}</span>
                                                <span className="opacity-50 mx-1">âžœ</span>
                                                <span className="truncate max-w-[200px]">{msg.toolCall.input}</span>
                                            </div>
                                            {msg.toolCall.status === 'complete' && (
                                                <div className="mt-1 ml-4 text-[10px] text-emerald-400/70 font-mono border-l border-white/10 pl-2">
                                                    âœ” Task completed successfully
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Main Message Bubble */}
                                    {msg.content && (
                                        <div className={`flex items-start max-w-[85%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${msg.role === 'user' ? 'bg-primary/20 border-primary/30' : 'bg-card border-white/10'}`}>
                                                {msg.role === 'user' ? <User className="h-4 w-4 text-primary" /> : <Bot className="h-4 w-4 text-foreground" />}
                                            </div>

                                            <div className="flex flex-col gap-2 w-full">
                                                <div className={`p-4 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-primary/10 border border-primary/20 text-foreground rounded-tr-none' : 'bg-card/60 border border-white/5 text-foreground rounded-tl-none shadow-sm'}`}>
                                                    {msg.content}
                                                </div>

                                                {/* Threat Card Attachment */}
                                                {msg.threatCard && (
                                                    <div className={`mt-1 p-0 overflow-hidden rounded-lg border ${msg.threatCard.type === 'malware' ? 'border-rose-500/50 bg-rose-500/5' : 'border-emerald-500/50 bg-emerald-500/5'}`}>
                                                        <div className={`px-4 py-2 border-b flex justify-between items-center ${msg.threatCard.type === 'malware' ? 'bg-rose-500/10 border-rose-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                                                            <span className="font-bold text-xs uppercase flex items-center gap-2">
                                                                {msg.threatCard.type === 'malware' ? <Shield className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
                                                                {msg.threatCard.type === 'malware' ? 'Threat Detected' : 'Safe Content'}
                                                            </span>
                                                            <span className="font-mono text-xs opacity-80">{msg.threatCard.score}/100 Risk</span>
                                                        </div>
                                                        <div className="p-4 grid gap-2">
                                                            <div className="flex justify-between text-xs">
                                                                <span className="text-muted-foreground">Target:</span>
                                                                <span className="font-mono select-all">{msg.threatCard.target}</span>
                                                            </div>
                                                            <div className="flex justify-between text-xs">
                                                                <span className="text-muted-foreground">Scanners:</span>
                                                                <span>5/68 Positive</span>
                                                            </div>
                                                            <Button size="sm" variant={msg.threatCard.type === 'malware' ? 'destructive' : 'outline'} className="w-full mt-2 h-7 text-xs">
                                                                {msg.threatCard.type === 'malware' ? 'Quarantine Asset' : 'View Full Report'}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className={`text-[10px] opacity-40 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            ))}

                            {isTyping && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start ml-11">
                                    <div className="bg-card/40 border border-white/5 rounded-lg p-3 flex items-center gap-2">
                                        <Loader2 className="h-3 w-3 animate-spin text-primary" />
                                        <span className="text-xs text-muted-foreground">Analyzing request...</span>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={scrollRef} />
                        </div>
                    </ScrollArea>

                    <ScrollIndicator scrollRef={viewportRef} />

                    {/* Input Area */}
                    <div className="p-4 border-t border-white/5 bg-background/40 backdrop-blur-xl z-10">
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Input
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Type a message or command (e.g., /scan 192.168.1.5)..."
                                    className="flex-1 bg-background/50 pl-4 disabled:opacity-50"
                                    disabled={isTyping}
                                />
                                {/* Command Hint */}
                                {inputValue.startsWith('/') && (
                                    <div className="absolute bottom-full left-0 mb-2 p-2 bg-black/80 backdrop-blur border border-white/10 rounded-lg text-xs text-muted-foreground">
                                        <p className="font-semibold text-primary mb-1">Available Commands:</p>
                                        <ul className="space-y-1">
                                            <li><span className="text-white">/scan [ip]</span> - Network Recognition</li>
                                            <li><span className="text-white">/research [topic]</span> - Web Intelligence</li>
                                            <li><span className="text-white">/check [file/url]</span> - Malware Analysis</li>
                                        </ul>
                                    </div>
                                )}
                            </div>
                            <Button
                                onClick={handleSendMessage}
                                disabled={!inputValue.trim() || isTyping}
                                size="icon"
                                className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="mt-2 text-[10px] text-muted-foreground flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <Terminal className="h-3 w-3 text-primary/50" />
                                <span>SentryTemp OSI â€¢ Provider: <span className="text-primary font-medium uppercase">{provider}</span></span>
                            </div>
                            <div className="flex gap-2">
                                <span className="hover:text-primary cursor-pointer transition-colors">/scan</span>
                                <span className="text-white/20">|</span>
                                <span className="hover:text-primary cursor-pointer transition-colors">/research</span>
                                <span className="text-white/20">|</span>
                                <span className="hover:text-primary cursor-pointer transition-colors">/check</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card >
        </div >
    );
}

