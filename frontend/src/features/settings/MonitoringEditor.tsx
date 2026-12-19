import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { FolderOpen, Network, Plus, X } from 'lucide-react';

export interface MonitoringValue {
    watchPaths: string[];
    networks: string[];
}

interface Props {
    value: MonitoringValue;
    onChange: (next: MonitoringValue) => void;
    /** Networks this machine is connected to, offered as one-click additions. */
    suggestedNetworks?: Array<{ name: string; cidr: string }>;
}

function ListEditor({
    items,
    onRemove,
    onAdd,
    placeholder,
}: {
    items: string[];
    onRemove: (item: string) => void;
    onAdd: (item: string) => void;
    placeholder: string;
}) {
    const [draft, setDraft] = useState('');
    const add = () => {
        const v = draft.trim();
        if (v) {
            onAdd(v);
            setDraft('');
        }
    };
    return (
        <div className="space-y-2">
            {items.length === 0 && <p className="text-xs text-muted-foreground">Nothing added yet.</p>}
            {items.map((item) => (
                <div key={item} className="flex items-center justify-between gap-2 rounded-md border border-border bg-background/40 px-3 py-1.5 text-sm">
                    <span className="truncate font-mono text-xs">{item}</span>
                    <button type="button" onClick={() => onRemove(item)} className="text-muted-foreground hover:text-destructive" aria-label={`Remove ${item}`}>
                        <X className="h-4 w-4" />
                    </button>
                </div>
            ))}
            <div className="flex gap-2">
                <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            add();
                        }
                    }}
                    placeholder={placeholder}
                    className="text-sm"
                />
                <Button type="button" variant="outline" size="sm" onClick={add} className="gap-1">
                    <Plus className="h-4 w-4" /> Add
                </Button>
            </div>
        </div>
    );
}

export function MonitoringEditor({ value, onChange, suggestedNetworks = [] }: Props) {
    const addNetwork = (cidr: string) =>
        value.networks.includes(cidr) ? undefined : onChange({ ...value, networks: [...value.networks, cidr] });

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                    <FolderOpen className="h-4 w-4 text-primary" /> Folders to watch
                </Label>
                <p className="text-xs text-muted-foreground">File activity in these folders (new, changed, deleted) shows up in your security logs.</p>
                <ListEditor
                    items={value.watchPaths}
                    onRemove={(p) => onChange({ ...value, watchPaths: value.watchPaths.filter((x) => x !== p) })}
                    onAdd={(p) => (value.watchPaths.includes(p) ? undefined : onChange({ ...value, watchPaths: [...value.watchPaths, p] }))}
                    placeholder="Full path, e.g. C:\Users\you\Documents or /home/you/Documents"
                />
            </div>

            <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                    <Network className="h-4 w-4 text-primary" /> Networks to monitor and protect
                </Label>
                <p className="text-xs text-muted-foreground">
                    Leave empty to watch local networks only (home and office ranges). Add a range such as 192.168.1.0/24 to be specific.
                </p>
                <ListEditor
                    items={value.networks}
                    onRemove={(n) => onChange({ ...value, networks: value.networks.filter((x) => x !== n) })}
                    onAdd={addNetwork}
                    placeholder="192.168.1.0/24"
                />
                {suggestedNetworks.filter((n) => !value.networks.includes(n.cidr)).length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs text-muted-foreground">Detected:</span>
                        {suggestedNetworks
                            .filter((n) => !value.networks.includes(n.cidr))
                            .map((n) => (
                                <Button key={n.cidr} type="button" variant="outline" size="sm" onClick={() => addNetwork(n.cidr)} className="h-7 text-xs">
                                    + {n.cidr} <span className="ml-1 text-muted-foreground">({n.name})</span>
                                </Button>
                            ))}
                    </div>
                )}
            </div>
        </div>
    );
}
