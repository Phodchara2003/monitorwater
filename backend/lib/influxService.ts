import { queryApi, influxConfig } from './influx';
import { dataCache, WaterData } from './cache';

// ดึงข้อมูลจาก InfluxDB
export async function fetchDataFromInflux(
  timeRange: string = '-1h' // ช่วงเวลาที่ต้องการ เช่น -1h, -24h, -7d
): Promise<WaterData[]> {
  const { bucket } = influxConfig;
  
  // สร้าง Flux query
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: ${timeRange})
      |> filter(fn: (r) => r._measurement != "")
      |> sort(columns: ["_time"], desc: false)
  `;

  const data: WaterData[] = [];

  return new Promise((resolve, reject) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const record = tableMeta.toObject(row);
        
        // แปลงข้อมูลให้อยู่ในรูปแบบที่ใช้งานง่าย
        const waterData: WaterData = {
          time: record._time,
          measurement: record._measurement,
          field: record._field,
          value: parseFloat(record._value),
          ...record, // เก็บข้อมูลอื่นๆ ทั้งหมด
        };
        
        data.push(waterData);
      },
      error(error) {
        console.error('Error querying InfluxDB:', error);
        reject(error);
      },
      complete() {
        // เก็บข้อมูลลง cache
        dataCache.add(data);
        resolve(data);
      },
    });
  });
}

// ดึงข้อมูลล่าสุด
export async function fetchLatestData(
  measurement?: string,
  limit: number = 10
): Promise<WaterData[]> {
  const { bucket } = influxConfig;
  
  const measurementFilter = measurement 
    ? `|> filter(fn: (r) => r._measurement == "${measurement}")`
    : '';
  
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: -24h)
      ${measurementFilter}
      |> sort(columns: ["_time"], desc: true)
      |> limit(n: ${limit})
  `;

  const data: WaterData[] = [];

  return new Promise((resolve, reject) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const record = tableMeta.toObject(row);
        const waterData: WaterData = {
          time: record._time,
          measurement: record._measurement,
          field: record._field,
          value: parseFloat(record._value),
          ...record,
        };
        data.push(waterData);
      },
      error(error) {
        console.error('Error querying InfluxDB:', error);
        reject(error);
      },
      complete() {
        dataCache.add(data);
        resolve(data);
      },
    });
  });
}

// ดึงข้อมูลตามช่วงเวลาที่กำหนด
export async function fetchDataByTimeRange(
  startTime: string,
  endTime: string,
  measurement?: string
): Promise<WaterData[]> {
  const { bucket } = influxConfig;
  
  const measurementFilter = measurement 
    ? `|> filter(fn: (r) => r._measurement == "${measurement}")`
    : '';
  
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: ${startTime}, stop: ${endTime})
      ${measurementFilter}
      |> sort(columns: ["_time"], desc: false)
  `;

  const data: WaterData[] = [];

  return new Promise((resolve, reject) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const record = tableMeta.toObject(row);
        const waterData: WaterData = {
          time: record._time,
          measurement: record._measurement,
          field: record._field,
          value: parseFloat(record._value),
          ...record,
        };
        data.push(waterData);
      },
      error(error) {
        console.error('Error querying InfluxDB:', error);
        reject(error);
      },
      complete() {
        dataCache.add(data);
        resolve(data);
      },
    });
  });
}

// เริ่มต้นการดึงข้อมูลแบบ periodic (ทุกๆ n วินาที)
export function startPeriodicFetch(intervalSeconds: number = 60) {
  console.log(`Starting periodic data fetch every ${intervalSeconds} seconds`);
  
  // ดึงข้อมูลครั้งแรก
  fetchLatestData().catch(console.error);
  
  // ตั้งค่า interval
  const intervalId = setInterval(() => {
    fetchLatestData().catch(console.error);
  }, intervalSeconds * 1000);
  
  return intervalId;
}
