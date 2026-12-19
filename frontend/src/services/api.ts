// API Configuration
const getApiBaseUrl = () => {
  const mode = localStorage.getItem('SentryTemp_mode');
  if (mode === 'client') {
    const ip = localStorage.getItem('SentryTemp_server_ip');
    if (ip) {
      // Ensure it starts with http:// or https://
      const protocol = ip.startsWith('http') ? '' : 'http://';
      // Assume the enterprise server runs on port 5003 if not specified
      const port = ip.includes(':') && !ip.startsWith('http') ? '' : ':5003';
      return `${protocol}${ip}${port}/api`;
    }
  }
  return import.meta.env.VITE_API_URL || 'http://localhost:5003/api';
};

export const getWsBaseUrl = () => {
  const mode = localStorage.getItem('SentryTemp_mode');
  if (mode === 'client') {
    const ip = localStorage.getItem('SentryTemp_server_ip');
    if (ip) {
      const url = ip.replace(/^https?:\/\//, '');
      const port = url.includes(':') ? '' : ':5003';
      return `ws://${url}${port}`;
    }
  }
  return 'ws://localhost:5003';
};

// Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  department?: string;
  role: 'admin' | 'analyst' | 'user';
  last_login?: string;
  created_at: string;
}

export interface LoginResponse {
  user: User;
  tokens: {
    token: string;
    refreshToken: string;
    expiresAt: string;
  };
}

export interface SecurityEvent {
  id: number;
  type: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  source: string;
  time: string;
  status: string;
  description?: string;
}

export interface SystemMetrics {
  threatsBlocked: {
    value: number;
    change: string;
    trend: 'up' | 'down';
  };
  activeMonitors: {
    value: number;
    change: string;
    trend: 'up' | 'down';
  };
  criticalAlerts: {
    value: number;
    change: string;
    trend: 'up' | 'down';
  };
  dataProtected: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  riskScore: number | null;
  cpu: number;
  memory: number;
  storage: number;
  latency: number;
}

export interface NetworkDevice {
  id: number;
  name: string;
  type: string;
  ip: string;
  status: 'active' | 'blocked' | 'inactive';
  bandwidth: string;
  risk: string;
}

export interface RegionNode {
  id: string;
  name: string;
  code: string;
  status: 'online' | 'degraded' | 'offline';
  latency: number;
  load: number;
  connections: number;
}

export interface NetworkStats {
  inbound: number;
  outbound: number;
  latency: number;
  packetLoss: number;
  regions?: RegionNode[];
}

export interface NetworkEvent {
  id: number;
  event_type: string;
  description: string;
  severity: string;
  timestamp: string;
  source_ip?: string;
}

export interface Threat {
  id: number;
  type: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  source: string;
  status: 'Open' | 'Active' | 'Blocked' | 'Investigating' | 'Resolved';
  description?: string;
  created_at: string;
  updated_at?: string;
  location?: string;
}

export interface DLPPolicy {
  id: number;
  policy_name?: string;
  name?: string;
  status: 'active' | 'paused';
  files?: number;
  violations?: number;
  last_triggered?: string;
}

export interface DLPStats {
  filesMonitored: { value: string | number; change: string };
  violationsBlocked: { value: number; change: string };
  policiesActive: { value: number; change: string };
}

export interface DLPViolation {
  id: number;
  policy_id: number;
  description: string;
  severity: string;
  status: string;
  detected_at: string;
}

export interface SurveillanceActivity {
  id: number;
  file_path: string;
  action: string;
  user_id?: number;
  timestamp: string;
}

export interface AuditLog {
  id: number;
  action: string;
  user_id?: number;
  user_email?: string;
  resource_type?: string;
  resource_id?: string;
  result: 'success' | 'failure';
  ip_address?: string;
  created_at: string;
}

export interface BreachRecord {
  id: number;
  title: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Active' | 'Contained' | 'Resolved';
  detected_at: string;
  description?: string;
}

// Token management
class TokenManager {
  private static readonly TOKEN_KEY = 'SentryTemp_auth_token';
  private static token: string | null = localStorage.getItem(TokenManager.TOKEN_KEY);

  static getToken(): string | null {
    return this.token;
  }

  static setToken(token: string): void {
    this.token = token;
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static removeToken(): void {
    this.token = null;
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

// Base API class
class BaseAPI {
  protected async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const baseUrl = getApiBaseUrl();
      const url = `${baseUrl}${endpoint}`;
      const SentryTempMode = localStorage.getItem('SentryTemp_mode') || '';

      const headers = {
        'Content-Type': 'application/json',
        'x-SentryTemp-mode': SentryTempMode,
        ...TokenManager.getAuthHeaders(),
        ...options.headers,
      };

      const response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers,
      });

      const json = await response.json();

      if (!response.ok) {
        return { error: json.error || 'Request failed' };
      }

      // Unwrap backend standard response { success: true, data: ... }
      if (json.success && json.data) {
        return { data: json.data };
      }

      return { data: json };
    } catch (error: any) {
      console.error('API request failed:', error);
      return { error: `Network error: ${error.message || 'Unknown'}` };
    }
  }

  protected async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  protected async post<T>(
    endpoint: string,
    body?: any
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  protected async patch<T>(
    endpoint: string,
    body?: any
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  protected async put<T>(
    endpoint: string,
    body?: any
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  protected async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Authentication API
export interface AccessStatus {
  locked: boolean;
  open: boolean;
}

export interface MonitoringSettings {
  watchPaths: string[];
  networks: string[];
  folders?: Array<{ path: string; exists: boolean }>;
}

export class AuthAPI extends BaseAPI {
  /** Open (no login yet, this machine only) or locked (sign-in required). */
  async status(): Promise<ApiResponse<AccessStatus>> {
    return this.get('/auth/status');
  }

  async checkFirstRun(): Promise<ApiResponse<{ isFirstRun: boolean }>> {
    return this.get('/auth/first-run');
  }

  async login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    const response = await this.post<LoginResponse>('/auth/login', {
      email,
      password,
    });

    if (response.data?.tokens?.token) {
      TokenManager.setToken(response.data.tokens.token);
    }

    return response;
  }

  async register(userData: {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  }): Promise<ApiResponse<{ user: User }>> {
    return this.post('/auth/register', userData);
  }

  async logout(): Promise<ApiResponse<{ message: string }>> {
    // Pass refresh token if available for proper invalidation
    const response = await this.post<{ message: string }>('/auth/logout');
    TokenManager.removeToken();
    return response;
  }

  // Changed from /auth/verify to /auth/me to match backend routes
  async verifyToken(): Promise<ApiResponse<User>> { // Changed return type to User directly
    return this.get('/auth/me');
  }

  async getProfile(): Promise<ApiResponse<User>> {
    return this.get('/auth/profile');
  }

  async updateProfile(profileData: Partial<User>): Promise<ApiResponse<{ user: User }>> {
    return this.patch('/auth/profile', profileData);
  }

  static isAuthenticated(): boolean {
    return !!TokenManager.getToken();
  }
}

// Monitoring API
export class MonitoringAPI extends BaseAPI {
  async getMetrics(): Promise<ApiResponse<SystemMetrics>> {
    return this.get('/monitoring/metrics');
  }

  async queryAI(prompt: string, context?: unknown): Promise<ApiResponse<{ response: string; confidence: number }>> {
    return this.post('/monitoring/ai/query', { prompt, context });
  }

  async getSystemHealth(): Promise<ApiResponse<SystemHealth>> {
    return this.get('/monitoring/system-health');
  }

  async getSecurityPosture(): Promise<ApiResponse<Array<{ label: string; value: number; fullMark: number }>>> {
    return this.get('/monitoring/security-posture');
  }

  async getDataFlowMetrics(): Promise<ApiResponse<Array<{ source: string; target: string; rate: string; status: string }>>> {
    return this.get('/monitoring/data-flow');
  }

  async getAISummary(): Promise<ApiResponse<{ status: string; activeModels: number; lastAction: string; confidence: number; recentAnomalies: number }>> {
    return this.get('/monitoring/ai-summary');
  }

  async getEnvironmentsSummary(): Promise<ApiResponse<{ total: number; active: number; critical: number; warning: number }>> {
    return this.get('/monitoring/environments-summary');
  }

  async getNetworkActivity(): Promise<ApiResponse<NetworkEvent[]>> {
    return this.get('/monitoring/network/traffic');
  }

  async getNetworkStats(): Promise<ApiResponse<NetworkStats>> {
    return this.get('/monitoring/network/stats');
  }

  async getBreachStats(): Promise<ApiResponse<{ total: number; active: number; critical: number; resolved: number }>> {
    return this.get('/monitoring/breaches/stats');
  }

  async getBreachTrends(): Promise<ApiResponse<Array<{ day: string; count: number }>>> {
    return this.get('/monitoring/breaches/trends');
  }

  // Network Monitoring Methods
  async getConnectedDevices(): Promise<ApiResponse<NetworkDevice[]>> {
    return this.get('/monitoring/network/devices');
  }

  async getNetworkEvents(): Promise<ApiResponse<NetworkEvent[]>> {
    return this.get('/monitoring/network/events');
  }

  async getFirewallRules(): Promise<ApiResponse<Array<{ id: number; rule: string; action: string; enabled: boolean }>>> {
    return this.get('/monitoring/network/firewall');
  }

  async blockDevice(deviceIp: string): Promise<ApiResponse<{ message: string }>> {
    return this.post('/monitoring/network/devices/block', { ip: deviceIp });
  }

  async isolateDevice(deviceIp: string): Promise<ApiResponse<{ message: string }>> {
    return this.post('/monitoring/network/devices/isolate', { ip: deviceIp });
  }
}

// Security API
export class SecurityAPI extends BaseAPI {
  async getRecentThreats(): Promise<ApiResponse<Threat[]>> {
    return this.get('/security/threats/recent');
  }

  async getThreatIntelligence(): Promise<ApiResponse<Array<{ id: number; indicator: string; type: string; confidence: number }>>> {
    return this.get('/security/intelligence');
  }

  async getPredictions(): Promise<ApiResponse<Array<{ id: number; prediction: string; probability: number; timeframe: string }>>> {
    return this.get('/security/predictions');
  }

  async getActiveThreat(): Promise<ApiResponse<Threat | null>> {
    return this.get('/security/threats/active');
  }

  async getThreatQueue(): Promise<ApiResponse<Threat[]>> {
    return this.get('/security/threats/queue');
  }

  async createThreat(threat: Partial<Threat>): Promise<ApiResponse<Threat>> {
    return this.post('/security/threats', threat);
  }

  async updateThreatStatus(
    id: number | string,
    status: string,
    resolvedBy?: number
  ): Promise<ApiResponse<Threat>> {
    return this.patch(`/security/threats/${id}/status`, { status, resolvedBy });
  }

  async getConnectedDevices(): Promise<ApiResponse<NetworkDevice[]>> {
    return this.get('/monitoring/network/devices');
  }

  async getBreaches(): Promise<ApiResponse<BreachRecord[]>> {
    return this.get('/security/breaches');
  }

  async getActiveBreaches(): Promise<ApiResponse<BreachRecord[]>> {
    return this.get('/security/breaches/active');
  }

  async createBreach(breach: Partial<BreachRecord>): Promise<ApiResponse<BreachRecord>> {
    return this.post('/security/breaches', breach);
  }

  async updateBreachStatus(id: number, status: string): Promise<ApiResponse<BreachRecord>> {
    return this.patch(`/security/breaches/${id}/status`, { status });
  }

  async getDLPStats(): Promise<ApiResponse<DLPStats>> {
    return this.get('/security/dlp/stats');
  }

  async getDLPViolations(): Promise<ApiResponse<DLPViolation[]>> {
    return this.get('/security/dlp/violations');
  }

  async getDataSurveillanceStats(): Promise<ApiResponse<{ totalFiles: number; watchedDirs: number; anomalies: number }>> {
    return this.get('/security/data/surveillance');
  }

  // DLP Extended Methods
  async getDLPPolicies(): Promise<ApiResponse<DLPPolicy[]>> {
    return this.get('/security/dlp/policies');
  }

  async getDataCategories(): Promise<ApiResponse<Array<{ id: number; name: string; description: string; file_count: number }>>> {
    return this.get('/security/dlp/categories');
  }

  async createDLPPolicy(policy: Omit<DLPPolicy, 'id'>): Promise<ApiResponse<DLPPolicy>> {
    return this.post('/security/dlp/policies', policy);
  }

  async updateDLPPolicy(id: number, policy: Partial<DLPPolicy>): Promise<ApiResponse<DLPPolicy>> {
    return this.patch(`/security/dlp/policies/${id}`, policy);
  }

  // Data Surveillance Methods
  async getSurveillanceActivities(): Promise<ApiResponse<SurveillanceActivity[]>> {
    return this.get('/security/surveillance/activities');
  }

  async getWatchedDirectories(): Promise<ApiResponse<Array<{ id: number; path: string; status: string }>>> {
    return this.get('/security/surveillance/directories');
  }

  async getSurveillanceAnomalies(): Promise<ApiResponse<Array<{ id: number; description: string; severity: string; detected_at: string }>>> {
    return this.get('/security/surveillance/anomalies');
  }

  async getRecentEvents(): Promise<ApiResponse<AuditLog[]>> {
    return this.get('/security/logs?limit=20&offset=0');
  }

  async getAuditLogs(params: Record<string, string | number> = {}): Promise<ApiResponse<AuditLog[]>> {
    const queryString = new URLSearchParams(params as Record<string, string>).toString();
    return this.get(`/security/logs?${queryString}`);
  }

  async triggerScan(target: string): Promise<ApiResponse<{ message: string }>> {
    return this.post('/security/actions/scan', { target });
  }

  async triggerLockdown(): Promise<ApiResponse<{ message: string; active: boolean }>> {
    return this.post('/security/actions/lockdown', {});
  }
}

// Assets API
export class AssetsAPI extends BaseAPI {
  async getStats(): Promise<ApiResponse<any>> {
    return this.get('/assets/stats');
  }

  async getInventory(): Promise<ApiResponse<any[]>> {
    return this.get('/assets/inventory');
  }

  async getDevices(): Promise<ApiResponse<any[]>> {
    return this.get('/assets/devices');
  }

  async getSoftware(): Promise<ApiResponse<any[]>> {
    return this.get('/assets/software');
  }

  async getLicenses(): Promise<ApiResponse<any[]>> {
    return this.get('/assets/licenses');
  }

  async getAccessLogs(): Promise<ApiResponse<any[]>> {
    return this.get('/assets/access-logs');
  }

  async uploadAsset(formData: FormData): Promise<ApiResponse<any>> {
    return this.request('/assets', {
      method: 'POST',
      body: formData,
      headers: {
        ...TokenManager.getAuthHeaders()
        // Don't set Content-Type for FormData - browser will set it with boundary
      }
    });
  }

  async bulkUploadAssets(formData: FormData): Promise<ApiResponse<any>> {
    return this.request('/assets/bulk-upload', {
      method: 'POST',
      body: formData,
      headers: {
        ...TokenManager.getAuthHeaders()
      }
    });
  }

  async updateAsset(id: string, data: any): Promise<ApiResponse<any>> {
    return this.patch(`/assets/${id}`, data);
  }

  async deleteAsset(id: string): Promise<ApiResponse<any>> {
    return this.delete(`/assets/${id}`);
  }

  async downloadAsset(id: string): Promise<Blob> {
    // Custom fetch for blob since BaseAPI wraps JSON
    const token = TokenManager.getToken();
    const baseUrl = getApiBaseUrl();
    const response = await fetch(`${baseUrl}/assets/${id}/download`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Download failed');
    return response.blob();
  }
}
// Helper utils
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString();
};

// Admin API
export class AdminAPI extends BaseAPI {
  async getUsers(params: any = {}): Promise<ApiResponse<User[]>> {
    // build query string
    const query = new URLSearchParams(params).toString();
    return this.get(`/admin/users?${query}`);
  }

  async createUser(userData: any): Promise<ApiResponse<User>> {
    return this.post('/admin/users', userData);
  }

  async updateUser(id: number, data: any): Promise<ApiResponse<User>> {
    return this.put(`/admin/users/${id}`, data);
  }

  async deleteUser(id: number): Promise<ApiResponse<any>> {
    return this.delete(`/admin/users/${id}`);
  }

  async changeUserRole(id: number, role: string): Promise<ApiResponse<any>> {
    return this.patch(`/admin/users/${id}/role`, { role });
  }

  // Method mapping to match backend
  async getSystemStats(): Promise<ApiResponse<any>> {
    return this.get('/admin/users/stats/summary');
  }
}

// Customers/Environments API
export class CustomersAPI extends BaseAPI {
  async getCustomers(): Promise<ApiResponse<any[]>> {
    return this.get('/customers');
  }

  async createCustomer(data: any): Promise<ApiResponse<any>> {
    return this.post('/customers', data);
  }

  async updateCustomer(id: number, data: any): Promise<ApiResponse<any>> {
    return this.put(`/customers/${id}`, data);
  }

  async deleteCustomer(id: number): Promise<ApiResponse<any>> {
    return this.delete(`/customers/${id}`);
  }
}

// Settings API
export class SettingsAPI extends BaseAPI {
  async getSettings(): Promise<ApiResponse<any>> {
    return this.get('/settings');
  }

  async updateSettings(data: any): Promise<ApiResponse<any>> {
    return this.put('/settings', data);
  }

  /** Folders and networks SentryTemp watches and protects. */
  async getMonitoring(): Promise<ApiResponse<MonitoringSettings>> {
    return this.get('/settings/monitoring');
  }

  async updateMonitoring(data: Partial<MonitoringSettings>): Promise<ApiResponse<MonitoringSettings>> {
    return this.put('/settings/monitoring', data);
  }

  /** Suggested folders and the networks this machine is connected to. */
  async detectMonitoring(): Promise<ApiResponse<{ folders: string[]; networks: Array<{ name: string; cidr: string }> }>> {
    return this.get('/settings/monitoring/detect');
  }
}

// Export API instances
export const authAPI = new AuthAPI();
export const monitoringAPI = new MonitoringAPI();
export const securityAPI = new SecurityAPI();
export const assetsAPI = new AssetsAPI();
export const adminAPI = new AdminAPI();
export const customersAPI = new CustomersAPI(); // Added
export const settingsAPI = new SettingsAPI();

// Export token manager for utility functions
export { TokenManager };

