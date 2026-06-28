"use client";

import { useState, useEffect } from "react";
import { getBuckets, createBucket, deleteBucket, getBucketDocuments } from "@/lib/api";
import type { Bucket, BucketWithDocuments } from "@/types";

const BUCKET_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
];

export default function BucketsPage() {
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [selectedBucket, setSelectedBucket] = useState<BucketWithDocuments | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newColor, setNewColor] = useState(BUCKET_COLORS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBuckets();
  }, []);

  const loadBuckets = async () => {
    try {
      const res = await getBuckets();
      setBuckets(res);
    } catch {}
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setLoading(true);
    setError("");
    try {
      await createBucket(newName, newDescription || undefined, newColor);
      setNewName("");
      setNewDescription("");
      setNewColor(BUCKET_COLORS[0]);
      setShowCreate(false);
      await loadBuckets();
    } catch (e: any) {
      setError(e.message || "Failed to create bucket");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bucket: Bucket) => {
    if (!confirm(`Delete "${bucket.name}"? Documents will be moved to global.`)) return;
    try {
      await deleteBucket(bucket.id);
      if (selectedBucket?.bucket.id === bucket.id) {
        setSelectedBucket(null);
      }
      await loadBuckets();
    } catch {}
  };

  const handleSelect = async (bucket: Bucket) => {
    try {
      const res = await getBucketDocuments(bucket.id);
      setSelectedBucket(res);
    } catch {}
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Buckets</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
            Organize your captures into separate contexts
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="px-4 py-2 bg-lumen-500 hover:bg-lumen-600 text-white rounded-lg font-medium text-sm transition-colors"
        >
          {showCreate ? "Cancel" : "+ New Bucket"}
        </button>
      </div>

      {showCreate && (
        <div className="mb-6 p-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
          <h3 className="font-medium text-sm mb-3">Create New Bucket</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Bucket name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-lumen-500/50"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-lumen-500/50"
            />
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Color</label>
              <div className="flex gap-2">
                {BUCKET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setNewColor(color)}
                    className={`w-6 h-6 rounded-full transition-transform ${
                      newColor === color ? "ring-2 ring-offset-2 ring-zinc-400 scale-110" : ""
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            {error && (
              <p className="text-xs text-red-500">{error}</p>
            )}
            <button
              onClick={handleCreate}
              disabled={loading || !newName.trim()}
              className="px-4 py-2 bg-lumen-500 hover:bg-lumen-600 disabled:bg-zinc-300 text-white rounded-lg font-medium text-sm transition-colors disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create"}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {buckets.map((bucket) => (
          <div
            key={bucket.id}
            onClick={() => handleSelect(bucket)}
            className={`p-4 rounded-lg border cursor-pointer transition-all ${
              selectedBucket?.bucket.id === bucket.id
                ? "border-lumen-500 ring-2 ring-lumen-500/20"
                : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
            } bg-white dark:bg-zinc-900`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: bucket.color }}
                />
                <div>
                  <h3 className="font-medium text-sm">{bucket.name}</h3>
                  {bucket.description && (
                    <p className="text-xs text-zinc-400 mt-0.5">{bucket.description}</p>
                  )}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(bucket);
                }}
                className="text-zinc-400 hover:text-red-500 text-xs transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {buckets.length === 0 && (
          <div className="col-span-2 text-center py-12 text-zinc-400 text-sm">
            No buckets yet. Create one to organize your captures.
          </div>
        )}
      </div>

      {selectedBucket && (
        <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: selectedBucket.bucket.color }}
            />
            <h2 className="font-medium">{selectedBucket.bucket.name}</h2>
            <span className="text-xs text-zinc-400">
              {selectedBucket.documents.length} documents · {selectedBucket.vector_count} chunks
            </span>
          </div>

          {selectedBucket.documents.length === 0 ? (
            <p className="text-sm text-zinc-400 py-4 text-center">
              No documents in this bucket yet. Capture something and assign it here.
            </p>
          ) : (
            <div className="space-y-2">
              {selectedBucket.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800"
                >
                  <div>
                    <p className="text-sm font-medium">{doc.title}</p>
                    <p className="text-xs text-zinc-400">
                      {doc.chunk_count} chunks · {new Date(doc.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
