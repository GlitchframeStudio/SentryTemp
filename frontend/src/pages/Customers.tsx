import { useState, useMemo, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import { Plus, Search, MoreHorizontal, Mail, Server, Upload, Network, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { AddCustomerDialog } from '../features/customers/AddCustomerDialog';
import { CustomerUpload } from '../features/customers/CustomerUpload';
import { customersAPI } from '../services/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';

interface Customer {
    id: number;
    name: string;
    email: string;
    environment: 'Cloud' | 'On-Prem' | 'Hybrid';
    status: string;
    systems: number;
    users: number;
    networkCidr: string;
}

// --- Mock Fallback Data ---
const MOCK_CUSTOMERS: Customer[] = [
    { id: 1, name: 'Acme Financial Group', email: 'security@acme-financial.com', environment: 'Hybrid', status: 'Active', systems: 142, users: 1240, networkCidr: '10.1.0.0/16' },
    { id: 2, name: 'TechCorp Industries', email: 'it@techcorp.io', environment: 'Cloud', status: 'Active', systems: 87, users: 650, networkCidr: '172.16.0.0/20' },
    { id: 3, name: 'MedHealth Systems', email: 'admin@medhealth.eu', environment: 'On-Prem', status: 'Active', systems: 203, users: 3400, networkCidr: '192.168.10.0/22' },
    { id: 4, name: 'GovSecure Agency', email: 'ops@govsecure.gov', environment: 'On-Prem', status: 'Provisioning', systems: 56, users: 420, networkCidr: '10.50.0.0/24' },
    { id: 5, name: 'RetailPlus Chain', email: 'security@retailplus.com', environment: 'Cloud', status: 'Active', systems: 34, users: 280, networkCidr: '172.31.0.0/16' },
    { id: 6, name: 'LogiFreight GmbH', email: 'infosec@logifreight.de', environment: 'Hybrid', status: 'Maintenance', systems: 118, users: 890, networkCidr: '10.20.0.0/18' },
];

export default function Customers() {
    // State
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Dialog States
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
    const [isUploadOpen, setIsUploadOpen] = useState(false);

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            setLoading(true);
            const response = await customersAPI.getCustomers();
            if (response.data && response.data.length > 0) {
                const mapped = response.data.map((c: any) => ({
                    id: c.id,
                    name: c.name,
                    email: c.email,
                    environment: c.environment,
                    status: c.status,
                    systems: c.systems_count || 0,
                    users: c.users || c.users_count || 0,
                    networkCidr: c.network_cidr
                }));
                setCustomers(mapped);
            } else {
                setCustomers(MOCK_CUSTOMERS);
            }
        } catch (error) {
            console.error(error);
            setCustomers(MOCK_CUSTOMERS);
        } finally {
            setLoading(false);
        }
    };


    // Derived State
    const filteredCustomers = customers.filter(c =>
        (c.name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.email ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.networkCidr && c.networkCidr.includes(searchTerm))
    );

    const stats = useMemo(() => {
        const totalSystems = customers.reduce((acc, c) => acc + c.systems, 0);
        const totalUsers = customers.reduce((acc, c) => acc + c.users, 0);
        const activeEnvs = customers.filter(c => c.status === 'Active').length;
        return { totalSystems, totalUsers, activeEnvs };
    }, [customers]);

    // Handlers
    const handleSaveCustomer = async (data: any) => {
        try {
            if (editCustomer) {
                // Update
                const response = await customersAPI.updateCustomer(editCustomer.id, {
                    ...data,
                    systems_count: data.systems, // Map back to DB field
                });
                if (response.data) loadCustomers();
            } else {
                // Add
                const response = await customersAPI.createCustomer({
                    ...data,
                    systems_count: data.systems || 0,
                    users_count: data.users || 0,
                    status: 'Provisioning'
                });
                if (response.data) loadCustomers();
            }
            setEditCustomer(null);
            setIsAddOpen(false);
        } catch (e) {
            console.error('Failed to save customer', e);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to de-provision this environment?')) {
            try {
                await customersAPI.deleteCustomer(id);
                loadCustomers();
            } catch (e) {
                console.error('Failed to delete', e);
            }
        }
    };

    const handleImport = async (count: number) => {
        // Provision standardized starter environments
        const templates = [
            { name: 'Backup Server Node', env: 'On-Prem', cidr: '192.168.10.0/24' },
            { name: 'Cloud Branch A', env: 'Cloud', cidr: '10.0.1.0/24' },
            { name: 'Secure Gateway', env: 'Hybrid', cidr: '172.16.50.0/24' }
        ];

        for (let i = 0; i < Math.min(count, 3); i++) {
            const template = templates[i % templates.length];
            if (!template) continue;
            await customersAPI.createCustomer({
                name: `${template.name} ${Date.now().toString().slice(-4)}`,
                email: `admin@${template.name.toLowerCase().replace(/\s+/g, '-')}.local`,
                environment: template.env,
                status: 'Provisioning',
                network_cidr: template.cidr,
                systems_count: 5,
                users_count: 1
            });
        }
        loadCustomers();
        setIsUploadOpen(false);
    };

    // Chart Data
    const envData = [
        { name: 'Cloud', value: customers.filter(c => c.environment === 'Cloud').length, color: '#3b82f6' },
        { name: 'On-Prem', value: customers.filter(c => c.environment === 'On-Prem').length, color: '#10b981' },
        { name: 'Hybrid', value: customers.filter(c => c.environment === 'Hybrid').length, color: '#8b5cf6' },
    ].filter(d => d.value > 0);

    const capacityData = customers.slice(0, 6).map(c => ({
        name: (c.name ?? 'Unknown').split(' ')[0], // First word only for chart
        Systems: c.systems,
        Users: c.users
    }));



    // Animation Variants
    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };
    const itemVariants: Variants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            className="page-container space-y-6 max-w-[1600px] mx-auto pb-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            {/* Header */}
            <motion.div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" variants={itemVariants}>
                <div className="flex items-center space-x-2 sm:space-x-3">
                    <Network className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
                    <div>
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight">Environments</h2>
                        <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground hidden sm:block">Manage client infrastructure, systems, and access control.</span>
                            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                {stats.activeEnvs} Active Environments
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsUploadOpen(true)}>
                        <Upload className="w-4 h-4 mr-2" /> Bulk Provision
                    </Button>
                    <Button className="bg-primary hover:bg-primary/80" onClick={() => { setEditCustomer(null); setIsAddOpen(true); }}>
                        <Plus className="w-4 h-4 mr-2" /> New Environment
                    </Button>
                </div>
            </motion.div>

            {/* Stats Overview */}
            <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-4" variants={itemVariants}>
                <div className="glass-card p-4 flex items-center justify-between hover:border-primary/50 transition-colors">
                    <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Secured Systems</p>
                        <h3 className="text-2xl font-bold text-foreground mt-1">{stats.totalSystems}</h3>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <Server className="h-5 w-5 text-emerald-500" />
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center justify-between hover:border-primary/50 transition-colors">
                    <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Managed Users</p>
                        <h3 className="text-2xl font-bold text-foreground mt-1">{stats.totalUsers}</h3>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-500" />
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center justify-between hover:border-primary/50 transition-colors">
                    <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Network Capacity</p>
                        <h3 className="text-2xl font-bold text-foreground mt-1">{customers.length} <span className="text-sm font-normal text-muted-foreground">Subnets</span></h3>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                        <Network className="h-5 w-5 text-purple-500" />
                    </div>
                </div>
            </motion.div>

            {/* Charts Section */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-auto lg:h-[300px]">
                {/* Capacity Overview */}
                <div className="glass-card p-4 lg:col-span-2 flex flex-col min-h-[300px] lg:min-h-0">
                    <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                        <Server className="w-4 h-4 text-primary" /> System & User Load
                    </h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={capacityData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                                <ReTooltip
                                    contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)' }}
                                    itemStyle={{ color: '#fff' }}
                                    labelStyle={{ color: '#fff' }}
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                <Bar dataKey="Systems" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="Users" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Environment Distribution */}
                <div className="glass-card p-4 flex flex-col min-h-[300px] lg:min-h-0">
                    <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                        <Network className="w-4 h-4 text-purple-500" /> Infrastructure
                    </h3>
                    <div className="flex-1 w-full min-h-0 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={envData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                    {envData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <ReTooltip
                                    contentStyle={{ backgroundColor: '#0f1015', borderColor: 'rgba(255,255,255,0.1)' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-2xl font-bold text-white">{customers.length}</span>
                            <span className="text-[10px] text-muted-foreground uppercase opacity-70">Envs</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 text-[10px] mt-2">
                        {envData.map(d => (
                            <div key={d.name} className="flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></span>
                                <span>{d.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Search & Filter */}
            <motion.div className="flex gap-4" variants={itemVariants}>
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search environments, IPs, or admins..."
                        className="w-full bg-card/50 border border-primary/20 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm placeholder:text-muted-foreground text-foreground transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </motion.div>

            {/* Customers List Grid */}
            <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4" variants={itemVariants}>
                {filteredCustomers.map((customer) => (
                    <div
                        key={customer.id}
                        className="glass-card group relative overflow-hidden p-4 hover:bg-card/70 transition-all duration-300 hover:shadow-lg hover:border-primary/30"
                    >
                        {/* Status Stripe */}
                        <div className={`absolute top-0 left-0 w-1 h-full ${customer.status === 'Active' ? 'bg-emerald-500' :
                            customer.status === 'Warning' ? 'bg-yellow-500' :
                                customer.status === 'Critical' ? 'bg-red-500' : 'bg-blue-500'
                            }`} />

                        <div className="flex items-start justify-between mb-3 pl-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
                                    {customer.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground truncate max-w-[150px]">{customer.name}</h3>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Mail className="w-3 h-3" /> {customer.email}
                                    </div>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2" onClick={() => { setEditCustomer(customer); setIsAddOpen(true); }}>
                                <MoreHorizontal className="w-4 h-4" />
                            </Button>
                        </div>

                        <div className="pl-3 space-y-3">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground flex items-center gap-1"><Server className="w-3 h-3" /> Systems</span>
                                <span className="font-mono text-foreground font-semibold">{customer.systems}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> Users</span>
                                <span className="font-mono text-foreground font-semibold">{customer.users}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground flex items-center gap-1"><Network className="w-3 h-3" /> Network</span>
                                <span className="font-mono text-muted-foreground bg-black/20 px-1 rounded">{customer.networkCidr}</span>
                            </div>

                            <div className="pt-3 border-t border-white/5 flex justify-between items-center">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${customer.environment === 'Cloud' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                    customer.environment === 'On-Prem' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                        'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                    }`}>
                                    {customer.environment}
                                </span>
                                <div className="flex gap-2">
                                    <button className="text-xs text-muted-foreground hover:text-primary transition-colors">Access</button>
                                    <button className="text-xs text-muted-foreground hover:text-red-400 transition-colors" onClick={() => handleDelete(customer.id)}>Deprovision</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </motion.div>

            {/* Modals */}
            <AddCustomerDialog
                open={isAddOpen}
                onOpenChange={setIsAddOpen}
                onSave={handleSaveCustomer}
                initialData={editCustomer as any}
            />
            <CustomerUpload
                open={isUploadOpen}
                onOpenChange={setIsUploadOpen}
                onUpload={handleImport}
            />
        </motion.div>
    );
}

