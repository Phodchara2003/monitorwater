import { NextResponse } from 'next/server';
import { fetchDataFromInflux } from '@/lib/influxService';

// POST /api/sync - บังคับให้ sync ข้อมูลจาก InfluxDB ทันที
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const timeRange = body.timeRange || '-1h';
    
    const data = await fetchDataFromInflux(timeRange);
    
    return NextResponse.json({
      success: true,
      message: 'Data synced successfully',
      count: data.length,
    });
  } catch (error) {
    console.error('Error syncing data:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to sync data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
