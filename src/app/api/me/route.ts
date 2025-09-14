import { NextResponse } from 'next/server';
import { ServerStorage, getUserSubscriptions } from '../_store';

export async function GET() {
  try {
    // Get subscriptions from server store first
    let subscriptions = getUserSubscriptions('default-user');
    
    // Return subscriptions from server or empty array if none found
    return NextResponse.json({
      success: true,
      data: subscriptions
    });
  } catch (error) {
    console.error('Error fetching user subscriptions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch subscriptions' },
      { status: 500 }
    );
  }
}
