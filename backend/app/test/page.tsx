'use client';

import { useEffect, useState } from 'react';

interface WaterData {
  time: string;
  measurement: string;
  field: string;
  value: number;
}

interface Stats {
  totalRecords: number;
  lastUpdate: string | null;
  maxSize: number;
}

export default function TestPage() {
  const [data, setData] = useState<WaterData[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoSyncStatus, setAutoSyncStatus] = useState<boolean>(false);

  // ฟังก์ชันดึงข้อมูล
  const fetchData = async () => {
    try {
      const response = await fetch('/api/data?limit=20');
      const result = await response.json();
      if (result.success) {
        setData(result.data);
        setStats(result.stats);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    }
  };

  // ฟังก์ชันดึงข้อมูลล่าสุดจาก InfluxDB
  const fetchLatestFromInflux = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/data/latest?limit=20');
      const result = await response.json();
      if (result.success) {
        setData(result.data);
        await fetchStats();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch latest data');
    } finally {
      setLoading(false);
    }
  };

  // ฟังก์ชันดูสถิติ
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const result = await response.json();
      if (result.success) {
        setStats(result.stats);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // ฟังก์ชันเริ่ม auto-sync
  const startAutoSync = async () => {
    try {
      const response = await fetch('/api/auto-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval: 30 })
      });
      const result = await response.json();
      if (result.success) {
        setAutoSyncStatus(true);
        alert('Auto-sync started! (every 30 seconds)');
      }
    } catch (err) {
      alert('Failed to start auto-sync');
    }
  };

  // ฟังก์ชัน sync ทันที
  const syncNow = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeRange: '-24h' })
      });
      const result = await response.json();
      if (result.success) {
        alert(`Synced ${result.count} records`);
        await fetchData();
      }
    } catch (err) {
      alert('Failed to sync data');
    } finally {
      setLoading(false);
    }
  };

  // โหลดข้อมูลครั้งแรก
  useEffect(() => {
    const init = async () => {
      await fetchStats();
      await fetchData();
      setLoading(false);
    };
    init();

    // Auto-refresh ทุก 5 วินาที
    const interval = setInterval(() => {
      fetchData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🧪 MonitorWater - Test Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            ทดสอบการดึงข้อมูลจาก InfluxDB แบบ Real-time
          </p>
        </header>

        {/* Control Panel */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Control Panel
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={startAutoSync}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              🚀 Start Auto-Sync (30s)
            </button>
            <button
              onClick={syncNow}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
            >
              🔄 Sync Now (24h)
            </button>
            <button
              onClick={fetchLatestFromInflux}
              disabled={loading}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition disabled:opacity-50"
            >
              📡 Fetch Latest
            </button>
            <button
              onClick={fetchData}
              disabled={loading}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition disabled:opacity-50"
            >
              💾 Load from Cache
            </button>
          </div>
        </div>

        {/* Stats Panel */}
        {stats && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
              📊 Cache Statistics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Records</div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {stats.totalRecords}
                </div>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                <div className="text-sm text-gray-600 dark:text-gray-400">Max Size</div>
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {stats.maxSize}
                </div>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                <div className="text-sm text-gray-600 dark:text-gray-400">Last Update</div>
                <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                  {stats.lastUpdate 
                    ? new Date(stats.lastUpdate).toLocaleString('th-TH')
                    : 'No data yet'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-800 dark:text-red-200">❌ Error: {error}</p>
          </div>
        )}

        {/* Data Table */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              📈 Water Data ({data.length} records)
            </h2>
            {loading && (
              <div className="text-blue-600 dark:text-blue-400">Loading...</div>
            )}
          </div>

          {data.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🌊</div>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                ไม่มีข้อมูลในตอนนี้
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                ลองกด &quot;Sync Now&quot; เพื่อดึงข้อมูลจาก InfluxDB
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Measurement
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Field
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {data.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {new Date(item.time).toLocaleString('th-TH')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {item.measurement}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400">
                        {item.field}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400">
                        {item.value.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Connection Info */}
        <div className="mt-6 bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-sm">
          <p className="text-gray-600 dark:text-gray-400">
            <strong>InfluxDB URL:</strong> {process.env.NEXT_PUBLIC_INFLUX_URL} | 
            <strong> Org:</strong> {process.env.NEXT_PUBLIC_INFLUX_ORG} | 
            <strong> Bucket:</strong> {process.env.NEXT_PUBLIC_INFLUX_BUCKET}
          </p>
          <p className="text-gray-500 dark:text-gray-500 mt-2">
            💡 หน้านี้จะ auto-refresh ข้อมูลทุก 5 วินาที
          </p>
        </div>
      </div>
    </div>
  );
}
