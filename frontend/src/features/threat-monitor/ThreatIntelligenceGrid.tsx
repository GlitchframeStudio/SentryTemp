import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Brain, Globe, Mail, FileText, Database } from 'lucide-react';

interface ThreatIntel {
  indicator: string;
  type: 'IP' | 'Domain' | 'Email' | 'File Hash' | 'URL';
  risk: 'Critical' | 'High' | 'Medium' | 'Low';
  source: string;
}

interface ThreatIntelligenceGridProps {
  intelligence: ThreatIntel[];
  className?: string;
}

export function ThreatIntelligenceGrid({
  intelligence,
  className = '',
}: ThreatIntelligenceGridProps) {

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'IP': return Globe;
      case 'Domain': return Globe;
      case 'Email': return Mail;
      case 'File Hash': return FileText;
      default: return Database;
    }
  };

  const getRiskStyles = (risk: string) => {
    if (risk === 'Critical') return 'bg-red-500/10 text-red-500 border-red-500/20';
    if (risk === 'High') return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    if (risk === 'Medium') return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
  };

  return (
    <Card className={`glass-card ${className} flex flex-col relative overflow-hidden`}>
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.02] pointer-events-none"></div>

      <CardHeader className="pb-3 pt-5 px-6 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground uppercase tracking-wider">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-primary/90">Global Threat Intelligence</span>
          </CardTitle>
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-emerald-500 font-bold tracking-wider">LIVE FEED ACTIVE</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-4 flex-1 overflow-auto custom-scrollbar">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 pb-3 border-b border-white/10 text-[10px] uppercase font-bold text-muted-foreground tracking-widest pl-2">
          <div className="col-span-5">Indicator</div>
          <div className="col-span-3">Type</div>
          <div className="col-span-2">Source</div>
          <div className="col-span-2 text-right">Risk Score</div>
        </div>

        <div className="space-y-1 mt-2">
          {intelligence.map((intel, index) => {
            const TypeIcon = getTypeIcon(intel.type);
            const riskStyle = getRiskStyles(intel.risk);

            return (
              <div
                key={index}
                className="grid grid-cols-12 gap-4 items-center p-3 rounded-md hover:bg-white/5 transition-all duration-300 text-xs border border-transparent hover:border-white/10 group cursor-default"
              >
                {/* Indicator */}
                <div className="col-span-5 font-mono text-foreground flex items-center gap-3 truncate">
                  <div className="p-1.5 rounded bg-black/40 border border-white/5 text-muted-foreground group-hover:text-primary group-hover:border-primary/20 transition-colors">
                    <TypeIcon size={12} />
                  </div>
                  <span className="truncate group-hover:translate-x-1 transition-transform" title={intel.indicator}>{intel.indicator}</span>
                </div>

                {/* Type */}
                <div className="col-span-3 text-muted-foreground font-medium">
                  {intel.type}
                </div>

                {/* Source */}
                <div className="col-span-2 text-muted-foreground/70 truncate text-[11px]" title={intel.source}>
                  {intel.source}
                </div>

                {/* Risk */}
                <div className="col-span-2 flex justify-end">
                  <Badge variant="outline" className={`text-[10px] border px-2 py-0.5 font-mono uppercase tracking-wide backdrop-blur-sm ${riskStyle}`}>
                    {intel.risk}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

