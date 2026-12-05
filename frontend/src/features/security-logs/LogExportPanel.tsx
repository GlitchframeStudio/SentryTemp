import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Download, FileText, FileJson, File } from 'lucide-react';

interface LogExportPanelProps {
  onExportCSV?: () => void;
  onExportJSON?: () => void;
  onExportPDF?: () => void;
  logCount?: number;
  className?: string;
}

/**
 * Log export panel with multiple format options
 * Provides quick export functionality
 */
export function LogExportPanel({
  onExportCSV,
  onExportJSON,
  onExportPDF,
  logCount = 0,
  className = '',
}: LogExportPanelProps) {
  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Download className="h-5 w-5 text-primary" />
          <span>Export Logs</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Export {logCount.toLocaleString()} filtered log entries
        </p>

        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={onExportCSV}
          >
            <File className="h-4 w-4 mr-2" />
            Export as CSV
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={onExportJSON}
          >
            <FileJson className="h-4 w-4 mr-2" />
            Export as JSON
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={onExportPDF}
          >
            <FileText className="h-4 w-4 mr-2" />
            Export as PDF Report
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

