import { createContext, useContext, useState, ReactNode } from 'react';

// Types
export interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    status: 'Active' | 'Inactive' | 'Suspended';
    lastActive: string;
}

export interface AuditLog {
    id: number;
    action: string;
    target: string;
    user: string;
    ip: string;
    timestamp: string;
    type: 'user' | 'security' | 'settings' | 'system';
}

export interface ServiceStatus {
    name: string;
    status: 'Operational' | 'Degraded' | 'Down';
    latency: string;
    uptime: string;
}

interface AdminContextType {
    users: User[];
    logs: AuditLog[];
    services: ServiceStatus[];
    isLockdown: boolean;
    debugMode: boolean;
    addUser: (user: Omit<User, 'id'>) => void;
    deleteUser: (id: number) => void;
    addLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
    toggleLockdown: () => void;
    clearLogs: () => void;
    toggleDebug: () => void;
}

// Initial Mock Data (Moved from components)
const INITIAL_USERS: User[] = [
    { id: 1, name: 'Alice Admin', email: 'alice@sentrytemp.studio', role: 'Super Admin', status: 'Active', lastActive: '2 mins ago' },
    { id: 2, name: 'Bob Security', email: 'bob@sentrytemp.studio', role: 'Security Analyst', status: 'Active', lastActive: '1 hour ago' },
];

const INITIAL_LOGS: AuditLog[] = [
    { id: 101, action: 'User Created', target: 'John Doe', user: 'Alice Admin', ip: '192.168.1.50', timestamp: '2025-12-28 10:42:01', type: 'user' },
    { id: 102, action: 'System Backup', target: 'Daily Snapshot', user: 'System', ip: 'localhost', timestamp: '2025-12-28 00:00:00', type: 'system' },
];

const INITIAL_SERVICES: ServiceStatus[] = [
    { name: 'API Gateway', status: 'Operational', latency: '45ms', uptime: '99.98%' },
    { name: 'Auth Service', status: 'Operational', latency: '22ms', uptime: '99.99%' },
    { name: 'PostgreSQL DB', status: 'Degraded', latency: '120ms', uptime: '99.95%' },
    { name: 'Redis Cluster', status: 'Operational', latency: '5ms', uptime: '100%' },
];

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
    const [users, setUsers] = useState<User[]>(INITIAL_USERS);
    const [logs, setLogs] = useState<AuditLog[]>(INITIAL_LOGS);
    const [services] = useState<ServiceStatus[]>(INITIAL_SERVICES);
    const [isLockdown, setIsLockdown] = useState(false);
    const [debugMode, setDebugMode] = useState(false);

    const toggleDebug = () => setDebugMode(prev => !prev);

    const addLog = (log: Omit<AuditLog, 'id' | 'timestamp'>) => {
        const newLog: AuditLog = {
            id: Date.now(),
            timestamp: new Date().toLocaleString(),
            ...log
        };
        setLogs(prev => [newLog, ...prev]);
    };

    const addUser = (userData: Omit<User, 'id'>) => {
        const newUser: User = {
            id: Date.now(),
            ...userData
        };
        setUsers(prev => [newUser, ...prev]);
        addLog({
            action: 'User Created',
            target: newUser.name,
            user: 'Terminal/System', // Simulation
            ip: 'localhost',
            type: 'user'
        });
    };

    const deleteUser = (id: number) => {
        const user = users.find(u => u.id === id);
        if (user) {
            setUsers(prev => prev.filter(u => u.id !== id));
            addLog({
                action: 'User Deleted',
                target: user.name,
                user: 'Terminal/System',
                ip: 'localhost',
                type: 'user'
            });
        }
    };

    const toggleLockdown = () => {
        setIsLockdown(prev => !prev);
        addLog({
            action: isLockdown ? 'Lockdown Lifted' : 'Lockdown Initiated',
            target: 'System',
            user: 'Admin',
            ip: 'localhost',
            type: 'security'
        });
    };

    const clearLogs = () => {
        setLogs([]);
        addLog({
            action: 'Logs Flushed',
            target: 'Audit Trail',
            user: 'Admin',
            ip: 'localhost',
            type: 'system'
        });
    };

    return (
        <AdminContext.Provider value={{
            users, logs, services, isLockdown, debugMode,
            addUser, deleteUser, addLog, toggleLockdown, clearLogs, toggleDebug
        }}>
            {children}
        </AdminContext.Provider>
    );
}

export function useAdmin() {
    const context = useContext(AdminContext);
    if (context === undefined) {
        throw new Error('useAdmin must be used within an AdminProvider');
    }
    return context;
}


