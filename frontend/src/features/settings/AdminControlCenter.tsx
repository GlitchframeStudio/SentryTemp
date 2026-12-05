import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Switch } from '../../components/ui/Switch';
import {
  Shield,
  Server,
  Activity,
  AlertTriangle,
  Settings,
  Zap,
  Trash2,
  RefreshCw
} from 'lucide-react';

/**
 * Admin Control Center - System-wide admin controls
 * Fully responsive for mobile, tablet, and desktop
 */
export function AdminControlCenter() {
  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-foreground">Admin Control Center</h3>
          <p className="text-xs sm:text-sm text-muted-foreground">System-wide administration and security policies</p>
        </div>
        <Badge variant="destructive" className="text-[10px] sm:text-xs w-fit flex-shrink-0">Admin Access Required</Badge>
      </div>

      {/* Quick Macros - New Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
        <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all glass-card border-dashed">
          <Zap className="h-5 w-5 text-yellow-500" />
          <span className="text-xs font-semibold">Quick Scan</span>
        </Button>
        <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 hover:border-destructive hover:bg-destructive/5 transition-all glass-card border-dashed">
          <Shield className="h-5 w-5 text-destructive" />
          <span className="text-xs font-semibold">Lockdown</span>
        </Button>
        <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 hover:border-blue-500 hover:bg-blue-500/5 transition-all glass-card border-dashed">
          <Trash2 className="h-5 w-5 text-blue-500" />
          <span className="text-xs font-semibold">Flush Logs</span>
        </Button>
        <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 hover:border-green-500 hover:bg-green-500/5 transition-all glass-card border-dashed">
          <RefreshCw className="h-5 w-5 text-green-500" />
          <span className="text-xs font-semibold">Restart Services</span>
        </Button>
      </div>



      {/* Security Policies */}
      <Card className="glass-card">
        <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
            <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
            <span>Security Policies</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 sm:space-y-4 px-3 sm:px-6 pb-3 sm:pb-6">
          <div className="flex items-center justify-between p-2.5 sm:p-3 bg-card/50 border border-primary/10 rounded-lg gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-foreground truncate">Enforce 2FA for All Users</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Require two-factor authentication</p>
            </div>
            <Switch defaultChecked className="flex-shrink-0" />
          </div>

          <div className="flex items-center justify-between p-2.5 sm:p-3 bg-card/50 border border-primary/10 rounded-lg gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-foreground truncate">Password Complexity</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Min 12 chars, special chars required</p>
            </div>
            <Switch defaultChecked className="flex-shrink-0" />
          </div>

          <div className="flex items-center justify-between p-2.5 sm:p-3 bg-card/50 border border-primary/10 rounded-lg gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-foreground truncate">Session Timeout</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Auto-logout after 30 min inactivity</p>
            </div>
            <Switch defaultChecked className="flex-shrink-0" />
          </div>

          <div className="flex items-center justify-between p-2.5 sm:p-3 bg-card/50 border border-primary/10 rounded-lg gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-foreground truncate">IP Whitelisting</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Restrict access to approved IPs</p>
            </div>
            <Switch className="flex-shrink-0" />
          </div>

          <Button variant="default" className="w-full h-9 sm:h-10 text-xs sm:text-sm">
            <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 flex-shrink-0" />
            <span className="truncate">Configure Advanced Policies</span>
          </Button>
        </CardContent>
      </Card>

      {/* System Controls */}
      <Card className="glass-card">
        <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
            <Server className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
            <span>System Controls</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 sm:space-y-4 px-3 sm:px-6 pb-3 sm:pb-6">
          <div className="flex items-center justify-between p-2.5 sm:p-3 bg-card/50 border border-primary/10 rounded-lg gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-foreground truncate">Maintenance Mode</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Disable access for maintenance</p>
            </div>
            <Switch className="flex-shrink-0" />
          </div>

          <div className="flex items-center justify-between p-2.5 sm:p-3 bg-card/50 border border-primary/10 rounded-lg gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-foreground truncate">Automatic Backups</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Daily automated system backups</p>
            </div>
            <Switch defaultChecked className="flex-shrink-0" />
          </div>

          <div className="flex items-center justify-between p-2.5 sm:p-3 bg-card/50 border border-primary/10 rounded-lg gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-foreground truncate">Auto-Updates</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Auto install security updates</p>
            </div>
            <Switch defaultChecked className="flex-shrink-0" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="h-9 sm:h-10 text-xs sm:text-sm">
              <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
              <span className="truncate">System Logs</span>
            </Button>
            <Button variant="outline" className="h-9 sm:h-10 text-xs sm:text-sm">
              <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
              <span className="truncate">Audit Trail</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

