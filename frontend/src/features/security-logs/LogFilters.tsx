import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Search, Filter, RefreshCw, X } from 'lucide-react';

interface LogFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedSeverity: string;
  onSeverityChange: (value: string) => void;
  selectedSource: string;
  onSourceChange: (value: string) => void;
  onRefresh?: () => void;
  onClearFilters?: () => void;
  className?: string;
}

/**
 * Smart filters panel for log filtering
 * Search, severity, source filters with quick actions
 */
export function LogFilters({
  searchTerm,
  onSearchChange,
  selectedSeverity,
  onSeverityChange,
  selectedSource,
  onSourceChange,
  onRefresh,
  onClearFilters,
  className = '',
}: LogFiltersProps) {
  const hasActiveFilters = searchTerm || selectedSeverity !== 'all' || selectedSource !== 'all';

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Filter className="h-5 w-5 text-primary" />
          <span>Filters</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Severity Filter */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-foreground">Severity</label>
          <select
            value={selectedSeverity}
            onChange={(e) => onSeverityChange(e.target.value)}
            className="w-full px-3 py-2 bg-card border border-primary/20 rounded-lg text-sm text-foreground"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
          </select>
        </div>

        {/* Source Filter */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-foreground">Source</label>
          <select
            value={selectedSource}
            onChange={(e) => onSourceChange(e.target.value)}
            className="w-full px-3 py-2 bg-card border border-primary/20 rounded-lg text-sm text-foreground"
          >
            <option value="all">All Sources</option>
            <option value="authentication">Authentication Service</option>
            <option value="firewall">Firewall</option>
            <option value="vpn">VPN Gateway</option>
            <option value="dlp">Data Loss Prevention</option>
            <option value="ids">Intrusion Detection</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onRefresh}
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={onClearFilters}
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

