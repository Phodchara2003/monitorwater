import { NextResponse } from 'next/server';
import { fetchLatestData } from '@/lib/influxService';

// GET /api/data/latest - ดึงข้อมูลล่าสุดจาก InfluxDB
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const measurement = searchParams.get('measurement') || undefined;
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const data = await fetchLatestData(measurement, limit);
    
    return NextResponse.json({
      success: true,
      data,
      count: data.length,
    });
  } catch (error) {
    console.error('Error fetching latest data:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch latest data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
