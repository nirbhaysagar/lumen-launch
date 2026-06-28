"use client";

import { useState, useEffect } from "react";
import { captureText, getBuckets } from "@/lib/api";
import type { CaptureResponse, Bucket } from "@/types";

const DRAFT_KEY = "lumen_capture_draft";

export default function CapturePage() {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CaptureResponse | null>(null);
  const [error, setError] = useState("");
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [selectedBucketId, setSelectedBucketId] = useState<string | null>(null);

  useEffect(() => {
    const loadBuckets = async () => {
      try {
        const res = await getBuckets();
        setBuckets(res);
      } catch {}
    };
    loadBuckets();
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      try {
        const draft = JSON.parse(saved);
        setText(draft.text || "");
        setTitle(draft.title || "");
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (text || title) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ text, title }));
    }
  }, [text, title]);

  const charCount = text.length;
  const estimatedChunks = Math.max(1, Math.ceil(charCount / 1000));

  const handleCapture = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await captureText(text, title || undefined, selectedBucketId || undefined);
      setResult(res);
      setText("");
      setTitle("");
      localStorage.removeItem(DRAFT_KEY);
    } catch (e: any) {
      setError(e.message || "Failed to capture");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleCapture();
    }
  };

  const selectedBucket = buckets.find((b) => b.id === selectedBucketId);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Capture</h1>
      <p className="text-zinc-500 dark:text-zinc-400 mb-6">
        Paste or type anything. It becomes searchable knowledge.
      </p>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            Save to Bucket (optional)
          </label>
          <select
            value={selectedBucketId || ""}
            onChange={(e) => setSelectedBucketId(e.target.value || null)}
            className="w-full px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-lumen-500/50 focus:border-lumen-500 transition-colors"
          >
            <option value="">No bucket (global)</option>
            {buckets.map((bucket) => (
              <option key={bucket.id} value={bucket.id}>
                {bucket.name}
              </option>
            ))}
          </select>
          {selectedBucket && (
            <p className="mt-1 text-xs text-zinc-400">
              Document will be added to "{selectedBucket.name}"
            </p>
          )}
        </div>

        <div>
          <input
            type="text"
            placeholder="Title (optional — auto-generated if blank)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-lumen-500/50 focus:border-lumen-500 transition-colors"
          />
        </div>

        <div>
          <textarea
            placeholder="Paste your notes, meeting transcript, article, or any text here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={12}
            className="w-full px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-lumen-500/50 focus:border-lumen-500 transition-colors"
          />
          <div className="flex items-center justify-between mt-2 text-xs text-zinc-400">
            <span>{charCount.toLocaleString()} characters &middot; ~{estimatedChunks} chunk{estimatedChunks !== 1 ? "s" : ""}</span>
            <span>Press <kbd className="px-1.5 py-0.5 rounded border border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-800 text-[10px]">Cmd+Enter</kbd> to capture</span>
          </div>
        </div>

        <button
          onClick={handleCapture}
          disabled={loading || !text.trim()}
          className="w-full py-2.5 bg-lumen-500 hover:bg-lumen-600 disabled:bg-zinc-300 dark:disabled:bg-zinc-700 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
        >
          {loading ? "Capturing..." : "Capture"}
        </button>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
            <p className="text-green-700 dark:text-green-400 font-medium text-sm mb-2">
              Captured "{result.title}" — {result.chunk_count} chunk{result.chunk_count !== 1 ? "s" : ""} created
            </p>
            <div className="space-y-1">
              {result.chunks.map((chunk) => (
                <div key={chunk.chunk_index} className="text-xs text-green-600 dark:text-green-500 bg-green-100/50 dark:bg-green-900/30 rounded px-2 py-1">
                  Chunk {chunk.chunk_index + 1}: {chunk.text_preview}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
