import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

interface Prediction {
  threat: string;
  probability: number;
  timeframe: string;
  reasoning: string;
}

interface ThreatPredictionPanelProps {
  predictions: Prediction[];
  className?: string;
}

export function ThreatPredictionPanel({
  predictions,
  className = '',
}: ThreatPredictionPanelProps) {

  const getProbabilityStyles = (prob: number) => {
    if (prob >= 80) return { text: 'text-red-500', bar: 'bg-red-500', bg: 'bg-red-500/10' };
    if (prob >= 60) return { text: 'text-orange-500', bar: 'bg-orange-500', bg: 'bg-orange-500/10' };
    if (prob >= 40) return { text: 'text-yellow-500', bar: 'bg-yellow-500', bg: 'bg-yellow-500/10' };
    return { text: 'text-emerald-500', bar: 'bg-emerald-500', bg: 'bg-emerald-500/10' };
  };

  return (
    <Card className={`glass-card ${className} flex flex-col`}>
      <CardHeader className="pb-3 pt-5 px-6">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
            <Sparkles className="h-4 w-4 text-purple-400" />
            <span>AI Predictive Engine</span>
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-purple-500 animate-pulse"></span>
            <Badge variant="outline" className="text-[10px] border-purple-500/30 text-purple-400 bg-purple-500/5 font-mono">
              MODEL v2.4 ONLINE
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-0 flex-1">
        {predictions.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {predictions.map((pred, index) => {
              const styles = getProbabilityStyles(pred.probability);
              return (
                <div
                  key={index}
                  className="group relative p-4 bg-card/40 border border-primary/5 rounded-lg hover:border-primary/20 hover:bg-card/60 transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-foreground flex items-center gap-2">
                        {pred.threat}
                      </h4>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-mono">
                        Values derived from recent logs
                      </span>
                    </div>
                    <div className={`text-xl font-bold font-mono ${styles.text}`}>
                      {pred.probability}%
                    </div>
                  </div>

                  {/* Probability Bar */}
                  <div className="w-full h-1.5 bg-secondary/30 rounded-full mb-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${styles.bar}`}
                      style={{ width: `${pred.probability}%` }}
                    ></div>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground/80 font-mono">
                    <span>ETA: {pred.timeframe}</span>
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0" />
                  </div>

                  {/* Reasoning Overlay (Subtle) */}
                  <div className="mt-3 pt-2 border-t border-white/5">
                    <p className="text-[11px] text-muted-foreground line-clamp-2">
                      {pred.reasoning}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center py-8 text-center opacity-60">
            <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm">No significant threats predicted.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

