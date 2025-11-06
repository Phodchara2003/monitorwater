'use client';

import { useState } from 'react';

interface QueryResult {
  _time: string;
  _measurement: string;
  _field: string;
  _value: any;
  [key: string]: any;
}

export default function InfluxQueryPage() {
  const [results, setResults] = useState<QueryResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [queryType, setQueryType] = useState<string>('latest');
  const [timeRange, setTimeRange] = useState<string>('-1h');

  // Query ข้อมูลจาก InfluxDB
  const queryInflux = async (type: string, range?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      let url = '';
      
      switch(type) {
        case 'latest':
          url = '/api/data/latest?limit=50';
          break;
        case 'range':
          url = `/api/data/range?start=${range || timeRange}`;
          break;
        case 'sync':
          // Sync แล้วดึงข้อมูล
          const syncResponse = await fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ timeRange: range || timeRange })
          });
          const syncResult = await syncResponse.json();
          console.log('Sync result:', syncResult);
          
          // ดึงข้อมูลจาก cache หลัง sync
          url = '/api/data?limit=50';
          break;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setResults(data.data || []);
        console.log('Query results:', data);
      } else {
        setError(data.message || 'Query failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Query error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ทดสอบ connection
  const testConnection = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // ลอง query ข้อมูลทั้งหมดจาก bucket
      const response = await fetch('/api/data/range?start=-7d');
      const data = await response.json();
      
      console.log('Connection test:', data);
      
      if (data.success) {
        setResults(data.data || []);
        if (data.data.length === 0) {
          setError('เชื่อมต่อสำเร็จ แต่ไม่มีข้อมูลใน InfluxDB (ช่วง 7 วันล่าสุด)');
        }
      } else {
        setError(data.message || 'Connection failed');
      }
    } catch (err) {
      setError(`Connection error: ${err instanceof Error ? err.message : 'Unknown'}`);
    } finally {
      setLoading(false);
    }
  };

  // แสดง raw data
  const showRawData = () => {
    if (results.length > 0) {
      console.log('Raw data:', JSON.stringify(results, null, 2));
      alert('ดูข้อมูลใน Console (F12)');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🔍 InfluxDB Direct Query Test
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            ทดสอบ query ข้อมูลจาก InfluxDB โดยตรง
          </p>
        </header>

        {/* Connection Info */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            📡 InfluxDB Connection
          </h3>
          <div className="text-sm space-y-1 text-blue-800 dark:text-blue-200">
            <div><strong>URL:</strong> {process.env.NEXT_PUBLIC_INFLUX_URL}</div>
            <div><strong>Org:</strong> {process.env.NEXT_PUBLIC_INFLUX_ORG}</div>
            <div><strong>Bucket:</strong> {process.env.NEXT_PUBLIC_INFLUX_BUCKET}</div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            🎮 Query Controls
          </h2>
          
          {/* Time Range Selector */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Time Range:
            </label>
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="-1h">Last 1 Hour</option>
              <option value="-6h">Last 6 Hours</option>
              <option value="-12h">Last 12 Hours</option>
              <option value="-24h">Last 24 Hours</option>
              <option value="-7d">Last 7 Days</option>
              <option value="-30d">Last 30 Days</option>
            </select>
          </div>

          {/* Query Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={testConnection}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
            >
              🔌 Test Connection (7d)
            </button>
            
            <button
              onClick={() => queryInflux('latest')}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50"
            >
              📡 Query Latest (50 records)
            </button>
            
            <button
              onClick={() => queryInflux('range')}
              disabled={loading}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition disabled:opacity-50"
            >
              📅 Query by Time Range
            </button>
            
            <button
              onClick={() => queryInflux('sync')}
              disabled={loading}
              className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition disabled:opacity-50"
            >
              🔄 Sync + Load
            </button>

            {results.length > 0 && (
              <button
                onClick={showRawData}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
              >
                📋 Show Raw Data
              </button>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
              <span className="text-blue-900 dark:text-blue-100">กำลัง query ข้อมูล...</span>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
            <p className="text-yellow-800 dark:text-yellow-200">
              ⚠️ {error}
            </p>
          </div>
        )}

        {/* Results */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              📊 Query Results
            </h2>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {results.length} records found
            </span>
          </div>

          {results.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                ไม่มีข้อมูลในตอนนี้
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                กด &quot;Test Connection&quot; เพื่อทดสอบการเชื่อมต่อ<br />
                หรือ &quot;Query Latest&quot; เพื่อดึงข้อมูลล่าสุด
              </p>
            </div>
          ) : (
            <>
              {/* Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Records</div>
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {results.length}
                  </div>
                </div>
                
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Measurements</div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {new Set(results.map(r => r._measurement || r.measurement)).size}
                  </div>
                </div>
                
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Fields</div>
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {new Set(results.map(r => r._field || r.field)).size}
                  </div>
                </div>
                
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Latest</div>
                  <div className="text-xs font-bold text-orange-600 dark:text-orange-400">
                    {results[0]?._time || results[0]?.time 
                      ? new Date(results[0]._time || results[0].time).toLocaleString('th-TH')
                      : 'N/A'
                    }
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        #
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Time
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Measurement
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Field
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {results.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                          {item._time || item.time 
                            ? new Date(item._time || item.time).toLocaleString('th-TH')
                            : 'N/A'
                          }
                        </td>
                        <td className="px-4 py-3 text-sm text-blue-600 dark:text-blue-400">
                          {item._measurement || item.measurement || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-purple-600 dark:text-purple-400">
                          {item._field || item.field || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-green-600 dark:text-green-400">
                          {typeof (item._value || item.value) === 'number'
                            ? (item._value || item.value).toFixed(2)
                            : (item._value || item.value)
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Help */}
        <div className="mt-6 bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-sm">
          <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">💡 Tips:</h3>
          <ul className="space-y-1 text-gray-600 dark:text-gray-400">
            <li>• <strong>Test Connection:</strong> ทดสอบว่าเชื่อมต่อ InfluxDB ได้หรือไม่ (query 7 วันล่าสุด)</li>
            <li>• <strong>Query Latest:</strong> ดึงข้อมูล 50 รายการล่าสุดจาก InfluxDB</li>
            <li>• <strong>Query by Time Range:</strong> ดึงข้อมูลตามช่วงเวลาที่เลือก</li>
            <li>• <strong>Sync + Load:</strong> Sync ข้อมูลเข้า cache แล้วแสดงผล</li>
            <li>• กด F12 เพื่อดู Console log สำหรับข้อมูลเพิ่มเติม</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
