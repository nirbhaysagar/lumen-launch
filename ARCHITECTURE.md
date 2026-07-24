# LUMEN MEMORY ENGINE — FULL ARCHITECTURE
## Production-Ready Design | 2026

---

# 1. HIGH-LEVEL ARCHITECTURE

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                                  │
│                                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │  Next.js 14  │  │   Chrome     │  │  Mobile PWA  │              │
│  │  Web App     │  │  Extension   │  │              │              │
│  │  (React 18)  │  │  (MV3)       │  │  (React)     │              │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘              │
│         │                 │                  │                       │
└─────────┼─────────────────┼──────────────────┼──────────────────────┘
          │                 │                  │
          ▼                 ▼                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       GATEWAY LAYER                                  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    Nginx / Cloudflare                         │   │
│  │            Rate Limiting · SSL · Load Balancing              │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
└─────────────────────────────┼───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    ORCHESTRATION LAYER                                │
│                       NestJS (TypeScript)                            │
│                                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐              │
│  │   Auth   │ │  Graph   │ │  Chain   │ │  Real-   │              │
│  │  Module  │ │  Module  │ │  Module  │ │  time    │              │
│  │          │ │          │ │          │ │  Events  │              │
│  │ JWT      │ │ CRUD     │ │ Isolate  │ │ WebSocket│              │
│  │ SSO      │ │ Traverse │ │ Route    │ │ SSE      │              │
│  │ RBAC     │ │ Search   │ │ Template │ │ Pub/Sub  │              │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘              │
│       │            │            │            │                      │
└───────┼────────────┼────────────┼────────────┼──────────────────────┘
        │            │            │            │
        ▼            ▼            ▼            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      AI/ML LAYER                                     │
│                  Python FastAPI + LiteLLM                            │
│                                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐              │
│  │ Summarize│ │ Embed    │ │ Extract  │ │ Route    │              │
│  │ Engine   │ │ Engine   │ │ Entities │ │ Models   │              │
│  │          │ │          │ │          │ │          │              │
│  │ RAG      │ │ Sentence │ │ NER      │ │ GPT-4o   │              │
│  │ Prompt   │ │ Trans.   │ │ Relations│ │ Claude   │              │
│  │ Quality  │ │ OpenAI   │ │ Intent   │ │ Groq     │              │
│  │ Score    │ │ pgvector │ │ Classify │ │ LiteLLM  │              │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘              │
│       │            │            │            │                      │
└───────┼────────────┼────────────┼────────────┼──────────────────────┘
        │            │            │            │
        ▼            ▼            ▼            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    PERFORMANCE LAYER                                 │
│                    Rust gRPC Microservice                            │
│                                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐              │
│  │ Chunker  │ │ Traverser│ │ Vector   │ │ Token    │              │
│  │          │ │          │ │ Search   │ │ Counter  │              │
│  │ Recursive│ │ DFS/BFS  │ │ Cosine   │ │ tiktoken │              │
│  │ Semantic │ │ Dijkstra │ │ HNSW     │ │ Accurate │              │
│  │ Fast     │ │ <50ms    │ │ <10ms    │ │ <5ms     │              │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘              │
│       │            │            │            │                      │
└───────┼────────────┼────────────┼────────────┼──────────────────────┘
        │            │            │            │
        ▼            ▼            ▼            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                                     │
│                                                                      │
│  ┌──────────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  PostgreSQL 16   │  │    Redis 7   │  │  S3 / R2     │          │
│  │  + pgvector      │  │              │  │              │          │
│  │                  │  │  • Sessions  │  │  • PDFs      │          │
│  │  • Users         │  │  • Cache     │  │  • Audio     │          │
│  │  • Chains        │  │  • Queues    │  │  • Video     │          │
│  │  • Nodes         │  │  • Pub/Sub   │  │  • Images    │          │
│  │  • Edges         │  │  • Rate Limit│  │  • Exports   │          │
│  │  • Documents     │  │              │  │              │          │
│  │  • Vectors       │  │              │  │              │          │
│  └──────────────────┘  └──────────────┘  └──────────────┘          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 2. BACKEND ARCHITECTURE (4 LAYERS)

## Layer 1: Orchestration (NestJS)

```
backend/
├── src/
│   ├── main.ts                          # Bootstrap
│   ├── app.module.ts                    # Root module
│   │
│   ├── auth/                            # Authentication
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts           # POST /auth/login, /auth/register
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts              # JWT validation
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   └── dto/
│   │       ├── login.dto.ts
│   │       └── register.dto.ts
│   │
│   ├── users/                           # User management
│   │   ├── users.module.ts
│   │   ├── users.controller.ts          # CRUD users
│   │   ├── users.service.ts
│   │   └── entities/
│   │       └── user.entity.ts
│   │
│   ├── chains/                          # Chain (workspace) management
│   │   ├── chains.module.ts
│   │   ├── chains.controller.ts         # CRUD chains
│   │   ├── chains.service.ts
│   │   ├── dto/
│   │   │   ├── create-chain.dto.ts
│   │   │   └── update-chain.dto.ts
│   │   └── entities/
│   │       └── chain.entity.ts
│   │
│   ├── nodes/                           # Knowledge nodes
│   │   ├── nodes.module.ts
│   │   ├── nodes.controller.ts          # CRUD nodes
│   │   ├── nodes.service.ts
│   │   ├── dto/
│   │   │   ├── create-node.dto.ts
│   │   │   └── update-node.dto.ts
│   │   └── entities/
│   │       └── node.entity.ts
│   │
│   ├── edges/                           # Relationships
│   │   ├── edges.module.ts
│   │   ├── edges.controller.ts
│   │   ├── edges.service.ts
│   │   └── entities/
│   │       └── edge.entity.ts
│   │
│   ├── documents/                       # Document management
│   │   ├── documents.module.ts
│   │   ├── documents.controller.ts      # Upload, list, delete
│   │   ├── documents.service.ts
│   │   ├── dto/
│   │   └── entities/
│   │       └── document.entity.ts
│   │
│   ├── search/                          # Search engine
│   │   ├── search.module.ts
│   │   ├── search.controller.ts         # POST /search
│   │   ├── search.service.ts
│   │   └── dto/
│   │       └── search.dto.ts
│   │
│   ├── graph/                           # Knowledge graph
│   │   ├── graph.module.ts
│   │   ├── graph.controller.ts          # GET /graph, GET /graph/:id
│   │   ├── graph.service.ts
│   │   └── dto/
│   │
│   ├── templates/                       # Capture templates
│   │   ├── templates.module.ts
│   │   ├── templates.controller.ts
│   │   ├── templates.service.ts
│   │   └── entities/
│   │       └── template.entity.ts
│   │
│   └── common/                          # Shared utilities
│       ├── decorators/
│       ├── filters/
│       ├── interceptors/
│       └── pipes/
```

## Layer 2: AI/ML (Python FastAPI)

```
ai-service/
├── main.py                              # FastAPI bootstrap
├── config.py                            # Settings
├── requirements.txt
│
├── routers/
│   ├── summarize.py                     # POST /ai/summarize
│   ├── embed.py                         # POST /ai/embed
│   ├── extract.py                       # POST /ai/extract
│   ├── classify.py                      # POST /ai/classify
│   └── quality.py                       # POST /ai/quality-score
│
├── services/
│   ├── summarizer.py                    # RAG summarization
│   ├── embedder.py                      # Vector embedding
│   ├── entity_extractor.py              # NER + relations
│   ├── intent_classifier.py             # Intent detection
│   ├── quality_scorer.py                # Quality scoring
│   ├── template_matcher.py              # Template matching
│   └── model_router.py                  # LiteLLM routing
│
├── prompts/
│   ├── summarize.txt                    # Summarization prompt
│   ├── extract_entities.txt             # Entity extraction prompt
│   ├── classify_intent.txt              # Intent classification prompt
│   └── quality_score.txt                # Quality scoring prompt
│
├── models/
│   ├── schemas.py                       # Pydantic models
│   └── enums.py                         # Enumerations
│
└── utils/
    ├── token_counter.py                 # Token counting
    ├── text_cleaner.py                  # Text preprocessing
    └── cost_calculator.py               # LLM cost tracking
```

## Layer 3: Performance (Rust)

```
performance-service/
├── Cargo.toml
├── src/
│   ├── main.rs                          # gRPC server
│   ├── lib.rs
│   │
│   ├── chunker/
│   │   ├── mod.rs
│   │   ├── recursive.rs                 # Recursive character splitting
│   │   ├── semantic.rs                  # Semantic boundary detection
│   │   └── token_aware.rs              # Token-aware chunking
│   │
│   ├── traversal/
│   │   ├── mod.rs
│   │   ├── bfs.rs                       # Breadth-first search
│   │   ├── dfs.rs                       # Depth-first search
│   │   └── dijkstra.rs                  # Shortest path
│   │
│   ├── vector/
│   │   ├── mod.rs
│   │   ├── cosine.rs                    # Cosine similarity
│   │   ├── hnsw.rs                      # HNSW index
│   │   └── batch.rs                     # Batch operations
│   │
│   └── tokens/
│       ├── mod.rs
│       └── counter.rs                   # tiktoken wrapper
│
├── proto/
│   └── performance.proto                # gRPC definitions
│
└── tests/
    ├── chunker_tests.rs
    ├── traversal_tests.rs
    └── vector_tests.rs
```

---

# 3. DATABASE SCHEMA

```sql
-- =============================================
-- ENABLE EXTENSIONS
-- =============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================
-- USERS
-- =============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    password_hash TEXT,
    avatar_url TEXT,
    plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'team', 'enterprise')),
    api_key TEXT UNIQUE,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- CHAINS (Isolated Workspaces)
-- =============================================
CREATE TABLE chains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    template_type TEXT DEFAULT 'general',
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
    metadata JSONB DEFAULT '{}',
    node_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_chains_user_id ON chains(user_id);
CREATE INDEX idx_chains_status ON chains(status);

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
CREATE INDEX idx_documents_source_type ON documents(source_type);

-- =============================================
-- NODES (Knowledge Units)
-- =============================================
CREATE TABLE nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chain_id UUID REFERENCES chains(id) ON DELETE CASCADE,
    document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Content (dual version)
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
CREATE INDEX idx_nodes_enhancement_level ON nodes(enhancement_level);
CREATE INDEX idx_nodes_entities ON nodes USING GIN(entities);
CREATE INDEX idx_nodes_vector ON nodes USING ivfflat (vector vector_cosine_ops) WITH (lists = 100);

-- =============================================
-- EDGES (Relationships)
-- =============================================
CREATE TABLE edges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_node_id UUID REFERENCES nodes(id) ON DELETE CASCADE,
    target_node_id UUID REFERENCES nodes(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL,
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

CREATE INDEX idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX idx_chat_messages_chain_id ON chat_messages(chain_id);

-- =============================================
-- CAPTURES (Raw Ingested Content)
-- =============================================
CREATE TABLE captures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    chain_id UUID REFERENCES chains(id) ON DELETE SET NULL,
    document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
    
    raw_content TEXT NOT NULL,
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
    created_at TIMESTAMP DEFAULT NOW()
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
    is_public BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    rating FLOAT DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT NOW()
);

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
CREATE INDEX idx_actions_action_type ON actions(action_type);
CREATE INDEX idx_actions_created_at ON actions(created_at);

-- =============================================
-- NOTIFICATIONS
-- =============================================
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT,
    read BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);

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

-- Users can only see their own data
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

-- Team members can see shared chains
CREATE POLICY team_isolation ON chains
    USING (
        id IN (
            SELECT chain_id FROM chain_members 
            WHERE user_id = current_setting('app.current_user_id')::UUID
        )
    );
```

---

# 4. API ENDPOINTS

## Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login (returns JWT) |
| POST | `/api/v1/auth/refresh` | Refresh token |
| POST | `/api/v1/auth/logout` | Invalidate token |
| GET | `/api/v1/auth/me` | Get current user |

## Chains

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/chains` | List user's chains |
| POST | `/api/v1/chains` | Create new chain |
| GET | `/api/v1/chains/:id` | Get chain details |
| PATCH | `/api/v1/chains/:id` | Update chain |
| DELETE | `/api/v1/chains/:id` | Delete chain (soft) |
| POST | `/api/v1/chains/:id/archive` | Archive chain |
| GET | `/api/v1/chains/:id/stats` | Chain statistics |

## Capture

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/capture` | Capture text content |
| POST | `/api/v1/capture/url` | Capture from URL |
| POST | `/api/v1/capture/file` | Capture from file upload |
| POST | `/api/v1/capture/audio` | Capture audio/transcription |
| POST | `/api/v1/capture/batch` | Batch capture (multiple items) |
| GET | `/api/v1/capture/:id/status` | Check capture processing status |

## Documents

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/documents` | List documents |
| POST | `/api/v1/documents` | Create document |
| GET | `/api/v1/documents/:id` | Get document |
| PATCH | `/api/v1/documents/:id` | Update document |
| DELETE | `/api/v1/documents/:id` | Delete document |
| GET | `/api/v1/documents/:id/chunks` | Get document chunks |

## Nodes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/nodes` | List nodes (filterable) |
| POST | `/api/v1/nodes` | Create node |
| GET | `/api/v1/nodes/:id` | Get node |
| PATCH | `/api/v1/nodes/:id` | Update node (enhance) |
| DELETE | `/api/v1/nodes/:id` | Delete node |
| POST | `/api/v1/nodes/:id/merge` | Merge with another node |
| GET | `/api/v1/nodes/:id/connections` | Get connected nodes |

## Search

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/search` | Semantic search |
| POST | `/api/v1/search/hybrid` | Hybrid search (semantic + keyword) |
| POST | `/api/v1/search/graph` | Graph traversal search |
| GET | `/api/v1/search/suggestions` | Search suggestions |

## Graph

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/graph` | Get full graph (filtered) |
| GET | `/api/v1/graph/subgraph/:chainId` | Get chain subgraph |
| POST | `/api/v1/graph/edge` | Create edge (relationship) |
| DELETE | `/api/v1/graph/edge/:id` | Delete edge |
| GET | `/api/v1/graph/path` | Find path between nodes |
| GET | `/api/v1/graph/entities` | List all entities |
| GET | `/api/v1/graph/entities/:id` | Entity profile |

## Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/chat` | Send message (RAG) |
| POST | `/api/v1/chat/stream` | Send message (SSE streaming) |
| GET | `/api/v1/chat/history` | Get chat history |
| POST | `/api/v1/chat/followup` | Generate follow-up questions |
| POST | `/api/v1/chat/inject` | Get context for AI injection |
| DELETE | `/api/v1/chat/history` | Clear chat history |

## Templates

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/templates` | List templates |
| POST | `/api/v1/templates` | Create template |
| GET | `/api/v1/templates/:id` | Get template |
| PATCH | `/api/v1/templates/:id` | Update template |
| DELETE | `/api/v1/templates/:id` | Delete template |
| POST | `/api/v1/templates/:id/use` | Use template for capture |

## Export

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/export/markdown` | Export as markdown |
| POST | `/api/v1/export/pdf` | Export as PDF |
| POST | `/api/v1/export/json` | Export as JSON |
| POST | `/api/v1/export/csv` | Export as CSV |

## Webhooks (for external integrations)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/webhooks` | Create webhook |
| GET | `/api/v1/webhooks` | List webhooks |
| DELETE | `/api/v1/webhooks/:id` | Delete webhook |

---

# 5. TECH STACK (Exact Versions)

## Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 20 LTS | Runtime |
| **NestJS** | 10.x | Orchestration framework |
| **TypeScript** | 5.4+ | Type safety |
| **PostgreSQL** | 16 | Primary database |
| **pgvector** | 0.7+ | Vector similarity search |
| **Redis** | 7.x | Caching, queues, pub/sub |
| **BullMQ** | 5.x | Job queues |
| **Passport** | 0.7 | Authentication |
| **JWT** | 9.x | Token management |
| **class-validator** | 0.14 | DTO validation |
| **Prisma** | 5.x | ORM |

## AI/ML

| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.12 | Runtime |
| **FastAPI** | 0.111+ | AI service framework |
| **LiteLLM** | 1.40+ | Model routing |
| **sentence-transformers** | 3.x | Local embeddings |
| **OpenAI** | 1.30+ | API embeddings, chat |
| **LangChain** | 0.2+ | Text splitters |
| **Pydantic** | 2.x | Data validation |
| **spaCy** | 3.7+ | NER, entity extraction |
| **tiktoken** | 0.7+ | Token counting |

## Performance

| Technology | Version | Purpose |
|------------|---------|---------|
| **Rust** | 1.78+ | Performance layer |
| **tonic** | 0.11 | gRPC framework |
| **sqlx** | 0.7 | PostgreSQL driver |
| **tiktoken-rs** | 0.5 | Token counting |
| **rayon** | 1.10 | Parallel processing |

## Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 14.x | React framework |
| **React** | 18.x | UI library |
| **TypeScript** | 5.4+ | Type safety |
| **Tailwind CSS** | 3.4+ | Styling |
| **shadcn/ui** | latest | UI components |
| **React Flow** | 11.x | Graph visualization |
| **TipTap** | 2.x | Rich text editor |
| **Zustand** | 4.x | State management |
| **TanStack Query** | 5.x | Server state |
| **Framer Motion** | 11.x | Animations |

## Infrastructure

| Technology | Purpose |
|------------|---------|
| **Docker** | Containerization |
| **Docker Compose** | Local development |
| **GitHub Actions** | CI/CD |
| **Vercel** | Frontend deployment |
| **Railway** | Backend deployment |
| **Cloudflare R2** | Object storage |

---

# 6. FILE STRUCTURE

```
lumen/
│
├── backend/                              # NestJS Orchestration
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── auth/
│   │   ├── users/
│   │   ├── chains/
│   │   ├── nodes/
│   │   ├── edges/
│   │   ├── documents/
│   │   ├── search/
│   │   ├── graph/
│   │   ├── templates/
│   │   ├── chat/
│   │   ├── capture/
│   │   ├── export/
│   │   ├── webhooks/
│   │   └── common/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── test/
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   └── Dockerfile
│
├── ai-service/                           # Python FastAPI
│   ├── main.py
│   ├── config.py
│   ├── requirements.txt
│   ├── routers/
│   │   ├── summarize.py
│   │   ├── embed.py
│   │   ├── extract.py
│   │   ├── classify.py
│   │   └── quality.py
│   ├── services/
│   │   ├── summarizer.py
│   │   ├── embedder.py
│   │   ├── entity_extractor.py
│   │   ├── intent_classifier.py
│   │   ├── quality_scorer.py
│   │   ├── template_matcher.py
│   │   └── model_router.py
│   ├── prompts/
│   ├── models/
│   ├── utils/
│   ├── tests/
│   └── Dockerfile
│
├── performance-service/                  # Rust gRPC
│   ├── src/
│   │   ├── main.rs
│   │   ├── chunker/
│   │   ├── traversal/
│   │   ├── vector/
│   │   └── tokens/
│   ├── proto/
│   ├── Cargo.toml
│   └── Dockerfile
│
├── frontend/                             # Next.js Web App
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── capture/
│   │   │   ├── chat/
│   │   │   ├── graph/
│   │   │   ├── chains/
│   │   │   ├── documents/
│   │   │   ├── settings/
│   │   │   └── auth/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── capture/
│   │   │   ├── chat/
│   │   │   ├── graph/
│   │   │   ├── chains/
│   │   │   └── layout/
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   └── utils.ts
│   │   ├── hooks/
│   │   ├── stores/
│   │   └── types/
│   ├── public/
│   ├── package.json
│   ├── tailwind.config.ts
│   └── Dockerfile
│
├── extension/                            # Chrome Extension
│   ├── src/
│   │   ├── content/
│   │   │   ├── chatgpt.ts
│   │   │   ├── claude.ts
│   │   │   ├── cursor.ts
│   │   │   └── perplexity.ts
│   │   ├── background/
│   │   │   └── service-worker.ts
│   │   ├── sidepanel/
│   │   │   ├── index.html
│   │   │   ├── index.tsx
│   │   │   └── components/
│   │   └── popup/
│   │       ├── index.html
│   │       └── index.tsx
│   ├── manifest.json
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                               # Shared Types
│   ├── types/
│   │   ├── index.ts
│   │   ├── chain.ts
│   │   ├── node.ts
│   │   ├── edge.ts
│   │   └── api.ts
│   └── constants/
│
├── docker/
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   └── nginx.conf
│
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   └── CONTRIBUTING.md
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── deploy-staging.yml
│       └── deploy-production.yml
│
├── .env.example
├── .gitignore
├── README.md
└── Makefile
```

---

# 7. BUILD PLAN

## Phase 0: Validation (Week 1-2)

**Goal:** Prove users want to save AI conversations

```
Deliverables:
├── Chrome extension (minimal)
│   ├── Capture ChatGPT conversations
│   ├── Capture Claude conversations
│   ├── 3-sentence auto-summary
│   └── "Save to Lumen" button
├── Local storage only (no backend)
└── Analytics: save rate, return rate

Tech: HTML/CSS/JS only, chrome.storage.local
Team: 1 frontend engineer
Users: 100 beta testers
Kill criteria: <30% save rate = pivot
```

## Phase 1: Core MVP (Week 3-8)

**Goal:** One user, one chat, one source of truth

```
Deliverables:
├── Backend (NestJS)
│   ├── Auth (JWT)
│   ├── Chain CRUD
│   ├── Node CRUD
│   ├── Document CRUD
│   └── Basic search
├── AI Service (Python)
│   ├── Text chunking
│   ├── Embedding generation
│   ├── RAG chat
│   └── Quality scoring
├── Frontend (Next.js)
│   ├── Capture page
│   ├── Chat page
│   ├── Document list
│   └── Basic UI
├── Database (PostgreSQL + pgvector)
└── Deploy to Railway/Vercel

Tech: NestJS, FastAPI, Next.js, PostgreSQL
Team: 1 full-stack + 1 AI/ML
Users: 10 beta users, 100+ captures
```

## Phase 2: Knowledge Graph (Week 9-14)

**Goal:** Users say "it understands me"

```
Deliverables:
├── Entity extraction (spaCy)
├── Relationship extraction
├── Intent classification
├── Knowledge graph visualization (React Flow)
├── Graph search (traversal)
├── Chain isolation
├── Enhancement levels (0, 1, 2)
└── Back side editor (TipTap)

Tech: spaCy, React Flow, TipTap
Team: +1 designer
Users: 50+ daily active users
```

## Phase 3: Universal Capture (Week 15-20)

**Goal:** Capture everything, not just text

```
Deliverables:
├── PDF upload + extraction
├── Word/PowerPoint extraction
├── Audio transcription (Whisper)
├── YouTube integration
├── URL extraction (trafilatura)
├── Image OCR
├── Capture templates (8 types)
└── Template marketplace

Tech: pymupdf, python-docx, Whisper API, trafilatura
Team: +1 backend engineer
Users: 1000+ captures
```

## Phase 4: Integrations & Actions (Week 21-26)

**Goal:** Knowledge becomes execution

```
Deliverables:
├── Slack integration
├── Notion integration
├── Gmail integration
├── GitHub integration
├── Natural language commands
├── Workflow templates
├── Model router (LiteLLM)
└── Multi-model support

Tech: LiteLLM, OAuth2, Webhooks
Team: 1 integration engineer
Users: Team requests start
```

## Phase 5: Performance & Scale (Week 27-32)

**Goal:** Sub-200ms for everything

```
Deliverables:
├── Rust performance service
│   ├── Token-aware chunking
│   ├── Graph traversal
│   └── Vector similarity
├── Redis caching layer
├── Background job queues (BullMQ)
├── Rate limiting
├── Monitoring (OpenTelemetry)
└── Load testing

Tech: Rust, gRPC, Redis, BullMQ
Team: +1 Rust engineer
Users: 10K+ users
```

## Phase 6: Enterprise & Platform (Week 33-40)

**Goal:** Fortune 500 can adopt without hesitation

```
Deliverables:
├── SSO/SAML
├── SCIM provisioning
├── Audit logs
├── BYOK encryption
├── Data residency
├── Admin dashboard
├── MCP protocol support
├── Agent-to-agent (A2A)
└── API marketplace

Tech: SAML, KMS, MCP
Team: +1 security engineer
Users: First enterprise pilot
```

---

# 8. DOCKER COMPOSE (Local Development)

```yaml
# docker-compose.yml
version: '3.8'

services:
  # PostgreSQL + pgvector
  postgres:
    image: pgvector/pgvector:pg16
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: lumen
      POSTGRES_USER: lumen
      POSTGRES_PASSWORD: lumen_dev
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U lumen"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis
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

  # NestJS Backend
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://lumen:lumen_dev@postgres:5432/lumen
      REDIS_URL: redis://redis:6379
      JWT_SECRET: dev-secret-change-in-production
      AI_SERVICE_URL: http://ai-service:8000
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend:/app
      - /app/node_modules

  # Python AI Service
  ai-service:
    build:
      context: ./ai-service
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://lumen:lumen_dev@postgres:5432/lumen
      REDIS_URL: redis://redis:6379
      OPENAI_API_KEY: ${OPENAI_API_KEY}
      GROQ_API_KEY: ${GROQ_API_KEY}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./ai-service:/app

  # Rust Performance Service
  performance-service:
    build:
      context: ./performance-service
      dockerfile: Dockerfile
    ports:
      - "50051:50051"
    environment:
      DATABASE_URL: postgresql://lumen:lumen_dev@postgres:5432/lumen
    depends_on:
      postgres:
        condition: service_healthy

  # Next.js Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3001
      NEXT_PUBLIC_WS_URL: ws://localhost:3001
    depends_on:
      - backend
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  postgres_data:
  redis_data:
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
| RAG response (full) | <2s | Parallel retrieval + generation |
| Quality scoring | <100ms | Lightweight model |
| Entity extraction | <300ms | spaCy |
| Intent classification | <100ms | GPT-4o-mini |

---

# 10. COST ESTIMATE

## Monthly Costs (10K Users)

| Service | Cost |
|---------|------|
| PostgreSQL (Railway) | $20/mo |
| Redis (Railway) | $10/mo |
| Backend (Railway) | $20/mo |
| AI Service (Railway) | $20/mo |
| Frontend (Vercel) | $0 (free tier) |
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

# 11. CHAIN ISOLATION MODEL (From Context Graph)

## Concept

Each task runs in an isolated workspace (chain). Raw chat stays in the chain. Only processed summaries flow to the main knowledge graph.

```
Chain: "Pricing Research"
├── Raw Chat: Full conversation (never leaves chain)
├── Node 1: "Discussed 3 pricing tiers" (Level 0)
├── Node 2: "Competitor analysis shows $12-29 range" (Level 1)
└── Node 3: "Decision: usage-based model" (Level 2)
         │
         └──→ Only processed summaries flow to main graph

Chain: "Website Redesign"
├── Raw Chat: Full conversation (never leaves chain)
├── Node 1: "Tech stack: Next.js + Tailwind" (Level 0)
└── Node 2: "Launch date: March 15" (Level 1)
         │
         └──→ Only processed summaries flow to main graph
```

## Why Chain Isolation Matters

| Problem | Without Chains | With Chains |
|---------|---------------|-------------|
| **Context collapse** | Personal data leaks into professional queries | Each task isolated |
| **Cross-contamination** | "Pricing" search returns "website redesign" results | Search scoped to chain |
| **Privacy** | All content mixed together | Separate chains for separate concerns |
| **Focus** | Everything in one bucket | Intentional separation |

## Chain Types

| Type | Use Case | Template |
|------|----------|----------|
| **Research** | Market research, academic papers | Hypothesis → Sources → Findings → Conclusions |
| **Coding** | Feature development, bug fixes | Problem → Approach → Implementation → Testing |
| **Planning** | Project planning, roadmaps | Goal → Milestones → Risks → Resources |
| **Client Work** | Consulting, agency projects | Discovery → Proposal → Status → Deliverables |
| **General** | Anything else | Free-form capture |

## Cross-Chain Linking

Chains are isolated by default, but can be connected:

```
Chain A: "Pricing Research"
  Node: "Competitor analysis shows $12-29 range"
         │
         └──edge──→
                     │
Chain B: "Q3 Planning"
  Node: "Revenue target: $2.3M"
```

Edge types: `related_to`, `contradicts`, `supports`, `precedes`, `follows`

---

# 12. ENHANCEMENT LEVELS (From Context Graph)

## The Concept

Every node has an enhancement level that tracks how much human curation it has received. This feeds into graph traversal weighting — heavily curated nodes are prioritized in retrieval.

```
Level 0: AUTO-GENERATED
         System created this
         No human touched it
         Lowest priority in search
              │
              ▼ (you review and edit)
              
Level 1: USER-TOUCHED  
         You modified it
         Higher trust
         Medium priority in search
              │
              ▼ (you refine deeply)
              
Level 2: HEAVILY CURATED
         You spent time perfecting it
         Highest trust
         Highest priority in search
```

## How It Affects Search

```
User searches "pricing strategy"

Results ranked by:
1. Level 2 nodes (you curated) → shown first
2. Level 1 nodes (you touched) → shown second
3. Level 0 nodes (auto) → shown last
```

## Enhancement Tracking

```sql
-- In nodes table
enhancement_level INTEGER DEFAULT 0 CHECK (enhancement_level IN (0, 1, 2))

-- Level 0: Auto-generated
-- Level 1: User edited raw_summary OR enhanced_summary
-- Level 2: User spent >30 seconds editing OR made 3+ edits
```

## UI Indicators

| Level | Dot Color | Meaning |
|-------|-----------|---------|
| 0 | Gray | Auto-generated, review recommended |
| 1 | Amber | You've touched this |
| 2 | Green | Fully curated, highest trust |

---

# 13. QUALITY SCORING PIPELINE (From Context Graph)

## The Pipeline

```
Raw Chat Messages
       │
       ▼
┌──────────────────────────┐
│ Token-Aware Chunking     │  ← Rust service (fast)
│ Split into ~1000 char    │
│ chunks with overlap      │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ Template Matching        │  ← "Is this research? A decision?"
│ Match to predefined      │
│ template structure       │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ Structured Extraction    │  ← LLM with few-shot examples
│ Extract fields based     │
│ on template type         │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ Pydantic Validation      │  ← Validate output format
│ Ensure all required      │
│ fields present           │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ Quality Scoring          │  ← 0.0 to 1.0
│                          │
│ Score >= 0.7? ──────────┼──→ YES: Auto-save to graph
│                          │
│ Score < 0.7? ───────────┼──→ NO: Flag for user review
└──────────────────────────┘
```

## Quality Score Calculation

```python
def calculate_quality_score(node):
    scores = {
        'completeness': check_required_fields(node),  # 0.0 - 1.0
        'coherence': check_text_coherence(node),       # 0.0 - 1.0
        'specificity': check_specificity(node),        # 0.0 - 1.0
        'source_attribution': check_sources(node),     # 0.0 - 1.0
    }
    
    weights = {
        'completeness': 0.3,
        'coherence': 0.25,
        'specificity': 0.25,
        'source_attribution': 0.2,
    }
    
    return sum(scores[k] * weights[k] for k in scores)
```

## Flagged Fields

When quality is low, specific fields are flagged for user review:

```json
{
  "node_id": "abc123",
  "quality_score": 0.62,
  "flagged_fields": ["findings", "conclusions"],
  "flag_reasons": {
    "findings": "Too vague, needs specific data points",
    "conclusions": "Missing action items"
  }
}
```

---

# 14. TEMPLATE MARKETPLACE (From Context Graph)

## Template Structure

```json
{
  "id": "research_template",
  "name": "Research Notes",
  "category": "research",
  "fields": [
    {"name": "hypothesis", "type": "text", "required": true},
    {"name": "sources", "type": "list", "required": true},
    {"name": "findings", "type": "text", "required": true},
    {"name": "conclusions", "type": "text", "required": false},
    {"name": "next_steps", "type": "list", "required": false}
  ],
  "extraction_prompt": "Extract the following from the conversation: ..."
}
```

## Default Templates (Shipped with Product)

| Template | Fields | Use Case |
|----------|--------|----------|
| **Meeting Notes** | Attendees, Decisions, Action Items, Next Steps | Team meetings |
| **Book Notes** | Key Ideas, Quotes, My Thoughts, Action Items | Reading & learning |
| **Idea** | Problem, Solution, Next Steps, Resources | Brainstorming |
| **Daily Journal** | Morning, Work, Evening, Reflection | Personal reflection |
| **Research** | Hypothesis, Sources, Findings, Conclusions | Academic/market research |
| **Engineering Decision** | Problem, Options, Tradeoffs, Decision, Rationale | Technical decisions |
| **Planning** | Goal, Milestones, Risks, Resources | Project planning |
| **Client Work** | Discovery, Proposal, Status, Deliverables | Consulting/agency |

## Marketplace Dynamics

```
User creates template → Shares in marketplace → Others use it
                                                  │
                                        70% to creator / 30% to platform
```

## Template Revenue Model

| Tier | Price | What You Get |
|------|-------|--------------|
| **Free** | $0 | 8 default templates |
| **Pro** | $12/mo | All templates + create custom |
| **Marketplace** | Varies | User-created templates, revenue share |

---

# 15. LITERLLM MODEL ROUTER (From Context Graph)

## Concept

Treat the AI model as interchangeable infrastructure, not the product. Switch models without losing your graph.

```python
# LiteLLM routes to the best model for each task
model_router = LiteLLMRouter(
    models={
        "summarization": "groq/llama-3.3-70b-versatile",
        "embedding": "openai/text-embedding-3-small",
        "entity_extraction": "openai/gpt-4o-mini",
        "chat": "groq/llama-3.3-70b-versatile",
        "quality_scoring": "openai/gpt-4o-mini",
    }
)
```

## Model Selection by Task

| Task | Best Model | Why |
|------|-----------|-----|
| **Summarization** | Groq Llama 3.3 70B | Fast, cheap, good quality |
| **Embedding** | OpenAI text-embedding-3-small | Best embeddings available |
| **Entity Extraction** | GPT-4o-mini | Structured output, accurate |
| **Chat/RAG** | Groq Llama 3.3 70B | Fast inference, good context |
| **Quality Scoring** | GPT-4o-mini | Lightweight, accurate scoring |

## User Configuration

Users can override model selection:

```json
{
  "model_overrides": {
    "summarization": "anthropic/claude-3-haiku",
    "chat": "openai/gpt-4o"
  }
}
```

---

# 16. PRICING STRATEGY (From Context Graph)

## Tier Structure

| Tier | Price | Target | Key Limits | Key Features |
|------|-------|--------|------------|--------------|
| **Free** | $0 | Casual AI users | 3 chains, 50 nodes, ChatGPT+Claude only | Basic capture, default template, local storage |
| **Pro** | $12/mo | Individual power users | Unlimited chains/nodes, all tools | All templates, graph view, back side editor, model router |
| **Team** | $29/user/mo | Small teams (2-20) | Everything in Pro + shared workspaces | Team graph, template sharing, admin controls |
| **Enterprise** | Custom | Organizations (50+) | Unlimited everything | SSO, SCIM, audit logs, BYOK, on-prem, SLA |

## Revenue Model

Hybrid subscription + usage-based:
- Base subscription covers platform costs
- Overage billing for heavy summarization users (beyond 1,000 calls/month)
- Marketplace revenue share (70/30) for user-created templates

## Revenue Projection

| Users | Free | Pro | Team | Enterprise | MRR |
|-------|------|-----|------|------------|-----|
| 1,000 | 950 | 50 | 0 | 0 | $600 |
| 10,000 | 9,500 | 500 | 0 | 0 | $6,000 |
| 50,000 | 47,500 | 2,000 | 500 | 0 | $38,500 |
| 100,000 | 95,000 | 3,000 | 1,500 | 5 | $108,500 |

---

# 17. GTM STRATEGY (From Context Graph)

## B2C: Product-Led Growth

| Channel | Strategy | Target |
|---------|----------|--------|
| **Chrome Web Store** | Free extension, zero marketing cost | Grammarly playbook: 0 → 30M users |
| **Viral Loops** | Workspace sharing, template sharing, "Powered by Lumen" | Every save/share = free advertising |
| **Content Marketing** | "Why ChatGPT's Memory Keeps Failing You", "The $200/month AI Stack Problem" | Attract target audience at moment of pain |
| **Conversion Target** | 3-5% free-to-paid | Industry benchmark |

## B2B: Land-and-Expand

| Phase | Trigger | Action | Timeline |
|-------|---------|--------|----------|
| **Land** | Individual employee installs free extension | Self-serve activation; personal graph builds | Week 0 |
| **Expand** | 3+ users from same company detected | Auto-email team collaboration features; offer Team trial | Week 2-4 |
| **Convert** | Team trial shows 60%+ weekly active usage | Sales engages; demo Team/Enterprise features | Week 4-8 |
| **Grow** | Enterprise security review initiated | Provide SOC 2, GDPR docs; offer BYOK pilot | Week 8-16 |

## Marketing Narrative

> "AI platforms own the model. You own your context."

Position aggressively against AI platform memory failures:
- ChatGPT memory catastrophic failure (Feb 2025)
- 1,200-word memory limit
- Context collapse (Simon Willison documentation)
- Shadow AI governance risk ($670K breach cost)

---

# 18. COMPETITIVE ANALYSIS (From Context Graph)

## Competitive Landscape

| Competitor | Position | Lumen's Advantage |
|------------|----------|-------------------|
| **ChatGPT Memory** | Broad but Shallow | Lumen is deeper, user-owned, model-agnostic |
| **Claude Projects** | Deep but Narrow (one tool) | Lumen works across ALL tools |
| **Mem.ai** | Deep but Narrow (workspace only) | Lumen captures from everywhere |
| **Granola** | Deep but Narrow (meetings only) | Lumen captures everything |
| **Mem0** | Infrastructure only | Lumen is the end-user product |
| **Notion AI** | Deep but Narrow (Notion only) | Lumen captures external AI tools |
| **Reflect** | Deep but Narrow (manual capture) | Lumen auto-captures |
| **Obsidian** | Deep but Narrow (manual, local) | Lumen auto-captures and auto-connects |

## Positioning

Lumen occupies the **top-right quadrant**: Cross-Platform Breadth + Deep Context Retention.

```
                    Deep Context
                         │
                         │
    Obsidian ●           │           ● Lumen
    Reflect ●            │           
                         │
    ─────────────────────┼────────────────────
                         │
    Notion AI ●          │           ● ChatGPT Memory
    Mem0 ●               │           
                         │
                    Shallow Context
                         
    Narrow Platform ─────┼───── Broad Platform
```

---

# 19. KILL CRITERIA (From Context Graph)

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
| **2-3 metrics hit** | Iterate on failing metrics, extend timeline |
| **0-1 metrics hit** | Pivot or reconsider product direction |

## What to Iterate On If Metrics Fail

| Failed Metric | Try This |
|---------------|----------|
| Low install rate | Better landing page, clearer value prop |
| Low save rate | Improve summary quality, add more capture sources |
| Low return rate | Add daily digest notifications, improve onboarding |
| Low NPS | Talk to users, fix top complaints |

---

# 20. CHROME EXTENSION MAINTENANCE (From Context Graph)

## The Burden

"ChatGPT, Claude, and Cursor will change their DOM and break your content scripts" — budget **20% of engineering time permanently** to extension maintenance.

## Mitigation Strategies

| Strategy | Implementation |
|----------|---------------|
| **Multiple fallback selectors** | Don't rely on single CSS selector |
| **Accessibility tree fallback** | Use aria/role attributes when CSS fails |
| **Capture status indicator** | Green = capturing, Red = failed |
| **Automated health checks** | Verify extraction accuracy |
| **Rapid-response playbook** | When major platforms ship UI changes |

## Platform-Specific Selectors

| Platform | Primary Selector | Fallback |
|----------|-----------------|----------|
| **ChatGPT** | `[data-message-author-role]` | `article` elements |
| **Claude** | `[data-testid="human-turn"]` | `[class*="message"]` |
| **Cursor** | IDE-integrated chat panels | Text content detection |
| **Perplexity** | Search results + AI synthesis | Source link preservation |

---

**END OF ARCHITECTURE DOCUMENT**
