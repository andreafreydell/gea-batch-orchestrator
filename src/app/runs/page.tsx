"use client";

import { useState, useEffect, useCallback } from "react";
import { BatchRun } from "@/lib/types";

function RunStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    RUNNING: "status-running",
    SUCCEEDED: "status-succeeded",
    FAILED: "status-failed",
    QUEUED: "status-queued",
    SKIPPED_OUTSIDE_WINDOW: "status-skipped",
  };
  return (
    <span className={`status-badge ${map[status] || ""}`}>{status}</span>
  );
}

function RunDetailModal({
  run,
  onClose,
}: {
  run: BatchRun;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-start justify-center pt-20 z-50">
      <div className="bg-white border border-gea-sand w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="border-b border-gea-sand px-6 py-4 flex items-center justify-between">
          <h2 className="font-serif text-lg">Run Details</h2>
          <button
            onClick={onClose}
            className="text-gea-taupe hover:text-gea-ink"
          >
            &times;
          </button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <span className="micro-label">Run ID</span>
            <p className="text-sm mt-1 font-mono">{run.runId}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="micro-label">Started</span>
              <p className="text-sm mt-1">
                {run.startedAt
                  ? new Date(run.startedAt).toLocaleString()
                  : "—"}
              </p>
            </div>
            <div>
              <span className="micro-label">Ended</span>
              <p className="text-sm mt-1">
                {run.endedAt
                  ? new Date(run.endedAt).toLocaleString()
                  : "—"}
              </p>
            </div>
          </div>
          <div>
            <span className="micro-label">Status</span>
            <div className="mt-1">
              <RunStatusBadge status={run.status} />
            </div>
          </div>
          {run.tokensCostEstimate != null && (
            <div>
              <span className="micro-label">Tokens / Cost Estimate</span>
              <p className="text-sm mt-1">
                {run.tokensCostEstimate.toLocaleString()} tokens
              </p>
            </div>
          )}
          {run.output && (
            <div>
              <span className="micro-label">Output</span>
              <pre className="text-sm mt-1 bg-gea-cream border border-gea-sand p-3 whitespace-pre-wrap font-mono text-xs max-h-60 overflow-y-auto">
                {run.output}
              </pre>
            </div>
          )}
          {run.error && (
            <div>
              <span className="micro-label">Error</span>
              <pre className="text-sm mt-1 bg-red-50 border border-gea-error/20 p-3 whitespace-pre-wrap font-mono text-xs text-gea-error max-h-40 overflow-y-auto">
                {run.error}
              </pre>
            </div>
          )}
        </div>
        <div className="border-t border-gea-sand px-6 py-4 flex justify-end">
          <button onClick={onClose} className="btn">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RunsPage() {
  const [runs, setRuns] = useState<BatchRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRun, setSelectedRun] = useState<BatchRun | null>(null);
  const [statusFilter, setStatusFilter] = useState("");

  const fetchRuns = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/runs");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setRuns(data);
      setError("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRuns();
    const interval = setInterval(fetchRuns, 30000);
    return () => clearInterval(interval);
  }, [fetchRuns]);

  const filtered = statusFilter
    ? runs.filter((r) => r.status === statusFilter)
    : runs;

  const statuses = [
    "QUEUED",
    "RUNNING",
    "SUCCEEDED",
    "FAILED",
    "SKIPPED_OUTSIDE_WINDOW",
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-2xl">Batch Runs</h2>
        <div className="flex gap-2 items-center">
          <span className="micro-label">Filter:</span>
          <select
            className="select w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button onClick={fetchRuns} className="btn btn-sm">
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="card border-gea-error mb-4 text-gea-error text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-gea-taupe text-sm">Loading runs...</div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12 text-gea-taupe">
          <p className="font-serif text-lg mb-2">No runs found</p>
          <p className="text-sm">
            Runs will appear here when jobs are executed.
          </p>
        </div>
      ) : (
        <div className="border border-gea-sand">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gea-sand bg-gea-cream/50">
                <th className="micro-label text-left px-4 py-3">Run ID</th>
                <th className="micro-label text-left px-4 py-3">Started</th>
                <th className="micro-label text-left px-4 py-3">Ended</th>
                <th className="micro-label text-left px-4 py-3">Status</th>
                <th className="micro-label text-left px-4 py-3">Tokens</th>
                <th className="micro-label text-right px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((run) => (
                <tr
                  key={run.id}
                  className="border-b border-gea-sand last:border-0 hover:bg-gea-cream/30 cursor-pointer"
                  onClick={() => setSelectedRun(run)}
                >
                  <td className="px-4 py-3 text-sm font-mono truncate max-w-[300px]">
                    {run.runId}
                  </td>
                  <td className="px-4 py-3 text-xs text-gea-taupe">
                    {run.startedAt
                      ? new Date(run.startedAt).toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-gea-taupe">
                    {run.endedAt
                      ? new Date(run.endedAt).toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <RunStatusBadge status={run.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-gea-taupe">
                    {run.tokensCostEstimate != null
                      ? run.tokensCostEstimate.toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className="btn btn-sm">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedRun && (
        <RunDetailModal
          run={selectedRun}
          onClose={() => setSelectedRun(null)}
        />
      )}
    </div>
  );
}
