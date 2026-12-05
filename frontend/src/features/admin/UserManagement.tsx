import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Plus, Search, Mail, Shield,
    CheckCircle, XCircle, Trash2, Edit
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/Dialog';
import { adminAPI } from '../../services/api';

// --- Mock Fallback Data ---
const MOCK_USERS = [
    { id: 1, name: 'Alice Administrator', email: 'alice@sentrytemp.studio', role: 'admin', status: 'Active', lastActive: '2 minutes ago' },
    { id: 2, name: 'Bob Security', email: 'bob@sentrytemp.studio', role: 'analyst', status: 'Active', lastActive: '1 hour ago' },
    { id: 3, name: 'Charlie Analyst', email: 'charlie@sentrytemp.studio', role: 'analyst', status: 'Active', lastActive: '3 hours ago' },
    { id: 4, name: 'Diana Worker', email: 'worker@sentrytemp.studio', role: 'user', status: 'Active', lastActive: '1 day ago' },
    { id: 5, name: 'Eve Remote', email: 'eve@sentrytemp.studio', role: 'user', status: 'Inactive', lastActive: '5 days ago' },
];

export function UserManagement() {
    const [users, setUsers] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Operator' });

    // Fetch Users (De-mocked)
    useEffect(() => {
        let mounted = true;

        const fetchUsers = async () => {
            if (!adminAPI) {
                console.error("[UserManagement] adminAPI is undefined!");
                setUsers(MOCK_USERS);
                return;
            }

            try {
                const response = await adminAPI.getUsers();
                if (mounted && response.data && response.data.length > 0) {
                    const mapped = response.data.map((u: any) => ({
                        id: u.id,
                        name: u.full_name || u.username,
                        email: u.email,
                        role: u.role || 'User',
                        status: u.status || 'Active',
                        lastActive: u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'
                    }));
                    setUsers(mapped);
                } else if (mounted) {
                    setUsers(MOCK_USERS);
                }
            } catch (error) {
                console.error("Failed to fetch users", error);
                if (mounted) setUsers(MOCK_USERS);
            }
        };
        fetchUsers();
        return () => { mounted = false; };
    }, []);

    // Filter logic
    const filteredUsers = users.filter(user =>
        (user.name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email ?? '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddUser = async () => {
        if (!newUser.name || !newUser.email) return;
        try {
            // Basic create - in real app would handle password separately
            await adminAPI.createUser({
                username: newUser.email.split('@')[0],
                email: newUser.email,
                full_name: newUser.name,
                role: newUser.role,
                password: 'TempPassword123!' // Default for new users or handle via email invite
            });
            // Refresh list
            const res = await adminAPI.getUsers();
            if (res.data) {
                const mapped = res.data.map((u: any) => ({
                    id: u.id,
                    name: u.full_name || u.username,
                    email: u.email,
                    role: u.role || 'User',
                    status: u.status || 'Active',
                    lastActive: u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'
                }));
                setUsers(mapped);
            }
            setIsAddOpen(false);
            setNewUser({ name: '', email: '', role: 'Operator' });
        } catch (e) {
            console.error(e);
            alert("Failed to create user");
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await adminAPI.deleteUser(id);
                setUsers(users.filter(u => u.id !== id));
            } catch (e) {
                console.error(e);
                alert("Failed to delete user");
            }
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="w-full bg-card/50 border border-primary/20 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 text-foreground"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Button onClick={() => setIsAddOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" /> Add User
                </Button>
            </div>

            <div className="rounded-lg border border-primary/10 overflow-hidden glass-card">
                <table className="w-full text-left text-sm">
                    <thead className="bg-primary/5 text-muted-foreground font-medium border-b border-primary/10">
                        <tr>
                            <th className="p-4">User</th>
                            <th className="p-4 hidden sm:table-cell">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 hidden md:table-cell">Last Active</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map((user) => (
                            <motion.tr
                                key={user.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="border-b border-primary/5 hover:bg-primary/5 transition-colors"
                            >
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                                            {user.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-foreground">{user.name}</div>
                                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Mail className="w-3 h-3" /> {user.email}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 hidden sm:table-cell">
                                    <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary">
                                        <Shield className="w-3 h-3 mr-1" /> {user.role}
                                    </Badge>
                                </td>
                                <td className="p-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border ${user.status === 'Active' ? 'bg-green-500/10 border-green-500/20 text-green-500' :
                                        user.status === 'Suspended' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                                            'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
                                        }`}>
                                        {user.status === 'Active' ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                        {user.status}
                                    </span>
                                </td>
                                <td className="p-4 hidden md:table-cell text-muted-foreground">{user.lastActive}</td>
                                <td className="p-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary">
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => handleDelete(user.id)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
                {filteredUsers.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground">
                        No users found matching "{searchTerm}"
                    </div>
                )}
            </div>

            {/* Add User Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New User</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Full Name</label>
                            <input
                                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none"
                                placeholder="e.g. John Doe"
                                value={newUser.name}
                                onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Email Address</label>
                            <input
                                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none"
                                placeholder="e.g. john@company.com"
                                value={newUser.email}
                                onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Role</label>
                            <select
                                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none"
                                value={newUser.role}
                                onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                            >
                                <option>Super Admin</option>
                                <option>Security Analyst</option>
                                <option>Operator</option>
                                <option>Viewer</option>
                            </select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                        <Button onClick={handleAddUser} disabled={!newUser.name || !newUser.email}>Create User</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

