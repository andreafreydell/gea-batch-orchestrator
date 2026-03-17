export function getConfig() {
  return {
    notionApiKey: process.env.NOTION_API_KEY || "",
    notionJobsDbId: process.env.NOTION_JOBS_DB_ID || "",
    notionRunsDbId: process.env.NOTION_RUNS_DB_ID || "",
    anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
    timezone: process.env.WORKER_TIMEZONE || "America/New_York",
    pollOffpeakMinutes: parseInt(
      process.env.WORKER_POLL_OFFPEAK_MINUTES || "10",
      10
    ),
    pollPeakMinutes: parseInt(
      process.env.WORKER_POLL_PEAK_MINUTES || "60",
      10
    ),
  };
}
