import { NextResponse } from 'next/server';
import { InfluxDB, Point } from '@influxdata/influxdb-client';

const url = process.env.NEXT_PUBLIC_INFLUX_URL || '';
const token = process.env.NEXT_PUBLIC_INFLUX_TOKEN || '';
const org = process.env.NEXT_PUBLIC_INFLUX_ORG || '';
const bucket = process.env.NEXT_PUBLIC_INFLUX_BUCKET || '';

// POST /api/write-test-data - เขียนข้อมูลทดสอบเข้า InfluxDB
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const count = body.count || 10; // จำนวนข้อมูลที่จะสร้าง

    const influxDB = new InfluxDB({ url, token });
    const writeApi = influxDB.getWriteApi(org, bucket);

    // สร้างข้อมูลตัวอย่าง
    const now = Date.now();
    const points: Point[] = [];

    for (let i = 0; i < count; i++) {
      // สร้างข้อมูล pH
      const phPoint = new Point('water_quality')
        .tag('location', 'tank_1')
        .tag('sensor_id', 'ph_sensor_001')
        .floatField('ph', 6.5 + Math.random() * 2) // pH 6.5-8.5
        .timestamp(new Date(now - i * 60000)); // ทุก 1 นาที

      // สร้างข้อมูล temperature
      const tempPoint = new Point('water_quality')
        .tag('location', 'tank_1')
        .tag('sensor_id', 'temp_sensor_001')
        .floatField('temperature', 25 + Math.random() * 5) // 25-30°C
        .timestamp(new Date(now - i * 60000));

      // สร้างข้อมูล dissolved_oxygen
      const doPoint = new Point('water_quality')
        .tag('location', 'tank_1')
        .tag('sensor_id', 'do_sensor_001')
        .floatField('dissolved_oxygen', 6 + Math.random() * 2) // 6-8 mg/L
        .timestamp(new Date(now - i * 60000));

      points.push(phPoint, tempPoint, doPoint);
    }

    // เขียนข้อมูลเข้า InfluxDB
    for (const point of points) {
      writeApi.writePoint(point);
    }

    await writeApi.close();

    return NextResponse.json({
      success: true,
      message: `Successfully wrote ${points.length} data points to InfluxDB`,
      details: {
        bucket,
        org,
        dataPoints: points.length,
        measurements: ['water_quality'],
        fields: ['ph', 'temperature', 'dissolved_oxygen'],
        timeRange: `${count} minutes ago to now`
      }
    });

  } catch (error) {
    console.error('Error writing test data:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to write test data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET /api/write-test-data - ดูข้อมูลที่จะเขียน
export async function GET() {
  return NextResponse.json({
    success: true,
    info: {
      endpoint: 'POST /api/write-test-data',
      description: 'Write sample data to InfluxDB for testing',
      usage: {
        method: 'POST',
        body: {
          count: 10 // number of data points per field (default: 10)
        }
      },
      sampleData: {
        measurement: 'water_quality',
        fields: [
          { name: 'ph', range: '6.5-8.5' },
          { name: 'temperature', range: '25-30°C' },
          { name: 'dissolved_oxygen', range: '6-8 mg/L' }
        ],
        tags: {
          location: 'tank_1',
          sensor_id: 'xxx_sensor_001'
        },
        interval: '1 minute between data points'
      },
      target: {
        url,
        org,
        bucket
      }
    }
  });
}
