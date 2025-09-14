// WARNING: Do not import this file in server components, layouts, or pages intended for static rendering.
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'admin-secret-token-2024';

export async function requireAdminAuth(): Promise<NextResponse | null> {
  try {
    const cookieStore = await cookies();
    const adminToken = cookieStore.get('admin-token');

    if (!adminToken || adminToken.value !== ADMIN_TOKEN) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return null; // No error, authentication passed
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication error' },
      { status: 500 }
    );
  }
}
