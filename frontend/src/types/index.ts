export interface ChunkInfo {
  chunk_index: number;
  text_preview: string;
  char_count: number;
}

export interface CaptureResponse {
  document_id: string;
  title: string;
  bucket_id?: string;
  chunk_count: number;
  chunks: ChunkInfo[];
}

export interface Document {
  id: string;
  title: string;
  content: string;
  bucket_id?: string;
  chunk_count: number;
  created_at: string;
  updated_at: string;
}

export interface Bucket {
  id: string;
  name: string;
  description?: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface BucketWithDocuments {
  bucket: Bucket;
  documents: Document[];
  vector_count: number;
}

export interface SourceReference {
  document_id: string;
  document_title: string;
  chunk_index: number;
  text_preview: string;
  score: number;
}

export interface ChatResponse {
  answer: string;
  sources: SourceReference[];
  model: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceReference[];
  bucket_id?: string;
  created_at: string;
}

export interface HealthStatus {
  status: string;
  version: string;
  embedding_model: string;
  llm_model: string;
  document_count: number;
  chunk_count: number;
  bucket_count: number;
}

export interface StreamChunk {
  type: "content" | "sources" | "done";
  content?: string;
  sources?: SourceReference[];
}
