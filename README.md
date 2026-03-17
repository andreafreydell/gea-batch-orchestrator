# GEA Off-Peak Batch Orchestrator

Internal tool for scheduling and running heavy recurring jobs during off-peak Claude usage windows. Jobs are defined in Notion, executed by a polling worker, and results are written back to Notion.

## Architecture

```
Notion (source of truth)
  ├── GEA Batch Jobs DB   ← job definitions
  └── GEA Batch Runs DB   ← append-only execution log
         ▲
         │ read/write
         │
   ┌─────┴─────┐
   │   Worker   │  polls on cron, enforces time windows
   │  (Node.js) │  executes via adapter (Mock or Claude API)
   └────────────┘
         │
   ┌─────┴─────┐
   │  Next.js   │  internal web UI
   │    App      │  /jobs  /runs  /settings
   └────────────┘
```

## Off-Peak Window Logic

| Day       | Peak (blocked)      | Off-Peak (allowed)         |
|-----------|--------------------|-----------------------------|
| Mon–Fri   | 08:00–14:00 ET     | 00:00–08:00, 14:00–23:59   |
| Sat–Sun   | None               | All day                     |

- Each job can override the window via `Window Start` and `Window End` properties.
- Jobs with `Off-Peak Only = false` run at any time.
- Worker polls every **10 min** during off-peak, **60 min** during peak.

## Required Notion Databases

### GEA Batch Jobs

| Property             | Type         | Default              |
|----------------------|--------------|----------------------|
| Job Name             | Title        |                      |
| Department           | Select       | Content, Paid, SEO, Analytics, Ops, Other |
| Cadence              | Select       | Daily, Weekly, Manual |
| Off-Peak Only        | Checkbox     | true                 |
| Timezone             | Select       | America/New_York     |
| Window Start         | Rich Text    | 14:00                |
| Window End           | Rich Text    | 08:00                |
| Days Allowed         | Multi-select | Mon–Sun              |
| Max Runtime Minutes  | Number       | 45                   |
| Concurrency Key      | Rich Text    |                      |
| Input Spec           | Rich Text    |                      |
| Output Target        | Rich Text    |                      |
| Status               | Status       | ACTIVE, PAUSED       |
| Last Run             | Date         |                      |

### GEA Batch Runs

| Property                | Type       | Notes                        |
|-------------------------|------------|------------------------------|
| Run ID                  | Title      | Auto-generated               |
| Job                     | Relation   | → GEA Batch Jobs             |
| Started At              | Date       | With time                    |
| Ended At                | Date       | With time                    |
| Status                  | Status     | QUEUED, RUNNING, SUCCEEDED, FAILED, SKIPPED_OUTSIDE_WINDOW |
| Tokens / Cost Estimate  | Number     | Optional                     |
| Output                  | Rich Text  |                              |
| Error                   | Rich Text  |                              |

## Setup

### 1. Create Notion Integration

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Create a new integration with read/write access
3. Copy the Internal Integration Token

### 2. Create Notion Databases

Create both databases above in your Notion workspace. Share each database with your integration. Copy the database IDs from the URL (the 32-character hex string after the workspace name).

### 3. Configure Environment

```bash
cp .env.example .env
```

Fill in:
- `NOTION_API_KEY` — your integration token
- `NOTION_JOBS_DB_ID` — Jobs database ID
- `NOTION_RUNS_DB_ID` — Runs database ID
- `ANTHROPIC_API_KEY` — (optional) Claude API key; omit to use mock adapter

### 4. Install & Run

```bash
npm install

# Start the web UI
npm run dev

# In another terminal, start the worker
npm run worker
```

The web UI runs at `http://localhost:3000`. The worker runs as a long-lived process, polling Notion on schedule.

## Adding a New Job

1. Go to `/jobs` in the web UI and click **+ New Job**
2. Or add a row directly in the Notion `GEA Batch Jobs` database
3. Set `Status` to `ACTIVE`
4. The worker picks it up on the next poll cycle during the allowed window

## Run Now (Override Window)

Click the **Run** button on any job in `/jobs`. This creates an immediate execution regardless of the current time window. A confirmation dialog is shown.

## Execution Adapters

- **Mock** (default when no `ANTHROPIC_API_KEY`): Simulates execution with a 1–3s delay and dummy output.
- **Claude API**: Sends the job's `Input Spec` as a message to Claude and returns the response.

To add a custom adapter, implement the `ExecutionAdapter` interface in `src/lib/adapters/`.

## Deployment

### Vercel (Web UI)

```bash
npx vercel --prod
```

Set environment variables in the Vercel dashboard.

### Worker

Run the worker on any always-on server (EC2, Railway, Render, etc.):

```bash
npm run worker
```

Or use a process manager:

```bash
npx pm2 start "npm run worker" --name gea-worker
```

The worker self-manages its poll interval — no external cron needed.

## Project Structure

```
src/
  app/
    api/
      jobs/          GET, POST, PATCH, run-now
      runs/          GET, GET by ID
      status/        GET (system status)
    jobs/            Jobs management page
    runs/            Runs log page
    settings/        Settings & status page
  lib/
    adapters/        Execution backends (mock, claude)
    config.ts        Environment config
    notion.ts        Notion API client
    time-window.ts   Off-peak logic
    types.ts         Shared types
  worker/
    index.ts         Polling worker entry point
```
