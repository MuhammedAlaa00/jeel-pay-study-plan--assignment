import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'admin-secret-token-2024';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const adminToken = cookieStore.get('admin-token');

    if (!adminToken || adminToken.value !== ADMIN_TOKEN) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Verify error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
