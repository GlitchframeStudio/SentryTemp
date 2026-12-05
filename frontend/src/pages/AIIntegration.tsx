import { useState } from 'react';
import { Sparkles, Settings2, ShieldCheck } from 'lucide-react';
import { AIConfiguration } from '../features/settings/AIConfiguration';
import { AIChatInterface } from '../features/ai-integration/AIChatInterface';
import { AIProvider } from '../features/ai-integration/AIContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { cn } from '@/components/ui/utils';

/**
 * AI Integration - Full Screen "Control Center" Layout
 * Top-level tabs switch between the immersive Chat Interface and the detailed Configuration Dashboard.
 */
function AIIntegrationContent() {
  const [activeView, setActiveView] = useState<'chat' | 'config'>('chat');

  return (
    <div className="page-container h-[calc(100vh-100px)] flex flex-col gap-6">
      {/* Page Header with View Toggle */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Sparkles className="h-6 w-6 text-primary animate-pulse" />
            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse opacity-75" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
              SentryTemp AI
              <span className="text-xs font-normal text-muted-foreground bg-secondary px-2 py-0.5 rounded-sm border border-border">v2.4</span>
            </h2>
            <div className="flex items-center gap-2 mt-0.5">

              <p className="text-sm text-muted-foreground font-medium">
                On-Site Intelligence: OSI
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex bg-card/50 p-1 rounded-lg border border-white/5 backdrop-blur-sm">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveView('chat')}
            className={cn(
              "gap-2 px-4 transition-all duration-300",
              activeView === 'chat'
                ? "bg-primary/20 text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ShieldCheck className="w-4 h-4" />
            Chat
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveView('config')}
            className={cn(
              "gap-2 px-4 transition-all duration-300",
              activeView === 'config'
                ? "bg-primary/20 text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Settings2 className="w-4 h-4" />
            Control Center
          </Button>
        </div>
      </div>

      {/* Main Content Area - Full Width/Height */}
      <div className="flex-1 min-h-0 relative overflow-hidden rounded-2xl border border-white/5 bg-black/20 backdrop-blur-sm shadow-2xl">
        <AnimatePresence mode="wait">
          {activeView === 'chat' ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0"
            >
              <AIChatInterface />
            </motion.div>
          ) : (
            <motion.div
              key="config"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-primary/20"
            >
              <div className="max-w-6xl mx-auto">
                <AIConfiguration />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function AIIntegration() {
  return (
    <AIProvider>
      <AIIntegrationContent />
    </AIProvider>
  );
}


