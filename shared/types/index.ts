// Shared TypeScript types for Lumen

export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'pro' | 'team' | 'enterprise';
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  chain_id?: string;
  title: string;
  content: string;
  source_type: 'text' | 'url' | 'file' | 'chatgpt' | 'claude';
  chunk_count: number;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Chunk {
  id: string;
  document_id: string;
  chunk_index: number;
  text_content: string;
  pinecone_id?: string;
  created_at: string;
}

export interface Node {
  id: string;
  chain_id: string;
  document_id?: string;
  user_id: string;
  raw_summary: string;
  enhanced_summary?: string;
  enhancement_level: 0 | 1 | 2;
  confidence_score: number;
  template_type: string;
  intent?: 'decision' | 'task' | 'reference' | 'idea' | 'warning' | 'question' | 'goal' | 'learning';
  sentiment?: 'positive' | 'negative' | 'neutral';
  urgency?: 'high' | 'medium' | 'low';
  entities: string[];
  people: string[];
  projects: string[];
  created_at: string;
  updated_at: string;
}

export interface Edge {
  id: string;
  source_node_id: string;
  target_node_id: string;
  relationship: string;
  confidence: number;
  weight: number;
  created_at: string;
}

export interface Chain {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  template_type: string;
  status: 'active' | 'archived' | 'deleted';
  node_count: number;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  chain_id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources: any[];
  model_used?: string;
  token_count?: number;
  created_at: string;
}

// API Request/Response types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CaptureRequest {
  content: string;
  title?: string;
  source_type?: Document['source_type'];
  chain_id?: string;
}

export interface CaptureResponse {
  document: Document;
  chunks: Chunk[];
}

export interface ChatRequest {
  message: string;
  chain_id?: string;
}

export interface ChatResponse {
  answer: string;
  sources: { title: string; chunk_id: string; text_preview: string }[];
}

export interface SearchRequest {
  query: string;
  chain_id?: string;
  limit?: number;
}

export interface SearchResponse {
  results: (Node & { score: number })[];
}
