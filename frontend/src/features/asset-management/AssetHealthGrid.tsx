import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PulsingDot } from '../../components/ui/PulsingDot';
import { Progress } from '../../components/ui/Progress';
import {
  HardDrive,
  Eye,
  Download,
  Trash2,
  FileText,
  Image,
  FileCode,
  File
} from 'lucide-react';

interface Asset {
  id: string;
  filename: string;
  classification: 'public' | 'confidential' | 'secret' | 'top-secret';
  size: string;
  uploadDate: string;
  health: number; // 0-100
  status: 'healthy' | 'warning' | 'critical';
  type?: string;
}

interface AssetHealthGridProps {
  assets: Asset[];
  onView?: (id: string) => void;
  onDownload?: (id: string) => void;
  onDelete?: (id: string) => void;
  selectedAssets?: string[];
  onSelectAsset?: (id: string) => void;
  className?: string;
}

/**
 * Grid of assets with health status and quick actions
 * Shows visual cards for each asset with health indicators
 */
export function AssetHealthGrid({
  assets,
  onView,
  onDownload,
  onDelete,
  selectedAssets = [],
  onSelectAsset,
  className = '',
}: AssetHealthGridProps) {
  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return Image;
      case 'js':
      case 'ts':
      case 'tsx':
      case 'jsx':
        return FileCode;
      case 'txt':
      case 'md':
      case 'doc':
      case 'docx':
        return FileText;
      default:
        return File;
    }
  };

  const getClassificationBadge = (classification: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (classification) {
      case 'top-secret': return 'destructive';
      case 'secret': return 'secondary';
      case 'confidential': return 'default';
      default: return 'outline';
    }
  };

  const getHealthColor = (health: number) => {
    if (health >= 80) return 'primary';
    if (health >= 60) return 'yellow';
    return 'red';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'primary';
      case 'warning': return 'yellow';
      case 'critical': return 'red';
      default: return 'primary';
    }
  };

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-primary" />
            <span>Asset Inventory</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {assets.length} Assets
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto custom-scrollbar">
          {assets.map((asset) => {
            const FileIcon = getFileIcon(asset.filename);
            const isSelected = selectedAssets.includes(asset.id);

            return (
              <div
                key={asset.id}
                onClick={() => onSelectAsset?.(asset.id)}
                className={`p-4 bg-card/50 border rounded-lg hover:bg-card/70 transition-all cursor-pointer ${isSelected ? 'border-primary/50 ring-2 ring-primary/20' : 'border-primary/10'
                  }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <FileIcon className="h-5 w-5 text-primary flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-foreground truncate">
                        {asset.filename}
                      </h4>
                      <p className="text-xs text-muted-foreground">{asset.size}</p>
                    </div>
                  </div>
                  <PulsingDot color={getStatusColor(asset.status) as any} size="sm" />
                </div>

                {/* Classification Badge */}
                <div className="mb-3">
                  <Badge variant={getClassificationBadge(asset.classification)} className="text-xs">
                    {asset.classification}
                  </Badge>
                </div>

                {/* Health Bar */}
                <div className="space-y-1 mb-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Health</span>
                    <span className={`font-semibold text-${getHealthColor(asset.health)}-500`}>
                      {asset.health}%
                    </span>
                  </div>
                  <Progress value={asset.health} className="h-2" />
                </div>

                {/* Upload Date */}
                <p className="text-xs text-muted-foreground mb-3">
                  Uploaded: {asset.uploadDate}
                </p>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      onView?.(asset.id);
                    }}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownload?.(asset.id);
                    }}
                  >
                    <Download className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.(asset.id);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

