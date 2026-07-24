# MEMORY ENGINE — STANDALONE PRODUCT SPECIFICATION
## The Context Layer AI Platforms Should Have Built
### Version 1.0 | 2026

---

# 1. WHAT IS THE MEMORY ENGINE

## One-Liner

**A standalone API that gives any AI application persistent, searchable, connected context — with push notifications, deduplication, staleness awareness, and cross-chain discovery.**

## The Problem It Solves

Every AI application today is **stateless**. When you close a chat, the intelligence dies. The Memory Engine fixes this by providing:

- **Capture** — Store any content (text, audio, video, documents) with automatic deduplication
- **Push** — Notify consumers when processing completes via webhooks or SSE, no polling required
- **Search** — Find similar content semantically with freshness-aware ranking
- **Connect** — Build knowledge graphs automatically, with cross-chain semantic suggestions
- **Organize** — Detect stale or contradicted knowledge before it pollutes results
- **Retrieve** — Feed relevant context back into AI sessions
- **Import** — Bulk migrate existing knowledge from Notion, Obsidian, or any external source
- **Scale** — Handle millions of documents per user with quota enforcement and scoped API keys

## Who Uses It


| Consumer | How They Use It |
|----------|-----------------|
| **Lumen Web App** | Frontend for humans |
| **Lumen Chrome Extension** | Capture from AI tools |
| **Slack Bot** | "What did we decide about X?" |
| **Notion Integration** | Sync knowledge in/out |
| **Custom AI Agents** | Agents read/write memory |
| **Mobile App** | Capture on the go |
| **API-only products** | Other devs build on top |

## Core Principle

```
The engine has NO UI.
The engine has ONLY APIs.
Any app can plug in.
Reliable, observable, push-capable.
```

---

# 2. ENGINE ARCHITECTURE

## High-Level View

```
┌─────────────────────────────────────────────────────────┐
│                    CONSUMERS                              │
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │  Lumen   │ │  Slack   │ │  Notion  │ │  Custom  │  │
│  │  Web App │ │  Bot     │ │  Sync    │ │  Agents  │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘  │
│       │            │            │            │          │
└───────┼────────────┼────────────┼────────────┼──────────┘
        │            │            │            │
        ▼            ▼            ▼            ▼
┌─────────────────────────────────────────────────────────┐
│                    MEMORY ENGINE                          │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │                  API GATEWAY                       │  │
│  │          Rate Limiting · Auth · Routing            │  │
│  └──────────────────────┬───────────────────────────┘  │
│                         │                               │
│  ┌──────────────────────▼───────────────────────────┐  │
│  │               ORCHESTRATION LAYER                 │  │
│  │                    NestJS                          │  │
│  │                                                    │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐   │  │
│  │  │ Capture│ │ Search │ │ Graph  │ │ Chain  │   │  │
│  │  │ Module │ │ Module │ │ Module │ │ Module │   │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘   │  │
│  └──────────────────────┬───────────────────────────┘  │
│                         │                               │
│  ┌──────────────────────▼───────────────────────────┐  │
│  │                 AI/ML LAYER                       │  │
│  │              Python FastAPI                       │  │
│  │                                                    │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐         │  │
│  │  │ Embedder │ │Summarizer│ │ Extractor│         │  │
│  │  └──────────┘ └──────────┘ └──────────┘         │  │
│  └──────────────────────┬───────────────────────────┘  │
│                         │                               │
│  ┌──────────────────────▼───────────────────────────┐  │
│  │              PERFORMANCE LAYER                    │  │
│  │              Rust gRPC Service                    │  │
│  │                                                    │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐         │  │
│  │  │ Chunker  │ │Traverser │ │  Vector  │         │  │
│  │  └──────────┘ └──────────┘ └──────────┘         │  │
│  └──────────────────────┬───────────────────────────┘  │
│                         │                               │
│  ┌──────────────────────▼───────────────────────────┐  │
│  │                  DATA LAYER                       │  │
│  │                                                    │  │
│  │  ┌──────────────┐ ┌──────────┐ ┌──────────┐     │  │
│  │  │ PostgreSQL   │ │  Redis   │ │  S3/R2   │     │  │
│  │  │ + pgvector   │ │          │ │          │     │  │
│  │  └──────────────┘ └──────────┘ └──────────┘     │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Layer Responsibilities

| Layer | Technology | Responsibility |
|-------|------------|----------------|
| **API Gateway** | Nginx/Cloudflare | Rate limiting, SSL, load balancing |
| **Orchestration** | NestJS (TypeScript) | Auth, CRUD, routing, real-time events |
| **AI/ML** | FastAPI (Python) | Embeddings, summarization, entity extraction |
| **Performance** | Rust (gRPC) | Chunking, graph traversal, vector search |
| **Data** | PostgreSQL + pgvector, Redis, S3 | Persistent storage, caching, file storage |

---

# 3. API ENDPOINTS

## Authentication

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/v1/auth/register` | Create account | `{email, password, name}` | `{user, token}` |
| POST | `/v1/auth/login` | Login | `{email, password}` | `{user, token}` |
| POST | `/v1/auth/refresh` | Refresh token | `{refresh_token}` | `{token}` |
| GET | `/v1/auth/me` | Get current user | - | `{user}` |

## Chains (Workspaces)

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| GET | `/v1/chains` | List chains | `?status=active&page=1` | `{chains[], total}` |
| POST | `/v1/chains` | Create chain | `{name, template_type, description}` | `{chain}` |
| GET | `/v1/chains/:id` | Get chain | - | `{chain, stats}` |
| PATCH | `/v1/chains/:id` | Update chain | `{name, description}` | `{chain}` |
| DELETE | `/v1/chains/:id` | Delete chain | - | `{success}` |
| POST | `/v1/chains/:id/archive` | Archive chain | - | `{chain}` |
| GET | `/v1/chains/:id/stats` | Chain statistics | - | `{node_count, edge_count, ...}` |

## Capture (Ingest Content)

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/v1/capture` | Capture text | `{content, chain_id, source, metadata}` | `{capture_id, status}` |
| POST | `/v1/capture/url` | Capture from URL | `{url, chain_id}` | `{capture_id, status}` |
| POST | `/v1/capture/file` | Capture from file | `multipart/form-data` | `{capture_id, status}` |
| POST | `/v1/capture/audio` | Capture audio | `multipart/form-data` | `{capture_id, status}` |
| POST | `/v1/capture/batch` | Batch capture | `{items: [{content, chain_id}]}` | `{captures[]}` |
| GET | `/v1/capture/:id/status` | Check status | - | `{status, progress, error}` |

> **Idempotency**: All capture endpoints accept `Idempotency-Key` header. If the same key is sent again, the engine returns the original result instead of re-processing. Prevents duplicate captures on retried requests.

## Documents

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| GET | `/v1/documents` | List documents | `?chain_id=&page=1` | `{documents[], total}` |
| POST | `/v1/documents` | Create document | `{title, content, chain_id}` | `{document}` |
| GET | `/v1/documents/:id` | Get document | - | `{document, chunks[]}` |
| PATCH | `/v1/documents/:id` | Update document | `{title, content}` | `{document}` |
| DELETE | `/v1/documents/:id` | Delete document | - | `{success}` |

## Nodes (Knowledge Units)

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| GET | `/v1/nodes` | List nodes | `?chain_id=&intent=&level=` | `{nodes[], total}` |
| POST | `/v1/nodes` | Create node | `{content, chain_id, template_type}` | `{node}` |
| GET | `/v1/nodes/:id` | Get node | - | `{node, edges[]}` |
| PATCH | `/v1/nodes/:id` | Update node | `{enhanced_summary, enhancement_level}` | `{node}` |
| DELETE | `/v1/nodes/:id` | Delete node | - | `{success}` |
| POST | `/v1/nodes/:id/merge` | Merge nodes | `{target_node_id}` | `{node}` |
| GET | `/v1/nodes/:id/connections` | Get connections | `?depth=2` | `{connections[]}` |

## Search

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/v1/search` | Semantic search | `{query, chain_id, top_k, filters}` | `{results[]}` |
| POST | `/v1/search/hybrid` | Hybrid search | `{query, chain_id, top_k}` | `{results[]}` |
| POST | `/v1/search/graph` | Graph traversal | `{query, chain_id, depth}` | `{results[]}` |
| GET | `/v1/search/suggestions` | Suggestions | `?partial=` | `{suggestions[]}` |

## Graph

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| GET | `/v1/graph` | Get full graph | `?chain_id=&filters=` | `{nodes[], edges[]}` |
| GET | `/v1/graph/subgraph/:chainId` | Chain subgraph | - | `{nodes[], edges[]}` |
| POST | `/v1/graph/edge` | Create edge | `{source_id, target_id, relationship}` | `{edge}` |
| DELETE | `/v1/graph/edge/:id` | Delete edge | - | `{success}` |
| GET | `/v1/graph/path` | Find path | `?from=&to=&max_depth=` | `{path[]}` |
| GET | `/v1/graph/entities` | List entities | `?type=&chain_id=` | `{entities[]}` |
| GET | `/v1/graph/entities/:id` | Entity profile | - | `{entity, mentions[], connections[]}` |

## Chat (RAG)

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/v1/chat` | Send message | `{message, chain_id}` | `{response, sources[]}` |
| POST | `/v1/chat/stream` | Streaming chat | `{message, chain_id}` | SSE stream |
| GET | `/v1/chat/history` | Chat history | `?chain_id=&limit=` | `{messages[]}` |
| POST | `/v1/chat/followup` | Follow-up questions | `{chain_id}` | `{questions[]}` |
| POST | `/v1/chat/inject` | Get context for AI | `{query, token_budget, chain_id}` | `{context}` |
| DELETE | `/v1/chat/history` | Clear history | `?chain_id=` | `{success}` |

## Templates

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| GET | `/v1/templates` | List templates | `?category=&public=` | `{templates[]}` |
| POST | `/v1/templates` | Create template | `{name, fields, category}` | `{template}` |
| GET | `/v1/templates/:id` | Get template | - | `{template}` |
| PATCH | `/v1/templates/:id` | Update template | `{name, fields}` | `{template}` |
| DELETE | `/v1/templates/:id` | Delete template | - | `{success}` |
| POST | `/v1/templates/:id/use` | Use template | `{chain_id, content}` | `{node}` |

## Export

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/v1/export/markdown` | Export as MD | `{chain_id, node_ids[]}` | `{file_url}` |
| POST | `/v1/export/pdf` | Export as PDF | `{chain_id, node_ids[]}` | `{file_url}` |
| POST | `/v1/export/json` | Export as JSON | `{chain_id, node_ids[]}` | `{data}` |
| POST | `/v1/export/csv` | Export as CSV | `{chain_id, node_ids[]}` | `{file_url}` |

## Webhooks

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/v1/webhooks` | Create webhook | `{url, events[]}` | `{webhook}` |
| GET | `/v1/webhooks` | List webhooks | - | `{webhooks[]}` |
| DELETE | `/v1/webhooks/:id` | Delete webhook | - | `{success}` |

**Webhook Event Types:** `capture.completed`, `capture.failed`, `node.created`, `node.updated`, `staleness.detected`, `cross_chain.suggestion`, `quota.warning`

## Import (Bulk Migration)

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/v1/import/notion` | Import Notion export | `multipart/form-data` | `{import_id, status}` |
| POST | `/v1/import/obsidian` | Import Obsidian vault | `multipart/form-data` | `{import_id, status}` |
| POST | `/v1/import/markdown` | Import markdown files | `multipart/form-data` | `{import_id, status}` |
| POST | `/v1/import/json` | Import JSON export | `multipart/form-data` | `{import_id, status}` |
| GET | `/v1/import/:id/status` | Check import status | - | `{status, progress, stats}` |

## Push & Events (Server-Sent Events)

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| GET | `/v1/events` | Subscribe to events | `?types=capture,node,staleness` | SSE stream |

> Consumers open a persistent SSE connection to receive real-time events without polling. SSE is lighter than WebSockets for one-directional push. Supported event types: `capture.completed`, `capture.failed`, `node.created`, `staleness.detected`, `cross_chain.suggestion`, `quota.warning`.

---

# 4. API RELIABILITY PATTERNS

## Idempotency Keys

All mutating endpoints (`POST`, `PATCH`, `DELETE`) accept an optional `Idempotency-Key` header. This guarantees **at-most-once processing** — safe to retry without creating duplicates.

```
Consumer                                Engine
   │                                      │
   │  POST /v1/capture                    │
   │  Idempotency-Key: abc-123            │
   │  {"content": "..."}                  │
   │─────────────────────────────────────→│
   │                                      │ Process and store
   │                                      │ Key → result cached (24h)
   │  ←── 200 {"capture_id": "xyz"}       │
   │                                      │
   │  [Connection drops, retry]           │
   │                                      │
   │  POST /v1/capture                    │
   │  Idempotency-Key: abc-123  ← same   │
   │  {"content": "..."}                  │
   │─────────────────────────────────────→│
   │                                      │ Key found in cache
   │                                      │ Returns original result
   │  ←── 200 {"capture_id": "xyz"}       │  (no duplicate created)
```

- Keys expire after 24 hours (stored in Redis)
- Each key is scoped to the (user, endpoint) pair
- Response includes `Idempotency-Key: true` header when the result was served from cache

## Content Fingerprinting & Deduplication

Every capture generates a **content hash** (SHA-256) of the normalized content. Before processing, the engine checks if an identical capture already exists for the same user in the same chain.

| Detection | Action |
|-----------|--------|
| **Exact match** (same hash) | Return existing capture ID — skip processing entirely |
| **Near match** (>95% similarity) | Flag as potential duplicate, add `dedup_warning` to response |
| **No match** | Process normally |

This prevents accidental re-captures of the same conversation from accumulating duplicate nodes in the knowledge graph.

## Content Size Limits

| Content Type | Max Size | Timeout |
|-------------|----------|---------|
| Raw text (`/v1/capture`) | 100,000 characters | 10s |
| PDF files | 50 MB | 60s |
| Audio files | 100 MB | 120s |
| Video files | 500 MB | 180s |
| Batch capture | 100 items, 1MB total | 30s |
| Bulk import | 500 MB | 600s |

Exceeding limits returns `413 Payload Too Large` with a clear error message specifying the limit.

> **Note for consumers**: Large files are processed asynchronously. The initial response is a `capture_id` with status `"pending"`. Consumers subscribe to SSE events or use `GET /v1/capture/:id/status` instead of blocking on the POST request.

---

# 5. DATABASE SCHEMA

## Entity Relationship Diagram

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    users     │     │    chains    │     │   documents  │
│──────────────│     │──────────────│     │──────────────│
│ id (PK)      │◄────│ user_id (FK) │◄────│ chain_id (FK)│
│ email        │     │ id (PK)      │     │ id (PK)      │
│ name         │     │ name         │     │ title        │
│ password_hash│     │ template_type│     │ content      │
│ plan         │     │ status       │     │ source_type  │
│ api_key      │     │ node_count   │     │ source_url   │
│ settings     │     │ created_at   │     │ chunk_count  │
│ created_at   │     │ updated_at   │     │ metadata     │
└──────────────┘     └──────┬───────┘     │ created_at   │
                            │             └──────────────┘
                            │
                            ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    nodes     │     │    edges     │     │   captures   │
│──────────────│     │──────────────│     │──────────────│
│ id (PK)      │◄────│ source_node  │     │ id (PK)      │
│ chain_id(FK) │     │ target_node  │────►│ user_id (FK) │
│ document_id  │     │ relationship │     │ chain_id(FK) │
│ user_id(FK)  │     │ confidence   │     │ raw_content  │
│ raw_summary  │     │ weight       │     │ status       │
│ enhanced_sum │     │ metadata     │     │ metadata     │
│ level        │     │ created_at   │     │ created_at   │
│ confidence   │     └──────────────┘     └──────────────┘
│ intent       │
│ sentiment    │     ┌──────────────┐     ┌──────────────┐
│ entities[]   │     │   templates  │     │   actions    │
│ vector       │     │──────────────│     │──────────────│
│ created_at   │     │ id (PK)      │     │ id (PK)      │
└──────────────┘     │ user_id(FK)  │     │ user_id(FK)  │
                     │ name         │     │ action_type  │
                     │ fields       │     │ entity_type  │
                     │ category     │     │ entity_id    │
                     │ is_public    │     │ details      │
                     │ usage_count  │     │ created_at   │
                     └──────────────┘     └──────────────┘
```

## Full SQL Schema

```sql
-- =============================================
-- EXTENSIONS
-- =============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- Required for gen_random_bytes()

-- =============================================
-- USERS
-- =============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'team', 'enterprise')),
    api_key TEXT UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
    api_key_scopes TEXT[] DEFAULT '{read,write,capture,export}',  -- Scoped permissions
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_api_key ON users(api_key);

-- =============================================
-- CHAINS (Isolated Workspaces)
-- =============================================
CREATE TABLE chains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    template_type TEXT DEFAULT 'general' CHECK (template_type IN (
        'general', 'research', 'coding', 'planning', 
        'client_work', 'meeting', 'learning', 'journal'
    )),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
    metadata JSONB DEFAULT '{}',
    node_count INTEGER DEFAULT 0,
    edge_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_chains_user_id ON chains(user_id);
CREATE INDEX idx_chains_status ON chains(status);
CREATE INDEX idx_chains_template ON chains(template_type);

-- =============================================
-- DOCUMENTS (Source Material)
-- =============================================
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    chain_id UUID REFERENCES chains(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    content TEXT,
    source_type TEXT CHECK (source_type IN (
        'text', 'url', 'file', 'audio', 'video', 
        'chatgpt', 'claude', 'cursor', 'perplexity',
        'slack', 'email', 'notion', 'github'
    )),
    source_url TEXT,
    file_path TEXT,
    chunk_count INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_chain_id ON documents(chain_id);
CREATE INDEX idx_documents_source ON documents(source_type);

-- =============================================
-- NODES (Knowledge Units)
-- =============================================
CREATE TABLE nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chain_id UUID REFERENCES chains(id) ON DELETE CASCADE,
    document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Dual content version
    raw_summary TEXT NOT NULL,
    enhanced_summary TEXT,
    
    -- Quality tracking
    enhancement_level INTEGER DEFAULT 0 CHECK (enhancement_level IN (0, 1, 2)),
    confidence_score FLOAT DEFAULT 0.0,
    confidence_scores JSONB DEFAULT '{}',
    flagged_fields TEXT[] DEFAULT '{}',
    
    -- Classification
    template_type TEXT DEFAULT 'general',
    intent TEXT CHECK (intent IN (
        'decision', 'task', 'reference', 'idea', 
        'warning', 'question', 'goal', 'learning'
    )),
    sentiment TEXT CHECK (sentiment IN ('positive', 'negative', 'neutral')),
    urgency TEXT CHECK (urgency IN ('high', 'medium', 'low')),
    
    -- Entities
    entities TEXT[] DEFAULT '{}',
    people TEXT[] DEFAULT '{}',
    projects TEXT[] DEFAULT '{}',
    deadlines TEXT[] DEFAULT '{}',
    
    -- Embedding (pgvector)
    vector vector(1536),
    embedding_model TEXT DEFAULT 'text-embedding-3-small',
    embedding_dimensions INTEGER DEFAULT 1536,
    
    -- Staleness tracking
    last_accessed_at TIMESTAMP,
    staleness_score FLOAT DEFAULT 0.0,
    staleness_checked_at TIMESTAMP,
    stale_since TIMESTAMP,
    stale_reason TEXT,
    is_stale BOOLEAN DEFAULT false,
    
    -- Metadata
    source_url TEXT,
    token_count INTEGER,
    metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_nodes_chain_id ON nodes(chain_id);
CREATE INDEX idx_nodes_user_id ON nodes(user_id);
CREATE INDEX idx_nodes_document_id ON nodes(document_id);
CREATE INDEX idx_nodes_intent ON nodes(intent);
CREATE INDEX idx_nodes_level ON nodes(enhancement_level);
CREATE INDEX idx_nodes_sentiment ON nodes(sentiment);
CREATE INDEX idx_nodes_entities ON nodes USING GIN(entities);
CREATE INDEX idx_nodes_vector ON nodes USING ivfflat (vector vector_cosine_ops) WITH (lists = 100);

-- =============================================
-- EDGES (Relationships)
-- =============================================
CREATE TABLE edges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_node_id UUID REFERENCES nodes(id) ON DELETE CASCADE,
    target_node_id UUID REFERENCES nodes(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL CHECK (relationship IN (
        'related_to', 'contradicts', 'supports', 'precedes', 
        'follows', 'depends_on', 'part_of', 'mentions'
    )),
    confidence FLOAT DEFAULT 0.0,
    weight FLOAT DEFAULT 1.0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_edges_source ON edges(source_node_id);
CREATE INDEX idx_edges_target ON edges(target_node_id);
CREATE INDEX idx_edges_relationship ON edges(relationship);

-- =============================================
-- CHAT MESSAGES (Conversation History)
-- =============================================
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    chain_id UUID REFERENCES chains(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    sources JSONB DEFAULT '[]',
    model_used TEXT,
    token_count INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_chat_user_id ON chat_messages(user_id);
CREATE INDEX idx_chat_chain_id ON chat_messages(chain_id);

-- =============================================
-- CAPTURES (Raw Ingested Content)
-- =============================================
CREATE TABLE captures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    chain_id UUID REFERENCES chains(id) ON DELETE SET NULL,
    document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
    
    raw_content TEXT NOT NULL,
    content_hash TEXT,                      -- SHA-256 for deduplication
    processed_content TEXT,
    content_type TEXT CHECK (content_type IN (
        'text', 'url', 'file', 'audio', 'video', 
        'screenshot', 'voice_memo'
    )),
    source_platform TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN (
        'pending', 'processing', 'completed', 'failed'
    )),
    error_message TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP
);

CREATE INDEX idx_captures_user_id ON captures(user_id);
CREATE INDEX idx_captures_status ON captures(status);

-- =============================================
-- TEMPLATES
-- =============================================
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    fields JSONB NOT NULL,
    extraction_prompt TEXT,
    is_public BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    rating FLOAT DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_templates_category ON templates(category);
CREATE INDEX idx_templates_public ON templates(is_public);

-- =============================================
-- ACTIONS (Audit Trail)
-- =============================================
CREATE TABLE actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action_type TEXT NOT NULL,
    entity_type TEXT,
    entity_id UUID,
    details JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_actions_user_id ON actions(user_id);
CREATE INDEX idx_actions_type ON actions(action_type);
CREATE INDEX idx_actions_created ON actions(created_at);

-- =============================================
-- QUOTA TRACKING
-- =============================================
CREATE TABLE quota_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    quota_type TEXT NOT NULL CHECK (quota_type IN ('chains', 'nodes', 'captures', 'api_calls', 'storage_bytes')),
    current_usage INTEGER DEFAULT 0,
    soft_limit INTEGER NOT NULL,
    hard_limit INTEGER NOT NULL,
    period TEXT DEFAULT 'monthly' CHECK (period IN ('daily', 'monthly', 'total')),
    last_reset_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_quota_user_id ON quota_tracking(user_id);
CREATE INDEX idx_quota_type ON quota_tracking(quota_type);

-- =============================================
-- CROSS-CHAIN SUGGESTIONS
-- =============================================
CREATE TABLE cross_chain_suggestions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    source_node_id UUID REFERENCES nodes(id) ON DELETE CASCADE,
    target_chain_id UUID REFERENCES chains(id) ON DELETE CASCADE,
    suggested_relationship TEXT,
    semantic_similarity FLOAT DEFAULT 0.0,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'dismissed')),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_cross_chain_user ON cross_chain_suggestions(user_id);
CREATE INDEX idx_cross_chain_status ON cross_chain_suggestions(status);

-- =============================================
-- EXTRACTION FEEDBACK (Template Improvement)
-- =============================================
CREATE TABLE extraction_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID REFERENCES templates(id) ON DELETE CASCADE,
    node_id UUID REFERENCES nodes(id) ON DELETE CASCADE,
    field_name TEXT NOT NULL,
    original_value TEXT,
    corrected_value TEXT,
    correction_type TEXT CHECK (correction_type IN ('edit', 'rewrite', 'delete', 'add')),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_feedback_template ON extraction_feedback(template_id);
CREATE INDEX idx_feedback_field ON extraction_feedback(field_name);

-- =============================================
-- IDEMPOTENCY KEYS
-- =============================================
CREATE TABLE idempotency_keys (
    key_hash TEXT PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    response_body JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP DEFAULT (NOW() + INTERVAL '24 hours')
);

CREATE INDEX idx_idempotency_expires ON idempotency_keys(expires_at);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE chains ENABLE ROW LEVEL SECURITY;
ALTER TABLE nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE captures ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_isolation ON chains
    USING (user_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY user_isolation ON nodes
    USING (user_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY user_isolation ON documents
    USING (user_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY user_isolation ON chat_messages
    USING (user_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY user_isolation ON captures
    USING (user_id = current_setting('app.current_user_id')::UUID);
```

---

# 5. INTERNAL PIPELINE

## Capture Pipeline

```
Input: Raw content (text, URL, file, audio)
         │
         ▼
┌─────────────────────────────┐
│ 1. VALIDATE                 │
│    - Check content type     │
│    - Validate metadata      │
│    - Rate limit check       │
│    - Size limit check       │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 2. DEDUPLICATE              │
│    - Generate content hash  │
│    - Check for exact match  │
│    - Check for near match   │
│    - Return existing if dup │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 3. EXTRACT                  │
│    - URL: fetch + parse     │
│    - File: extract text     │
│    - Audio: transcribe      │
│    - Text: clean + normalize│
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 4. CHUNK                    │
│    - Token-aware splitting  │
│    - Semantic boundaries    │
│    - Metadata preservation  │
│    - Overlap for context    │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 5. EMBED                    │
│    - Generate vectors       │
│    - Batch processing       │
│    - Store in pgvector      │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 6. EXTRACT ENTITIES         │
│    - Named entities         │
│    - Relationships          │
│    - Intent classification  │
│    - Sentiment analysis     │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 7. SUMMARIZE                │
│    - Match template         │
│    - Structured extraction  │
│    - Quality scoring        │
│    - Flag if low confidence │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 8. STORE & NOTIFY           │
│    - Create document        │
│    - Create nodes           │
│    - Create edges           │
│    - Update chain stats     │
│    - Log action             │
│    - Emit SSE event         │
│    - Fire webhooks          │
└────────────┬────────────────┘
             │
             ▼
Output: { document_id, node_ids[], quality_scores[] }

> After STORE, the engine emits `capture.completed` via SSE and fires configured webhooks. Consumers do not need to poll `GET /v1/capture/:id/status`. Deduplication prevents duplicate nodes — re-capturing identical content returns the original result.
```

## Search Pipeline

```
Input: { query, chain_id, top_k, filters }
         │
         ▼
┌─────────────────────────────┐
│ 1. UNDERSTAND QUERY         │
│    - Classify intent        │
│    - Extract entities       │
│    - Parse temporal refs    │
│    - Expand synonyms        │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 2. MULTI-MODE RETRIEVAL     │
│                            │
│  ┌──────────┐ ┌──────────┐ │
│  │ Semantic │ │ Keyword  │ │
│  │ (vector) │ │ (BM25)   │ │
│  └────┬─────┘ └────┬─────┘ │
│       │            │        │
│  ┌────▼─────┐ ┌────▼─────┐ │
│  │  Graph   │ │ Temporal │ │
│  │ (traverse│ │ (filter) │ │
│  └────┬─────┘ └────┬─────┘ │
│       │            │        │
│       └─────┬──────┘        │
│             ▼               │
│    ┌────────────────┐       │
│    │ MERGE RESULTS  │       │
│    │ (RRF ranking)  │       │
│    └────────┬───────┘       │
└─────────────┼───────────────┘
              │
              ▼
┌─────────────────────────────┐
│ 3. RERANK                   │
│    - Enhancement level boost│
│    - Confidence scoring     │
│    - Freshness weighting    │
│    - Entity relevance       │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 4. ASSEMBLE RESPONSE        │
│    - Top-k results          │
│    - Source attribution     │
│    - Confidence scores      │
│    - Related nodes          │
└────────────┬────────────────┘
             │
             ▼
Output: { results[], total, query_understanding }
```

## Chat Pipeline (RAG)

```
Input: { message, chain_id }
         │
         ▼
┌─────────────────────────────┐
│ 1. RETRIEVE CONTEXT         │
│    - Embed query            │
│    - Vector search          │
│    - Graph traversal        │
│    - Assemble top-k nodes   │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 2. BUILD PROMPT             │
│    - System instructions    │
│    - Retrieved context      │
│    - Conversation history   │
│    - User question          │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 3. GENERATE RESPONSE        │
│    - Route to model (LLM)   │
│    - Stream tokens          │
│    - Source attribution     │
│    - Confidence scoring     │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 4. POST-PROCESS             │
│    - Save to chat history   │
│    - Update node access     │
│    - Generate follow-ups    │
│    - Log action             │
└────────────┬────────────────┘
             │
             ▼
Output: { response, sources[], followup_questions[] }
```

## Staleness Detection Pipeline (Background Job)

```
Runs periodically (daily) on all nodes

Input: All nodes where staleness_checked_at IS NULL 
       OR staleness_checked_at < NOW() - INTERVAL '7 days'
         │
         ▼
┌─────────────────────────────┐
│ 1. SCAN FOR STALE NODES     │
│    - Nodes > 90 days old    │
│    - No recent access       │
│    - Temporal claims made   │
│    - Source is ephemeral    │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 2. DETECT CONTRADICTIONS    │
│    - Embed stale node       │
│    - Search for newer nodes │
│      with opposite sentiment│
│    - Check entity overlap   │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 3. SCORE STALENESS          │
│    - Age (0.3): days/365    │
│    - Access decay (0.3):    │
│      last_accessed_days/90  │
│    - Contradiction (0.4):   │
│      newer_contradicts=1.0  │
│                              │
│    Score >= 0.7 → flag      │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 4. NOTIFY                    │
│    - Mark is_stale = true    │
│    - Set stale_since         │
│    - Set stale_reason        │
│    - Emit staleness.detected │
│      SSE event               │
│    - Fire webhook            │
└────────────┬────────────────┘
```

Stale nodes are **not deleted**. They are:
- Deprioritized in search (multiply relevance by 1.0 - staleness_score)
- Flagged visually for consumer apps
- Available for user review/curation/removal

## Cross-Chain Discovery Pipeline (Background Job)

```
Runs after new node creation within a chain

Input: Newly created nodes
         │
         ▼
┌─────────────────────────────┐
│ 1. CROSS-CHAIN SEARCH       │
│    - Embed new node         │
│    - Search ALL user chains │
│      (not just current)     │
│    - Find top-k semantically│
│      similar nodes          │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 2. RELATIONSHIP DETECTION   │
│    - Check entity overlap   │
│    - Check intent alignment │
│    - Check temporal sequence│
│    - Suggest relationship   │
│      type                   │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 3. SCORE & FILTER           │
│    - Similarity >= 0.8      │
│    - Different chain (not   │
│      same chain)            │
│    - Not already linked     │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 4. CREATE SUGGESTION        │
│    - Store in               │
│      cross_chain_suggestions│
│    - Emit cross_chain.      │
│      suggestion SSE event   │
│    - Consumer shows:         │
│      "This looks related to │
│       your Pricing Research │
│       chain. Link it?"      │
└────────────┬────────────────┘
```

> Suggestions require **user approval** before edges are created. The engine never auto-links chains without explicit user action — preserving the chain isolation guarantee.
```

---

# 6. ENGINE FILE STRUCTURE

```
memory-engine/
│
├── src/                                # NestJS Orchestration
│   ├── main.ts                         # Bootstrap
│   ├── app.module.ts                   # Root module
│   │
│   ├── auth/                           # Authentication
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── api-key.guard.ts
│   │   └── dto/
│   │
│   ├── users/                          # User management
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── entities/
│   │       └── user.entity.ts
│   │
│   ├── chains/                         # Chain (workspace) management
│   │   ├── chains.module.ts
│   │   ├── chains.controller.ts
│   │   ├── chains.service.ts
│   │   ├── dto/
│   │   └── entities/
│   │       └── chain.entity.ts
│   │
│   ├── documents/                      # Document management
│   │   ├── documents.module.ts
│   │   ├── documents.controller.ts
│   │   ├── documents.service.ts
│   │   ├── dto/
│   │   └── entities/
│   │       └── document.entity.ts
│   │
│   ├── nodes/                          # Knowledge nodes
│   │   ├── nodes.module.ts
│   │   ├── nodes.controller.ts
│   │   ├── nodes.service.ts
│   │   ├── dto/
│   │   └── entities/
│   │       └── node.entity.ts
│   │
│   ├── edges/                          # Relationships
│   │   ├── edges.module.ts
│   │   ├── edges.controller.ts
│   │   ├── edges.service.ts
│   │   └── entities/
│   │       └── edge.entity.ts
│   │
│   ├── capture/                        # Content ingestion
│   │   ├── capture.module.ts
│   │   ├── capture.controller.ts
│   │   ├── capture.service.ts
│   │   ├── pipeline/
│   │   │   ├── extractors/
│   │   │   │   ├── text.extractor.ts
│   │   │   │   ├── url.extractor.ts
│   │   │   │   ├── file.extractor.ts
│   │   │   │   └── audio.extractor.ts
│   │   │   ├── chunker.ts
│   │   │   ├── embedder.ts
│   │   │   ├── entity-extractor.ts
│   │   │   ├── summarizer.ts
│   │   │   └── quality-scorer.ts
│   │   └── dto/
│   │
│   ├── search/                         # Search engine
│   │   ├── search.module.ts
│   │   ├── search.controller.ts
│   │   ├── search.service.ts
│   │   ├── strategies/
│   │   │   ├── semantic.strategy.ts
│   │   │   ├── keyword.strategy.ts
│   │   │   ├── graph.strategy.ts
│   │   │   └── hybrid.strategy.ts
│   │   └── dto/
│   │
│   ├── graph/                          # Knowledge graph
│   │   ├── graph.module.ts
│   │   ├── graph.controller.ts
│   │   ├── graph.service.ts
│   │   └── dto/
│   │
│   ├── chat/                           # RAG chat
│   │   ├── chat.module.ts
│   │   ├── chat.controller.ts
│   │   ├── chat.service.ts
│   │   ├── rag.service.ts
│   │   └── dto/
│   │
│   ├── templates/                      # Capture templates
│   │   ├── templates.module.ts
│   │   ├── templates.controller.ts
│   │   ├── templates.service.ts
│   │   └── entities/
│   │       └── template.entity.ts
│   │
│   ├── export/                         # Data export
│   │   ├── export.module.ts
│   │   ├── export.controller.ts
│   │   └── export.service.ts
│   │
│   ├── webhooks/                       # Webhook system
│   │   ├── webhooks.module.ts
│   │   ├── webhooks.controller.ts
│   │   ├── webhooks.service.ts
│   │   └── entities/
│   │       └── webhook.entity.ts
│   │
│   ├── import/                         # Bulk migration
│   │   ├── import.module.ts
│   │   ├── import.controller.ts
│   │   └── import.service.ts
│   │
│   ├── staleness/                      # Staleness detection
│   │   ├── staleness.module.ts
│   │   ├── staleness.service.ts
│   │   └── staleness.processor.ts      # BullMQ background job
│   │
│   ├── cross-chain/                    # Cross-chain discovery
│   │   ├── cross-chain.module.ts
│   │   └── cross-chain.service.ts
│   │
│   ├── events/                         # SSE push events
│   │   ├── events.module.ts
│   │   ├── events.controller.ts
│   │   └── events.service.ts
│   │
│   ├── quota/                          # Quota enforcement
│   │   ├── quota.module.ts
│   │   ├── quota.service.ts
│   │   └── quota.guard.ts
│   │
│   └── common/                         # Shared utilities
│       ├── decorators/
│       ├── filters/
│       ├── guards/
│       ├── interceptors/
│       └── pipes/
│
├── prisma/                             # Prisma ORM
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── test/                               # Tests
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── ai-service/                         # Python FastAPI
│   ├── main.py
│   ├── config.py
│   ├── requirements.txt
│   ├── routers/
│   │   ├── embed.py
│   │   ├── summarize.py
│   │   ├── extract.py
│   │   ├── classify.py
│   │   └── quality.py
│   ├── services/
│   │   ├── embedder.py
│   │   ├── summarizer.py
│   │   ├── entity_extractor.py
│   │   ├── intent_classifier.py
│   │   ├── quality_scorer.py
│   │   └── model_router.py
│   ├── prompts/
│   ├── models/
│   └── tests/
│
├── performance-service/                # Rust gRPC
│   ├── src/
│   │   ├── main.rs
│   │   ├── chunker/
│   │   ├── traversal/
│   │   ├── vector/
│   │   └── tokens/
│   ├── proto/
│   ├── Cargo.toml
│   └── tests/
│
├── docker/
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   └── nginx.conf
│
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── nest-cli.json
├── Dockerfile
└── README.md
```

---

# 7. TECH STACK (Exact Versions)

## Orchestration Layer

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20 LTS | Runtime |
| NestJS | 10.x | Framework |
| TypeScript | 5.4+ | Type safety |
| Prisma | 5.x | ORM |
| JWT | 9.x | Authentication |
| class-validator | 0.14 | Validation |
| Socket.IO | 4.x | WebSocket |

## AI/ML Layer

| Technology | Version | Purpose |
|------------|---------|---------|
| Python | 3.12 | Runtime |
| FastAPI | 0.111+ | Framework |
| LiteLLM | 1.40+ | Model routing |
| sentence-transformers | 3.x | Local embeddings |
| OpenAI | 1.30+ | API embeddings |
| LangChain | 0.2+ | Text splitters |
| Pydantic | 2.x | Validation |
| spaCy | 3.7+ | NER |
| tiktoken | 0.7+ | Token counting |

## Performance Layer

| Technology | Version | Purpose |
|------------|---------|---------|
| Rust | 1.78+ | Language |
| tonic | 0.11 | gRPC |
| sqlx | 0.7 | PostgreSQL |
| tiktoken-rs | 0.5 | Tokens |
| rayon | 1.10 | Parallelism |

## Data Layer

| Technology | Version | Purpose |
|------------|---------|---------|
| PostgreSQL | 16 | Primary DB |
| pgvector | 0.7+ | Vector search |
| Redis | 7.x | Cache, queues |
| BullMQ | 5.x | Job queues |

## Observability

| Technology | Version | Purpose |
|------------|---------|---------|
| Pino | 8.x | Structured logging (NestJS) |
| OpenTelemetry | 1.x | Distributed tracing |
| Prometheus | latest | Metrics collection |
| Grafana | latest | Dashboards |
| Sentry | latest | Error tracking |

---

# 8. DEPLOYMENT

## Docker Compose (Production)

```yaml
version: '3.8'

services:
  postgres:
    image: pgvector/pgvector:pg16
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: memory_engine
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  engine:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/memory_engine
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}
      AI_SERVICE_URL: http://ai-service:8000
      OPENAI_API_KEY: ${OPENAI_API_KEY}
      GROQ_API_KEY: ${GROQ_API_KEY}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy

  ai-service:
    build:
      context: ./ai-service
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/memory_engine
      REDIS_URL: redis://redis:6379
      OPENAI_API_KEY: ${OPENAI_API_KEY}
      GROQ_API_KEY: ${GROQ_API_KEY}
    depends_on:
      postgres:
        condition: service_healthy

  performance-service:
    build:
      context: ./performance-service
      dockerfile: Dockerfile
    ports:
      - "50051:50051"
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/memory_engine

volumes:
  postgres_data:
  redis_data:
```

## Environment Variables

```bash
# Database
DB_USER=memory_engine
DB_PASSWORD=your_secure_password
DATABASE_URL=postgresql://memory_engine:your_secure_password@localhost:5432/memory_engine

# Redis
REDIS_URL=redis://localhost:6379

# Auth
JWT_SECRET=your_jwt_secret_key

# AI Services
OPENAI_API_KEY=sk-...
GROQ_API_KEY=gsk_...

# AI Service
AI_SERVICE_URL=http://localhost:8000

# Performance Service
PERFORMANCE_SERVICE_URL=http://localhost:50051
```

---

# 9. PERFORMANCE TARGETS

| Operation | Target | How |
|-----------|--------|-----|
| Text chunking | <50ms per 1000 chars | Rust service |
| Embedding generation | <200ms | OpenAI API / local model |
| Vector search (1M vectors) | <10ms | pgvector IVFFlat |
| Graph traversal (3 hops) | <50ms | Rust + indexed queries |
| RAG response (first token) | <500ms | Streaming SSE |
| RAG response (full) | <2s | Parallel retrieval |
| Quality scoring | <100ms | Lightweight model |
| Entity extraction | <300ms | spaCy |
| Intent classification | <100ms | GPT-4o-mini |
| Capture pipeline | <3s end-to-end | Async processing |

---

# 10. COST ESTIMATE

## Monthly Costs (10K Users)

| Service | Cost |
|---------|------|
| PostgreSQL (Railway) | $20/mo |
| Redis (Railway) | $10/mo |
| Engine (Railway) | $20/mo |
| AI Service (Railway) | $20/mo |
| Storage (Cloudflare R2) | $5/mo |
| OpenAI API (embeddings) | ~$50/mo |
| Groq API (chat) | ~$30/mo |
| **Total** | **~$155/mo** |

## Revenue (10K Users)

| Tier | Users | Revenue |
|------|-------|---------|
| Free | 9,500 | $0 |
| Pro ($12/mo) | 500 | $6,000/mo |
| **Total** | 10,000 | **$6,000/mo** |

**Margin: ~97%**

---

# 11. CONSUMERS (How Lumen Plugs In)

## Chrome Extension → Engine

```
Extension captures ChatGPT conversation
         │
         ▼
POST /v1/capture
{
    "content": "Full conversation text...",
    "chain_id": "pricing-research",
    "source": "chatgpt",
    "metadata": {
        "url": "https://chatgpt.com/c/abc123",
        "timestamp": "2026-07-03T10:00:00Z"
    }
}
         │
         ▼
Engine processes:
1. Chunks the conversation
2. Generates embeddings
3. Extracts entities
4. Classifies intent
5. Summarizes with template
6. Stores nodes + edges
         │
         ▼
Response: { "capture_id": "xyz", "nodes": [...], "quality": 0.85 }
```

## Web App → Engine

```
User asks: "What did I decide about pricing?"
         │
         ▼
POST /v1/chat
{
    "message": "What did I decide about pricing?",
    "chain_id": "pricing-research"
}
         │
         ▼
Engine processes:
1. Embeds query
2. Searches similar nodes (vector + graph)
3. Assembles context (top-5 nodes)
4. Builds RAG prompt
5. Generates response via Groq
         │
         ▼
Response: {
    "response": "Based on your June 20th meeting notes, you decided on 3 tiers...",
    "sources": [
        {"node_id": "abc", "title": "Pricing Decision", "confidence": 0.92},
        {"node_id": "def", "title": "Competitor Analysis", "confidence": 0.87}
    ],
    "followup_questions": [
        "How does this compare to competitor pricing?",
        "What were the tradeoffs considered?"
    ]
}
```

## Slack Bot → Engine

```
User in Slack: "/lumen what did we decide about the Q3 launch?"
         │
         ▼
POST /v1/chat
{
    "message": "What did we decide about the Q3 launch?",
    "chain_id": "q3-planning"
}
         │
         ▼
Response formatted for Slack:
{
    "text": "Based on your planning notes:\n\n• Launch date: September 15th\n• Feature freeze: August 30th\n• QA period: 2 weeks\n\nSources: Q3 Planning Notes, Launch Checklist"
}
```

---

# 12. BUILD PHASES

## Phase 1: Core Engine (Week 1-4)

```
Deliverables:
├── NestJS API (auth, chains, nodes, documents)
├── PostgreSQL schema + migrations
├── AI service (embed, summarize, extract)
├── Basic search (semantic only)
├── Idempotency key support
├── Content fingerprinting + deduplication
├── Size limits on capture endpoints
├── Docker Compose
└── API documentation

Exit criteria: API works, can store and search nodes, no duplicate captures
```

## Phase 2: Intelligence (Week 5-8)

```
Deliverables:
├── Entity extraction (spaCy)
├── Relationship extraction
├── Intent classification
├── Quality scoring pipeline
├── Template system
├── Chain isolation
├── Enhancement levels
├── Extraction feedback loop (capture corrections, improve prompts)
└── Staleness detection (background job, scoring)

Exit criteria: Nodes have entities, intent, quality scores. Stale nodes flagged.
```

## Phase 3: Graph & Search (Week 9-12)

```
Deliverables:
├── Knowledge graph visualization API
├── Graph traversal
├── Hybrid search (semantic + keyword + graph)
├── Multi-hop reasoning
├── Path finding
├── Entity profiles
├── Cross-chain discovery pipeline (semantic overlap detection)
├── Cross-chain suggestions (user-facing)

Exit criteria: Graph search works, path finding works, cross-chain discovery functional
```

## Phase 4: Platform & Reliability (Week 13-16)

```
Deliverables:
├── SSE push events (real-time capture/completion notifications)
├── Webhook system with full event types
├── Import endpoints (Notion, Obsidian, Markdown, JSON)
├── API key scoping (read/write/capture/admin)
├── Quota tracking + enforcement
├── Rate limiting per endpoint group
├── Health endpoint + basic monitoring
├── Structured logging

Exit criteria: Consumers get real-time events, bulk import works, quotas enforced
```

## Phase 5: Performance & Scale (Week 17-20)

```
Deliverables:
├── Rust performance service
├── Token-aware chunking
├── Vector similarity optimization
├── Graph traversal optimization
├── Redis caching
├── Background job queues
├── Embedding model versioning + migration strategy
├── Full observability (Prometheus, OpenTelemetry, Grafana)
├── Dashboard for engine operators

Exit criteria: All operations under target latency, full monitoring operational
```

---

# 13. CORE STRATEGIC INSIGHT (From Context Graph)

## The Positioning

> "AI platforms own the model. You own your context."

The engine sits ABOVE all AI tools — not replacing any of them, but owning the persistent context that flows between them.

```
┌─────────────────────────────────────────────────────────┐
│                    YOUR AI TOOLS                         │
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │ ChatGPT  │ │ Claude   │ │ Cursor   │ │Perplexity│  │
│  │          │ │          │ │          │ │          │  │
│  │ Model:   │ │ Model:   │ │ Model:   │ │ Model:   │  │
│  │ GPT-4o   │ │ Claude 3 │ │ GPT-4    │ │ Various  │  │
│  │          │ │          │ │          │ │          │  │
│  │ Context: │ │ Context: │ │ Context: │ │ Context: │  │
│  │ EPHEMERAL│ │ EPHEMERAL│ │ EPHEMERAL│ │ EPHEMERAL│  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘  │
│       │            │            │            │          │
│       └────────────┴─────┬──────┴────────────┘          │
│                          │                              │
│                          ▼                              │
│              ┌───────────────────────┐                  │
│              │    MEMORY ENGINE      │                  │
│              │                       │                  │
│              │  Context: PERSISTENT  │                  │
│              │  Model: ANY           │                  │
│              │  Owner: USER          │                  │
│              └───────────────────────┘                  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Why This Wins

| Competitor | Their Limitation | Engine Advantage |
|------------|-----------------|------------------|
| ChatGPT Memory | 1,200 words, one platform | Unlimited, cross-platform |
| Claude Projects | One tool only | All tools |
| Mem.ai | Workspace only | Captures from everywhere |
| Granola | Meetings only | Everything |

---

# 14. CHAIN ISOLATION DEEP DIVE (From Context Graph)

## The Problem: Context Collapse

Simon Willison documented how ChatGPT's memory injected his location (Half Moon Bay) into unrelated research queries. Personal data spills into professional queries.

```
WITHOUT Chain Isolation:
┌─────────────────────────────────────────┐
│              ONE BIG BUCKET              │
│                                          │
│  "I live in Half Moon Bay"               │
│  "Q3 revenue was $2.3M"                  │
│  "My dog's name is Max"                  │
│  "Pivot to B2B pricing"                  │
│                                          │
│  Search "pricing" → returns "Half Moon   │
│  Bay" because of proximity match         │
└─────────────────────────────────────────┘

WITH Chain Isolation:
┌──────────────────────┐  ┌──────────────────────┐
│  Personal Chain      │  │  Work Chain           │
│                      │  │                       │
│  "I live in Half     │  │  "Q3 revenue was      │
│   Moon Bay"          │  │   $2.3M"              │
│  "My dog's name      │  │  "Pivot to B2B        │
│   is Max"            │  │   pricing"            │
│                      │  │                       │
│  Search "pricing" →  │  │  Search "pricing" →   │
│  NO RESULTS (correct)│  │  FOUND (correct)      │
└──────────────────────┘  └──────────────────────┘
```

## Chain Isolation Rules

| Rule | Implementation |
|------|----------------|
| **Default isolation** | Chains don't share data unless explicitly linked |
| **Search scoped** | Search within chain only, unless user selects "all chains" |
| **Raw chat stays** | Full conversation never leaves the chain |
| **Only summaries flow** | Processed nodes move to main graph |
| **Cross-chain linking** | Edges can connect nodes across chains |

---

# 15. ENHANCEMENT LEVELS DEEP DIVE (From Context Graph)

## How Quality Affects Retrieval

```
User searches: "pricing strategy"

Results ranked by:
┌─────────────────────────────────────────────────┐
│  1. Level 2 nodes (heavily curated)             │
│     → "Decision: usage-based pricing at $12-29" │
│     → You spent 5 minutes refining this         │
│     → TRUST: HIGH                               │
│                                                  │
│  2. Level 1 nodes (user-touched)                │
│     → "Competitor analysis shows $12-29 range"  │
│     → You edited the auto-generated summary     │
│     → TRUST: MEDIUM                             │
│                                                  │
│  3. Level 0 nodes (auto-generated)              │
│     → "Discussed 3 pricing tiers"               │
│     → System created, you never reviewed        │
│     → TRUST: LOW                                │
└─────────────────────────────────────────────────┘
```

## Enhancement Level Tracking

```python
# How enhancement level is determined
def calculate_enhancement_level(node):
    # Level 0: Auto-generated
    if node.enhanced_summary is None:
        return 0
    
    # Level 1: User touched
    if node.edit_count == 1:
        return 1
    
    # Level 2: Heavily curated
    if node.edit_count >= 3 or node.time_spent > 30:  # 30 seconds
        return 2
    
    return 1
```

## UI Indicators

| Level | Visual | Meaning |
|-------|--------|---------|
| 0 | ⚪ Gray dot | Auto-generated, review recommended |
| 1 | 🟡 Amber dot | You've touched this |
| 2 | 🟢 Green dot | Fully curated, highest trust |

---

# 16. QUALITY SCORING PIPELINE (From Context Graph)

## Full Pipeline

```
Raw Chat Messages (from capture)
         │
         ▼
┌─────────────────────────────────────────────┐
│ STEP 1: TOKEN-AWARE CHUNKING (Rust)         │
│                                              │
│ Input: "We discussed pricing for 2 hours..." │
│ Output: [Chunk 1, Chunk 2, Chunk 3]         │
│                                              │
│ Rules:                                       │
│ - Max 1000 chars per chunk                  │
│ - 200 char overlap between chunks           │
│ - Split at sentence boundaries              │
│ - Preserve metadata (source, position)      │
└────────────────────┬────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│ STEP 2: TEMPLATE MATCHING                   │
│                                              │
│ Match chunk content to template type:        │
│ - Has "decided", "agreed", "chose" → Decision│
│ - Has "todo", "follow up", "deadline" → Task │
│ - Has "hypothesis", "research" → Research    │
│ - Has "idea", "what if", "could" → Idea      │
│ - Has "risk", "warning", "concern" → Warning │
│ - Has "question", "why", "how" → Question    │
│ - Has "goal", "target", "aim" → Goal         │
│ - Has "learned", "insight", "lesson" → Learn │
└────────────────────┬────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│ STEP 3: STRUCTURED EXTRACTION (LLM)         │
│                                              │
│ Prompt: "Extract the following from this     │
│ text based on the template type..."          │
│                                              │
│ Few-shot examples per template type          │
│ Structured JSON output                       │
│ Pydantic validation                          │
└────────────────────┬────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│ STEP 4: QUALITY SCORING                      │
│                                              │
│ Score = weighted average of:                  │
│ - Completeness (0.3): Required fields filled?│
│ - Coherence (0.25): Text makes sense?        │
│ - Specificity (0.25): Concrete details?      │
│ - Sources (0.2): Attribution present?        │
│                                              │
│ Score >= 0.7 → Auto-save to graph            │
│ Score < 0.7 → Flag for user review           │
└────────────────────┬────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│ STEP 5: STORE                                │
│                                              │
│ - Create document record                     │
│ - Create node records (one per chunk)        │
│ - Generate embeddings for each node          │
│ - Store in pgvector                          │
│ - Update chain stats                         │
│ - Log action for audit trail                 │
└─────────────────────────────────────────────┘
```

## Flagged Fields Example

```json
{
  "node_id": "abc123",
  "quality_score": 0.62,
  "flagged_fields": ["findings", "conclusions"],
  "flag_reasons": {
    "findings": "Too vague, needs specific data points",
    "conclusions": "Missing action items"
  },
  "suggestion": "Review and enhance this node to improve retrieval quality"
}
```

---

# 17. TEMPLATES & EXTRACTION FEEDBACK LOOP

## Default Templates (Shipped)

| Template | Fields | Extraction Prompt |
|----------|--------|-------------------|
| **Meeting Notes** | Attendees, Decisions, Action Items, Next Steps | "Extract meeting participants, key decisions made, action items with owners, and next steps" |
| **Research** | Hypothesis, Sources, Findings, Conclusions | "Extract the research hypothesis, sources cited, key findings, and conclusions drawn" |
| **Engineering Decision** | Problem, Options, Tradeoffs, Decision, Rationale | "Extract the technical problem, options considered, tradeoffs, final decision, and reasoning" |
| **Idea** | Problem, Solution, Next Steps, Resources | "Extract the problem being solved, proposed solution, next steps, and resources needed" |
| **Daily Journal** | Morning, Work, Evening, Reflection | "Extract activities by time of day and key reflections" |
| **Planning** | Goal, Milestones, Risks, Resources | "Extract the goal, key milestones, identified risks, and resources required" |
| **Client Work** | Discovery, Proposal, Status, Deliverables | "Extract client discovery findings, proposal details, current status, and deliverables" |
| **Book Notes** | Key Ideas, Quotes, My Thoughts, Action Items | "Extract key ideas, memorable quotes, personal reflections, and action items" |

## Extraction Feedback Loop

The engine learns from user corrections. When a user edits a template-extracted field, that correction is stored and used to improve future extractions.

```
User edits "findings" field on a Research template node
         │
         ▼
┌───────────────────────────────┐
│ Original extraction:          │
│   "Discussed pricing options" │
│                               │
│ User correction:              │
│   "Discussed 3 pricing tiers: │
│    Free ($0), Pro ($12/mo),   │
│    Team ($29/user/mo)"        │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ extraction_feedback table:    │
│   field_name: "findings"      │
│   original: "Discussed..."    │
│   corrected: "Discussed 3..." │
│   correction_type: "rewrite"  │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ Periodic batch improvement:   │
│   - Aggregate top 20 fixes    │
│     per field per template    │
│   - Append as few-shot        │
│     examples to extraction    │
│     prompt                    │
│   - Prompt improves over time │
│     without model retraining  │
└───────────────────────────────┘
```

This means:
- The 8 default templates get **smarter with usage** — no manual prompt tuning required
- Corrections from User A improve extractions for Users B, C, D (anonymized, aggregated)
- The `extraction_feedback` table stores corrections per `(template_id, field_name)` for analysis

## Template Schema (Unchanged)

```json
{
  "id": "research_template",
  "name": "Research Notes",
  "category": "research",
  "fields": [
    {"name": "hypothesis", "type": "text", "required": true, "description": "The research hypothesis"},
    {"name": "sources", "type": "list", "required": true, "description": "Sources cited"},
    {"name": "findings", "type": "text", "required": true, "description": "Key findings"},
    {"name": "conclusions", "type": "text", "required": false, "description": "Conclusions drawn"},
    {"name": "next_steps", "type": "list", "required": false, "description": "Follow-up actions"}
  ],
  "extraction_prompt": "Extract the following from the conversation: hypothesis being tested, sources mentioned, key findings discovered, conclusions drawn, and any next steps identified."
}
```

> **Note**: Template marketplace and revenue sharing are consumer-side/platform concerns, not engine concerns. The engine provides template CRUD and the feedback loop. Marketplaces, payments, and rating systems live in consumers like the Lumen Web App.

---

# 18. LITERLLM MODEL ROUTER (From Context Graph)

## Concept

Treat the AI model as **interchangeable infrastructure**, not the product. Switch models without losing your graph.

```
┌─────────────────────────────────────────────────┐
│              MODEL ROUTER (LiteLLM)              │
│                                                  │
│  Input: { task_type, content, user_preferences } │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │         ROUTING LOGIC                     │   │
│  │                                           │   │
│  │  if task == "summarization":              │   │
│  │      return groq/llama-3.3-70b           │   │
│  │                                           │   │
│  │  if task == "embedding":                  │   │
│  │      return openai/text-embedding-3-small │   │
│  │                                           │   │
│  │  if task == "entity_extraction":          │   │
│  │      return openai/gpt-4o-mini           │   │
│  │                                           │   │
│  │  if task == "chat":                       │   │
│  │      return user_preference or groq       │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  Output: { model, response, cost }              │
│                                                  │
└─────────────────────────────────────────────────┘
```

## Model Selection by Task

| Task | Best Model | Speed | Cost | Quality |
|------|-----------|-------|------|---------|
| **Summarization** | Groq Llama 3.3 70B | Fast | Low | Good |
| **Embedding** | OpenAI text-embedding-3-small | Fast | Low | Best |
| **Entity Extraction** | GPT-4o-mini | Medium | Low | Good |
| **Chat/RAG** | Groq Llama 3.3 70B | Fast | Low | Good |
| **Quality Scoring** | GPT-4o-mini | Fast | Low | Good |
| **Complex Reasoning** | GPT-4o | Slow | High | Best |

## User Override

```json
// User can override model selection
{
  "model_overrides": {
    "summarization": "anthropic/claude-3-haiku",
    "chat": "openai/gpt-4o"
  }
}
```

---

# 19. CHROME EXTENSION MAINTENANCE (From Context Graph)

## The Burden

> "ChatGPT, Claude, and Cursor will change their DOM and break your content scripts" — budget **20% of engineering time permanently** to extension maintenance.

## Mitigation Strategies

| Strategy | Implementation | Priority |
|----------|---------------|----------|
| **Multiple fallback selectors** | Don't rely on single CSS selector | Critical |
| **Accessibility tree fallback** | Use aria/role attributes when CSS fails | Critical |
| **Capture status indicator** | Green = capturing, Red = failed | High |
| **Automated health checks** | Verify extraction accuracy | High |
| **Rapid-response playbook** | When major platforms ship UI changes | Medium |

## Platform-Specific Selectors

| Platform | Primary Selector | Fallback 1 | Fallback 2 |
|----------|-----------------|------------|------------|
| **ChatGPT** | `[data-message-author-role]` | `article` elements | Accessibility tree |
| **Claude** | `[data-testid="human-turn"]` | `[class*="message"]` | Accessibility tree |
| **Cursor** | IDE-integrated chat panels | Text content detection | Manual copy-paste |
| **Perplexity** | Search results + AI synthesis | Source link preservation | Accessibility tree |

## Health Check System

```javascript
// Automated health check
async function verifyExtraction(platform) {
  const messages = extractMessages();
  
  // Check 1: Got any messages?
  if (messages.length === 0) return { status: 'failed', reason: 'no_messages' };
  
  // Check 2: Messages have content?
  const hasContent = messages.every(m => m.content.length > 10);
  if (!hasContent) return { status: 'failed', reason: 'empty_messages' };
  
  // Check 3: Roles are correct?
  const hasUser = messages.some(m => m.role === 'user');
  const hasAssistant = messages.some(m => m.role === 'assistant');
  if (!hasUser || !hasAssistant) return { status: 'failed', reason: 'wrong_roles' };
  
  return { status: 'healthy', messageCount: messages.length };
}
```

---

# 20. COMPETITIVE POSITIONING (From Context Graph)

## The Quadrant

```
                    Deep Context
                         │
                         │
    Obsidian ●           │           ● LUMEN
    Reflect ●            │           (Top-Right)
                         │
    ─────────────────────┼────────────────────
                         │
    Notion AI ●          │           ● ChatGPT Memory
    Mem0 ●               │           
                         │
                    Shallow Context
                         
    Narrow Platform ─────┼───── Broad Platform
```

## Lumen's Position: Top-Right

| Dimension | Lumen | Competitors |
|-----------|-------|-------------|
| **Platform Breadth** | Cross-platform (all AI tools) | Single platform |
| **Context Depth** | Deep (enhanced, curated nodes) | Shallow (compressed summaries) |

## Competitor Analysis

| Competitor | Strength | Weakness | Threat Level |
|------------|----------|----------|--------------|
| **ChatGPT Memory** | Zero friction, built-in | Limited capacity, catastrophic failures, no cross-platform | High |
| **Claude Projects** | Deep context within Claude | One tool only | High |
| **Mem.ai** | Full AI workspace | No cross-tool capture | High |
| **Granola** | Bot-free meeting capture | Only meetings | Medium |
| **Notion AI** | Native Notion integration | Locked to Notion | Medium |
| **Mem0** | Developer-focused, 90K+ devs | Infrastructure only, no end-user product | Medium |
| **Reflect** | Beautiful UX, graph view | Manual capture only | Low |
| **Obsidian** | Local-first, extensible | Manual, no AI capture | Low |

---

# 21. API KEY SCOPING & SECURITY

## Scoped API Keys

API keys are not all-powerful. Each key has a scope that limits what it can do.

| Scope | Permissions |
|-------|------------|
| `read` | GET endpoints only — search, retrieve nodes, view chains |
| `write` | Create and update nodes, edges, documents |
| `capture` | Submit content via `/v1/capture/*` endpoints |
| `export` | Export data via `/v1/export/*` endpoints |
| `admin` | Manage chains, templates, webhooks, API keys |
| `import` | Bulk import via `/v1/import/*` endpoints |

**Consumer examples:**

```
Chrome Extension key:   [capture, read]        # Only needs to save + check status
Slack Bot key:          [read, write]           # Query + update knowledge
Notion Sync key:        [read, write, import]   # Bidirectional sync
Admin Dashboard key:    [admin]                 # Full management
Read-only Agent key:    [read]                  # Query only, no mutations
```

The `api_key_scopes` column on the `users` table stores this as `TEXT[]`. Each API key can be created with custom scopes via `POST /v1/auth/api-keys`. Authentication middleware checks the scope against the requested endpoint and returns `403 Forbidden` with a clear error if the scope is insufficient.

## Key Rotation

| Endpoint | Description |
|----------|-------------|
| `POST /v1/auth/api-keys` | Create new API key with specified scopes |
| `GET /v1/auth/api-keys` | List active API keys (last 4 chars only) |
| `DELETE /v1/auth/api-keys/:id` | Revoke an API key |

Old keys can coexist with new ones during rotation, allowing zero-downtime key updates.

---

# 22. QUOTA & RATE LIMITING

## Quota Tracking

Tier limits are enforced by the engine, not assumed by consumers.

| Tier | Chains | Nodes | Captures/month | API calls/day | Storage |
|------|--------|-------|---------------|---------------|---------|
| **Free** | 3 | 50 | 100 | 500 | 100 MB |
| **Pro** | Unlimited | 10,000 | 1,000 | 10,000 | 10 GB |
| **Team** | Unlimited | 100,000 | 10,000 | 100,000 | 100 GB |
| **Enterprise** | Unlimited | Unlimited | Custom | Custom | Custom |

## Enforcement

The `quota_tracking` table stores per-user current usage. Enforcement happens at two levels:

**Hard limits** — Request denied with `429 Quota Exceeded`:
- Exceeding chain limit (free: 3)
- Exceeding daily API call limit
- Exceeding storage limit

**Soft limits** — Request accepted but notification fired:
- At 80% of any limit → SSE `quota.warning` event
- At 90% → Email + SSE warning
- At 100% → Hard block

## Rate Limiting

| Endpoint Group | Rate Limit | Window |
|---------------|------------|--------|
| Authentication | 20 req/min | Per IP |
| Capture | 60 req/min | Per API key |
| Search | 300 req/min | Per API key |
| Chat | 30 req/min | Per API key |
| All other | 600 req/min | Per API key |

Rate limit headers included in every response:
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 42
X-RateLimit-Reset: 1623456789
```

---

# 23. EMBEDDING VERSIONING & MIGRATION

## The Problem

The schema stores embeddings as `vector(1536)` — hardcoded to OpenAI `text-embedding-3-small`. Switching models or upgrading dimensions requires schema changes and re-embedding all existing nodes.

## Version Tracking

Two columns on every `nodes` row track the embedding source:

```sql
embedding_model TEXT DEFAULT 'text-embedding-3-small',
embedding_dimensions INTEGER DEFAULT 1536,
```

This allows the engine to:
- Know which model generated each embedding
- Downgrade gracefully when a model is unavailable
- Support hybrid deployments (some nodes on one model, some on another)

## Migration Strategy

When upgrading to a new embedding model:

```
Phase 1: Dual Write
  - All NEW nodes get embeddings from BOTH old and new model
  - Existing nodes remain on old model
  - Search queries generate embeddings from BOTH models
  - Results merged and reranked

Phase 2: Background Re-embed
  - Batch job re-embeds existing nodes on new model
  - Process oldest/least-accessed nodes first
  - Track completion percentage

Phase 3: Cutover
  - New writes use new model only
  - Search queries use new model only
  - Old model embedding column deprecated (not dropped)
  - Vector dimension migration via pgvector column rename
```

This ensures zero downtime and no search quality regression during migration.

---

# 24. OBSERVABILITY

## What the Engine Exposes

For a standalone API consumed by third parties, observability is non-negotiable.

| Component | Implementation | Purpose |
|-----------|---------------|---------|
| **Structured Logging** | NestJS Pino logger / Python structlog | Every request logged with trace ID, user ID, latency, status |
| **Metrics** | Prometheus + Grafana | Request rate, error rate, p50/p95/p99 latency per endpoint, capture pipeline duration |
| **Distributed Tracing** | OpenTelemetry | Trace a capture from API gateway → NestJS → AI service → PostgreSQL, with span-level timing |
| **Health Endpoint** | `GET /v1/health` | Database connectivity, Redis connectivity, AI service reachability, embedding model availability |
| **Error Tracking** | Sentry or similar | Aggregate errors by type, track regression frequency |

## Health Check Response

```
GET /v1/health
→ 200
{
  "status": "healthy",
  "services": {
    "database": "connected",
    "redis": "connected",
    "ai_service": "connected",
    "embedding_model": "available"
  },
  "metrics": {
    "uptime_seconds": 342167,
    "captures_processing": 3,
    "avg_response_ms": 45
  }
}
```

## Dashboard for Engine Operators

Engine operators (not consumers) get:
- Capture pipeline throughput (captures/second)
- Quality score distribution histogram
- Staleness flag rate (% of nodes flagged)
- Embedding model latency trend
- Quota enforcement hits by tier
- Error rate by endpoint

---

# 25. GTM STRATEGY (From Context Graph)

## B2C: Product-Led Growth

| Channel | Strategy | Target |
|---------|----------|--------|
| **Chrome Web Store** | Free extension, zero marketing cost | Grammarly playbook: 0 → 30M users |
| **Viral Loops** | Workspace sharing, template sharing | Every save/share = free advertising |
| **Content Marketing** | "Why ChatGPT's Memory Keeps Failing You" | Attract at moment of pain |

## B2B: Land-and-Expand

| Phase | Trigger | Action | Timeline |
|-------|---------|--------|----------|
| **Land** | Individual employee installs | Self-serve activation | Week 0 |
| **Expand** | 3+ users from same company | Auto-email team features | Week 2-4 |
| **Convert** | 60%+ weekly active usage | Sales engages | Week 4-8 |
| **Grow** | Enterprise security review | SOC 2, GDPR docs | Week 8-16 |

## Marketing Narrative

> "ChatGPT lost your memories. We won't."

> "AI platforms own the model. You own your context."

---

# 26. KILL CRITERIA (From Context Graph)

## Phase 0 Validation Metrics

| Metric | Target | Validates |
|--------|--------|-----------|
| Install-to-active rate | >40% | Extension captures attention |
| Save click rate | >30% of conversations | Users value persistence |
| Return rate (7-day) | >25% | Habit formation begins |
| NPS | >40 | Users would recommend it |

## Decision Rules

| Outcome | Action |
|---------|--------|
| **All 4 metrics hit within 6 weeks** | Proceed to Phase 1 |
| **2-3 metrics hit** | Iterate on failing metrics |
| **0-1 metrics hit** | Pivot or reconsider |

---

**END OF MEMORY ENGINE SPECIFICATION**
