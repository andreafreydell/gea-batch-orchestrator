import { NextRequest, NextResponse } from "next/server";
import { listJobs, createJob } from "@/lib/notion";

export async function GET() {
  try {
    const jobs = await listJobs();
    return NextResponse.json(jobs);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const job = await createJob({
      name: body.name || "Untitled Job",
      department: body.department || "Other",
      cadence: body.cadence || "Manual",
      offPeakOnly: body.offPeakOnly ?? true,
      timezone: body.timezone || "America/New_York",
      windowStart: body.windowStart || "14:00",
      windowEnd: body.windowEnd || "08:00",
      daysAllowed: body.daysAllowed || [
        "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun",
      ],
      maxRuntimeMinutes: body.maxRuntimeMinutes || 45,
      concurrencyKey: body.concurrencyKey || "",
      inputSpec: body.inputSpec || "",
      outputTarget: body.outputTarget || "",
      status: body.status || "ACTIVE",
    });
    return NextResponse.json(job, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to create job" },
      { status: 500 }
    );
  }
}
