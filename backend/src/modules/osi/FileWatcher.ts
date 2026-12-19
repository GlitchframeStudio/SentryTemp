
import chokidar, { FSWatcher } from 'chokidar';
import path from 'path';
import fs from 'fs';
import { query } from '../../config/database';
import { socketService } from '../../services/SocketService';
import { loadMonitoringConfig } from '../../config/monitoringConfig';

export class FileWatcher {
    private watcher: FSWatcher | null = null;
    public start() {
        console.log('👁️ OSI File Watcher: Started');

        const watchPaths = loadMonitoringConfig().watchPaths.filter((p) => fs.existsSync(p));
        if (watchPaths.length === 0) {
            console.log('OSI File Watcher: no folders configured (Settings > Monitoring)');
            return;
        }

        this.watcher = chokidar.watch(watchPaths, {
            ignored: /(^|[\/\\])\../, // ignore dotfiles
            persistent: true,
            ignoreInitial: true,
            depth: 1,
            ignorePermissionErrors: true, // Don't crash on Access Denied
            atomic: true
        });

        this.watcher
            .on('error', error => console.error(`⚠️ OSI Watcher Error: ${error}`))
            .on('add', path => this.logEvent('FILE_CREATED', path))
            .on('change', path => this.logEvent('FILE_MODIFIED', path))
            .on('unlink', path => this.logEvent('FILE_DELETED', path));
    }

    /** Apply changed folder settings without restarting the server. */
    public restart() {
        this.stop();
        this.start();
    }

    public stop() {
        if (this.watcher) {
            this.watcher.close();
            this.watcher = null;
        }
    }

    private async logEvent(type: string, filePath: string) {
        try {
            console.log(`📂 OSI Event: ${type} -> ${filePath}`);

            let size = 0;
            try {
                if (type !== 'FILE_DELETED') {
                    const stats = fs.statSync(filePath);
                    size = stats.size;
                }
            } catch (e) { }

            await query(`
                INSERT INTO surveillance_logs (event_type, file_path, file_size, severity, agent_id)
                VALUES ($1, $2, $3, 'info', 'LOCAL_HOST')
            `, [type, filePath, size]);

            // Broadcast
            socketService.broadcast('file-activity', {
                type,
                file: path.basename(filePath),
                path: filePath,
                size,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('❌ OSI File Log Error:', error);
        }
    }
}

