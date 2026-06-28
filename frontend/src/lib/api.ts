import type { CaptureResponse, Document, ChatResponse, ChatMessage, HealthStatus, StreamChunk, Bucket, BucketWithDocuments } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function captureText(text: string, title?: string, bucketId?: string): Promise<CaptureResponse> {
  return apiFetch<CaptureResponse>("/api/capture", {
    method: "POST",
    body: JSON.stringify({ text, title, bucket_id: bucketId }),
  });
}

export async function getDocuments(bucketId?: string): Promise<{ documents: Document[] }> {
  const params = bucketId ? `?bucket_id=${bucketId}` : "";
  return apiFetch(`/api/documents${params}`);
}

export async function getDocument(id: string): Promise<Document> {
  return apiFetch<Document>(`/api/documents/${id}`);
}

export async function deleteDocument(id: string, bucketId?: string): Promise<void> {
  const params = bucketId ? `?bucket_id=${bucketId}` : "";
  await apiFetch(`/api/documents/${id}${params}`, { method: "DELETE" });
}

export async function sendMessage(message: string, bucketId?: string): Promise<ChatResponse> {
  return apiFetch<ChatResponse>("/api/chat", {
    method: "POST",
    body: JSON.stringify({ message, bucket_id: bucketId }),
  });
}

export async function getChatHistory(bucketId?: string): Promise<{ messages: ChatMessage[] }> {
  const params = bucketId ? `?bucket_id=${bucketId}` : "";
  return apiFetch(`/api/chat/history${params}`);
}

export async function getHealth(): Promise<HealthStatus> {
  return apiFetch("/api/health");
}

export async function sendMessageStream(
  message: string,
  onChunk: (chunk: StreamChunk) => void,
  bucketId?: string,
): Promise<void> {
  const res = await fetch(`${API_URL}/api/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, bucket_id: bucketId }),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const reader = res.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.trim()) {
        try {
          const chunk = JSON.parse(line);
          onChunk(chunk);
        } catch {}
      }
    }
  }
}

export async function getBuckets(): Promise<Bucket[]> {
  return apiFetch("/api/buckets");
}

export async function createBucket(name: string, description?: string, color?: string): Promise<Bucket> {
  return apiFetch<Bucket>("/api/buckets", {
    method: "POST",
    body: JSON.stringify({ name, description, color }),
  });
}

export async function getBucket(id: string): Promise<Bucket> {
  return apiFetch<Bucket>(`/api/buckets/${id}`);
}

export async function updateBucket(id: string, name: string, description?: string, color?: string): Promise<Bucket> {
  return apiFetch<Bucket>(`/api/buckets/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name, description, color }),
  });
}

export async function deleteBucket(id: string): Promise<void> {
  await apiFetch(`/api/buckets/${id}`, { method: "DELETE" });
}

export async function getBucketDocuments(id: string): Promise<BucketWithDocuments> {
  return apiFetch(`/api/buckets/${id}/documents`);
}
