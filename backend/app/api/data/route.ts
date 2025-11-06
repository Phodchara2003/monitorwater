import { NextResponse } from 'next/server';
import { dataCache } from '@/lib/cache';

// GET /api/data - ดึงข้อมูลทั้งหมดจาก cache
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit');
    
    let data;
    
    if (limit) {
      // ดึงข้อมูลล่าสุดตามจำนวนที่กำหนด
      data = dataCache.getLatest(parseInt(limit));
    } else {
      // ดึงข้อมูลทั้งหมด
      data = dataCache.getAll();
    }
    
    return NextResponse.json({
      success: true,
      data,
      stats: dataCache.getStats(),
    });
  } catch (error) {
    console.error('Error fetching data from cache:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
