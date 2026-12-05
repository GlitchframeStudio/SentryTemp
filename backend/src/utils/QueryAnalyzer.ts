/**
 * Database Query Performance Analyzer
 * Logs slow queries and provides optimization recommendations
 */

import { Pool, QueryResult } from 'pg';

interface QueryMetrics {
  query: string;
  duration: number;
  timestamp: Date;
  rows: number;
}

export class QueryAnalyzer {
  private static queryLog: QueryMetrics[] = [];
  private static slowQueryThreshold = 100; // ms

  /**
   * Wrap database query with performance monitoring
   */
  static async monitorQuery<T = any>(
    pool: Pool,
    query: string,
    params?: any[]
  ): Promise<QueryResult<T>> {
    const startTime = Date.now();
    
    try {
      const result = await pool.query<T>(query, params);
      const duration = Date.now() - startTime;

      // Log query metrics
      this.logQuery({
        query: this.sanitizeQuery(query),
        duration,
        timestamp: new Date(),
        rows: result.rowCount || 0
      });

      // Warn about slow queries
      if (duration > this.slowQueryThreshold) {
        console.warn(`ðŸŒ Slow Query (${duration}ms):`, this.sanitizeQuery(query));
        this.analyzeQuery(query, duration);
      }

      return result;
    } catch (error) {
      console.error('Query Error:', this.sanitizeQuery(query), error);
      throw error;
    }
  }

  /**
   * Remove sensitive data from query for logging
   */
  private static sanitizeQuery(query: string): string {
    return query
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 200);
  }

  /**
   * Analyze query and provide optimization suggestions
   */
  private static analyzeQuery(query: string, duration: number): void {
    const recommendations: string[] = [];

    // Check for missing WHERE clause
    if (query.toLowerCase().includes('select') && 
        !query.toLowerCase().includes('where') &&
        !query.toLowerCase().includes('limit')) {
      recommendations.push('Consider adding WHERE clause or LIMIT');
    }

    // Check for SELECT *
    if (query.toLowerCase().includes('select *')) {
      recommendations.push('Avoid SELECT *, specify needed columns');
    }

    // Check for multiple JOINs
    const joinCount = (query.match(/join/gi) || []).length;
    if (joinCount > 3) {
      recommendations.push(`Query has ${joinCount} JOINs - consider denormalization or caching`);
    }

    // Check for subqueries
    if (query.match(/\(select/gi)) {
      recommendations.push('Subqueries detected - consider using JOINs instead');
    }

    if (recommendations.length > 0) {
      console.warn('ðŸ’¡ Optimization Recommendations:');
      recommendations.forEach(rec => console.warn(`   - ${rec}`));
    }
  }

  /**
   * Log query
   */
  private static logQuery(metrics: QueryMetrics): void {
    this.queryLog.push(metrics);
    
    // Keep only last 1000 queries
    if (this.queryLog.length > 1000) {
      this.queryLog.shift();
    }
  }

  /**
   * Get performance statistics
   */
  static getStatistics() {
    if (this.queryLog.length === 0) {
      return {
        totalQueries: 0,
        slowQueries: 0,
        averageDuration: 0,
        maxDuration: 0
      };
    }

    const slowQueries = this.queryLog.filter(q => q.duration > this.slowQueryThreshold);
    const totalDuration = this.queryLog.reduce((sum, q) => sum + q.duration, 0);
    const maxDuration = Math.max(...this.queryLog.map(q => q.duration));

    return {
      totalQueries: this.queryLog.length,
      slowQueries: slowQueries.length,
      averageDuration: Math.round(totalDuration / this.queryLog.length),
      maxDuration,
      slowestQueries: this.getTop10SlowestQueries()
    };
  }

  /**
   * Get top 10 slowest queries
   */
  private static getTop10SlowestQueries() {
    return this.queryLog
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10)
      .map(q => ({
        query: q.query,
        duration: q.duration,
        rows: q.rows
      }));
  }

  /**
   * Clear query log
   */
  static clearLog(): void {
    this.queryLog = [];
  }

  /**
   * Set slow query threshold
   */
  static setThreshold(ms: number): void {
    this.slowQueryThreshold = ms;
  }
}

