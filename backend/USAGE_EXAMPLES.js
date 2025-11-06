// ตัวอย่างการใช้งาน API สำหรับ Frontend Developer
// MonitorWater Backend API

// ================================
// 1. ตั้งค่า Base URL
// ================================
const API_BASE_URL = 'http://localhost:3000';

// ================================
// 2. Helper Functions
// ================================

/**
 * เริ่มต้น Auto-Sync
 * @param {number} interval - ระยะเวลา sync (วินาที), default: 60
 */
async function startAutoSync(interval = 60) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auto-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interval })
    });
    const result = await response.json();
    console.log('Auto-sync started:', result);
    return result;
  } catch (error) {
    console.error('Error starting auto-sync:', error);
    throw error;
  }
}

/**
 * ดึงข้อมูลล่าสุดจาก cache
 * @param {number} limit - จำนวนข้อมูล
 */
async function getDataFromCache(limit = 10) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/data?limit=${limit}`);
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error('Error fetching data from cache:', error);
    throw error;
  }
}

/**
 * ดึงข้อมูลล่าสุดจาก InfluxDB
 * @param {string} measurement - ชื่อ measurement (optional)
 * @param {number} limit - จำนวนข้อมูล
 */
async function getLatestData(measurement = null, limit = 10) {
  try {
    let url = `${API_BASE_URL}/api/data/latest?limit=${limit}`;
    if (measurement) {
      url += `&measurement=${measurement}`;
    }
    const response = await fetch(url);
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error('Error fetching latest data:', error);
    throw error;
  }
}

/**
 * ดึงข้อมูลตามช่วงเวลา
 * @param {string} start - เวลาเริ่มต้น (เช่น '-1h', '-24h', '-7d')
 * @param {string} end - เวลาสิ้นสุด (default: 'now()')
 * @param {string} measurement - ชื่อ measurement (optional)
 */
async function getDataByTimeRange(start = '-1h', end = 'now()', measurement = null) {
  try {
    let url = `${API_BASE_URL}/api/data/range?start=${start}&end=${end}`;
    if (measurement) {
      url += `&measurement=${measurement}`;
    }
    const response = await fetch(url);
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error('Error fetching data by time range:', error);
    throw error;
  }
}

/**
 * ดูสถิติของ cache
 */
async function getCacheStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/stats`);
    const result = await response.json();
    return result.stats;
  } catch (error) {
    console.error('Error fetching cache stats:', error);
    throw error;
  }
}

/**
 * Sync ข้อมูลทันที
 * @param {string} timeRange - ช่วงเวลา (default: '-1h')
 */
async function syncNow(timeRange = '-1h') {
  try {
    const response = await fetch(`${API_BASE_URL}/api/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timeRange })
    });
    const result = await response.json();
    console.log('Data synced:', result);
    return result;
  } catch (error) {
    console.error('Error syncing data:', error);
    throw error;
  }
}

// ================================
// 3. ตัวอย่างการใช้งาน
// ================================

// --- React Example ---
export function WaterMonitorComponent() {
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [stats, setStats] = React.useState(null);

  // เริ่มต้น: เปิด auto-sync
  React.useEffect(() => {
    async function init() {
      await startAutoSync(60); // sync ทุก 60 วินาที
      await loadData();
    }
    init();
  }, []);

  // ดึงข้อมูลแสดงผล
  async function loadData() {
    setLoading(true);
    try {
      const waterData = await getDataFromCache(50);
      setData(waterData);
      
      const cacheStats = await getCacheStats();
      setStats(cacheStats);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  // Real-time updates: ดึงข้อมูลใหม่ทุก 5 วินาที
  React.useEffect(() => {
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Render UI
  return (
    <div>
      <h1>Water Monitor Dashboard</h1>
      
      {loading && <div>Loading...</div>}
      
      {stats && (
        <div>
          <p>Total Records: {stats.totalRecords}</p>
          <p>Last Update: {new Date(stats.lastUpdate).toLocaleString()}</p>
        </div>
      )}
      
      <div>
        {data.map((item, index) => (
          <div key={index}>
            <span>{item.field}: {item.value}</span>
            <span>{new Date(item.time).toLocaleString()}</span>
          </div>
        ))}
      </div>
      
      <button onClick={() => syncNow('-1h')}>
        Sync Now
      </button>
    </div>
  );
}

// --- Vanilla JavaScript Example ---
document.addEventListener('DOMContentLoaded', async () => {
  // เริ่มต้น auto-sync
  await startAutoSync(60);

  // ดึงข้อมูลครั้งแรก
  await updateDashboard();

  // อัพเดทข้อมูลทุก 5 วินาที
  setInterval(updateDashboard, 5000);
});

async function updateDashboard() {
  try {
    // ดึงข้อมูลล่าสุด
    const data = await getDataFromCache(20);
    
    // ดึงสถิติ
    const stats = await getCacheStats();
    
    // อัพเดท UI
    document.getElementById('total-records').textContent = stats.totalRecords;
    document.getElementById('last-update').textContent = 
      new Date(stats.lastUpdate).toLocaleString();
    
    // แสดงข้อมูล
    const container = document.getElementById('data-container');
    container.innerHTML = data.map(item => `
      <div class="data-item">
        <span>${item.field}: ${item.value}</span>
        <span>${new Date(item.time).toLocaleString()}</span>
      </div>
    `).join('');
    
  } catch (error) {
    console.error('Error updating dashboard:', error);
  }
}

// --- Vue.js Example ---
export default {
  data() {
    return {
      data: [],
      stats: null,
      loading: true,
      timeRange: '-1h'
    };
  },
  
  async mounted() {
    await startAutoSync(60);
    await this.loadData();
    
    // Auto-refresh ทุก 5 วินาที
    this.interval = setInterval(this.loadData, 5000);
  },
  
  beforeUnmount() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  },
  
  methods: {
    async loadData() {
      this.loading = true;
      try {
        this.data = await getDataFromCache(50);
        this.stats = await getCacheStats();
      } catch (error) {
        console.error('Error:', error);
      } finally {
        this.loading = false;
      }
    },
    
    async loadByTimeRange() {
      this.loading = true;
      try {
        this.data = await getDataByTimeRange(this.timeRange);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        this.loading = false;
      }
    },
    
    async handleSync() {
      await syncNow(this.timeRange);
      await this.loadData();
    }
  }
};

// ================================
// 4. Advanced Examples
// ================================

/**
 * ดึงข้อมูลแบบ pagination
 */
async function loadDataWithPagination(page = 1, pageSize = 20) {
  const allData = await getDataFromCache(1000);
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return allData.slice(start, end);
}

/**
 * Filter ข้อมูลตาม field
 */
function filterDataByField(data, fieldName) {
  return data.filter(item => item.field === fieldName);
}

/**
 * Group ข้อมูลตาม measurement
 */
function groupDataByMeasurement(data) {
  return data.reduce((acc, item) => {
    const key = item.measurement;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(item);
    return acc;
  }, {});
}

/**
 * คำนวณค่าเฉลี่ย
 */
function calculateAverage(data, fieldName) {
  const filtered = data.filter(item => item.field === fieldName);
  if (filtered.length === 0) return 0;
  const sum = filtered.reduce((acc, item) => acc + item.value, 0);
  return sum / filtered.length;
}

/**
 * หาค่า min/max
 */
function getMinMax(data, fieldName) {
  const filtered = data.filter(item => item.field === fieldName);
  if (filtered.length === 0) return { min: 0, max: 0 };
  
  const values = filtered.map(item => item.value);
  return {
    min: Math.min(...values),
    max: Math.max(...values)
  };
}

// ================================
// 5. Export for use
// ================================
export {
  startAutoSync,
  getDataFromCache,
  getLatestData,
  getDataByTimeRange,
  getCacheStats,
  syncNow,
  loadDataWithPagination,
  filterDataByField,
  groupDataByMeasurement,
  calculateAverage,
  getMinMax
};
