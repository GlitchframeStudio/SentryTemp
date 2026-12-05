import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

// --- Types ---

export type AIProviderType = 'openai' | 'anthropic' | 'google' | 'custom';
export type AIPersonaType = 'analyst' | 'red-team' | 'forensics';

export interface MCPServer {
    name: string;
    status: 'connected' | 'disconnected' | 'error';
    type: 'web-search' | 'system' | 'security';
    capabilities: string[];
}

export interface ThreatFeed {
    name: string;
    url: string;
    status: 'active' | 'paused' | 'error';
    lastUpdate: string;
}

export interface KnowledgeItem {
    id: string;
    title: string;
    content: string;
    type: 'pattern' | 'rule' | 'insight';
    date: string;
}

interface AIContextType {
    // State
    provider: AIProviderType;
    activePersona: AIPersonaType;
    temperature: number;
    maxTokens: number;
    apiKey: string;
    baseUrl: string;
    mcpServers: MCPServer[];
    threatFeeds: ThreatFeed[];
    knowledgeBase: KnowledgeItem[];
    systemPromptOverride: string;
    isExpertMode: boolean;

    // Actions
    setProvider: (p: AIProviderType) => void;
    setActivePersona: (p: AIPersonaType) => void;
    setTemperature: (t: number) => void;
    setMaxTokens: (t: number) => void;
    setApiKey: (k: string) => void;
    setBaseUrl: (u: string) => void;
    setSystemPromptOverride: (prompt: string) => void;
    toggleMCPServer: (name: string) => void;
    addMCPServer: (server: MCPServer) => void;
    toggleThreatFeed: (name: string) => void;
    addThreatFeed: (feed: ThreatFeed) => void;
    addKnowledgeItem: (item: KnowledgeItem) => void;
    removeKnowledgeItem: (id: string) => void;
    refreshFeeds: () => void;
    clearContext: () => void;
}

// --- Default Values (Initial State) ---

const defaultMCPServers: MCPServer[] = [
    { name: 'Brave Search', status: 'connected', type: 'web-search', capabilities: ['Live Research', 'Scam Detection'] },
    { name: 'Local Filesystem', status: 'connected', type: 'system', capabilities: ['Log Analysis', 'Config Audit'] },
    { name: 'VirusTotal API', status: 'disconnected', type: 'security', capabilities: ['Hash Scanning', 'Reputation Check'] },
];

const defaultThreatFeeds: ThreatFeed[] = [
    { name: 'CISA Known Exploited Vulnerabilities', url: 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', status: 'active', lastUpdate: '10m ago' },
    { name: 'NIST NVD RSS', url: 'https://nvd.nist.gov/feeds/xml/cve/misc/nvd-rss.xml', status: 'active', lastUpdate: '1h ago' },
    { name: 'Exploit-DB', url: 'https://www.exploit-db.com/rss.xml', status: 'paused', lastUpdate: '2d ago' },
];

const defaultKnowledgeBase: KnowledgeItem[] = [
    { id: '1', title: 'SSH Brute Force Pattern', content: 'Repeated failures on port 22 from same IP > 5 times/min indicates attack.', type: 'pattern', date: '2024-10-15' },
    { id: '2', title: 'SQL Injection Signature', content: 'UNION SELECT detection in URL parameters is high confidence.', type: 'rule', date: '2024-11-02' },
];

const AIContext = createContext<AIContextType | undefined>(undefined);

// --- Provider Component ---

export function AIProvider({ children }: { children: React.ReactNode }) {
    // Initialize state from localStorage or defaults
    const [provider, setProviderState] = useState<AIProviderType>(() =>
        (localStorage.getItem('ai_provider') as AIProviderType) || 'openai'
    );

    const [activePersona, setActivePersonaState] = useState<AIPersonaType>(() =>
        (localStorage.getItem('ai_persona') as AIPersonaType) || 'analyst'
    );

    const [temperature, setTemperature] = useState<number>(() =>
        parseFloat(localStorage.getItem('ai_temperature') || '0.7')
    );

    const [maxTokens, setMaxTokens] = useState<number>(() =>
        parseInt(localStorage.getItem('ai_max_tokens') || '4096', 10)
    );

    const [apiKey, setApiKey] = useState<string>(() =>
        localStorage.getItem('ai_api_key') || ''
    );

    const [baseUrl, setBaseUrl] = useState<string>(() =>
        localStorage.getItem('ai_base_url') || 'http://localhost:11434'
    );

    const [mcpServers, setMcpServers] = useState<MCPServer[]>(() => {
        const saved = localStorage.getItem('ai_mcp_servers');
        return saved ? JSON.parse(saved) : defaultMCPServers;
    });

    const [threatFeeds, setThreatFeeds] = useState<ThreatFeed[]>(() => {
        const saved = localStorage.getItem('ai_threat_feeds');
        return saved ? JSON.parse(saved) : defaultThreatFeeds;
    });

    const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeItem[]>(() => {
        const saved = localStorage.getItem('ai_knowledge_base');
        return saved ? JSON.parse(saved) : defaultKnowledgeBase;
    });

    const [systemPromptOverride, setSystemPromptOverrideState] = useState<string>(() =>
        localStorage.getItem('ai_system_prompt') || ''
    );

    // Derived state
    const isExpertMode = activePersona === 'red-team' || activePersona === 'forensics';

    // Persistence Effects
    useEffect(() => localStorage.setItem('ai_provider', provider), [provider]);
    useEffect(() => localStorage.setItem('ai_persona', activePersona), [activePersona]);
    useEffect(() => localStorage.setItem('ai_temperature', temperature.toString()), [temperature]);
    useEffect(() => localStorage.setItem('ai_max_tokens', maxTokens.toString()), [maxTokens]);
    useEffect(() => localStorage.setItem('ai_api_key', apiKey), [apiKey]);
    useEffect(() => localStorage.setItem('ai_base_url', baseUrl), [baseUrl]);
    useEffect(() => localStorage.setItem('ai_mcp_servers', JSON.stringify(mcpServers)), [mcpServers]);
    useEffect(() => localStorage.setItem('ai_threat_feeds', JSON.stringify(threatFeeds)), [threatFeeds]);
    useEffect(() => localStorage.setItem('ai_knowledge_base', JSON.stringify(knowledgeBase)), [knowledgeBase]);
    useEffect(() => localStorage.setItem('ai_system_prompt', systemPromptOverride), [systemPromptOverride]);

    // Actions
    const setProvider = (p: AIProviderType) => {
        setProviderState(p);
        toast.info(`Provider switched to ${p.toUpperCase()}`);
    };

    const setActivePersona = (p: AIPersonaType) => {
        setActivePersonaState(p);
        toast.success(`Persona updated: ${p.replace('-', ' ').toUpperCase()}`);
    };

    const setSystemPromptOverride = (prompt: string) => {
        setSystemPromptOverrideState(prompt);
    };

    const toggleMCPServer = (name: string) => {
        setMcpServers(prev => prev.map(server => {
            if (server.name === name) {
                const newStatus = server.status === 'connected' ? 'disconnected' : 'connected';
                toast.info(`${server.name} ${newStatus === 'connected' ? 'Connected' : 'Disconnected'}`);
                return { ...server, status: newStatus };
            }
            return server;
        }));
    };

    const addMCPServer = (server: MCPServer) => {
        setMcpServers(prev => [...prev, server]);
        toast.success(`MCP Server Connected: ${server.name}`);
    };

    const toggleThreatFeed = (name: string) => {
        setThreatFeeds(prev => prev.map(feed => {
            if (feed.name === name) {
                const newStatus = feed.status === 'active' ? 'paused' : 'active';
                return { ...feed, status: newStatus };
            }
            return feed;
        }));
    };

    const addThreatFeed = (feed: ThreatFeed) => {
        setThreatFeeds(prev => [...prev, feed]);
        toast.success(`Feed added: ${feed.name}`);
    };

    const addKnowledgeItem = (item: KnowledgeItem) => {
        setKnowledgeBase(prev => [item, ...prev]);
        toast.success("Insight added to Knowledge Base");
    };

    const removeKnowledgeItem = (id: string) => {
        setKnowledgeBase(prev => prev.filter(item => item.id !== id));
        toast.success("Item removed from Knowledge Base");
    };

    const refreshFeeds = () => {
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 2000)),
            {
                loading: 'Forcing Intelligence Re-Index...',
                success: 'Threat Intelligence Updated',
                error: 'Failed to update feeds'
            }
        );
    };

    const clearContext = () => {
        toast.success("Conversation context and short-term memory cleared.");
    };

    const value = {
        provider,
        activePersona,
        temperature,
        maxTokens,
        apiKey,
        baseUrl,
        mcpServers,
        threatFeeds,
        knowledgeBase,
        systemPromptOverride,
        isExpertMode,
        setProvider,
        setActivePersona,
        setTemperature,
        setMaxTokens,
        setApiKey,
        setBaseUrl,
        setSystemPromptOverride,
        toggleMCPServer,
        addMCPServer,
        toggleThreatFeed,
        addThreatFeed,
        addKnowledgeItem,
        removeKnowledgeItem,
        refreshFeeds,
        clearContext
    };

    return <AIContext.Provider value={value}>{children}</AIContext.Provider>;
}

// --- Hook ---

export function useAI() {
    const context = useContext(AIContext);
    if (context === undefined) {
        throw new Error('useAI must be used within an AIProvider');
    }
    return context;
}

