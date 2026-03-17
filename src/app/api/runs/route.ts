import { NextResponse } from "next/server";
import { listRuns } from "@/lib/notion";

export async function GET() {
  try {
    const runs = await listRuns(200);
    return NextResponse.json(runs);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch runs" },
      { status: 500 }
    );
  }
}
