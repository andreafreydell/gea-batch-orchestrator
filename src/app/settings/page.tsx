"use client";

import { useState, useEffect } from "react";

interface StatusInfo {
  timezone: string;
  currentTime: string;
  isOffPeak: boolean;
  pollInterval: number;
}

export default function SettingsPage() {
  const [status, setStatus] = useState<StatusInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStatus() {
      try {
        const res = await fetch("/api/status");
        if (res.ok) {
          setStatus(await res.json());
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <h2 className="font-serif text-2xl mb-6">Settings</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Status */}
        <div className="card">
          <h3 className="micro-label mb-4">System Status</h3>
          {loading ? (
            <p className="text-sm text-gea-taupe">Loading...</p>
          ) : status ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gea-taupe">Window</span>
                <span
                  className={`status-badge ${
                    status.isOffPeak ? "status-succeeded" : "status-running"
                  }`}
                >
                  {status.isOffPeak ? "OFF-PEAK" : "PEAK"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gea-taupe">Timezone</span>
                <span className="text-sm font-mono">{status.timezone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gea-taupe">Current Time (ET)</span>
                <span className="text-sm font-mono">
                  {new Date(status.currentTime).toLocaleTimeString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gea-taupe">Poll Interval</span>
                <span className="text-sm font-mono">
                  {status.pollInterval} min
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gea-error">
              Could not load status. Check your .env configuration.
            </p>
          )}
        </div>

        {/* Defaults */}
        <div className="card">
          <h3 className="micro-label mb-4">Default Configuration</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gea-taupe">Default Timezone</span>
              <span className="font-mono">America/New_York</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gea-taupe">Off-Peak Window</span>
              <span className="font-mono">14:00 – 08:00 ET</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gea-taupe">Peak Window (blocked)</span>
              <span className="font-mono">08:00 – 14:00 ET (Mon–Fri)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gea-taupe">Weekends</span>
              <span className="font-mono">Always allowed</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gea-taupe">Poll (off-peak)</span>
              <span className="font-mono">Every 10 min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gea-taupe">Poll (peak)</span>
              <span className="font-mono">Every 60 min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gea-taupe">Max Retries</span>
              <span className="font-mono">2 (exponential backoff)</span>
            </div>
          </div>
        </div>

        {/* Env Vars */}
        <div className="card md:col-span-2">
          <h3 className="micro-label mb-4">Environment Variables</h3>
          <p className="text-sm text-gea-taupe mb-3">
            Configure these in your <code className="bg-gea-cream px-1 py-0.5 border border-gea-sand text-xs">.env</code> file.
            Changes require a restart.
          </p>
          <div className="border border-gea-sand">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gea-sand bg-gea-cream/50">
                  <th className="micro-label text-left px-4 py-2">Variable</th>
                  <th className="micro-label text-left px-4 py-2">
                    Description
                  </th>
                  <th className="micro-label text-left px-4 py-2">Required</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["NOTION_API_KEY", "Notion integration token", "Yes"],
                  ["NOTION_JOBS_DB_ID", "GEA Batch Jobs database ID", "Yes"],
                  ["NOTION_RUNS_DB_ID", "GEA Batch Runs database ID", "Yes"],
                  ["ANTHROPIC_API_KEY", "Claude API key for execution", "No"],
                  ["WORKER_TIMEZONE", "Default timezone (default: America/New_York)", "No"],
                  ["WORKER_POLL_OFFPEAK_MINUTES", "Off-peak poll interval (default: 10)", "No"],
                  ["WORKER_POLL_PEAK_MINUTES", "Peak poll interval (default: 60)", "No"],
                ].map(([name, desc, req]) => (
                  <tr
                    key={name}
                    className="border-b border-gea-sand last:border-0"
                  >
                    <td className="px-4 py-2 font-mono text-xs">{name}</td>
                    <td className="px-4 py-2 text-gea-taupe">{desc}</td>
                    <td className="px-4 py-2">{req}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
