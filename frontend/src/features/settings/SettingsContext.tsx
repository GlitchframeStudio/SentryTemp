import React, { createContext, useContext, useEffect, useState } from 'react';
import { settingsAPI } from '../../services/api';

// --- Types ---
export interface AppSettings {
    theme: {
        mode: 'light' | 'dark' | 'system';
        primaryColor: string;
    };
    accessibility: {
        reduceMotion: boolean;
        highContrast: boolean;
        fontSize: 'small' | 'medium' | 'large';
    };
    system: {
        orgName: string;
        supportEmail: string;
        timezone: string;
        dateFormat: string;
        logRetentionDays: number;
        debugMode: boolean;
        maintenanceMode: boolean;
        autoBackup: boolean;
        backupFrequency: 'daily' | 'weekly' | 'monthly';
    };
    notifications: {
        email: {
            security: boolean;
            marketing: boolean;
            updates: boolean;
            summaries: string;
        };
        push: {
            security: boolean;
            mentions: boolean;
            comments: boolean;
        };
        sms: {
            security: boolean;
        };
    };
    securityPolicies: {
        twoFactorEnforced: boolean;
        passwordComplexity: 'low' | 'medium' | 'high';
        sessionTimeout: number; // minutes
        ipAllowlist: string[];
    };
}

const DEFAULT_SETTINGS: AppSettings = {
    theme: {
        mode: 'dark',
        primaryColor: 'emerald'
    },
    accessibility: {
        reduceMotion: false,
        highContrast: false,
        fontSize: 'medium'
    },
    system: {
        orgName: 'SentryTemp Enterprise',
        supportEmail: 'support@sentrytemp.studio',
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
        logRetentionDays: 90,
        debugMode: false,
        maintenanceMode: false,
        autoBackup: true,
        backupFrequency: 'daily'
    },
    notifications: {
        email: { security: true, marketing: false, updates: true, summaries: 'daily' },
        push: { security: true, mentions: true, comments: false },
        sms: { security: true }
    },
    securityPolicies: {
        twoFactorEnforced: true,
        passwordComplexity: 'high',
        sessionTimeout: 30,
        ipAllowlist: []
    }
};

interface SettingsContextType {
    settings: AppSettings;
    updateSettings: (section: keyof AppSettings, data: Partial<AppSettings[keyof AppSettings]>) => void;
    updateNestedSetting: (path: string, value: any) => void;
    resetSettings: () => void;
    saveSettingsToBackend: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

    // Deep merge helper - merges nested objects without discarding default keys
    const deepMerge = (target: any, source: any): any => {
        if (!source || typeof source !== 'object') return target;
        const result = { ...target };
        for (const key of Object.keys(source)) {
            if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = deepMerge(target[key] ?? {}, source[key]);
            } else if (source[key] !== undefined) {
                result[key] = source[key];
            }
        }
        return result;
    };

    // Load from backend on mount
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await settingsAPI.getSettings();
                if (!response.error && response.data && Object.keys(response.data).length > 0) {
                    // Deep merge so partial backend response never wipes out default nested keys
                    setSettings(prev => deepMerge(prev, response.data) as AppSettings);
                } else {
                    const saved = localStorage.getItem('SentryTemp_settings');
                    if (saved) {
                        try {
                            setSettings(prev => deepMerge(prev, JSON.parse(saved)) as AppSettings);
                        } catch { /* ignore parse errors */ }
                    }
                }
            } catch (e) {
                console.error("Failed to load settings:", e);
                const saved = localStorage.getItem('SentryTemp_settings');
                if (saved) {
                    try {
                        setSettings(prev => deepMerge(prev, JSON.parse(saved)) as AppSettings);
                    } catch { /* ignore parse errors */ }
                }
            }
        };
        fetchSettings();
    }, []);

    // Save to localStorage on change
    useEffect(() => {
        localStorage.setItem('SentryTemp_settings', JSON.stringify(settings));

        // Apply Side Effects (Theme, etc.)
        if (settings.theme.mode === 'dark') {
            document.documentElement.classList.add('dark');
        } else if (settings.theme.mode === 'light') {
            document.documentElement.classList.remove('dark');
        }

    }, [settings]);

    const updateSettings = (section: keyof AppSettings, data: Partial<AppSettings[keyof AppSettings]>) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...(prev[section] as any),
                ...data
            }
        }));
    };

    // Helper for updating deep keys like 'notifications.email.security'
    const updateNestedSetting = (path: string, value: any) => {
        setSettings(prev => {
            const newSettings = { ...prev };
            const keys = path.split('.');
            let current: any = newSettings;

            for (let i = 0; i < keys.length - 1; i++) {
                const key = keys[i];
                if (key) {
                    current = current[key];
                }
            }

            const lastKey = keys[keys.length - 1];
            if (lastKey) {
                current[lastKey] = value;
            }
            return newSettings;
        });
    };

    const resetSettings = () => {
        setSettings(DEFAULT_SETTINGS);
        alert("System settings have been restored to defaults.");
    };

    const saveSettingsToBackend = async () => {
        try {
            await settingsAPI.updateSettings(settings);
            // Optionally update local storage so fallback is always fresh
            localStorage.setItem('SentryTemp_settings', JSON.stringify(settings));
        } catch (error) {
            console.error("Failed to save settings to backend:", error);
            throw error;
        }
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, updateNestedSetting, resetSettings, saveSettingsToBackend }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}


