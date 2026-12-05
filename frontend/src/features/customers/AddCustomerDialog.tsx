import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/Dialog';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { Button } from '../../components/ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/Select';

interface CustomerFormData {
    name: string;
    email: string;
    environment: string;
    status: string;
    networkCidr: string;
    systems: number;
    users: number;
}

interface AddCustomerDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (customer: CustomerFormData) => void;
    initialData?: CustomerFormData | null;
}

const DEFAULT_FORM: CustomerFormData = {
    name: '',
    email: '',
    environment: 'Cloud',
    status: 'Active',
    networkCidr: '10.0.0.0/16',
    systems: 10,
    users: 50,
};

export function AddCustomerDialog({ open, onOpenChange, onSave, initialData }: AddCustomerDialogProps) {
    const [formData, setFormData] = useState<CustomerFormData>(DEFAULT_FORM);

    useEffect(() => {
        if (open) {
            setFormData(initialData || DEFAULT_FORM);
        }
    }, [open, initialData]);

    const handleSubmit = () => {
        if (!formData.name || !formData.email) return; // Simple validation
        onSave(formData);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="glass-card border-primary/20 text-foreground sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{initialData ? 'Edit Environment' : 'Provision New Environment'}</DialogTitle>
                    <DialogDescription>
                        {initialData ? 'Update environment configuration and capacity.' : 'Configure the new client environment, network settings, and capacity.'}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Organization Name</Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Acme Corp Operations"
                            className="bg-black/20 border-white/10"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Admin Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="admin@organization.com"
                            className="bg-black/20 border-white/10"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Environment Type</Label>
                            <Select
                                value={formData.environment}
                                onValueChange={(val) => setFormData({ ...formData, environment: val })}
                            >
                                <SelectTrigger className="bg-black/20 border-white/10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Cloud">Cloud (AWS/Azure)</SelectItem>
                                    <SelectItem value="On-Prem">On-Premise</SelectItem>
                                    <SelectItem value="Hybrid">Hybrid Cloud</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Status</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(val) => setFormData({ ...formData, status: val })}
                            >
                                <SelectTrigger className="bg-black/20 border-white/10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Active">Active</SelectItem>
                                    <SelectItem value="Provisioning">Provisioning</SelectItem>
                                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                                    <SelectItem value="Suspended">Suspended</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="cidr">Primary Network (CIDR)</Label>
                        <Input
                            id="cidr"
                            value={formData.networkCidr}
                            onChange={(e) => setFormData({ ...formData, networkCidr: e.target.value })}
                            placeholder="e.g. 192.168.0.0/24"
                            className="font-mono bg-black/20 border-white/10"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="systems">Managed Systems</Label>
                            <Input
                                id="systems"
                                type="number"
                                min={1}
                                value={formData.systems}
                                onChange={(e) => setFormData({ ...formData, systems: parseInt(e.target.value) || 0 })}
                                className="bg-black/20 border-white/10"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="users">Authorized Users</Label>
                            <Input
                                id="users"
                                type="number"
                                min={1}
                                value={formData.users}
                                onChange={(e) => setFormData({ ...formData, users: parseInt(e.target.value) || 0 })}
                                className="bg-black/20 border-white/10"
                            />
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={!formData.name || !formData.email}>
                        {initialData ? 'Update Config' : 'Provision Environment'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

