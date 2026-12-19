
import { SystemCollector } from './SystemCollector';
import { NetworkScanner } from './NetworkScanner';
import { FileWatcher } from './FileWatcher';

class OSIService {
    private systemCollector: SystemCollector;
    private networkScanner: NetworkScanner;
    private fileWatcher: FileWatcher;

    constructor() {
        this.systemCollector = new SystemCollector();
        this.networkScanner = new NetworkScanner();
        this.fileWatcher = new FileWatcher();
    }

    public start() {
        console.log('🦅 SentryTemp OSI: Initializing Sensors...');
        this.systemCollector.start();
        this.networkScanner.start();
        this.fileWatcher.start();
        console.log('✅ SentryTemp OSI: Fully Operational');
    }

    /** Re-read Settings > Monitoring (watched folders) after a change. */
    public reloadConfig() {
        this.fileWatcher.restart();
    }

    public stop() {
        this.systemCollector.stop();
        this.networkScanner.stop();
        this.fileWatcher.stop();
    }
}

export const osiService = new OSIService();


