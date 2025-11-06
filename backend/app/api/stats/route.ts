import { NextResponse } from 'next/server';
import { dataCache } from '@/lib/cache';

// GET /api/stats - ดูสถิติของ cache
export async function GET() {
  try {
    const stats = dataCache.getStats();
    
    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch stats',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
