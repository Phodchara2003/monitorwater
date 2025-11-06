import { NextResponse } from 'next/server';
import { fetchDataByTimeRange } from '@/lib/influxService';

// GET /api/data/range - ดึงข้อมูลตามช่วงเวลา
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const start = searchParams.get('start') || '-1h';
    const end = searchParams.get('end') || 'now()';
    const measurement = searchParams.get('measurement') || undefined;
    
    const data = await fetchDataByTimeRange(start, end, measurement);
    
    return NextResponse.json({
      success: true,
      data,
      count: data.length,
      query: { start, end, measurement },
    });
  } catch (error) {
    console.error('Error fetching data by range:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch data by range',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
