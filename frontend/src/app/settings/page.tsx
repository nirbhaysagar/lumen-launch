"use client";

import { useState, useEffect } from "react";
import { getHealth } from "@/lib/api";
import type { HealthStatus } from "@/types";

export default function SettingsPage() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Settings</h1>
      <p className="text-zinc-500 dark:text-zinc-400 mb-6">
        System configuration and status
      </p>

      <div className="space-y-6">
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-3">
            System Status
          </h2>
          {loading ? (
            <div className="text-sm text-zinc-400">Loading...</div>
          ) : health ? (
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-zinc-500">Status</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">{health.status}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-zinc-500">Version</span>
                <span className="text-sm font-medium">{health.version}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-zinc-500">Embedding Model</span>
                <span className="text-sm font-medium font-mono">{health.embedding_model}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-zinc-500">LLM Model</span>
                <span className="text-sm font-medium font-mono">{health.llm_model}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-zinc-500">Documents</span>
                <span className="text-sm font-medium">{health.document_count}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-zinc-500">Chunks in Vector DB</span>
                <span className="text-sm font-medium">{health.chunk_count}</span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
              Backend not reachable. Make sure the FastAPI server is running on port 8000.
            </div>
          )}
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-3">
            Keyboard Shortcuts
          </h2>
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
            {[
              ["Cmd + Enter", "Submit capture"],
              ["Cmd + /", "Focus chat input"],
              ["Cmd + Shift + D", "Toggle dark mode"],
              ["Enter", "Send chat message"],
              ["Shift + Enter", "New line in chat"],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center justify-between px-4 py-2.5">
                <span className="text-sm text-zinc-500">{desc}</span>
                <kbd className="px-2 py-0.5 rounded border border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono">
                  {key}
                </kbd>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-3">
            About
          </h2>
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-4 py-3">
            <p className="text-sm text-zinc-500">
              Lumen V0.1 — The Core Loop
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              Your memory. Your context. Your Lumen.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
