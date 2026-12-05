import { Request, Response } from 'express';
import { query } from '../config/database';
import fs from 'fs';
import path from 'path';

export class AssetController {

    // Stats: Get high level overview
    static async getStats(req: Request, res: Response) {
        try {
            // Aggregate counts
            const totalResult = await query("SELECT COUNT(*) as c, SUM(size) as s FROM assets");
            const totalAssets = parseInt(totalResult.rows[0]?.c || '0');
            const totalSize = parseInt(totalResult.rows[0]?.s || '0');

            // Count by classification
            const classResult = await query("SELECT classification, COUNT(*) as c FROM assets GROUP BY classification");
            const byClass = classResult.rows.reduce((acc: any, row: any) => {
                acc[row.classification] = parseInt(row.c);
                return acc;
            }, {});

            // Calculate health score: 100 - (warning*5) - (critical*20)
            const statusResult = await query("SELECT status, COUNT(*) as c FROM assets GROUP BY status");
            let penalty = 0;
            statusResult.rows.forEach((row: any) => {
                if (row.status === 'warning') penalty += (parseInt(row.c) * 5);
                if (row.status === 'critical') penalty += (parseInt(row.c) * 20);
            });
            const healthScore = totalAssets > 0 ? Math.max(0, 100 - (penalty / totalAssets)) : 100;

            res.json({
                totalAssets,
                totalSize,
                classificationSummary: byClass,
                healthScore: Math.round(healthScore)
            });
        } catch (error) {
            console.error('Asset stats error', error);
            res.status(500).json({ error: 'Failed to fetch asset stats' });
        }
    }

    // Inventory: Get all assets
    static async getInventory(req: Request, res: Response) {
        try {
            const result = await query("SELECT * FROM assets ORDER BY created_at DESC");
            // Map to frontend interface if needed, or send raw if matching
            const assets = result.rows.map((row: any) => {
                // If it's an IT asset (filename is null), fall back to asset_name/asset_tag
                const filename = row.filename || row.asset_name || row.asset_tag || 'System_Asset.bin';
                const size = row.size !== undefined && row.size !== null
                    ? parseInt(row.size)
                    : (row.purchase_cost ? Math.round(row.purchase_cost * 1024) : 1048576);
                const mimeType = row.mime_type || (row.asset_type === 'software' ? 'application/octet-stream' : 'application/pdf');
                const classification = row.classification || (row.compliance_status === 'non-compliant' ? 'top-secret' : 'confidential');
                const health = row.health !== undefined && row.health !== null
                    ? row.health
                    : (row.health_status === 'good' ? 100 : row.health_status === 'warning' ? 65 : row.health_status === 'critical' ? 45 : 100);
                const status = row.status === 'active'
                    ? (row.health_status === 'good' ? 'healthy' : row.health_status === 'warning' ? 'warning' : row.health_status === 'critical' ? 'critical' : 'healthy')
                    : (row.status || 'healthy');

                return {
                    id: row.id,
                    filename,
                    size,
                    mimeType,
                    classification,
                    tags: typeof row.tags === 'string' ? JSON.parse(row.tags) : (row.tags || []),
                    description: row.description || row.notes || 'SentryTemp Managed Asset',
                    health,
                    status,
                    createdAt: row.created_at,
                    lastAccessed: row.last_accessed || row.created_at
                };
            });
            res.json(assets);
        } catch (error) {
            console.error('Asset inventory error', error);
            res.status(500).json({ error: 'Failed to fetch inventory' });
        }
    }

    // Create (Upload placeholder)
    static async createAsset(req: Request, res: Response) {
        try {
            // Local file upload handling 
            const file = req.file; // From multer middleware
            const { classification, tags, description } = req.body;

            if (!file) {
                return res.status(400).json({ error: 'No file uploaded' });
            }

            // Move from temp to persistent local storage based on SentryTemp mode
            const appDataDir = process.env.APPDATA || (process.platform == 'darwin' ? process.env.HOME + '/Library/Preferences' : process.env.HOME + "/.local/share");
            const uploadDir = path.join(appDataDir, 'SentryTemp', 'data', 'uploads');

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const targetPath = path.join(uploadDir, file.filename);
            // Standard move if Multer dest was set, otherwise copy from memory buffer
            if (file.path) {
                fs.renameSync(file.path, targetPath);
            } else if (file.buffer) {
                fs.writeFileSync(targetPath, file.buffer);
            }

            const sql = `
                INSERT INTO assets (filename, size, mime_type, classification, tags, description, status, health)
                VALUES ($1, $2, $3, $4, $5, $6, 'healthy', 100)
                RETURNING *
            `;

            // Normalize tags to string for SQLite
            const tagsStr = typeof tags === 'string' ? tags : JSON.stringify(tags || []);

            const result = await query(sql, [file.filename, file.size, file.mimetype, classification || 'Internal', tagsStr, description || '']);
            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Create asset error', error);
            res.status(500).json({ error: 'Failed to create asset' });
        }
    }

    // Update
    static async updateAsset(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { classification, tags, description, status } = req.body;

            // Dynamic update query builder could be used here, but keeping it simple
            // We update specific fields that are editable
            const sql = `
                UPDATE assets 
                SET classification = COALESCE($1, classification),
                    tags = COALESCE($2, tags),
                    description = COALESCE($3, description),
                    status = COALESCE($4, status)
                WHERE id = $5
                RETURNING *
            `;

            // Normalize tags to string if present
            const tagsStr = tags ? JSON.stringify(tags) : null;

            const result = await query(sql, [classification, tagsStr, description, status, id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Asset not found' });
            }

            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update asset error', error);
            res.status(500).json({ error: 'Failed to update asset' });
        }
    }

    // Delete
    static async deleteAsset(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await query("DELETE FROM assets WHERE id = $1", [id]);
            res.json({ message: 'Asset deleted' });
        } catch (error) {
            console.error('Delete asset error', error);
            res.status(500).json({ error: 'Failed to delete asset' });
        }
    }
}


