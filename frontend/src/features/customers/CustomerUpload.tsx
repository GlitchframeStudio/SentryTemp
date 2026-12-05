import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/Dialog';
import { Button } from '../../components/ui/Button';
import { Upload, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CustomerUploadProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpload: (count: number) => void;
}

export function CustomerUpload({ open, onOpenChange, onUpload }: CustomerUploadProps) {
    const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [progress, setProgress] = useState(0);

    const handleUpload = () => {
        setUploadState('uploading');
        setProgress(0);

        // Simulate upload progress
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setUploadState('success');
                    // Simulate data
                    setTimeout(() => {
                        onUpload(Math.floor(Math.random() * 5) + 3); // Return random 3-8 records imported
                        setTimeout(() => {
                            onOpenChange(false);
                            setUploadState('idle');
                            setProgress(0);
                        }, 1500);
                    }, 500);
                    return 100;
                }
                return prev + 10;
            });
        }, 200);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="glass-card border-primary/20 text-foreground sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Bulk Environment Provisioning</DialogTitle>
                    <DialogDescription>
                        Upload a configuration file (JSON/YAML) to provision multiple environments at once.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-8 flex flex-col items-center justify-center min-h-[200px]">
                    <AnimatePresence mode="wait">
                        {uploadState === 'idle' && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="w-full flex flex-col items-center gap-4"
                            >
                                <div
                                    className="w-full h-32 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center bg-black/20 hover:bg-black/30 hover:border-primary/50 transition-all cursor-pointer group"
                                    onClick={handleUpload}
                                >
                                    <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary mb-2 transition-colors" />
                                    <p className="text-sm text-muted-foreground">Click to upload config file</p>
                                    <p className="text-xs text-muted-foreground/50 mt-1">.json, .yaml, .csv (max 10MB)</p>
                                </div>
                            </motion.div>
                        )}

                        {uploadState === 'uploading' && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="w-full space-y-4"
                            >
                                <div className="flex items-center justify-between text-sm">
                                    <span>Provisioning environments...</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-primary"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress}%` }}
                                    />
                                </div>
                                <p className="text-xs text-center text-muted-foreground animate-pulse">Initializing resources...</p>
                            </motion.div>
                        )}

                        {uploadState === 'success' && (
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                                className="flex flex-col items-center gap-2 text-center"
                            >
                                <div className="h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
                                    <CheckCircle className="h-6 w-6 text-emerald-500" />
                                </div>
                                <h3 className="text-lg font-bold">Provisioning Complete!</h3>
                                <p className="text-muted-foreground text-sm">New environments are now active.</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

