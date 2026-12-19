import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/Dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/Select';
import { Label } from '../../components/ui/Label';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI, User } from '../../services/api';
import { CreateLoginForm } from './CreateLoginForm';
import { UserPlus, Shield, User as UserIcon, Trash2, Edit2, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export function UserManagement() {
    const { user: currentUser, isOpenMode } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editUser, setEditUser] = useState<Partial<User> | null>(null);

    // New User Form State
    const [newUser, setNewUser] = useState({
        username: '',
        email: '',
        password: '',
        full_name: '',
        role: 'user',
        department: ''
    });

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await adminAPI.getUsers();
            if (res.data) {
                setUsers(res.data);
            }
        } catch (err) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await adminAPI.createUser(newUser);
            if (res.error) {
                toast.error(res.error);
            } else {
                toast.success(`User ${newUser.username} created successfully`);
                setIsAddOpen(false);
                setNewUser({ username: '', email: '', password: '', full_name: '', role: 'user', department: '' });
                fetchUsers();
            }
        } catch (err: any) {
            toast.error(err.message || 'Failed to create user');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editUser || !editUser.id) return;
        setSubmitting(true);
        try {
            const updates = {
                full_name: editUser.full_name,
                username: editUser.username,
                email: editUser.email,
                role: editUser.role,
                department: editUser.department,
            };
            if ((editUser as any).password) {
                (updates as any).password = (editUser as any).password;
            }

            const res = await adminAPI.updateUser(editUser.id, updates);
            if (res.error) {
                toast.error(res.error);
            } else {
                toast.success('User updated successfully');
                setIsEditOpen(false);
                setEditUser(null);
                fetchUsers();
            }
        } catch (err: any) {
            toast.error(err.message || 'Failed to update user');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteUser = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            const res = await adminAPI.deleteUser(id);
            if (res.error) {
                toast.error(res.error);
            } else {
                toast.success('User deleted successfully');
                fetchUsers();
            }
        } catch (err: any) {
            toast.error('Failed to delete user');
        }
    };

    const handleRoleChange = async (userId: number, newRole: string) => {
        try {
            const res = await adminAPI.changeUserRole(userId, newRole);
            if (res.error) {
                toast.error(res.error);
            } else {
                toast.success(`User role updated to ${newRole}`);
                fetchUsers();
            }
        } catch (err: any) {
            toast.error('Failed to change role');
        }
    };

    if (isOpenMode) {
        return (
            <Card>
                <CardContent className="space-y-4 p-6">
                    <div>
                        <h3 className="flex items-center gap-2 text-lg font-semibold">
                            <Shield className="h-5 w-5 text-primary" /> This installation is open
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Nobody has to sign in, and only this computer can use SentryTemp. Create the admin login to lock it.
                            After that you can add profiles here: Analyst (worker), Auditor (read-only) and User (basic).
                        </p>
                    </div>
                    <div className="max-w-sm">
                        <CreateLoginForm onDone={() => { toast.success('Login created. SentryTemp is now locked.'); fetchUsers(); }} />
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (currentUser?.role !== 'admin') {
        return (
            <Card className="glass-card">
                <CardContent className="p-8 text-center text-muted-foreground">
                    <Shield className="h-12 w-12 mx-auto mb-4 text-destructive/50" />
                    <p>You do not have permission to view this page. Admin access required.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <UserIcon className="w-5 h-5 text-primary" />
                        Profiles
                    </h3>
                    <p className="text-sm text-muted-foreground">Admin, analyst (worker), auditor and user profiles.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading} className="gap-2">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </Button>

                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="gap-2 bg-primary/20 hover:bg-primary text-white transition-colors shadow-none border-0">
                                <UserPlus className="w-4 h-4" />
                                Add Profile
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md border-primary/20 bg-card/95 backdrop-blur-xl">
                            <DialogHeader>
                                <DialogTitle>Add New Account</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleCreateUser} className="space-y-4 pt-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Full Name</Label>
                                        <Input required placeholder="John Doe" value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Username</Label>
                                        <Input required placeholder="jdoe" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Email</Label>
                                    <Input required type="email" placeholder="john@company.com" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Password</Label>
                                        <Input required minLength={8} type="password" placeholder="********" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Role</Label>
                                        <Select value={newUser.role} onValueChange={(v) => setNewUser({ ...newUser, role: v })}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="admin">Admin (full access)</SelectItem>
                                                <SelectItem value="analyst">Analyst (worker)</SelectItem>
                                                <SelectItem value="auditor">Auditor (read-only)</SelectItem>
                                                <SelectItem value="user">User (basic)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <Button type="submit" disabled={submitting} className="w-full mt-4 bg-primary/20 hover:bg-primary text-white transition-colors">
                                    {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                    {submitting ? 'Creating...' : 'Create Account'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                        <DialogContent className="sm:max-w-md border-primary/20 bg-card/95 backdrop-blur-xl">
                            <DialogHeader>
                                <DialogTitle>Edit Account</DialogTitle>
                            </DialogHeader>
                            {editUser && (
                                <form onSubmit={handleUpdateUser} className="space-y-4 pt-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Full Name</Label>
                                            <Input required placeholder="John Doe" value={editUser.full_name || ''} onChange={(e) => setEditUser({ ...editUser, full_name: e.target.value })} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Username</Label>
                                            <Input required placeholder="jdoe" value={editUser.username || ''} onChange={(e) => setEditUser({ ...editUser, username: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email</Label>
                                        <Input required type="email" placeholder="john@company.com" value={editUser.email || ''} onChange={(e) => setEditUser({ ...editUser, email: e.target.value })} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Password (Leave blank to keep)</Label>
                                            <Input minLength={8} type="password" placeholder="********" onChange={(e) => setEditUser({ ...editUser, password: e.target.value } as any)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Role</Label>
                                            <Select value={editUser.role || 'user'} onValueChange={(v) => setEditUser({ ...editUser, role: v as any })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="admin">Admin (full access)</SelectItem>
                                                    <SelectItem value="analyst">Analyst (worker)</SelectItem>
                                                    <SelectItem value="auditor">Auditor (read-only)</SelectItem>
                                                    <SelectItem value="user">User (basic)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Department</Label>
                                        <Input placeholder="Engineering" value={editUser.department || ''} onChange={(e) => setEditUser({ ...editUser, department: e.target.value })} />
                                    </div>
                                    <Button type="submit" disabled={submitting} className="w-full mt-4 bg-primary/20 hover:bg-primary text-white transition-colors">
                                        {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                        {submitting ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </form>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Card className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-white/5 text-muted-foreground border-b border-white/10">
                            <tr>
                                <th className="px-4 py-3 font-medium">User</th>
                                <th className="px-4 py-3 font-medium">Email</th>
                                <th className="px-4 py-3 font-medium">Role</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 opacity-50" />
                                        Loading users...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                                        No users found in the system.
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                                                    {(u.username ?? u.full_name ?? '??').substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-medium text-foreground">{u.full_name || u.username}</div>
                                                    <div className="text-xs text-muted-foreground">@{u.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                                        <td className="px-4 py-3">
                                            <Select
                                                value={u.role}
                                                onValueChange={(val) => handleRoleChange(u.id, val)}
                                                disabled={u.id === currentUser?.id}
                                            >
                                                <SelectTrigger className={`h-8 w-[110px] text-xs border ${u.role === 'admin' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="admin">Admin (full access)</SelectItem>
                                                    <SelectItem value="analyst">Analyst (worker)</SelectItem>
                                                    <SelectItem value="auditor">Auditor (read-only)</SelectItem>
                                                    <SelectItem value="user">User (basic)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2 text-xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                Active
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {u.id !== currentUser?.id && (
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 hover:text-white" onClick={() => {
                                                        setEditUser(u);
                                                        setIsEditOpen(true);
                                                    }}>
                                                        <Edit2 className="w-4 h-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive text-muted-foreground" onClick={() => handleDeleteUser(u.id)}>
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

