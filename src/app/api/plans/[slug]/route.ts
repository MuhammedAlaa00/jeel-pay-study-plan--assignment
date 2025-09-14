import { NextRequest, NextResponse } from "next/server";
import { ServerStorage } from "../../_store";
import { planSchema } from "@/lib/validations";
import { requireAdminAuth } from "@/lib/auth";
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const resolvedParams = await params;
    const plan = await ServerStorage.getPlanBySlug(resolvedParams.slug);
    if (!plan) {
      return NextResponse.json(
        { success: false, error: "Plan not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      data: plan,
    });
  } catch (error) {
    console.error("Error fetching plan:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch plan" },
      { status: 500 }
    );
  }
}
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const resolvedParams = await params;
  try {
    // Check admin authentication
    const authError = await requireAdminAuth();
    if (authError) {
      return authError;
    }
    const body = await request.json();
    // Get the current plan
    const existingPlan = await ServerStorage.getPlanBySlug(resolvedParams.slug);
    console.log(existingPlan);
    if (!existingPlan) {
      return NextResponse.json(
        { success: false, error: "Plan not found" },
        { status: 404 }
      );
    }
    // Merge the update (slug is immutable)
    const updatedPlan = { ...existingPlan, ...body, slug: resolvedParams.slug };
    // Validate the merged plan
    const validatedPlan = await planSchema.validate(updatedPlan);
    // Update the plan in the store
    const updated = await ServerStorage.updatePlan(
      resolvedParams.slug,
      validatedPlan
    );
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Plan not found" },
        { status: 404 }
      );
    }
    const response = {
      success: true,
      data: validatedPlan,
      message: "Plan updated successfully",
      dataUpdated: true, // Flag to indicate data was updated
    };
    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error("Error updating plan:", error);
    console.error("Error stack:", (error as Error)?.stack);
    if ((error as Error)?.name === "ValidationError") {
      return NextResponse.json(
        { success: false, error: (error as Error).message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to update plan" },
      { status: 500 }
    );
  }
}
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const resolvedParams = await params;
  try {
    // Check admin authentication
    const authError = await requireAdminAuth();
    if (authError) {
      return authError;
    }
    const deleted = await ServerStorage.deletePlan(resolvedParams.slug);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Plan not found" },
        { status: 404 }
      );
    }
    const response = {
      success: true,
      message: "Plan deleted successfully",
      dataUpdated: true, // Flag to indicate data was updated
    };
    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error("Error deleting plan:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete plan" },
      { status: 500 }
    );
  }
}
