import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Shield, Edit2, ToggleLeft, ToggleRight } from 'lucide-react';

interface DLPPolicy {
  name: string;
  status: 'active' | 'inactive' | 'paused';
  filesProtected: number;
  violations: number;
  lastUpdated?: string;
}

interface DLPPoliciesGridProps {
  policies: DLPPolicy[];
  onEdit?: (name: string) => void;
  onToggle?: (name: string) => void;
  onAdd?: () => void;
  className?: string;
}

/**
 * Grid of active DLP policies with quick controls
 * Shows policy status and violation counts
 */
export function DLPPoliciesGrid({
  policies,
  onEdit,
  onToggle,
  onAdd,
  className = '',
}: DLPPoliciesGridProps) {

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-3 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Active DLP Rules</h3>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onAdd}
              className="text-[10px] bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-2 py-1 rounded transition-colors uppercase font-bold tracking-wider"
            >
              + Add Rule
            </button>
            <Badge variant="outline" className="text-xs font-mono bg-black/40 text-muted-foreground border-white/10">
              {policies.filter(p => p.status === 'active').length} ACTIVE
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {policies.map((policy) => (
            <div
              key={policy.name}
              className="grid grid-cols-12 gap-4 p-3 items-center rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group"
            >
              <div className="col-span-12 sm:col-span-4 font-medium text-sm text-foreground/90 truncate flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${policy.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                {policy.name}
              </div>

              <div className="col-span-4 sm:col-span-2">
                <Badge
                  variant={policy.status === 'active' ? 'default' : 'secondary'}
                  className={`text-[10px] uppercase tracking-wider ${policy.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-slate-500/20 text-slate-400'}`}
                >
                  {policy.status}
                </Badge>
              </div>

              <div className="col-span-4 sm:col-span-2 text-xs font-mono text-muted-foreground hidden sm:block">
                {(policy.filesProtected ?? 0).toLocaleString()}
              </div>

              <div className="col-span-4 sm:col-span-2 text-xs font-mono text-rose-400 font-semibold hidden sm:block">
                {policy.violations}
              </div>

              <div className="col-span-12 sm:col-span-2 flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onEdit?.(policy.name)}
                  className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/20 rounded transition-colors"
                  title="Edit Policy"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => onToggle?.(policy.name)}
                  className={`p-1.5 rounded transition-colors ${policy.status === 'active' ? 'text-emerald-400 hover:bg-emerald-500/20' : 'text-slate-400 hover:bg-slate-500/20'}`}
                  title={policy.status === 'active' ? "Pause Policy" : "Activate Policy"}
                >
                  {policy.status === 'active' ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

