export type Department =
  | "Content"
  | "Paid"
  | "SEO"
  | "Analytics"
  | "Ops"
  | "Other";

export type Cadence = "Daily" | "Weekly" | "Manual";

export type JobStatus = "ACTIVE" | "PAUSED";

export type RunStatus =
  | "QUEUED"
  | "RUNNING"
  | "SUCCEEDED"
  | "FAILED"
  | "SKIPPED_OUTSIDE_WINDOW";

export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface BatchJob {
  id: string;
  name: string;
  department: Department;
  cadence: Cadence;
  offPeakOnly: boolean;
  timezone: string;
  windowStart: string;
  windowEnd: string;
  daysAllowed: DayOfWeek[];
  maxRuntimeMinutes: number;
  concurrencyKey: string;
  inputSpec: string;
  outputTarget: string;
  status: JobStatus;
  lastRun: string | null;
}

export interface BatchRun {
  id: string;
  runId: string;
  jobId: string;
  jobName: string;
  startedAt: string;
  endedAt: string | null;
  status: RunStatus;
  tokensCostEstimate: number | null;
  output: string;
  error: string;
}

export interface ExecutionResult {
  outputText: string;
  outputArtifacts: string[];
  tokenEstimate: number;
}

export interface Settings {
  timezone: string;
  pollOffpeakMinutes: number;
  pollPeakMinutes: number;
  defaultWindowStart: string;
  defaultWindowEnd: string;
}
