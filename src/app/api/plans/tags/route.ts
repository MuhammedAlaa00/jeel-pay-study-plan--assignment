import { NextResponse } from 'next/server';
import { ServerStorage } from "../../_store";

export async function GET() {
  try {
    // Get all tags using the existing ServerStorage method
    const tags = await ServerStorage.getAllTags();

    return NextResponse.json({
      success: true,
      data: tags,
    });
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tags' },
      { status: 500 }
    );
  }
}
