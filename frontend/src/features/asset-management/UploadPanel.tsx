import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Upload, X, File } from 'lucide-react';
import { useState } from 'react';

interface UploadPanelProps {
  onUpload?: (files: File[], classification: string) => Promise<void>;
  className?: string;
}

/**
 * File upload panel with drag-and-drop support
 * Allows multiple file selection and classification
 */
export function UploadPanel({ onUpload, className = '' }: UploadPanelProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [classification, setClassification] = useState('confidential');
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setSelectedFiles(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0 || !onUpload) return;

    try {
      setUploading(true);
      await onUpload(selectedFiles, classification);
      setSelectedFiles([]);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <Card className={`glass-card ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Upload className="h-5 w-5 text-primary" />
          <span>Upload Assets</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* File Input */}
        <div className="border-2 border-dashed border-primary/30 rounded-lg p-6 text-center hover:border-primary/50 transition-all">
          <Upload className="h-8 w-8 text-primary mx-auto mb-2" />
          <p className="text-sm text-foreground mb-2">Drop files here or click to browse</p>
          <Input
            type="file"
            multiple
            onChange={handleFileSelect}
            className="cursor-pointer"
          />
        </div>

        {/* Classification Select */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Classification</label>
          <select
            value={classification}
            onChange={(e) => setClassification(e.target.value)}
            className="w-full px-3 py-2 bg-card border border-primary/20 rounded-lg text-foreground"
          >
            <option value="public">Public</option>
            <option value="confidential">Confidential</option>
            <option value="secret">Secret</option>
            <option value="top-secret">Top Secret</option>
          </select>
        </div>

        {/* Selected Files List */}
        {selectedFiles.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">
              Selected Files ({selectedFiles.length})
            </p>
            <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
              {selectedFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-card/50 border border-primary/10 rounded-lg"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <File className="h-4 w-4 text-primary flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeFile(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Button */}
        <Button
          className="w-full"
          onClick={handleUpload}
          disabled={selectedFiles.length === 0 || uploading}
        >
          {uploading ? 'Uploading...' : `Upload ${selectedFiles.length} file${selectedFiles.length !== 1 ? 's' : ''}`}
        </Button>
      </CardContent>
    </Card>
  );
}

