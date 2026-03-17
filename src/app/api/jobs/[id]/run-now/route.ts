import { NextRequest, NextResponse } from "next/server";
import { getJob, createRun, updateRun, updateJob, hasRunningRun } from "@/lib/notion";
import { getAdapter } from "@/lib/adapters";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const job = await getJob(params.id);

    const alreadyRunning = await hasRunningRun(job.id);
    if (alreadyRunning) {
      return NextResponse.json(
        { error: "Job already has a running execution" },
        { status: 409 }
      );
    }

    const run = await createRun({
      jobId: job.id,
      jobName: job.name,
      status: "RUNNING",
    });

    // Execute in background (don't await in the response)
    executeInBackground(job, run.id).catch(() => {});

    return NextResponse.json({ runId: run.id, status: "RUNNING" });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to run job" },
      { status: 500 }
    );
  }
}

async function executeInBackground(
  job: { id: string; name: string; department: any; cadence: any; offPeakOnly: boolean; timezone: string; windowStart: string; windowEnd: string; daysAllowed: any; maxRuntimeMinutes: number; concurrencyKey: string; inputSpec: string; outputTarget: string; status: any; lastRun: any },
  runId: string
) {
  const adapter = getAdapter();
  try {
    const result = await adapter.execute(job);
    await updateRun(runId, {
      status: "SUCCEEDED",
      endedAt: new Date().toISOString(),
      output: result.outputText,
      tokensCostEstimate: result.tokenEstimate,
    });
    await updateJob(job.id, { lastRun: new Date().toISOString() });
  } catch (err: any) {
    await updateRun(runId, {
      status: "FAILED",
      endedAt: new Date().toISOString(),
      error: err.message || String(err),
    });
  }
}
