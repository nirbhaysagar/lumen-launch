"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDocuments, deleteDocument } from "@/lib/api";
import type { Document } from "@/types";

export default function DocumentsPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const res = await getDocuments();
      setDocuments(res.documents);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (e: any) {
      alert(e.message);
    }
  };

  const filteredDocuments = documents.filter((doc) =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Documents</h1>
      <p className="text-zinc-500 dark:text-zinc-400 mb-6">
        All your captured content
      </p>

      {!loading && documents.length > 0 && (
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-lumen-500/50 focus:border-lumen-500 transition-colors"
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-zinc-400 text-sm">Loading...</div>
      ) : documents.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-400 text-sm mb-2">No documents yet</p>
          <a href="/capture" className="text-lumen-500 hover:text-lumen-600 text-sm font-medium">
            Capture something first
          </a>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-400 text-sm">
            {searchQuery ? "No documents match your search" : "No documents yet"}
          </p>
          {!searchQuery && (
            <a href="/capture" className="text-lumen-500 hover:text-lumen-600 text-sm font-medium">
              Capture something first
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDocuments.map((doc) => (
            <div
              key={doc.id}
              onClick={() => router.push(`/documents/${doc.id}`)}
              className="group p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm truncate">{doc.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    {doc.chunk_count} chunk{doc.chunk_count !== 1 ? "s" : ""} &middot; {formatDate(doc.created_at)}
                  </p>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                    {doc.content.substring(0, 200)}...
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(doc.id, doc.title);
                  }}
                  className="opacity-0 group-hover:opacity-100 ml-3 p-1.5 text-zinc-400 hover:text-red-500 transition-all"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
