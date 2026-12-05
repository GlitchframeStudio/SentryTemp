import { query } from '../config/database';

export interface DataBreach {
  id: number;
  organization: string;
  breach_date: Date;
  reported_date: Date;
  affected_records: number;
  data_types: string[];
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Active' | 'Resolved' | 'Investigating';
  description: string;
  source: string;
  created_at: Date;
  updated_at: Date;
}

export class DataBreachService {

  // Get recent data breaches
  static async getRecentBreaches(limit: number = 20): Promise<DataBreach[]> {
    const result = await query(
      `SELECT * FROM data_breaches 
       ORDER BY reported_date DESC, created_at DESC 
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }

  // Get active breaches
  static async getActiveBreaches(): Promise<DataBreach[]> {
    const result = await query(
      `SELECT * FROM data_breaches 
       WHERE status IN ('Active', 'Investigating') 
       ORDER BY severity DESC, reported_date DESC`
    );
    return result.rows;
  }

  // Get breach statistics
  static async getBreachStats(): Promise<{
    totalBreaches: number;
    activeBreaches: number;
    totalRecordsAffected: number;
    criticalBreaches: number;
    bySeverity: { severity: string; count: number }[];
    byStatus: { status: string; count: number }[];
  }> {
    const results = await Promise.all([
      // Total breaches
      query(`SELECT COUNT(*) as count FROM data_breaches`),
      // Active breaches
      query(`SELECT COUNT(*) as count FROM data_breaches WHERE status IN ('Active', 'Investigating')`),
      // Total records affected
      query(`SELECT SUM(affected_records) as total FROM data_breaches`),
      // Critical breaches
      query(`SELECT COUNT(*) as count FROM data_breaches WHERE severity = 'Critical'`),
      // By severity
      query(`SELECT severity, COUNT(*) as count FROM data_breaches GROUP BY severity`),
      // By status
      query(`SELECT status, COUNT(*) as count FROM data_breaches GROUP BY status`)
    ]);

    return {
      totalBreaches: parseInt(results[0].rows[0].count),
      activeBreaches: parseInt(results[1].rows[0].count),
      totalRecordsAffected: parseInt(results[2].rows[0].total || 0),
      criticalBreaches: parseInt(results[3].rows[0].count),
      bySeverity: results[4].rows,
      byStatus: results[5].rows
    };
  }

  // Create new data breach
  static async createBreach(breach: Partial<DataBreach>): Promise<DataBreach> {
    const result = await query(
      `INSERT INTO data_breaches 
       (organization, breach_date, reported_date, affected_records, data_types, severity, status, description, source) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [
        breach.organization,
        breach.breach_date || new Date(),
        breach.reported_date || new Date(),
        breach.affected_records,
        breach.data_types,
        breach.severity || 'Medium',
        breach.status || 'Active',
        breach.description,
        breach.source
      ]
    );
    return result.rows[0];
  }

  // Update breach status
  static async updateBreachStatus(id: number, status: DataBreach['status']): Promise<DataBreach> {
    const result = await query(
      `UPDATE data_breaches 
       SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING *`,
      [status, id]
    );
    return result.rows[0];
  }

  // Search breaches by organization
  static async searchByOrganization(searchTerm: string): Promise<DataBreach[]> {
    const result = await query(
      `SELECT * FROM data_breaches 
       WHERE LOWER(organization) LIKE LOWER($1) 
       ORDER BY reported_date DESC`,
      [`%${searchTerm}%`]
    );
    return result.rows;
  }

  // Search breaches with multiple filters
  static async searchBreaches(filters: {
    organization?: string;
    severity?: string;
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<DataBreach[]> {
    const conditions: string[] = [];
    const params: any[] = [];
    let paramCount = 1;

    if (filters.organization) {
      conditions.push(`LOWER(organization) LIKE LOWER($${paramCount})`);
      params.push(`%${filters.organization}%`);
      paramCount++;
    }

    if (filters.severity) {
      conditions.push(`severity = $${paramCount}`);
      params.push(filters.severity);
      paramCount++;
    }

    if (filters.status) {
      conditions.push(`status = $${paramCount}`);
      params.push(filters.status);
      paramCount++;
    }

    if (filters.dateFrom) {
      conditions.push(`breach_date >= $${paramCount}`);
      params.push(filters.dateFrom);
      paramCount++;
    }

    if (filters.dateTo) {
      conditions.push(`breach_date <= $${paramCount}`);
      params.push(filters.dateTo);
      paramCount++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT * FROM data_breaches 
       ${whereClause}
       ORDER BY reported_date DESC`,
      params
    );
    return result.rows;
  }

  // Get breach trends (last 30 days)
  static async getBreachTrends(): Promise<{ date: string; count: number; affected_records: number }[]> {
    const sql = `SELECT 
         date(reported_date) as date,
         COUNT(*) as count,
         COALESCE(SUM(affected_records), 0) as affected_records
       FROM data_breaches 
       WHERE reported_date >= date('now', '-30 days')
       GROUP BY date(reported_date)
       ORDER BY date ASC`;

    const result = await query(sql);
    return result.rows;
  }
}
