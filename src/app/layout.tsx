import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GEA Batch Orchestrator",
  description: "Off-peak batch job management for GEA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <nav className="border-b border-gea-sand bg-white">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-8">
                <h1 className="font-serif text-lg text-gea-ink tracking-tight">
                  GEA Batch Orchestrator
                </h1>
                <div className="flex gap-6">
                  <a
                    href="/jobs"
                    className="micro-label hover:text-gea-charcoal transition-colors"
                  >
                    Jobs
                  </a>
                  <a
                    href="/runs"
                    className="micro-label hover:text-gea-charcoal transition-colors"
                  >
                    Runs
                  </a>
                  <a
                    href="/settings"
                    className="micro-label hover:text-gea-charcoal transition-colors"
                  >
                    Settings
                  </a>
                </div>
              </div>
              <div className="micro-label" id="clock-status">
                Off-Peak Orchestrator
              </div>
            </div>
          </nav>
          <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
