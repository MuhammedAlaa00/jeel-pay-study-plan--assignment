import { NextRequest, NextResponse } from 'next/server';
import { ServerStorage } from '@/app/api/_store';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { isActive } = await request.json();

    if (typeof isActive !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'isActive must be a boolean' },
        { status: 400 }
      );
    }

    const plan = await ServerStorage.getPlanBySlug(slug);
    if (!plan) {
      return NextResponse.json(
        { success: false, error: 'Plan not found' },
        { status: 404 }
      );
    }

    const updatedPlan = { ...plan, isActive };
    const success = await ServerStorage.updatePlan(slug, updatedPlan);

    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Failed to update plan' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedPlan,
      message: `Plan ${isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error: unknown) {
    console.error('Error toggling plan activation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to toggle plan activation' },
      { status: 500 }
    );
  }
}
