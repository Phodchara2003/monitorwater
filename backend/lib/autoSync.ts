import { startPeriodicFetch } from './influxService';

let syncInterval: NodeJS.Timeout | null = null;

// เริ่มต้นระบบ auto-sync
export function initializeAutoSync(intervalSeconds: number = 60) {
  if (syncInterval) {
    console.log('Auto-sync already running');
    return;
  }
  
  console.log('Initializing auto-sync from InfluxDB...');
  syncInterval = startPeriodicFetch(intervalSeconds);
  console.log(`Auto-sync started with interval: ${intervalSeconds} seconds`);
}

// หยุดระบบ auto-sync
export function stopAutoSync() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
    console.log('Auto-sync stopped');
  }
}

// ดึงสถานะ
export function getAutoSyncStatus() {
  return {
    isRunning: syncInterval !== null,
  };
}
