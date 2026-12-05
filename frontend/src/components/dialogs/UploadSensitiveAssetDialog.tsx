import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Label } from '../ui/Label';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/Select';
import { Upload, Shield } from 'lucide-react';
import { Badge } from '../ui/Badge';

interface UploadSensitiveAssetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload?: (data: UploadFormData) => void;
}

interface UploadFormData {
  file: File | null;
  classification: string;
  accessLevel: string;
  description: string;
}

export function UploadSensitiveAssetDialog({
  open,
  onOpenChange,
  onUpload
}: UploadSensitiveAssetDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [classification, setClassification] = useState('');
  const [accessLevel, setAccessLevel] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !classification || !accessLevel) {
      return;
    }

    setIsUploading(true);
    
    setTimeout(() => {
      if (onUpload) {
        onUpload({
          file: selectedFile,
          classification,
          accessLevel,
          description
        });
      }
      
      setSelectedFile(null);
      setClassification('');
      setAccessLevel('');
      setDescription('');
      setIsUploading(false);
      onOpenChange(false);
    }, 1500);
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setClassification('');
    setAccessLevel('');
    setDescription('');
    onOpenChange(false);
  };

  const isFormValid = selectedFile && classification && accessLevel;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px] bg-[#0f1015] border-[#00ff88]/30 p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-5 border-b border-[#00ff88]/20">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-[#00ff88]/20 to-[#00ff88]/5 rounded-xl border-[#00ff88]/30">
              <Upload className="w-6 h-6 text-[#00ff88]" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-white mb-1">
                Upload Sensitive Asset
              </DialogTitle>
              <p className="text-sm text-gray-400">
                Securely store and classify your files
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* Form */}
        <div className="px-6 py-6 space-y-6">
          {/* File Upload */}
          <div className="space-y-3">
            <Label htmlFor="file-upload" className="text-sm font-semibold text-white">
              Select File <span className="text-[#00ff88]">*</span>
            </Label>
            <Input
              id="file-upload"
              type="file"
              onChange={handleFileChange}
              className="h-12 py-2.5 cursor-pointer"
            />
            {selectedFile && (
              <div className="flex items-center justify-between p-3 bg-[#00ff88]/10 border-[#00ff88]/20 rounded-lg">
                <span className="text-sm font-medium text-white truncate">{selectedFile.name}</span>
                <Badge variant="outline" className="text-xs ml-2 border-[#00ff88]/40 text-[#00ff88] bg-[#00ff88]/5">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </Badge>
              </div>
            )}
          </div>

          {/* Classification & Access Level Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Classification Level */}
            <div className="space-y-3">
              <Label htmlFor="classification" className="text-sm font-semibold text-white">
                Classification <span className="text-[#00ff88]">*</span>
              </Label>
              <Select value={classification} onValueChange={setClassification}>
                <SelectTrigger id="classification" className="h-11">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="internal">Internal Use</SelectItem>
                  <SelectItem value="confidential">Confidential</SelectItem>
                  <SelectItem value="restricted">Restricted</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Access Level */}
            <div className="space-y-3">
              <Label htmlFor="access-level" className="text-sm font-semibold text-white">
                Access Level <span className="text-[#00ff88]">*</span>
              </Label>
              <Select value={accessLevel} onValueChange={setAccessLevel}>
                <SelectTrigger id="access-level" className="h-11">
                  <SelectValue placeholder="Select access" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public-all">All Users</SelectItem>
                  <SelectItem value="internal-team">Team Members</SelectItem>
                  <SelectItem value="restricted-dept">Department Only</SelectItem>
                  <SelectItem value="private-admins">Admins Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <Label htmlFor="description" className="text-sm font-semibold text-white">
              Description <span className="text-gray-500 text-xs font-normal">(Optional)</span>
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details about the file and its purpose..."
              className="min-h-[90px] resize-none"
            />
          </div>

          {/* Encryption Notice */}
          <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-[#00ff88]/10 to-[#00ff88]/5 border-[#00ff88]/20 rounded-lg">
            <div className="flex items-center justify-center w-8 h-8 bg-[#00ff88]/10 rounded-lg flex-shrink-0 mt-0.5">
              <Shield className="w-4 h-4 text-[#00ff88]" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-white mb-1">
                AES-256 Encryption Enabled
              </p>
              <p className="text-xs text-gray-400">
                All files are automatically encrypted before upload and securely stored
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#0a0b0f]/50 border-t border-[#00ff88]/20">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isUploading}
            className="h-10 px-5"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!isFormValid || isUploading}
            className="h-10 px-6"
          >
            {isUploading ? (
              <>
                <div className="w-4 h-4 mr-2 border-[#0a0b0f]-transparent rounded-full animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Upload & Encrypt
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

