import { Request, Response } from 'express';
import { pool } from '../config/database';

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
}

