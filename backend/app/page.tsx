export default function Home() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            MonitorWater API Backend
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            ระบบ Backend สำหรับดึงและเก็บข้อมูลจาก InfluxDB แบบเรียลไทม์
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              API Endpoints
            </h2>
            <div className="space-y-3 text-sm">
              <div className="border-l-4 border-blue-500 pl-3 py-2">
                <div className="font-mono font-semibold">GET /api/data</div>
                <div className="text-gray-600 dark:text-gray-400">ดึงข้อมูลทั้งหมดจาก cache</div>
              </div>
              <div className="border-l-4 border-blue-500 pl-3 py-2">
                <div className="font-mono font-semibold">GET /api/data/latest</div>
                <div className="text-gray-600 dark:text-gray-400">ดึงข้อมูลล่าสุดจาก InfluxDB</div>
              </div>
              <div className="border-l-4 border-blue-500 pl-3 py-2">
                <div className="font-mono font-semibold">GET /api/data/range</div>
                <div className="text-gray-600 dark:text-gray-400">ดึงข้อมูลตามช่วงเวลา</div>
              </div>
              <div className="border-l-4 border-blue-500 pl-3 py-2">
                <div className="font-mono font-semibold">GET /api/stats</div>
                <div className="text-gray-600 dark:text-gray-400">ดูสถิติของ cache</div>
              </div>
              <div className="border-l-4 border-blue-500 pl-3 py-2">
                <div className="font-mono font-semibold">POST /api/sync</div>
                <div className="text-gray-600 dark:text-gray-400">Sync ข้อมูลจาก InfluxDB ทันที</div>
              </div>
              <div className="border-l-4 border-blue-500 pl-3 py-2">
                <div className="font-mono font-semibold">ALL /api/auto-sync</div>
                <div className="text-gray-600 dark:text-gray-400">จัดการ auto-sync</div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              Features
            </h2>
            <ul className="space-y-2 text-gray-700 dark:text-gray-300">
              <li>✓ เชื่อมต่อ InfluxDB แบบเรียลไทม์</li>
              <li>✓ In-memory cache (1000 records)</li>
              <li>✓ Auto-sync ทุก 60 วินาที</li>
              <li>✓ RESTful API สำหรับ frontend</li>
              <li>✓ รองรับ query ตามช่วงเวลา</li>
              <li>✓ TypeScript type safety</li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 md:col-span-2">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              Quick Start
            </h2>
            <div className="space-y-3">
              <div className="bg-gray-100 dark:bg-gray-700 rounded p-3">
                <div className="font-semibold mb-1">1. เริ่ม Auto-Sync</div>
                <code className="text-sm">POST /api/auto-sync</code>
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 rounded p-3">
                <div className="font-semibold mb-1">2. ดึงข้อมูลล่าสุด</div>
                <code className="text-sm">GET /api/data/latest?limit=10</code>
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 rounded p-3">
                <div className="font-semibold mb-1">3. ดูสถิติ</div>
                <code className="text-sm">GET /api/stats</code>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 md:col-span-2">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              InfluxDB Connection
            </h2>
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="font-semibold">URL: </span>
                <span className="text-gray-600 dark:text-gray-400">{process.env.NEXT_PUBLIC_INFLUX_URL}</span>
              </div>
              <div>
                <span className="font-semibold">Org: </span>
                <span className="text-gray-600 dark:text-gray-400">{process.env.NEXT_PUBLIC_INFLUX_ORG}</span>
              </div>
              <div>
                <span className="font-semibold">Bucket: </span>
                <span className="text-gray-600 dark:text-gray-400">{process.env.NEXT_PUBLIC_INFLUX_BUCKET}</span>
              </div>
              <div>
                <span className="font-semibold">Status: </span>
                <span className="text-green-600">● Connected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
