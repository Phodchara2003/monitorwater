import { InfluxDB } from '@influxdata/influxdb-client';

const url = process.env.NEXT_PUBLIC_INFLUX_URL || '';
const token = process.env.NEXT_PUBLIC_INFLUX_TOKEN || '';
const org = process.env.NEXT_PUBLIC_INFLUX_ORG || '';
const bucket = process.env.NEXT_PUBLIC_INFLUX_BUCKET || '';

// สร้าง InfluxDB client
export const influxDB = new InfluxDB({ url, token });

// สร้าง query API
export const queryApi = influxDB.getQueryApi(org);

// ส่งออก config
export const influxConfig = {
  org,
  bucket,
};
