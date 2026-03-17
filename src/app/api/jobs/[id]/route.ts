import { NextRequest, NextResponse } from "next/server";
import { getJob, updateJob } from "@/lib/notion";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const job = await getJob(params.id);
    return NextResponse.json(job);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch job" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const job = await updateJob(params.id, body);
    return NextResponse.json(job);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update job" },
      { status: 500 }
    );
  }
}
