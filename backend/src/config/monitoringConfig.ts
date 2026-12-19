import fs from 'fs';
import os from 'os';
import path from 'path';
import { getDataDir } from './paths';

/**
 * What SentryTemp watches and protects. Stored next to the database so it is per
 * install and survives updates. Edited from Settings > Monitoring.
 */
export interface MonitoringConfig {
  /** Folders watched for file activity (absolute paths). */
  watchPaths: string[];
  /** Networks to monitor, as IPv4 CIDR ranges. Empty means "local networks only". */
  networks: string[];
}

const CONFIG_FILE = (): string => path.join(getDataDir(), 'monitoring.json');

const PRIVATE_RANGES = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '169.254.0.0/16'];

export const defaultWatchPaths = (): string[] => {
  const home = os.homedir();
  return ['Documents', 'Downloads'].map((d) => path.join(home, d)).filter((p) => fs.existsSync(p));
};

const ipToInt = (ip: string): number | null => {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const v = Number(part);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n;
};

export const isValidCidr = (value: string): boolean => {
  const [ip, bits] = value.trim().split('/');
  if (!ip || ipToInt(ip) === null) return false;
  if (bits === undefined) return true;
  return /^\d{1,2}$/.test(bits) && Number(bits) <= 32;
};

const inCidr = (ip: string, cidr: string): boolean => {
  const addr = ipToInt(ip);
  const [base, bitsRaw] = cidr.trim().split('/');
  const baseInt = base ? ipToInt(base) : null;
  if (addr === null || baseInt === null) return false;
  const bits = bitsRaw === undefined ? 32 : Number(bitsRaw);
  if (bits === 0) return true;
  const mask = (0xffffffff << (32 - bits)) >>> 0;
  return ((addr & mask) >>> 0) === ((baseInt & mask) >>> 0);
};

export const loadMonitoringConfig = (): MonitoringConfig => {
  try {
    const raw = JSON.parse(fs.readFileSync(CONFIG_FILE(), 'utf-8'));
    const watchPaths = Array.isArray(raw.watchPaths) ? raw.watchPaths.filter((p: unknown) => typeof p === 'string') : null;
    const networks = Array.isArray(raw.networks) ? raw.networks.filter((n: unknown) => typeof n === 'string' && isValidCidr(n)) : [];
    return { watchPaths: watchPaths ?? defaultWatchPaths(), networks };
  } catch {
    return { watchPaths: defaultWatchPaths(), networks: [] };
  }
};

export const saveMonitoringConfig = (input: Partial<MonitoringConfig>): MonitoringConfig => {
  const current = loadMonitoringConfig();
  const next: MonitoringConfig = { ...current };

  if (input.watchPaths !== undefined) {
    next.watchPaths = [...new Set(input.watchPaths.map((p) => String(p).trim()).filter(Boolean))].map((p) => {
      if (!path.isAbsolute(p)) throw new Error(`Folder must be an absolute path: ${p}`);
      return path.normalize(p);
    });
  }
  if (input.networks !== undefined) {
    next.networks = [...new Set(input.networks.map((n) => String(n).trim()).filter(Boolean))];
    const bad = next.networks.find((n) => !isValidCidr(n));
    if (bad) throw new Error(`Not a valid network (use e.g. 192.168.1.0/24): ${bad}`);
  }

  fs.mkdirSync(getDataDir(), { recursive: true });
  fs.writeFileSync(CONFIG_FILE(), JSON.stringify(next, null, 2));
  return next;
};

/** True when the address belongs to a monitored network (local ranges if none are set). */
export const isMonitoredAddress = (ip: string, config: MonitoringConfig = loadMonitoringConfig()): boolean => {
  const ranges = config.networks.length > 0 ? config.networks : PRIVATE_RANGES;
  return ranges.some((range) => inCidr(ip, range));
};
