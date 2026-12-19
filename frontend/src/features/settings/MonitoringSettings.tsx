import { useEffect, useState } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { settingsAPI } from '../../services/api';
import { MonitoringEditor, MonitoringValue } from './MonitoringEditor';

export function MonitoringSettings() {
    const [value, setValue] = useState<MonitoringValue>({ watchPaths: [], networks: [] });
    const [suggested, setSuggested] = useState<Array<{ name: string; cidr: string }>>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        (async () => {
            const [current, detected] = await Promise.all([settingsAPI.getMonitoring(), settingsAPI.detectMonitoring()]);
            if (current.data) setValue({ watchPaths: current.data.watchPaths, networks: current.data.networks });
            if (detected.data) setSuggested(detected.data.networks);
            setLoading(false);
        })();
    }, []);

    const save = async () => {
        setSaving(true);
        const res = await settingsAPI.updateMonitoring(value);
        setSaving(false);
        if (res.error) toast.error(res.error);
        else toast.success('Monitoring settings saved');
    };

    if (loading) {
        return (
            <div className="flex justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <Card>
            <CardContent className="space-y-6 p-6">
                <MonitoringEditor value={value} onChange={setValue} suggestedNetworks={suggested} />
                <div className="flex justify-end">
                    <Button onClick={save} disabled={saving} className="gap-2">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save monitoring settings
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
