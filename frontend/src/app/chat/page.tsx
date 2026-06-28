"use client";

import { useState, useRef, useEffect } from "react";
import { sendMessageStream, getChatHistory, getBuckets } from "@/lib/api";
import type { SourceReference, StreamChunk, ChatMessage, Bucket } from "@/types";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: SourceReference[];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [selectedBucketId, setSelectedBucketId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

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
    const loadHistory = async () => {
      try {
        const res = await getChatHistory(selectedBucketId || undefined);
        const loaded: Message[] = res.messages.map((m: ChatMessage) => ({
          role: m.role,
          content: m.content,
          sources: m.sources,
        }));
        setMessages(loaded);
      } catch {}
    };
    loadHistory();
  }, [selectedBucketId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setLoading(true);

    const assistantMsg: Message = { role: "assistant", content: "", sources: [] };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      await sendMessageStream(
        msg,
        (chunk: StreamChunk) => {
          if (chunk.type === "sources") {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                sources: chunk.sources || [],
              };
              return updated;
            });
          } else if (chunk.type === "content" && chunk.content) {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                content: updated[updated.length - 1].content + chunk.content,
              };
              return updated;
            });
          }
        },
        selectedBucketId || undefined,
      );
    } catch (e: any) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: `Error: ${e.message}`,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async (messageIndex: number) => {
    if (loading) return;

    const lastUserMsg = messages.slice(0, messageIndex).reverse().find((m) => m.role === "user");
    if (!lastUserMsg) return;

    setMessages((prev) => prev.slice(0, messageIndex + 1));
    setLoading(true);

    const assistantMsg: Message = { role: "assistant", content: "", sources: [] };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      await sendMessageStream(
        lastUserMsg.content,
        (chunk: StreamChunk) => {
          if (chunk.type === "sources") {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                sources: chunk.sources || [],
              };
              return updated;
            });
          } else if (chunk.type === "content" && chunk.content) {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                content: updated[updated.length - 1].content + chunk.content,
              };
              return updated;
            });
          }
        },
        selectedBucketId || undefined,
      );
    } catch (e: any) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: `Error: ${e.message}`,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const getLowConfidenceWarning = (sources?: SourceReference[]): string | null => {
    if (!sources || sources.length === 0) return null;
    const avgScore = sources.reduce((sum, s) => sum + s.score, 0) / sources.length;
    if (avgScore < 0.5) return "Low confidence — answer may not be accurate based on available content.";
    if (avgScore < 0.65) return "Moderate confidence — some information may be limited.";
    return null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const selectedBucket = buckets.find((b) => b.id === selectedBucketId);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Chat</h1>

        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400">Context:</span>
          <select
            value={selectedBucketId || ""}
            onChange={(e) => setSelectedBucketId(e.target.value || null)}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-lumen-500/50 focus:border-lumen-500 transition-colors"
          >
            <option value="">All Content</option>
            {buckets.map((bucket) => (
              <option key={bucket.id} value={bucket.id}>
                {bucket.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedBucket && (
        <div className="mb-3 px-3 py-2 rounded-lg bg-lumen-500/10 border border-lumen-500/20">
          <p className="text-xs text-lumen-600 dark:text-lumen-400">
            Chatting in: <span className="font-medium">{selectedBucket.name}</span>
            {selectedBucket.description && (
              <span className="text-zinc-400 ml-2">— {selectedBucket.description}</span>
            )}
          </p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 mb-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-zinc-400 text-sm">
            {selectedBucket
              ? `Ask anything about "${selectedBucket.name}"`
              : "Ask anything about your captured content"}
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                msg.role === "user"
                  ? "bg-lumen-500 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
              }`}
            >
              <div className="text-sm whitespace-pre-wrap">{msg.content || (loading && i === messages.length - 1 ? "Thinking..." : "")}</div>

              {msg.role === "assistant" && msg.content && !loading && i === messages.length - 1 && (
                <button
                  onClick={() => handleRegenerate(i)}
                  className="mt-2 text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                >
                  Regenerate
                </button>
              )}

              {msg.role === "assistant" && getLowConfidenceWarning(msg.sources) && (
                <div className="mt-2 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded px-2 py-1">
                  {getLowConfidenceWarning(msg.sources)}
                </div>
              )}

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-700 space-y-1">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-medium">Sources</p>
                  {msg.sources.map((src, j) => (
                    <div key={j} className="text-xs bg-white/50 dark:bg-zinc-900/50 rounded px-2 py-1 text-zinc-600 dark:text-zinc-400">
                      {src.document_title} (chunk {src.chunk_index + 1}) — {Math.round(src.score * 100)}% match
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex gap-2">
        <textarea
          ref={inputRef}
          placeholder={selectedBucket ? `Ask about ${selectedBucket.name}...` : "Ask about your captured content..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          className="flex-1 px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-lumen-500/50 focus:border-lumen-500 transition-colors"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 bg-lumen-500 hover:bg-lumen-600 disabled:bg-zinc-300 dark:disabled:bg-zinc-700 text-white rounded-lg font-medium text-sm transition-colors disabled:cursor-not-allowed"
        >
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}
