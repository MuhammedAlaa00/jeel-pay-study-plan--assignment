import { NextRequest, NextResponse } from 'next/server';
import { createSubscription } from '../_store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { planId, plan } = body;
    
    if (!planId) {
      return NextResponse.json(
        { success: false, error: 'Plan ID is required' },
        { status: 400 }
      );
    }

    try {
      // Try to create subscription from server store first
      const subscription = createSubscription(planId, 'default-user');
      
      return NextResponse.json({
        success: true,
        data: subscription,
        message: 'Successfully subscribed to plan'
      });
    } catch (subscriptionError) {
      // If plan not found in server store, use the plan from request body (localStorage)
      if ((subscriptionError as Error)?.message === 'Plan not found' && plan) {
        // Create subscription with the client-provided plan
        const subscription: {
          id: string;
          planId: string;
          userId: string;
          subscribedAt: string;
          progress: Record<string, boolean>;
        } = {
          id: `sub-${Date.now()}`,
          planId,
          userId: 'default-user',
          subscribedAt: new Date().toISOString(),
          progress: {}
        };
        
        // Initialize progress for all modules
        if (plan.modules) {
          plan.modules.forEach((module: { id: string }) => {
            if (module.id) {
              subscription.progress[module.id] = false;
            }
          });
        }
        
        return NextResponse.json({
          success: true,
          data: subscription,
          message: 'Successfully subscribed to plan'
        });
      }
      
      throw subscriptionError;
    }
  } catch (error: unknown) {
    console.error('Error creating subscription:', error);
    
    if ((error as Error)?.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, error: (error as Error).message },
        { status: 400 }
      );
    }

    if ((error as Error)?.message === 'Plan not found') {
      return NextResponse.json(
        { success: false, error: 'Plan not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}
