import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { PulsingDot } from '../../components/ui/PulsingDot';
import { Activity, Clock, MapPin, FileText, User } from 'lucide-react';

interface DataActivity {
  time: string;
  user: string;
  action: string;
  file: string;
  location: string;
  size: string;
  risk: 'low' | 'medium' | 'high';
}

interface DataActivityStreamProps {
  activities: DataActivity[];
  className?: string;
}

/**
 * Real-time data activity feed
 * Shows file access, modifications, and transfers
 */
export function DataActivityStream({
  activities,
  className = '',
}: DataActivityStreamProps) {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'red';
      case 'medium': return 'yellow';
      case 'low': return 'primary';
      default: return 'primary';
    }
  };

  const getRiskBadge = (risk: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (risk) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <span>Data Activity Stream</span>
          </div>
          <PulsingDot color="green" label="Live" size="sm" />
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {activities.map((activity, index) => (
            <div
              key={index}
              className="p-3 bg-white/5 border border-white/10 rounded-lg hover:border-white/20 hover:bg-white/10 transition-all font-mono"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <PulsingDot color={getRiskColor(activity.risk) as any} size="sm" />
                  <span className="text-sm font-medium text-foreground">
                    {activity.action}
                  </span>
                </div>
                <Badge variant={getRiskBadge(activity.risk)} className="text-xs">
                  {activity.risk}
                </Badge>
              </div>

              {/* File Info */}
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground font-mono truncate">
                  {activity.file}
                </span>
                <span className="text-xs text-muted-foreground">({activity.size})</span>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span className="truncate">{activity.user}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{activity.time}</span>
                </div>
                <div className="flex items-center gap-1 col-span-2">
                  <MapPin className="h-3 w-3" />
                  <span>{activity.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

