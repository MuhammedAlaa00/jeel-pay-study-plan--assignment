import { NextRequest, NextResponse } from 'next/server';
import { updateProgress } from '../_store';
import { progressSchema, Subscription } from '@/lib/validations';

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate the progress data
    const { moduleId, completed, subscriptionId, clientSubscription } = await progressSchema.validate(body);
    
    // First try to update progress in server-side store
    const updated = updateProgress('default-user', moduleId, completed, subscriptionId);

    // If server update failed but client provided their subscription from localStorage
    if (!updated && clientSubscription) {
      // Return success since the client will update their localStorage
      return NextResponse.json({
        success: true,
        message: 'Client will update progress locally',
        useClientUpdate: true
      });
    }
    
    // If no server subscription and no client subscription
    if (!updated && !clientSubscription) {
      return NextResponse.json(
        { success: false, error: 'Subscription not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Progress updated successfully'
    });
  } catch (error: unknown) {
    console.error('Error updating progress:', error);
    
    if ((error as Error)?.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, error: (error as Error).message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to update progress' },
      { status: 500 }
    );
  }
}
