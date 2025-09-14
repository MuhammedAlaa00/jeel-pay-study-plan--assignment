import { NextRequest, NextResponse } from 'next/server';
import { ServerStorage } from "../_store";
import { planSchema } from '@/lib/validations';
import { requireAdminAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const tag = searchParams.get('tag') || '';

    const plans = await ServerStorage.searchPlans(query, tag);

    return NextResponse.json({
      success: true,
      data: plans,
    });
  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch plans' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const authError = await requireAdminAuth();
    if (authError) {
      return authError;
    }

    const body = await request.json();

    // Validate the plan data
    const validatedPlan = await planSchema.validate(body);

    // Add the plan to the store
    await ServerStorage.addPlan(validatedPlan);
    
    // Create response object with data update flag for client-side detection
    const response = {
      success: true,
      data: validatedPlan,
      message: "Plan created successfully",
      dataUpdated: true, // Flag to indicate data was updated
    };
    
    return NextResponse.json(response, { status: 201 });
  } catch (error: unknown) {
    console.error("Error creating plan:", error);
    console.error('Error stack:', (error as Error)?.stack);

    if ((error as Error)?.name === "ValidationError") {
      return NextResponse.json(
        { success: false, error: (error as Error).message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Failed to create plan" },
      { status: 500 }
    );
  }
}
