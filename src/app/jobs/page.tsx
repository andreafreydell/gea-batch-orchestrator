"use client";

import { useState, useEffect, useCallback } from "react";
import { BatchJob } from "@/lib/types";

const DEPARTMENTS = ["Content", "Paid", "SEO", "Analytics", "Ops", "Other"];
const CADENCES = ["Daily", "Weekly", "Manual"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === "ACTIVE"
      ? "status-active"
      : status === "PAUSED"
        ? "status-paused"
        : "";
  return <span className={`status-badge ${cls}`}>{status}</span>;
}

function JobFormModal({
  job,
  onClose,
  onSave,
}: {
  job: Partial<BatchJob> | null;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const isEdit = job?.id != null;
  const [form, setForm] = useState({
    name: job?.name || "",
    department: job?.department || "Other",
    cadence: job?.cadence || "Manual",
    offPeakOnly: job?.offPeakOnly ?? true,
    timezone: job?.timezone || "America/New_York",
    windowStart: job?.windowStart || "14:00",
    windowEnd: job?.windowEnd || "08:00",
    daysAllowed: job?.daysAllowed || [...DAYS],
    maxRuntimeMinutes: job?.maxRuntimeMinutes || 45,
    concurrencyKey: job?.concurrencyKey || "",
    inputSpec: job?.inputSpec || "",
    outputTarget: job?.outputTarget || "",
    status: job?.status || "ACTIVE",
  });

  const toggleDay = (day: string) => {
    setForm((f) => ({
      ...f,
      daysAllowed: f.daysAllowed.includes(day as any)
        ? f.daysAllowed.filter((d) => d !== day)
        : [...f.daysAllowed, day as any],
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-start justify-center pt-20 z-50">
      <div className="bg-white border border-gea-sand w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="border-b border-gea-sand px-6 py-4 flex items-center justify-between">
          <h2 className="font-serif text-lg">
            {isEdit ? "Edit Job" : "New Job"}
          </h2>
          <button onClick={onClose} className="text-gea-taupe hover:text-gea-ink">
            &times;
          </button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="micro-label block mb-1">Job Name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="micro-label block mb-1">Department</label>
              <select
                className="select"
                value={form.department}
                onChange={(e) =>
                  setForm((f) => ({ ...f, department: e.target.value as any }))
                }
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="micro-label block mb-1">Cadence</label>
              <select
                className="select"
                value={form.cadence}
                onChange={(e) =>
                  setForm((f) => ({ ...f, cadence: e.target.value as any }))
                }
              >
                {CADENCES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="micro-label block mb-1">Window Start</label>
              <input
                className="input"
                value={form.windowStart}
                onChange={(e) =>
                  setForm((f) => ({ ...f, windowStart: e.target.value }))
                }
                placeholder="14:00"
              />
            </div>
            <div>
              <label className="micro-label block mb-1">Window End</label>
              <input
                className="input"
                value={form.windowEnd}
                onChange={(e) =>
                  setForm((f) => ({ ...f, windowEnd: e.target.value }))
                }
                placeholder="08:00"
              />
            </div>
            <div>
              <label className="micro-label block mb-1">Max Runtime (min)</label>
              <input
                className="input"
                type="number"
                value={form.maxRuntimeMinutes}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    maxRuntimeMinutes: parseInt(e.target.value) || 45,
                  }))
                }
              />
            </div>
          </div>
          <div>
            <label className="micro-label block mb-1">Days Allowed</label>
            <div className="flex gap-2">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1 border text-xs uppercase tracking-wider ${
                    form.daysAllowed.includes(day as any)
                      ? "bg-gea-charcoal text-white border-gea-charcoal"
                      : "border-gea-sand text-gea-taupe"
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="offPeak"
              checked={form.offPeakOnly}
              onChange={(e) =>
                setForm((f) => ({ ...f, offPeakOnly: e.target.checked }))
              }
              className="w-4 h-4"
            />
            <label htmlFor="offPeak" className="micro-label">
              Off-Peak Only
            </label>
          </div>
          <div>
            <label className="micro-label block mb-1">Concurrency Key</label>
            <input
              className="input"
              value={form.concurrencyKey}
              onChange={(e) =>
                setForm((f) => ({ ...f, concurrencyKey: e.target.value }))
              }
              placeholder="e.g., content-gen"
            />
          </div>
          <div>
            <label className="micro-label block mb-1">Input Spec</label>
            <textarea
              className="input min-h-[100px]"
              value={form.inputSpec}
              onChange={(e) =>
                setForm((f) => ({ ...f, inputSpec: e.target.value }))
              }
              placeholder="Prompt template, parameters, or links..."
            />
          </div>
          <div>
            <label className="micro-label block mb-1">Output Target</label>
            <input
              className="input"
              value={form.outputTarget}
              onChange={(e) =>
                setForm((f) => ({ ...f, outputTarget: e.target.value }))
              }
              placeholder="Notion page/db URL to write results"
            />
          </div>
        </div>
        <div className="border-t border-gea-sand px-6 py-4 flex justify-end gap-3">
          <button onClick={onClose} className="btn">
            Cancel
          </button>
          <button onClick={() => onSave(form)} className="btn btn-primary">
            {isEdit ? "Update" : "Create"} Job
          </button>
        </div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editJob, setEditJob] = useState<Partial<BatchJob> | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/jobs");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setJobs(data);
      setError("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSave = async (data: any) => {
    try {
      const isEdit = editJob?.id != null;
      const url = isEdit ? `/api/jobs/${editJob!.id}` : "/api/jobs";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save");
      setShowModal(false);
      setEditJob(null);
      fetchJobs();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleStatus = async (job: BatchJob) => {
    const newStatus = job.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchJobs();
  };

  const handleRunNow = async (job: BatchJob) => {
    if (
      !confirm(
        `Run "${job.name}" now? This overrides the time window.`
      )
    )
      return;
    try {
      const res = await fetch(`/api/jobs/${job.id}/run-now`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to start run");
        return;
      }
      alert("Job started. Check Runs page for status.");
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-2xl">Batch Jobs</h2>
        <button
          onClick={() => {
            setEditJob({});
            setShowModal(true);
          }}
          className="btn btn-primary"
        >
          + New Job
        </button>
      </div>

      {error && (
        <div className="card border-gea-error mb-4 text-gea-error text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-gea-taupe text-sm">Loading jobs...</div>
      ) : jobs.length === 0 ? (
        <div className="card text-center py-12 text-gea-taupe">
          <p className="font-serif text-lg mb-2">No jobs yet</p>
          <p className="text-sm">
            Create your first batch job to get started.
          </p>
        </div>
      ) : (
        <div className="border border-gea-sand">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gea-sand bg-gea-cream/50">
                <th className="micro-label text-left px-4 py-3">Job Name</th>
                <th className="micro-label text-left px-4 py-3">Department</th>
                <th className="micro-label text-left px-4 py-3">Cadence</th>
                <th className="micro-label text-left px-4 py-3">Window</th>
                <th className="micro-label text-left px-4 py-3">Status</th>
                <th className="micro-label text-left px-4 py-3">Last Run</th>
                <th className="micro-label text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr
                  key={job.id}
                  className="border-b border-gea-sand last:border-0 hover:bg-gea-cream/30"
                >
                  <td className="px-4 py-3 font-serif text-sm">{job.name}</td>
                  <td className="px-4 py-3 text-sm text-gea-taupe">
                    {job.department}
                  </td>
                  <td className="px-4 py-3 text-sm text-gea-taupe">
                    {job.cadence}
                  </td>
                  <td className="px-4 py-3 text-xs text-gea-taupe font-mono">
                    {job.offPeakOnly
                      ? `${job.windowStart}–${job.windowEnd}`
                      : "Any time"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-gea-taupe">
                    {job.lastRun
                      ? new Date(job.lastRun).toLocaleDateString()
                      : "Never"}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleRunNow(job)}
                      className="btn btn-sm"
                      title="Run now (overrides window)"
                    >
                      Run
                    </button>
                    <button
                      onClick={() => handleToggleStatus(job)}
                      className="btn btn-sm"
                    >
                      {job.status === "ACTIVE" ? "Pause" : "Unpause"}
                    </button>
                    <button
                      onClick={() => {
                        setEditJob(job);
                        setShowModal(true);
                      }}
                      className="btn btn-sm"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <JobFormModal
          job={editJob}
          onClose={() => {
            setShowModal(false);
            setEditJob(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
