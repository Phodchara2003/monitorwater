import { NextResponse } from 'next/server';
import { initializeAutoSync, stopAutoSync, getAutoSyncStatus } from '@/lib/autoSync';

// GET /api/auto-sync - ดูสถานะ auto-sync
export async function GET() {
  try {
    const status = getAutoSyncStatus();
    
    return NextResponse.json({
      success: true,
      status,
    });
  } catch (error) {
    console.error('Error getting auto-sync status:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to get auto-sync status',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// POST /api/auto-sync - เริ่ม auto-sync
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const interval = body.interval || 60; // default 60 วินาที
    
    initializeAutoSync(interval);
    
    return NextResponse.json({
      success: true,
      message: 'Auto-sync started',
      interval,
    });
  } catch (error) {
    console.error('Error starting auto-sync:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to start auto-sync',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/auto-sync - หยุด auto-sync
export async function DELETE() {
  try {
    stopAutoSync();
    
    return NextResponse.json({
      success: true,
      message: 'Auto-sync stopped',
    });
  } catch (error) {
    console.error('Error stopping auto-sync:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to stop auto-sync',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
