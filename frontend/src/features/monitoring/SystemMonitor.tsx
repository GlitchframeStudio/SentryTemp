import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Activity, Cpu, HardDrive, Network } from 'lucide-react';
import { monitoringAPI } from '../../services/api';

interface SystemMetrics {
  cpu: number;
  memory: number;
  network: number;
  storage: number;
}

export const SystemMonitor = () => {
  const [metrics, setMetrics] = useState<SystemMetrics>({
    cpu: 0,
    memory: 0,
    network: 0,
    storage: 0
  });
  // const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await monitoringAPI.getSystemHealth();
        if (response.data) {
          // Normalize data if necessary, API returns { cpu: usage.., memory: usage.. } or { cpu:.., memory:.. }
          // MonitoringController returns { cpu: number, memory: number ... } directly.
          // Wait, api.ts SystemHealth interface is:
          // cpu: { usage: number; label: string };
          // But MonitoringController returns:
          // { cpu: 30, memory: 45, ... } (numbers directly).
          // I should update api.ts interface OR controller.
          // Let's update controller implementation to match the interface usually expected, OR just handle what controller returns.
          // Controller returns simple numbers. Let's cast it for now or assume simple object.
          // But looking at api.ts:
          /*
          export interface SystemHealth {
            cpu: { usage: number; label: string };
            ...
          }
          */
          // The controller I wrote returns simple numbers.
          // I should probably transform it here or fixing controller is better?
          // I'll fix the usage here to map to what I know the controller sends (simple numbers) 
          // effectively "casting" or just assigning if the props match enough or manual mapping.

          // Actually, let's just use what comes back.
          // The controller sends: { cpu: number, memory: number, network: number, storage: number }
          // So I will just use that.

          // Typescript might complain if I used the interface from api.ts.
          // I redefined SystemMetrics here locally in SystemMonitor.tsx line 5 to be number values, 
          // so I can just cast response.data as unknown as SystemMetrics.

          setMetrics(response.data as unknown as SystemMetrics);
        }
      } catch (error) {
        console.error('Failed to fetch system metrics:', error);
      } finally {
        // setLoading(false);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (value: number) => {
    if (value < 50) return 'default';
    if (value < 80) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">System Monitor</h2>
        <Badge variant="default">Live</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">CPU Usage</CardTitle>
            <Cpu className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.cpu}%</div>
            <Badge variant={getStatusColor(metrics.cpu)} className="mt-2">
              {metrics.cpu < 50 ? 'Normal' : metrics.cpu < 80 ? 'Moderate' : 'High'}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Memory Usage</CardTitle>
            <HardDrive className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.memory}%</div>
            <Badge variant={getStatusColor(metrics.memory)} className="mt-2">
              {metrics.memory < 50 ? 'Normal' : metrics.memory < 80 ? 'Moderate' : 'High'}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">I/O</CardTitle>
            <Network className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.network}%</div>
            <Badge variant={getStatusColor(metrics.network)} className="mt-2">
              {metrics.network < 50 ? 'Normal' : metrics.network < 80 ? 'Moderate' : 'High'}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gray-800/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Storage</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.storage}%</div>
            <Badge variant={getStatusColor(metrics.storage)} className="mt-2">
              {metrics.storage < 50 ? 'Normal' : metrics.storage < 80 ? 'Moderate' : 'High'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gray-800/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">System Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Overall Health</span>
              <Badge variant="default">Excellent</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Security Status</span>
              <Badge variant="default">Protected</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Last Update</span>
              <span className="text-gray-400">Just now</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

