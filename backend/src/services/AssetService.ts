import { query } from '../config/database';

export interface Asset {
  id: number;
  asset_tag: string;
  asset_name: string;
  asset_type: 'hardware' | 'software' | 'network' | 'mobile' | 'cloud';
  category: string;
  manufacturer?: string;
  model?: string;
  serial_number?: string;
  assigned_to?: string;
  department?: string;
  location?: string;
  ip_address?: string;
  mac_address?: string;
  status: 'active' | 'inactive' | 'maintenance' | 'retired' | 'lost';
  health_status: 'good' | 'warning' | 'critical' | 'unknown';
  compliance_status: 'compliant' | 'non-compliant' | 'pending';
  purchase_date?: Date;
  warranty_expiry?: Date;
  purchase_cost?: number;
  current_value?: number;
  license_key?: string;
  license_expiry?: Date;
  license_seats?: number;
  version?: string;
  last_scan_date?: Date;
  vulnerability_count: number;
  patch_level?: string;
  encryption_status: boolean;
  notes?: string;
  tags?: string[];
  created_at: Date;
  updated_at: Date;
  created_by?: string;
  last_modified_by?: string;
}

export interface AssetMaintenance {
  id: number;
  asset_id: number;
  maintenance_type: 'repair' | 'upgrade' | 'patch' | 'inspection';
  description: string;
  performed_by: string;
  performed_at: Date;
  cost?: number;
  downtime_minutes?: number;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  notes?: string;
}

export interface AssetStats {
  totalAssets: number;
  activeAssets: number;
  criticalAssets: number;
  nonCompliantAssets: number;
  assetsByType: { type: string; count: number }[];
  assetsByStatus: { status: string; count: number }[];
  warrantyExpiringSoon: number;
  vulnerableAssets: number;
}

export class AssetService {

  // Get all assets with optional filtering
  static async getAllAssets(filters?: {
    asset_type?: string;
    status?: string;
    health_status?: string;
    compliance_status?: string;
    department?: string;
    assigned_to?: string;
    search?: string;
  }): Promise<Asset[]> {
    try {
      let sql = 'SELECT * FROM assets WHERE 1=1';
      const params: any[] = [];
      let paramIndex = 1;

      if (filters?.asset_type) {
        sql += ` AND asset_type = $${paramIndex}`;
        params.push(filters.asset_type);
        paramIndex++;
      }

      if (filters?.status) {
        sql += ` AND status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      if (filters?.health_status) {
        sql += ` AND health_status = $${paramIndex}`;
        params.push(filters.health_status);
        paramIndex++;
      }

      if (filters?.compliance_status) {
        sql += ` AND compliance_status = $${paramIndex}`;
        params.push(filters.compliance_status);
        paramIndex++;
      }

      if (filters?.department) {
        sql += ` AND department = $${paramIndex}`;
        params.push(filters.department);
        paramIndex++;
      }

      if (filters?.assigned_to) {
        sql += ` AND assigned_to ILIKE $${paramIndex}`;
        params.push(`%${filters.assigned_to}%`);
        paramIndex++;
      }

      if (filters?.search) {
        sql += ` AND (asset_name ILIKE $${paramIndex} OR asset_tag ILIKE $${paramIndex} OR serial_number ILIKE $${paramIndex})`;
        params.push(`%${filters.search}%`);
        paramIndex++;
      }

      sql += ' ORDER BY created_at DESC';

      const result = await query(sql, params);
      return result.rows;
    } catch (error) {
      console.error('Error fetching assets:', error);
      throw error;
    }
  }

  // Get single asset by ID
  static async getAssetById(id: number): Promise<Asset | null> {
    try {
      const result = await query('SELECT * FROM assets WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching asset:', error);
      throw error;
    }
  }

  // Get asset by tag
  static async getAssetByTag(assetTag: string): Promise<Asset | null> {
    try {
      const result = await query('SELECT * FROM assets WHERE asset_tag = $1', [assetTag]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching asset by tag:', error);
      throw error;
    }
  }

  // Create new asset
  static async createAsset(asset: Partial<Asset>): Promise<Asset> {
    try {
      const {
        asset_tag, asset_name, asset_type, category, manufacturer, model, serial_number,
        assigned_to, department, location, ip_address, mac_address, status, health_status,
        compliance_status, purchase_date, warranty_expiry, purchase_cost, current_value,
        license_key, license_expiry, license_seats, version, last_scan_date,
        vulnerability_count, patch_level, encryption_status, notes, tags, created_by
      } = asset;

      const result = await query(
        `INSERT INTO assets (
          asset_tag, asset_name, asset_type, category, manufacturer, model, serial_number,
          assigned_to, department, location, ip_address, mac_address, status, health_status,
          compliance_status, purchase_date, warranty_expiry, purchase_cost, current_value,
          license_key, license_expiry, license_seats, version, last_scan_date,
          vulnerability_count, patch_level, encryption_status, notes, tags, created_by
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18,
          $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30
        ) RETURNING *`,
        [
          asset_tag, asset_name, asset_type, category, manufacturer, model, serial_number,
          assigned_to, department, location, ip_address, mac_address, status || 'active',
          health_status || 'good', compliance_status || 'compliant', purchase_date,
          warranty_expiry, purchase_cost, current_value, license_key, license_expiry,
          license_seats, version, last_scan_date, vulnerability_count || 0, patch_level,
          encryption_status || false, notes, tags, created_by
        ]
      );

      return result.rows[0];
    } catch (error) {
      console.error('Error creating asset:', error);
      throw error;
    }
  }

  // Update asset
  static async updateAsset(id: number, updates: Partial<Asset>): Promise<Asset | null> {
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
          fields.push(`${key} = $${paramIndex}`);
          values.push(value);
          paramIndex++;
        }
      });

      if (fields.length === 0) {
        return this.getAssetById(id);
      }

      values.push(id);
      const sql = `UPDATE assets SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;

      const result = await query(sql, values);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating asset:', error);
      throw error;
    }
  }

  // Delete asset
  static async deleteAsset(id: number): Promise<boolean> {
    try {
      const result = await query('DELETE FROM assets WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error('Error deleting asset:', error);
      throw error;
    }
  }

  // Get asset statistics
  static async getAssetStats(): Promise<AssetStats> {
    try {
      const totalResult = await query('SELECT COUNT(*) as count FROM assets');
      const activeResult = await query("SELECT COUNT(*) as count FROM assets WHERE status = 'active'");
      const criticalResult = await query("SELECT COUNT(*) as count FROM assets WHERE health_status = 'critical'");
      const nonCompliantResult = await query("SELECT COUNT(*) as count FROM assets WHERE compliance_status = 'non-compliant'");

      const typeResult = await query(
        'SELECT asset_type as type, COUNT(*) as count FROM assets GROUP BY asset_type ORDER BY count DESC'
      );

      const statusResult = await query(
        'SELECT status, COUNT(*) as count FROM assets GROUP BY status ORDER BY count DESC'
      );

      const warrantyQuery = "SELECT COUNT(*) as count FROM assets WHERE warranty_expiry IS NOT NULL AND warranty_expiry < date('now', '+90 days') AND warranty_expiry > date('now')";

      const warrantyResult = await query(warrantyQuery);

      const vulnerableResult = await query(
        'SELECT COUNT(*) as count FROM assets WHERE vulnerability_count > 0'
      );

      return {
        totalAssets: parseInt(totalResult.rows[0].count),
        activeAssets: parseInt(activeResult.rows[0].count),
        criticalAssets: parseInt(criticalResult.rows[0].count),
        nonCompliantAssets: parseInt(nonCompliantResult.rows[0].count),
        assetsByType: typeResult.rows.map(row => ({
          type: row.type,
          count: parseInt(row.count)
        })),
        assetsByStatus: statusResult.rows.map(row => ({
          status: row.status,
          count: parseInt(row.count)
        })),
        warrantyExpiringSoon: parseInt(warrantyResult.rows[0].count),
        vulnerableAssets: parseInt(vulnerableResult.rows[0].count)
      };
    } catch (error) {
      console.error('Error fetching asset stats:', error);
      throw error;
    }
  }

  // Maintenance records
  static async getAssetMaintenance(assetId: number): Promise<AssetMaintenance[]> {
    try {
      const result = await query(
        'SELECT * FROM asset_maintenance WHERE asset_id = $1 ORDER BY performed_at DESC',
        [assetId]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching asset maintenance:', error);
      throw error;
    }
  }

  static async createMaintenance(maintenance: Partial<AssetMaintenance>): Promise<AssetMaintenance> {
    try {
      const result = await query(
        `INSERT INTO asset_maintenance (
          asset_id, maintenance_type, description, performed_by, performed_at,
          cost, downtime_minutes, status, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [
          maintenance.asset_id,
          maintenance.maintenance_type,
          maintenance.description,
          maintenance.performed_by,
          maintenance.performed_at || new Date(),
          maintenance.cost,
          maintenance.downtime_minutes,
          maintenance.status || 'completed',
          maintenance.notes
        ]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating maintenance record:', error);
      throw error;
    }
  }

  // Get assets needing attention (critical, non-compliant, or vulnerable)
  static async getAssetsNeedingAttention(): Promise<Asset[]> {
    try {
      const result = await query(
        `SELECT * FROM assets 
         WHERE health_status = 'critical' 
            OR compliance_status = 'non-compliant' 
            OR vulnerability_count > 5
         ORDER BY 
           CASE health_status WHEN 'critical' THEN 1 ELSE 2 END,
           vulnerability_count DESC`
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching assets needing attention:', error);
      throw error;
    }
  }
}

