import { getConfig } from "../lib/config";
import { isJobAllowedNow, isOffPeak } from "../lib/time-window";
import {
  getActiveJobs,
  createRun,
  updateRun,
  updateJob,
  hasRunningRun,
} from "../lib/notion";
import { getAdapter } from "../lib/adapters";
import { BatchJob } from "../lib/types";

const MAX_RETRIES = 2;

function log(msg: string) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${msg}`);
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function executeJobWithRetry(job: BatchJob): Promise<void> {
  const adapter = getAdapter();
  log(`Claiming job: ${job.name} (${job.id})`);

  // Check for already-running run
  const alreadyRunning = await hasRunningRun(job.id);
  if (alreadyRunning) {
    log(`Skipping ${job.name}: already has a RUNNING run`);
    return;
  }

  // Create run record
  const run = await createRun({
    jobId: job.id,
    jobName: job.name,
    status: "RUNNING",
  });
  log(`Created run ${run.id} for job ${job.name}`);

  let lastError = "";
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        const backoff = Math.pow(2, attempt) * 1000;
        log(`Retry ${attempt}/${MAX_RETRIES} for ${job.name}, waiting ${backoff}ms`);
        await sleep(backoff);
      }

      log(`Executing ${job.name} with adapter: ${adapter.name} (attempt ${attempt + 1})`);
      const result = await adapter.execute(job);

      // Success — update run
      await updateRun(run.id, {
        status: "SUCCEEDED",
        endedAt: new Date().toISOString(),
        output: result.outputText,
        tokensCostEstimate: result.tokenEstimate,
      });

      // Update last run on job
      await updateJob(job.id, {
        lastRun: new Date().toISOString(),
      });

      log(`Job ${job.name} succeeded. Tokens: ${result.tokenEstimate}`);
      return;
    } catch (err: any) {
      lastError = err?.message || String(err);
      log(`Job ${job.name} attempt ${attempt + 1} failed: ${lastError}`);
    }
  }

  // All retries exhausted
  await updateRun(run.id, {
    status: "FAILED",
    endedAt: new Date().toISOString(),
    error: `Failed after ${MAX_RETRIES + 1} attempts. Last error: ${lastError}`,
  });
  log(`Job ${job.name} FAILED after all retries`);
}

async function pollCycle(): Promise<void> {
  const config = getConfig();
  const offPeak = isOffPeak(config.timezone);
  log(`Poll cycle starting. Off-peak: ${offPeak}`);

  const jobs = await getActiveJobs();
  log(`Found ${jobs.length} active jobs`);

  for (const job of jobs) {
    // Check time window
    if (job.offPeakOnly && !isJobAllowedNow(job)) {
      log(`Skipping ${job.name}: outside allowed window`);
      continue;
    }

    if (!isJobAllowedNow(job)) {
      log(`Skipping ${job.name}: day/time not allowed`);
      continue;
    }

    try {
      await executeJobWithRetry(job);
    } catch (err: any) {
      log(`Unexpected error processing ${job.name}: ${err.message}`);
    }
  }
}

async function main(): Promise<void> {
  const config = getConfig();
  log("GEA Batch Orchestrator Worker starting");
  log(`Timezone: ${config.timezone}`);
  log(`Poll intervals: off-peak=${config.pollOffpeakMinutes}m, peak=${config.pollPeakMinutes}m`);

  // Validate config
  if (!config.notionApiKey || !config.notionJobsDbId || !config.notionRunsDbId) {
    console.error(
      "Missing required env vars: NOTION_API_KEY, NOTION_JOBS_DB_ID, NOTION_RUNS_DB_ID"
    );
    process.exit(1);
  }

  while (true) {
    try {
      await pollCycle();
    } catch (err: any) {
      log(`Poll cycle error: ${err.message}`);
    }

    const offPeak = isOffPeak(config.timezone);
    const interval = offPeak
      ? config.pollOffpeakMinutes
      : config.pollPeakMinutes;
    log(`Next poll in ${interval} minutes`);
    await sleep(interval * 60 * 1000);
  }
}

main().catch((err) => {
  console.error("Worker fatal error:", err);
  process.exit(1);
});
