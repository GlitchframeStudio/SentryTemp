import { UserManagement } from './UserManagement';
import { AuditLogViewer } from './AuditLogViewer';

export function SecurityManagement() {
    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Left: Identity Management */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Identity Management</h3>
                <UserManagement />
            </div>

            {/* Right: Security Events */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Security Audit Trail</h3>
                <AuditLogViewer />
            </div>
        </div>
    );
}

