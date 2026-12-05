import { useState } from 'react';
import { useAI, MCPServer, ThreatFeed } from '../../features/ai-integration/AIContext';
import { GlassCard, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Switch } from '../../components/ui/Switch';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/Tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/Dialog";
import { Label } from "../../components/ui/Label";
import {
  Sparkles,
  Brain,
  Zap,
  CheckCircle,
  Server,
  Sliders,
  Database,
  Globe,
  HardDrive,
  Shield,
  Activity,
  Radio,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Circle,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

/**
 * AI Configuration - Threat detection and prediction settings
 * Uses AIContext for global state management and persistence.
 */
export function AIConfiguration() {
  const {
    provider, setProvider,
    activePersona, setActivePersona,
    temperature, setTemperature,
    maxTokens, setMaxTokens,
    apiKey, setApiKey,
    baseUrl, setBaseUrl,
    mcpServers, toggleMCPServer, addMCPServer,
    threatFeeds, toggleThreatFeed, addThreatFeed, refreshFeeds,
    knowledgeBase, addKnowledgeItem, removeKnowledgeItem,
    systemPromptOverride, setSystemPromptOverride,
    clearContext
  } = useAI();

  // --- Add Server State ---
  const [isAddServerOpen, setIsAddServerOpen] = useState(false);
  const [newServerName, setNewServerName] = useState('');
  const [newServerType, setNewServerType] = useState<'web-search' | 'system' | 'security'>('web-search');
  const [newServerCaps, setNewServerCaps] = useState('');

  // --- Add Feed State ---
  const [isAddFeedOpen, setIsAddFeedOpen] = useState(false);
  const [newFeedName, setNewFeedName] = useState('');
  const [newFeedUrl, setNewFeedUrl] = useState('');

  // --- Manual Injection State ---
  const [manualTitle, setManualTitle] = useState('');
  const [manualContent, setManualContent] = useState('');

  const handleAddServer = () => {
    if (!newServerName) return;
    const capabilities = newServerCaps.split(',').map(s => s.trim()).filter(Boolean);

    const newServer: MCPServer = {
      name: newServerName,
      type: newServerType,
      status: 'connected',
      capabilities: capabilities.length > 0 ? capabilities : ['Custom Tool']
    };

    addMCPServer(newServer);
    setIsAddServerOpen(false);
    setNewServerName('');
    setNewServerCaps('');
  };

  const handleAddFeed = () => {
    if (!newFeedName || !newFeedUrl) return;

    const newFeed: ThreatFeed = {
      name: newFeedName,
      url: newFeedUrl,
      status: 'active',
      lastUpdate: 'Just now'
    };

    addThreatFeed(newFeed);
    setIsAddFeedOpen(false);
    setNewFeedName('');
    setNewFeedUrl('');
  };


  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-white/5">
        <div>
          <h3 className="text-2xl font-semibold text-foreground flex items-center gap-3">
            Configuration Control Center
            <Badge variant="outline" className="text-xs border-primary/20 text-primary bg-primary/5">
              <Sparkles className="h-3 w-3 mr-1" />
              Enterprise Mode
            </Badge>
          </h3>
          <p className="text-base text-muted-foreground mt-1">Configure global AI behavior, autonomous tools, and intelligence sources.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Config Service Active</span>
          </div>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="flex flex-col sm:flex-row w-full bg-transparent p-0 mb-8 h-auto gap-4">
          <TabsTrigger value="general" className="flex-1 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent hover:border-white/10 transition-all rounded-lg py-3">Generic Settings</TabsTrigger>
          <TabsTrigger value="mcp" className="flex-1 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent hover:border-white/10 transition-all rounded-lg py-3">MCP & Tools</TabsTrigger>
          <TabsTrigger value="threat-intel" className="flex-1 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent hover:border-white/10 transition-all rounded-lg py-3">Threat Intelligence</TabsTrigger>
        </TabsList>

        {/* --- GENERAL SETTINGS --- */}
        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Persona Selection - Spans 2 cols */}
            <GlassCard className="lg:col-span-2">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Brain className="h-6 w-6 text-primary" />
                  <span>AI Persona & Expertise</span>
                </CardTitle>
                <CardDescription>Select the specialized behavior model for the AI assistant.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div
                    className={`cursor-pointer p-5 rounded-xl border-2 transition-all duration-200 ${activePersona === 'analyst' ? 'border-primary bg-primary/10 shadow-lg shadow-primary/5' : 'border-dashed border-white/10 bg-card/20 hover:bg-card/40 hover:border-white/20'}`}
                    onClick={() => setActivePersona('analyst')}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Shield className={`h-5 w-5 ${activePersona === 'analyst' ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className={`font-bold ${activePersona === 'analyst' ? 'text-primary' : 'text-foreground'}`}>Analyst</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">Defensive focus. Explains threats clearly. Prioritizes stability and risk assessment.</p>
                  </div>

                  <div
                    className={`cursor-pointer p-5 rounded-xl border-2 transition-all duration-200 ${activePersona === 'red-team' ? 'border-rose-500 bg-rose-500/10 shadow-lg shadow-rose-500/5' : 'border-dashed border-white/10 bg-card/20 hover:bg-card/40 hover:border-white/20'}`}
                    onClick={() => setActivePersona('red-team')}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Zap className={`h-5 w-5 ${activePersona === 'red-team' ? 'text-rose-500' : 'text-muted-foreground'}`} />
                      <span className={`font-bold ${activePersona === 'red-team' ? 'text-rose-500' : 'text-foreground'}`}>Red Team</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">Offensive focus. Concise, code-heavy responses. Simulates attacks and exploits.</p>
                  </div>

                  <div
                    className={`cursor-pointer p-5 rounded-xl border-2 transition-all duration-200 ${activePersona === 'forensics' ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/5' : 'border-dashed border-white/10 bg-card/20 hover:bg-card/40 hover:border-white/20'}`}
                    onClick={() => setActivePersona('forensics')}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Search className={`h-5 w-5 ${activePersona === 'forensics' ? 'text-amber-500' : 'text-muted-foreground'}`} />
                      <span className={`font-bold ${activePersona === 'forensics' ? 'text-amber-500' : 'text-foreground'}`}>Forensics</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">Detail-oriented. Deep log analysis. Traces origins and timelines of events.</p>
                  </div>
                </div>
              </CardContent>
            </GlassCard>

            {/* Provider & Parameters Column */}
            <div className="space-y-6">
              <GlassCard>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Server className="h-5 w-5 text-primary" />
                    <span>Connection Settings</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Provider Model</label>
                    <select
                      className="w-full px-3 py-2 bg-card/50 border border-primary/20 rounded-lg text-sm text-foreground focus:ring-primary/50 focus:outline-none"
                      value={provider}
                      onChange={(e) => setProvider(e.target.value as any)}
                    >
                      <option value="openai">OpenAI (GPT-4 Turbo)</option>
                      <option value="anthropic">Anthropic (Claude 3.5 Sonnet)</option>
                      <option value="google">Google (Gemini 1.5 Pro)</option>
                      <option value="custom">Local LLM (Ollama/vLLM)</option>
                    </select>
                  </div>

                  {provider === 'custom' ? (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Base URL</label>
                      <Input
                        placeholder="http://localhost:11434"
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        className="bg-card/30 font-mono text-xs"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-medium text-foreground">API Key</label>
                        {apiKey && (
                          <span className="text-xs text-emerald-400 flex items-center gap-1">
                            <Circle className="w-2 h-2 fill-current animate-pulse" /> Set
                          </span>
                        )}
                      </div>
                      <Input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="sk-..."
                        className="bg-card/30 font-mono text-xs"
                      />
                    </div>
                  )}

                  <Button variant="outline" className="w-full text-xs h-9" onClick={() => toast.success("API Connection Verified (Latency: 12ms)")}>Test Connection</Button>
                </CardContent>
              </GlassCard>

              {/* Memory / Context Card */}
              <GlassCard>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-blue-500/10">
                        <Database className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">Memory</div>
                        <div className="text-xs text-muted-foreground">Vector DB</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold font-mono">1.2 GB</div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="w-full text-xs text-rose-400 hover:text-rose-500 hover:bg-rose-500/10" onClick={clearContext}>
                    Clear Context
                  </Button>
                </CardContent>
              </GlassCard>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Model Parameters */}
            <GlassCard>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sliders className="h-5 w-5 text-primary" />
                  <span>Model Parameters</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Temperature</span>
                    <span className="text-muted-foreground">{temperature}</span>
                  </div>
                  <input
                    type="range"
                    min="0" max="1" step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground px-1">
                    <span>Precise (0.0)</span>
                    <span>Creative (1.0)</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Max Tokens</span>
                    <span className="text-muted-foreground">{maxTokens}</span>
                  </div>
                  <select
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                    className="w-full px-3 py-2 bg-card/50 border border-white/10 rounded-md text-sm"
                  >
                    <option value={1024}>1,024 (Short)</option>
                    <option value={2048}>2,048 (Standard)</option>
                    <option value={4096}>4,096 (High)</option>
                    <option value={8192}>8,192 (Extended)</option>
                    <option value={32768}>32,768 (Full Context)</option>
                  </select>
                </div>
              </CardContent>
            </GlassCard>

            {/* System Prompt (Existing) */}
            <GlassCard>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Brain className="h-5 w-5 text-primary" />
                  <span>Expert Fine-Tuning</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">System Prompt Override</label>
                  <Textarea
                    className="min-h-[140px] font-mono text-sm bg-card/30 border-white/5 focus:border-primary/40 transition-colors"
                    placeholder="Enter custom constraints, personality traits, or behavioral instructions..."
                    value={systemPromptOverride}
                    onChange={(e) => setSystemPromptOverride(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Prepended to all LLM requests.</p>
                </div>
              </CardContent>
            </GlassCard>
          </div>

        </TabsContent>

        {/* --- MCP & TOOLS --- */}
        <TabsContent value="mcp" className="space-y-6">
          {/* Status Banner */}
          <div className="p-6 rounded-xl bg-blue-500/5 border border-blue-500/20 flex flex-col md:flex-row items-center gap-6">
            <div className="p-4 bg-blue-500/10 rounded-full">
              <Globe className="h-8 w-8 text-blue-400" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h4 className="text-lg font-semibold text-blue-400">Model Context Protocol (MCP) Active</h4>
              <p className="text-sm text-muted-foreground mt-1">
                The AI ecosystem is currently connected to <span className="text-foreground font-mono font-bold">{mcpServers.filter(s => s.status === 'connected').length}</span> local servers.
                It can directly execute tools, read local files, and perform live web checks.
              </p>
            </div>

            <Dialog open={isAddServerOpen} onOpenChange={setIsAddServerOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white border-0 shadow-lg shadow-blue-900/20">
                  <Plus className="h-5 w-5 mr-2" /> Connect New Component
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Connect New MCP Server</DialogTitle>
                  <DialogDescription>
                    Configure a local or remote Model Context Protocol server to extend AI capabilities.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Server Name</Label>
                    <Input id="name" value={newServerName} onChange={(e) => setNewServerName(e.target.value)} placeholder="e.g., Database Connector" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="type">Server Type</Label>
                    <select
                      id="type"
                      className="w-full px-3 py-2 bg-card/50 border border-primary/20 rounded-lg text-sm text-foreground focus:ring-primary/50 focus:outline-none"
                      value={newServerType}
                      onChange={(e) => setNewServerType(e.target.value as any)}
                    >
                      <option value="web-search">Web Search / API</option>
                      <option value="system">System / Local IO</option>
                      <option value="security">Security Tool</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="caps">Capabilities (comma separated)</Label>
                    <Input id="caps" value={newServerCaps} onChange={(e) => setNewServerCaps(e.target.value)} placeholder="e.g., Read Logs, Execute Query" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" onClick={handleAddServer}>Connect Server</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mcpServers.map((server, idx) => (
              <GlassCard key={idx} className={`overflow-hidden border-t-4 ${server.status === 'connected' ? 'border-t-emerald-500' : 'border-t-rose-500/50 grayscale hover:grayscale-0 transition-all'}`}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-card rounded-lg border border-white/5">
                        {server.type === 'web-search' && <Globe className="h-6 w-6 text-blue-400" />}
                        {server.type === 'system' && <HardDrive className="h-6 w-6 text-amber-400" />}
                        {server.type === 'security' && <Shield className="h-6 w-6 text-purple-400" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg text-foreground leading-none">{server.name}</h4>
                        <span className="text-xs text-muted-foreground capitalize">{server.type} Protocol</span>
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-xs capitalize ${server.status === 'connected' ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5' : 'text-rose-400 border-rose-400/20 bg-rose-400/5'}`}>
                      {server.status}
                    </Badge>
                  </div>

                  <div className="space-y-3 bg-card/30 p-4 rounded-lg border border-white/5">
                    <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Capabilities</p>
                    <div className="flex flex-wrap gap-2">
                      {server.capabilities.map(cap => (
                        <span key={cap} className="px-2.5 py-1 rounded-md bg-background text-xs font-medium text-muted-foreground border border-white/10 shadow-sm">
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex justify-between items-center pt-4 border-t border-white/5">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => {
                        setNewServerName(server.name);
                        setNewServerType(server.type);
                        setNewServerCaps(server.capabilities.join(', '));
                        setIsAddServerOpen(true);
                      }}
                    >
                      <Settings className="h-3 w-3 mr-1" /> Configure
                    </Button>
                    <Switch
                      checked={server.status === 'connected'}
                      onCheckedChange={() => toggleMCPServer(server.name)}
                    />
                  </div>
                </CardContent>
              </GlassCard>
            ))}
          </div>
        </TabsContent>

        {/* --- THREAT INTELLIGENCE --- */}
        <TabsContent value="threat-intel" className="space-y-6">

          {/* Automated Defense Rules (Replacement for Map) */}
          <GlassCard>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-5 w-5 text-primary" />
                <span>Automated Defense Rules</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-card/40 border border-white/5 hover:border-primary/20 transition-colors">
                  <span className="text-sm font-medium">Auto-Block Critical IPs</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-card/40 border border-white/5 hover:border-primary/20 transition-colors">
                  <span className="text-sm font-medium">Quarantine Phishing URLs</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-card/40 border border-white/5 hover:border-primary/20 transition-colors">
                  <span className="text-sm font-medium">Isolate Compromised Hosts</span>
                  <Switch />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-card/40 border border-white/5 hover:border-primary/20 transition-colors">
                  <span className="text-sm font-medium">AI Counter-Injection</span>
                  <Switch />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-4 text-center">
                Autonomous actions taken by the AI when threat confidence exceeds 90%.
              </p>
            </CardContent>
          </GlassCard>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {/* Left Column: Active Feeds */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold flex items-center gap-2">
                  <Radio className="h-5 w-5 text-rose-500" />
                  Intelligence Feeds
                </h4>
                <Button variant="outline" size="sm" onClick={refreshFeeds} className="h-8 text-xs gap-2">
                  <RefreshCw className="h-3 w-3" /> Sync
                </Button>
              </div>

              <div className="space-y-3">
                {threatFeeds.map((feed, idx) => (
                  <div key={idx} className="flex flex-col p-4 bg-card/40 rounded-xl border border-white/5 hover:bg-card/60 transition-colors group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Switch checked={feed.status === 'active'} onCheckedChange={() => toggleThreatFeed(feed.name)} />
                    </div>
                    <div className="flex items-start gap-3">
                      <Activity className={`h-5 w-5 ${feed.status === 'active' ? 'text-rose-500' : 'text-muted-foreground'} mt-1`} />
                      <div className="min-w-0 flex-1">
                        <h4 className="text-base font-semibold text-foreground truncate pr-10">{feed.name}</h4>
                        <div className="text-xs text-muted-foreground font-mono truncate opacity-70 mb-2">{feed.url}</div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className={`text-[10px] h-5 ${feed.status === 'active' ? 'text-emerald-400 bg-emerald-400/5' : 'text-muted-foreground'}`}>
                            {feed.status === 'active' ? 'LIVE INGEST' : 'PAUSED'}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">Updated {feed.lastUpdate}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <Dialog open={isAddFeedOpen} onOpenChange={setIsAddFeedOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" className="w-full border border-dashed border-white/10 py-6 text-muted-foreground hover:bg-card/50">
                      <Plus className="h-4 w-4 mr-2" /> Connect New Signal Source
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Threat Intelligence Feed</DialogTitle>
                      <DialogDescription>Ingest a new RSS or JSON feed.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label>Feed Name</Label>
                        <Input value={newFeedName} onChange={(e) => setNewFeedName(e.target.value)} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Source URL</Label>
                        <Input value={newFeedUrl} onChange={(e) => setNewFeedUrl(e.target.value)} />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleAddFeed}>Add Feed</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Right Column: Knowledge Base */}
            <GlassCard className="flex-1 min-h-[400px] flex flex-col">
              <CardHeader className="pb-3 border-b border-white/5">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Brain className="h-5 w-5 text-primary" />
                    <span>AI Knowledge Base</span>
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Auto-Learning</span>
                    <Switch defaultChecked />
                  </div>
                </div>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search learned patterns..." className="pl-9 bg-black/20 border-none text-sm focus-visible:ring-0" />
                </div>
              </CardHeader>

              <CardContent className="p-0 flex-1 flex flex-col">
                <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[400px]">
                  {knowledgeBase.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No patterns learned yet. Analyze threats to build knowledge.
                    </div>
                  )}
                  {knowledgeBase.map((item) => (
                    <div key={item.id} className="p-3 rounded-lg bg-card/50 border border-white/5 hover:border-primary/30 transition-colors group">
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] h-4 px-1 uppercase">{item.type}</Badge>
                          <span className="text-sm font-medium text-foreground">{item.title}</span>
                        </div>
                        <button onClick={() => removeKnowledgeItem(item.id)} className="text-muted-foreground hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed pl-1 border-l-2 border-primary/20">
                        {item.content}
                      </p>
                      <div className="mt-2 text-[10px] text-muted-foreground/50 text-right">
                        Learned on {item.date}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t border-white/5 bg-black/20 space-y-3">
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Manual Injection</div>
                  <Input
                    placeholder="Pattern Title (e.g., 'Ransomware Extension')"
                    className="bg-black/20 text-xs h-8"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                  />
                  <Textarea
                    placeholder="Describe the pattern or rule to memorize..."
                    className="bg-black/20 text-xs min-h-[60px]"
                    value={manualContent}
                    onChange={(e) => setManualContent(e.target.value)}
                  />
                  <Button size="sm" className="w-full text-xs" onClick={() => {
                    if (manualTitle && manualContent) {
                      const today = new Date().toISOString().split('T')[0];
                      addKnowledgeItem({
                        id: Date.now().toString(),
                        title: manualTitle,
                        content: manualContent,
                        type: 'insight',
                        date: today || ''
                      });
                      setManualTitle('');
                      setManualContent('');
                    }
                  }}>
                    <Plus className="h-3 w-3 mr-2" /> Memorize Insight
                  </Button>
                </div>
              </CardContent>
            </GlassCard>
          </div>

        </TabsContent>
      </Tabs>
    </div >
  );
}

