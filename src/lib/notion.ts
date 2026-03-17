import { Client } from "@notionhq/client";
import {
  BatchJob,
  BatchRun,
  RunStatus,
  DayOfWeek,
  Department,
  Cadence,
  JobStatus,
} from "./types";
import { getConfig } from "./config";

let _client: Client | null = null;

function getClient(): Client {
  if (!_client) {
    const config = getConfig();
    _client = new Client({ auth: config.notionApiKey });
  }
  return _client;
}

// ─── Helper: extract Notion property values ───

function prop(page: any, name: string): any {
  return page.properties?.[name];
}

function titleText(p: any): string {
  return p?.title?.map((t: any) => t.plain_text).join("") || "";
}

function richText(p: any): string {
  return p?.rich_text?.map((t: any) => t.plain_text).join("") || "";
}

function selectValue(p: any): string {
  return p?.select?.name || "";
}

function multiSelectValues(p: any): string[] {
  return p?.multi_select?.map((s: any) => s.name) || [];
}

function checkbox(p: any): boolean {
  return p?.checkbox || false;
}

function numberValue(p: any): number | null {
  return p?.number ?? null;
}

function dateValue(p: any): string | null {
  return p?.date?.start || null;
}

function statusValue(p: any): string {
  return p?.status?.name || "";
}

// ─── Parse Notion page → BatchJob ───

function parseJob(page: any): BatchJob {
  return {
    id: page.id,
    name: titleText(prop(page, "Job Name")),
    department: (selectValue(prop(page, "Department")) || "Other") as Department,
    cadence: (selectValue(prop(page, "Cadence")) || "Manual") as Cadence,
    offPeakOnly: checkbox(prop(page, "Off-Peak Only")),
    timezone: selectValue(prop(page, "Timezone")) || "America/New_York",
    windowStart: richText(prop(page, "Window Start")) || "14:00",
    windowEnd: richText(prop(page, "Window End")) || "08:00",
    daysAllowed: (multiSelectValues(prop(page, "Days Allowed")) as DayOfWeek[]) ||
      ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    maxRuntimeMinutes: numberValue(prop(page, "Max Runtime Minutes")) || 45,
    concurrencyKey: richText(prop(page, "Concurrency Key")) || "",
    inputSpec: richText(prop(page, "Input Spec")) || "",
    outputTarget: richText(prop(page, "Output Target")) || "",
    status: (statusValue(prop(page, "Status")) || "ACTIVE") as JobStatus,
    lastRun: dateValue(prop(page, "Last Run")),
  };
}

// ─── Parse Notion page → BatchRun ───

function parseRun(page: any): BatchRun {
  const jobRelation = prop(page, "Job")?.relation;
  return {
    id: page.id,
    runId: titleText(prop(page, "Run ID")),
    jobId: jobRelation?.[0]?.id || "",
    jobName: "",
    startedAt: dateValue(prop(page, "Started At")) || "",
    endedAt: dateValue(prop(page, "Ended At")),
    status: (statusValue(prop(page, "Status")) || "QUEUED") as RunStatus,
    tokensCostEstimate: numberValue(prop(page, "Tokens / Cost Estimate")),
    output: richText(prop(page, "Output")) || "",
    error: richText(prop(page, "Error")) || "",
  };
}

// ─── Jobs CRUD ───

export async function listJobs(): Promise<BatchJob[]> {
  const config = getConfig();
  const client = getClient();
  const response = await client.databases.query({
    database_id: config.notionJobsDbId,
    sorts: [{ property: "Job Name", direction: "ascending" }],
  });
  return response.results.map(parseJob);
}

export async function getJob(id: string): Promise<BatchJob> {
  const client = getClient();
  const page = await client.pages.retrieve({ page_id: id });
  return parseJob(page);
}

export async function getActiveJobs(): Promise<BatchJob[]> {
  const config = getConfig();
  const client = getClient();
  const response = await client.databases.query({
    database_id: config.notionJobsDbId,
    filter: {
      property: "Status",
      status: { equals: "ACTIVE" },
    },
  });
  return response.results.map(parseJob);
}

export async function createJob(
  job: Omit<BatchJob, "id" | "lastRun">
): Promise<BatchJob> {
  const config = getConfig();
  const client = getClient();
  const page = await client.pages.create({
    parent: { database_id: config.notionJobsDbId },
    properties: buildJobProperties(job),
  });
  return parseJob(page);
}

export async function updateJob(
  id: string,
  updates: Partial<Omit<BatchJob, "id">>
): Promise<BatchJob> {
  const client = getClient();
  const properties: any = {};

  if (updates.name !== undefined)
    properties["Job Name"] = { title: [{ text: { content: updates.name } }] };
  if (updates.department !== undefined)
    properties["Department"] = { select: { name: updates.department } };
  if (updates.cadence !== undefined)
    properties["Cadence"] = { select: { name: updates.cadence } };
  if (updates.offPeakOnly !== undefined)
    properties["Off-Peak Only"] = { checkbox: updates.offPeakOnly };
  if (updates.timezone !== undefined)
    properties["Timezone"] = { select: { name: updates.timezone } };
  if (updates.windowStart !== undefined)
    properties["Window Start"] = {
      rich_text: [{ text: { content: updates.windowStart } }],
    };
  if (updates.windowEnd !== undefined)
    properties["Window End"] = {
      rich_text: [{ text: { content: updates.windowEnd } }],
    };
  if (updates.daysAllowed !== undefined)
    properties["Days Allowed"] = {
      multi_select: updates.daysAllowed.map((d) => ({ name: d })),
    };
  if (updates.maxRuntimeMinutes !== undefined)
    properties["Max Runtime Minutes"] = {
      number: updates.maxRuntimeMinutes,
    };
  if (updates.concurrencyKey !== undefined)
    properties["Concurrency Key"] = {
      rich_text: [{ text: { content: updates.concurrencyKey } }],
    };
  if (updates.inputSpec !== undefined)
    properties["Input Spec"] = {
      rich_text: [{ text: { content: updates.inputSpec } }],
    };
  if (updates.outputTarget !== undefined)
    properties["Output Target"] = {
      rich_text: [{ text: { content: updates.outputTarget } }],
    };
  if (updates.status !== undefined)
    properties["Status"] = { status: { name: updates.status } };
  if (updates.lastRun !== undefined)
    properties["Last Run"] = {
      date: updates.lastRun ? { start: updates.lastRun } : null,
    };

  const page = await client.pages.update({ page_id: id, properties });
  return parseJob(page);
}

function buildJobProperties(job: Omit<BatchJob, "id" | "lastRun">): any {
  return {
    "Job Name": { title: [{ text: { content: job.name } }] },
    Department: { select: { name: job.department } },
    Cadence: { select: { name: job.cadence } },
    "Off-Peak Only": { checkbox: job.offPeakOnly },
    Timezone: { select: { name: job.timezone } },
    "Window Start": {
      rich_text: [{ text: { content: job.windowStart } }],
    },
    "Window End": { rich_text: [{ text: { content: job.windowEnd } }] },
    "Days Allowed": {
      multi_select: job.daysAllowed.map((d) => ({ name: d })),
    },
    "Max Runtime Minutes": { number: job.maxRuntimeMinutes },
    "Concurrency Key": {
      rich_text: [{ text: { content: job.concurrencyKey } }],
    },
    "Input Spec": { rich_text: [{ text: { content: job.inputSpec } }] },
    "Output Target": {
      rich_text: [{ text: { content: job.outputTarget } }],
    },
    Status: { status: { name: job.status } },
  };
}

// ─── Runs CRUD ───

export async function listRuns(limit: number = 200): Promise<BatchRun[]> {
  const config = getConfig();
  const client = getClient();
  const response = await client.databases.query({
    database_id: config.notionRunsDbId,
    sorts: [{ property: "Started At", direction: "descending" }],
    page_size: Math.min(limit, 100),
  });
  return response.results.map(parseRun);
}

export async function getRunsForJob(jobId: string): Promise<BatchRun[]> {
  const config = getConfig();
  const client = getClient();
  const response = await client.databases.query({
    database_id: config.notionRunsDbId,
    filter: {
      property: "Job",
      relation: { contains: jobId },
    },
    sorts: [{ property: "Started At", direction: "descending" }],
    page_size: 50,
  });
  return response.results.map(parseRun);
}

export async function getRunningRunsForKey(
  concurrencyKey: string
): Promise<BatchRun[]> {
  if (!concurrencyKey) return [];
  const runs = await listRuns(100);
  return runs.filter((r) => r.status === "RUNNING");
}

export async function createRun(params: {
  jobId: string;
  jobName: string;
  status: RunStatus;
}): Promise<BatchRun> {
  const config = getConfig();
  const client = getClient();
  const now = new Date().toISOString();
  const runId = `${now.slice(0, 16).replace("T", " ")} — ${params.jobName}`;

  const page = await client.pages.create({
    parent: { database_id: config.notionRunsDbId },
    properties: {
      "Run ID": { title: [{ text: { content: runId } }] },
      Job: { relation: [{ id: params.jobId }] },
      "Started At": { date: { start: now } },
      Status: { status: { name: params.status } },
      Output: { rich_text: [{ text: { content: "" } }] },
      Error: { rich_text: [{ text: { content: "" } }] },
    },
  });
  return parseRun(page);
}

export async function updateRun(
  id: string,
  updates: {
    status?: RunStatus;
    endedAt?: string;
    output?: string;
    error?: string;
    tokensCostEstimate?: number;
  }
): Promise<void> {
  const client = getClient();
  const properties: any = {};

  if (updates.status !== undefined)
    properties["Status"] = { status: { name: updates.status } };
  if (updates.endedAt !== undefined)
    properties["Ended At"] = { date: { start: updates.endedAt } };
  if (updates.output !== undefined)
    properties["Output"] = {
      rich_text: [{ text: { content: updates.output.slice(0, 2000) } }],
    };
  if (updates.error !== undefined)
    properties["Error"] = {
      rich_text: [{ text: { content: updates.error.slice(0, 2000) } }],
    };
  if (updates.tokensCostEstimate !== undefined)
    properties["Tokens / Cost Estimate"] = {
      number: updates.tokensCostEstimate,
    };

  await client.pages.update({ page_id: id, properties });
}

export async function hasRunningRun(jobId: string): Promise<boolean> {
  const config = getConfig();
  const client = getClient();
  const response = await client.databases.query({
    database_id: config.notionRunsDbId,
    filter: {
      and: [
        { property: "Job", relation: { contains: jobId } },
        { property: "Status", status: { equals: "RUNNING" } },
      ],
    },
    page_size: 1,
  });
  return response.results.length > 0;
}

export async function getRun(id: string): Promise<BatchRun> {
  const client = getClient();
  const page = await client.pages.retrieve({ page_id: id });
  return parseRun(page);
}
