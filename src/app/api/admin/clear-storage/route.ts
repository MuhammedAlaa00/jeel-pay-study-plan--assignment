import { NextRequest, NextResponse } from 'next/server';
import { ServerStorage } from '../../_store';
import { requireAdminAuth } from '@/lib/auth';

export async function POST() {
  try {
    // Check admin authentication
    const authError = await requireAdminAuth();
    if (authError) {
      return authError;
    }

    // Clear storage and reset to defaults
    await ServerStorage.clearStorage();

    return NextResponse.json({
      success: true,
      message: 'Storage cleared and reset to defaults'
    });
  } catch (error) {
    console.error('Error clearing storage:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to clear storage' },
      { status: 500 }
    );
  }
}
