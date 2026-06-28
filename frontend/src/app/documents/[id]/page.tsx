"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getDocument, deleteDocument } from "@/lib/api";
import type { Document } from "@/types";

export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDocument = async () => {
      try {
        const data = await getDocument(params.id as string);
        setDoc(data);
      } catch (e: any) {
        setError(e.message || "Failed to load document");
      } finally {
        setLoading(false);
      }
    };
    loadDocument();
  }, [params.id]);

  const handleDelete = async () => {
    if (!doc || !confirm(`Delete "${doc.title}"?`)) return;
    try {
      await deleteDocument(doc.id);
      router.push("/documents");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center py-12 text-zinc-400 text-sm">Loading...</div>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center py-12">
          <p className="text-zinc-400 text-sm mb-2">{error || "Document not found"}</p>
          <a href="/documents" className="text-lumen-500 hover:text-lumen-600 text-sm font-medium">
            Back to documents
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => router.push("/documents")}
        className="text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 mb-4 inline-flex items-center gap-1"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to documents
      </button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{doc.title}</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
            {doc.chunk_count} chunk{doc.chunk_count !== 1 ? "s" : ""} &middot; {formatDate(doc.created_at)}
          </p>
        </div>
        <button
          onClick={handleDelete}
          className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
          title="Delete document"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800">
          <h2 className="text-xs uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-medium mb-3">
            Full Content
          </h2>
          <div className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
            {doc.content}
          </div>
        </div>

        <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800">
          <h2 className="text-xs uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-medium mb-3">
            Chunks ({doc.chunk_count})
          </h2>
          <div className="space-y-2">
            {Array.from({ length: doc.chunk_count }, (_, i) => {
              const chunkSize = 1000;
              const chunk = doc.content.substring(i * chunkSize, (i + 1) * chunkSize);
              return (
                <div key={i} className="p-3 rounded bg-zinc-50 dark:bg-zinc-900 text-xs">
                  <span className="text-zinc-400 dark:text-zinc-500 font-medium">Chunk {i + 1}</span>
                  <p className="mt-1 text-zinc-600 dark:text-zinc-400 line-clamp-3">{chunk}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
