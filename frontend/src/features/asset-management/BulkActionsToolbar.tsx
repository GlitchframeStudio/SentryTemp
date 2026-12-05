import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Download, Trash2, Shield, X, CheckCircle } from 'lucide-react';

interface BulkActionsToolbarProps {
  selectedCount: number;
  onDownloadSelected?: () => void;
  onDeleteSelected?: () => void;
  onProtectSelected?: () => void;
  onClearSelection?: () => void;
  className?: string;
}

/**
 * Bulk actions toolbar for multi-select operations
 * Appears when assets are selected
 */
export function BulkActionsToolbar({
  selectedCount,
  onDownloadSelected,
  onDeleteSelected,
  onProtectSelected,
  onClearSelection,
  className = '',
}: BulkActionsToolbarProps) {
  if (selectedCount === 0) return null;

  return (
    <Card className={`glass-card ${className}`}>
      <CardContent className="p-3">
        <div className="flex items-center justify-between gap-3">
          {/* Selection Info */}
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {selectedCount} asset{selectedCount !== 1 ? 's' : ''} selected
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onDownloadSelected}
            >
              <Download className="h-4 w-4 mr-1" />
              Download
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onProtectSelected}
            >
              <Shield className="h-4 w-4 mr-1" />
              Protect
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={onDeleteSelected}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onClearSelection}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

