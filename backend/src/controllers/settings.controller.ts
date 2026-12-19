import { Request, Response } from 'express';
import fs from 'fs';
import si from 'systeminformation';
import { pool } from '../config/database';
import { defaultWatchPaths, loadMonitoringConfig, saveMonitoringConfig } from '../config/monitoringConfig';
import { osiService } from '../modules/osi/OSIService';

export class SettingsController {
    /**
     * Get application settings
     */
    static async getSettings(req: Request, res: Response): Promise<void> {
        try {
            const result = await pool.query('SELECT settings_json FROM system_settings WHERE id = 1');
            if (result.rows.length === 0) {
                // Return mostly empty or default, ideally seed.sql provides this
                res.status(200).json({ success: true, data: {} });
                return;
            }
            let settingsData = result.rows[0].settings_json;
            if (typeof settingsData === 'string') {
                try {
                    settingsData = JSON.parse(settingsData);
                } catch (e) {
                    console.error('Failed to parse settings JSON string');
                }
            }
            res.status(200).json({ success: true, data: settingsData });
        } catch (error) {
            console.error('Error fetching settings:', error);
            res.status(500).json({ success: false, error: 'Failed to fetch settings' });
        }
    }

    /**
     * Update application settings
     */
    static async updateSettings(req: Request, res: Response): Promise<void> {
        try {
            const settingsBody = req.body;
            const userId = req.user?.userId || null;

            const query = `
        INSERT INTO system_settings (id, settings_json, updated_by)
        VALUES (1, $1, $2)
        ON CONFLICT (id) 
        DO UPDATE SET 
          settings_json = EXCLUDED.settings_json,
          updated_by = EXCLUDED.updated_by,
          updated_at = CURRENT_TIMESTAMP
        RETURNING settings_json;
      `;

            const result = await pool.query(query, [JSON.stringify(settingsBody), userId]);

            res.status(200).json({
                success: true,
                message: 'Settings updated successfully',
                data: settingsBody
            });
        } catch (error) {
            console.error('Error updating settings:', error);
            res.status(500).json({ success: false, error: 'Failed to update settings' });
        }
    }

    /**
     * What is watched and protected: folders and networks.
     */
    static async getMonitoring(_req: Request, res: Response): Promise<void> {
        const config = loadMonitoringConfig();
        res.json({
            success: true,
            data: {
                ...config,
                folders: config.watchPaths.map((p) => ({ path: p, exists: fs.existsSync(p) }))
            }
        });
    }

    static async updateMonitoring(req: Request, res: Response): Promise<void> {
        try {
            const { watchPaths, networks } = req.body || {};
            if (watchPaths !== undefined && !Array.isArray(watchPaths)) throw new Error('watchPaths must be a list');
            if (networks !== undefined && !Array.isArray(networks)) throw new Error('networks must be a list');
            const saved = saveMonitoringConfig({ watchPaths, networks });
            osiService.reloadConfig();
            res.json({ success: true, data: saved });
        } catch (error) {
            res.status(400).json({ success: false, error: error instanceof Error ? error.message : 'Invalid settings' });
        }
    }

    /** Suggestions for the setup screen: common folders and the networks this machine is on. */
    static async detectMonitoring(_req: Request, res: Response): Promise<void> {
        try {
            const interfaces = await si.networkInterfaces();
            const list = Array.isArray(interfaces) ? interfaces : [interfaces];
            const networks = list
                .filter((i) => i.ip4 && !i.internal && i.ip4subnet)
                .map((i) => {
                    const bits = i.ip4subnet.split('.').reduce((n, o) => n + Number(o).toString(2).replace(/0/g, '').length, 0);
                    const base = i.ip4.split('.').map(Number);
                    const mask = i.ip4subnet.split('.').map(Number);
                    const net = base.map((b, idx) => b & (mask[idx] ?? 0)).join('.');
                    return { name: i.iface, cidr: `${net}/${bits}` };
                });
            res.json({ success: true, data: { folders: defaultWatchPaths(), networks } });
        } catch (error) {
            console.error('Error detecting network:', error);
            res.json({ success: true, data: { folders: defaultWatchPaths(), networks: [] } });
        }
    }
}

