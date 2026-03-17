import { NextRequest, NextResponse } from "next/server";
import { getRun } from "@/lib/notion";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const run = await getRun(params.id);
    return NextResponse.json(run);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch run" },
      { status: 500 }
    );
  }
}
