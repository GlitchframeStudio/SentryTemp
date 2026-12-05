# Upload Sensitive Asset Dialog - Implementation Guide

## Overview
The `UploadSensitiveAssetDialog` component provides a professional, brand-consistent interface for uploading and classifying sensitive files with encryption in SentryTemp Enterprise.

## Design Features

### âœ… Brand Alignment
- Cyber-green color palette (`#00ff88`, `#10b981`)
- Consistent spacing and typography
- Professional icon integration
- Dark mode optimized with backdrop blur

### âœ… Enhanced UX
- Clear visual hierarchy with icon indicators
- Real-time file selection feedback
- Form validation with disabled states
- Loading states during upload
- Inline help text and context

### âœ… Security Features
- Classification level selection with visual indicators
- Access control configuration
- Encryption status banner
- Required field validation

## Usage Example

```tsx
import { useState } from 'react';
import { Button } from '../ui/Button';
import { Upload } from 'lucide-react';
import { UploadSensitiveAssetDialog } from '../dialogs/UploadSensitiveAssetDialog';

export function YourComponent() {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const handleUpload = (data: any) => {
    console.log('Uploading file:', data);
    // Handle the upload logic here
    // Example: Send to API, update state, show success message
  };

  return (
    <div>
      <Button 
        onClick={() => setUploadDialogOpen(true)}
        className="bg-primary hover:bg-primary/90"
      >
        <Upload className="h-4 w-4 mr-2" />
        Upload Asset
      </Button>

      <UploadSensitiveAssetDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onUpload={handleUpload}
      />
    </div>
  );
}
```

## Component Props

### `UploadSensitiveAssetDialogProps`

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `open` | `boolean` | Yes | Controls dialog visibility |
| `onOpenChange` | `(open: boolean) => void` | Yes | Callback when dialog open state changes |
| `onUpload` | `(data: UploadFormData) => void` | No | Callback when upload is submitted |

### `UploadFormData`

```typescript
interface UploadFormData {
  file: File | null;
  classification: string;  // 'public' | 'internal' | 'confidential' | 'restricted'
  accessLevel: string;     // 'public-all' | 'internal-team' | 'restricted-dept' | 'private-admins'


