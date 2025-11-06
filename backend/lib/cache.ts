// In-memory cache สำหรับเก็บข้อมูลจาก InfluxDB
export interface WaterData {
  time: string;
  measurement: string;
  field: string;
  value: number;
  [key: string]: any;
}

class DataCache {
  private cache: WaterData[] = [];
  private maxSize: number = 1000; // เก็บข้อมูลสูงสุด 1000 records
  private lastUpdate: Date | null = null;

  // เพิ่มข้อมูลเข้า cache
  add(data: WaterData | WaterData[]) {
    const dataArray = Array.isArray(data) ? data : [data];
    
    this.cache.push(...dataArray);
    
    // ถ้าข้อมูลเกินจำนวนที่กำหนด ลบข้อมูลเก่าออก
    if (this.cache.length > this.maxSize) {
      this.cache = this.cache.slice(-this.maxSize);
    }
    
    this.lastUpdate = new Date();
  }

  // ดึงข้อมูลทั้งหมด
  getAll(): WaterData[] {
    return [...this.cache];
  }

  // ดึงข้อมูลตามช่วงเวลา
  getByTimeRange(start: Date, end: Date): WaterData[] {
    return this.cache.filter(item => {
      const itemTime = new Date(item.time);
      return itemTime >= start && itemTime <= end;
    });
  }

  // ดึงข้อมูลล่าสุด
  getLatest(count: number = 10): WaterData[] {
    return this.cache.slice(-count);
  }

  // ล้าง cache
  clear() {
    this.cache = [];
    this.lastUpdate = null;
  }

  // ดึงข้อมูลสถิติ
  getStats() {
    return {
      totalRecords: this.cache.length,
      lastUpdate: this.lastUpdate,
      maxSize: this.maxSize,
    };
  }

  // ตั้งค่าขนาด cache สูงสุด
  setMaxSize(size: number) {
    this.maxSize = size;
    if (this.cache.length > this.maxSize) {
      this.cache = this.cache.slice(-this.maxSize);
    }
  }
}

// Export singleton instance
export const dataCache = new DataCache();
