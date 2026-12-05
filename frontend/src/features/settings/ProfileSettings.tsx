import { useState } from 'react';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Shield,
    Camera,
    Building,
    LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';

import { Switch } from '@/components/ui/Switch';
import { Separator } from '@/components/ui/Separator';
import { Label } from '@/components/ui/Label';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from './SettingsContext';
import { authAPI } from '../../services/api';

export function ProfileSettings() {
    const { user } = useAuth();
    const { settings, updateNestedSetting } = useSettings();
    const { system } = settings;

    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState({
        firstName: user?.first_name || user?.username?.split(' ')[0] || '',
        lastName: user?.last_name || user?.username?.split(' ').slice(1).join(' ') || '',
        email: user?.email || '',
        phone: '+1 (555) 123-4567',
        department: 'Cybersecurity',
        role: user?.role || 'User',
        location: 'San Francisco, CA',
        joinDate: user?.created_at || new Date().toISOString(),
        twoFactorEnabled: true,
    });

    const [, setIsLoading] = useState(false);
    // isLoading is set in handleSave â€” kept for potential future use

    const handleSave = async () => {
        try {
            setIsLoading(true);
            await authAPI.updateProfile({
                first_name: profileData.firstName,
                last_name: profileData.lastName,
                email: profileData.email,
            } as Parameters<typeof authAPI.updateProfile>[0]);
            // Force a reload or update context if possible, for now just UI update
            setIsEditing(false);
            toast.success('Profile updated successfully');
        } catch (e) {
            console.error(e);
            toast.error('Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl space-y-12 pb-12">

            {/* Header / Main Profile Card */}
            <section className="glass-card p-6 flex flex-col md:flex-row gap-8 items-start">
                <div className="flex-shrink-0 relative group">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-background shadow-2xl">
                        {profileData.firstName.charAt(0)}{profileData.lastName.charAt(0)}
                    </div>
                    <button className="absolute bottom-0 right-0 p-2 bg-secondary text-primary rounded-full shadow-lg border border-background hover:bg-white transition-colors">
                        <Camera className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex-1 space-y-4 w-full">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">{profileData.firstName} {profileData.lastName}</h2>
                            <p className="text-muted-foreground flex items-center gap-2">
                                <span className="font-medium text-foreground">{profileData.role}</span>
                                <span>â€¢</span>
                                <span>{profileData.department}</span>
                            </p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5" />
                                    {profileData.location}
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    Joined {new Date(profileData.joinDate).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {isEditing ? (
                                <>
                                    <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                                    <Button onClick={handleSave}>Save Profile</Button>
                                </>
                            ) : (
                                <Button variant="outline" onClick={() => setIsEditing(true)}>Edit Profile</Button>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <Separator className="bg-white/5" />

            {/* Personal Information */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        Personal Information
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Manage your basic contact details.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input
                            value={profileData.firstName}
                            disabled={!isEditing}
                            onChange={e => setProfileData({ ...profileData, firstName: e.target.value })}
                            className="bg-transparent border-white/10"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input
                            value={profileData.lastName}
                            disabled={!isEditing}
                            onChange={e => setProfileData({ ...profileData, lastName: e.target.value })}
                            className="bg-transparent border-white/10"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Email Address</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                value={profileData.email}
                                disabled={!isEditing}
                                onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                                className="pl-9 bg-transparent border-white/10"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Phone Number</Label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                value={profileData.phone}
                                disabled={!isEditing}
                                onChange={e => setProfileData({ ...profileData, phone: e.target.value })}
                                className="pl-9 bg-transparent border-white/10"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <Separator className="bg-white/5" />

            {/* Organization Identity (Merged from SystemSettings) */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Building className="w-5 h-5 text-indigo-400" />
                        Organization Identity
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        Configure how your organization appears in reports and system headers.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-xl bg-card/5 border border-white/5">
                    <div className="space-y-2">
                        <Label>Organization Name</Label>
                        <Input
                            value={system.orgName}
                            onChange={(e) => updateNestedSetting('system.orgName', e.target.value)}
                            className="bg-background/50 border-white/10"
                            placeholder="e.g. SentryTemp Inc."
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Support/Security Email</Label>
                        <Input
                            value={system.supportEmail}
                            onChange={(e) => updateNestedSetting('system.supportEmail', e.target.value)}
                            className="bg-background/50 border-white/10"
                            placeholder="security@sentrytemp.studio"
                        />
                    </div>
                </div>
            </section>

            <Separator className="bg-white/5" />

            {/* Security & Authentication */}
            <section className="glass-card p-6 space-y-6">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Shield className="w-5 h-5 text-emerald-400" />
                        Security
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Manage your password and authentication methods.</p>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base">Two-Factor Authentication</Label>
                            <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                        </div>
                        <Switch
                            checked={profileData.twoFactorEnabled}
                            onCheckedChange={c => setProfileData({ ...profileData, twoFactorEnabled: c })}
                        />
                    </div>

                    <div className="flex items-center justify-between py-4 px-2 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base">Password</Label>
                            <p className="text-sm text-muted-foreground">Last changed 3 months ago.</p>
                        </div>
                        <Button variant="outline" size="sm">Update Password</Button>
                    </div>

                    <div className="flex items-center justify-between py-4 px-2 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="space-y-0.5">
                            <Label className="text-base text-red-400">Sign out everywhere</Label>
                            <p className="text-sm text-muted-foreground">Log out of all other active sessions.</p>
                        </div>
                        <Button variant="outline" size="sm" className="text-red-400 border-red-400/20 hover:bg-red-400/10">
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out All
                        </Button>
                    </div>
                </div>
            </section>

        </div>
    );
}


