# LUMEN BUILDING GUIDE
## Step-by-Step Roadmap: From Zero to Production

---

## HOW TO USE THIS GUIDE

This is your **single source of truth** for building Lumen. Each phase has:
- **Goal** — What you're building
- **Prerequisites** — What must exist before starting
- **Tasks** — Exact steps to complete (in order)
- **Verification** — How to know you're done
- **Exit Criteria** — Must pass before moving to next phase

---

# PHASE 0: VALIDATION (Week 1-6)
## "Prove someone cares before you build anything real"

### Goal
Validate that users want to capture AI conversations. No backend. No auth. Just Chrome extension + local storage.

### Current State
- ✅ Chrome extension exists (`extension/` folder)
- ✅ ChatGPT + Claude content scripts work
- ✅ Auto-summarization via Groq API works
- ❌ No metrics tracking
- ❌ No backend
- ❌ No README

### Tasks

#### 0.1 — Fix Foundation
- [ ] Create `README.md` with project description
- [ ] Create `.gitignore` for Node.js
- [ ] Fix TypeScript setup (extension uses JS but has tsconfig)
- [ ] Add extension icons (16, 48, 128 px)
- [ ] Test extension loads in Chrome without errors

#### 0.2 — Add Metrics Tracking
- [ ] Track installs (use `chrome.storage.local`)
- [ ] Track "Save" button clicks
- [ ] Track 7-day return rate
- [ ] Add simple NPS survey in side panel (1-10 rating)

#### 0.3 — Deploy & Measure
- [ ] Package extension as `.zip`
- [ ] Submit to Chrome Web Store (or share as unlisted)
- [ ] Get 10-20 beta users
- [ ] Run for 6 weeks
- [ ] Collect metrics weekly

### Kill Criteria
| Metric | Target | If Not Met |
|--------|--------|------------|
| Install-to-active rate | >40% | Reconsider extension UX |
| Save click rate | >30% | Improve summary quality |
| 7-day return rate | >25% | Add more capture sources |
| NPS | >40 | Talk to users, iterate |

**DO NOT proceed to Phase 1 if any metric fails.**

---

# PHASE 1: CORE LOOP (Week 7-14)
## "One user, one chat, one source of truth"

### Goal
Build the minimal backend so one user can capture text, search it, and chat with it.

### Prerequisites
- Phase 0 metrics validated ✅
- Decision made on tech stack (see below)

### Tech Stack Decision

| Component | Options | Recommendation |
|-----------|---------|----------------|
| Backend | NestJS, Express, Fastify | **NestJS** (structured, scalable) |
| Database | PostgreSQL+pgvector, SQLite, Supabase | **Supabase** (fastest to start) |
| Vector DB | Pinecone, pgvector, Weaviate | **Pinecone** (managed, free tier) |
| AI | OpenAI, Groq, Anthropic | **OpenAI** (embeddings) + **Groq** (chat, free) |
| Frontend | Next.js, Vite+React, SvelteKit | **Next.js 14** (App Router) |

### Tasks

#### 1.1 — Project Scaffolding
- [ ] Create monorepo structure:
  ```
  lumen/
  ├── extension/          # Chrome extension (exists)
  ├── frontend/           # Next.js web app
  ├── backend/            # NestJS API
  ├── ai-service/         # Python FastAPI (optional for now)
  ├── shared/             # Shared TypeScript types
  ├── docker/             # Docker Compose
  └── docs/               # Documentation
  ```
- [ ] Initialize Next.js 14 project with Tailwind + shadcn/ui
- [ ] Initialize NestJS project
- [ ] Create `docker-compose.yml` with PostgreSQL + Redis
- [ ] Set up environment variables (`.env.example`)

#### 1.2 — Database Schema
- [ ] Create Supabase project OR run PostgreSQL locally
- [ ] Create tables (copy from `ARCHITECTURE.md` lines 276-500):
  - `users` (minimal: id, email, name)
  - `documents` (id, user_id, title, content, chunk_count)
  - `chunks` (id, document_id, chunk_index, text, pinecone_id)
  - `chat_messages` (id, user_id, role, content, sources)
- [ ] Enable pgvector extension
- [ ] Create indexes

#### 1.3 — Backend API (NestJS)
- [ ] Set up NestJS project with TypeScript
- [ ] Install dependencies: `@nestjs/config`, `@nestjs/jwt`, `prisma`, `@prisma/client`
- [ ] Create modules:
  ```
  src/
  ├── auth/           # Register, Login, JWT
  ├── documents/      # CRUD for documents
  ├── chunks/         # Chunk management
  ├── chat/           # RAG chat endpoint
  └── common/         # Guards, decorators, pipes
  ```
- [ ] Implement endpoints:
  - `POST /auth/register` — Create account
  - `POST /auth/login` — Get JWT token
  - `POST /api/capture` — Ingest text → chunk → embed → store
  - `GET /api/documents` — List user's documents
  - `DELETE /api/documents/:id` — Delete document
  - `POST /api/chat` — RAG query
  - `GET /api/health` — Health check
- [ ] Add input validation (class-validator)
- [ ] Add error handling (NestJS filters)

#### 1.4 — AI Integration
- [ ] Set up OpenAI account + API key
- [ ] Set up Pinecone account (free tier)
- [ ] Create embedding service:
  - Accept text → call OpenAI `text-embedding-3-small` → return vector
  - Store vector in Pinecone with metadata
- [ ] Create RAG chat service:
  - Accept question → embed question → search Pinecone → get top 5 chunks
  - Build prompt with context → call Groq (Llama 3.3 70B) → return answer
  - Include source attribution in response
- [ ] Implement chunking logic:
  - Use LangChain's `RecursiveCharacterTextSplitter`
  - Default: 1000 chars, 200 overlap
  - Preserve metadata (source_id, chunk_index)

#### 1.5 — Frontend (Next.js)
- [ ] Set up Next.js 14 with App Router
- [ ] Install: `tailwindcss`, `shadcn/ui`, `@tanstack/react-query`, `zustand`
- [ ] Create pages:
  - `/` — Landing page
  - `/login` — Login form
  - `/register` — Registration form
  - `/dashboard` — Main app (capture + chat)
- [ ] Build capture component:
  - Textarea with rich text support
  - "Capture" button (Cmd+Enter shortcut)
  - Chunk preview after capture
  - Document list (title, date, chunk count)
- [ ] Build chat component:
  - Message list (user + assistant bubbles)
  - Input box with send button
  - Source chips showing which documents were used
  - Streaming responses (SSE)
- [ ] Connect to backend API
- [ ] Add authentication flow (JWT in localStorage)

#### 1.6 — Connect Extension to Backend
- [ ] Add "Sync to Cloud" button in extension side panel
- [ ] When clicked, send captured conversations to backend API
- [ ] Backend stores in database + embeds in Pinecone
- [ ] User can then chat with captured content in web app

### Verification
- [ ] Register a new user
- [ ] Capture 5 text snippets via web app
- [ ] See them in document list
- [ ] Ask a question in chat
- [ ] Get answer with source attribution
- [ ] Extension can sync to backend

### Exit Criteria
- [ ] All 6 API endpoints work
- [ ] Frontend shows capture + chat
- [ ] RAG returns accurate answers
- [ ] Can register/login
- [ ] Extension syncs to backend

---

# PHASE 2: CHAINS & GRAPH (Week 15-22)
## "Isolated workspaces + knowledge connections"

### Goal
Add chain (workspace) isolation and basic knowledge graph.

### Tasks

#### 2.1 — Chain System
- [ ] Create `chains` table + NestJS module
- [ ] CRUD endpoints: create, list, update, delete chains
- [ ] Each chain is an isolated workspace
- [ ] Documents and chats belong to a chain
- [ ] Frontend: chain selector in dashboard
- [ ] Chain settings (name, description, template type)

#### 2.2 — Node System
- [ ] Create `nodes` table + NestJS module
- [ ] After capture, AI generates structured summary (node)
- [ ] Node fields: raw_summary, enhanced_summary, intent, entities, sentiment
- [ ] Enhancement levels: 0=raw, 1=AI-enhanced, 2=user-curated
- [ ] Frontend: node list view with expand/collapse

#### 2.3 — Edge System
- [ ] Create `edges` table + NestJS module
- [ ] After capture, AI detects relationships between nodes
- [ ] Edge fields: source_node, target_node, relationship, confidence
- [ ] Basic graph visualization (React Flow)
- [ ] Click node → see connected nodes

#### 2.4 — Search
- [ ] Hybrid search endpoint:
  - Semantic search (vector similarity)
  - Keyword search (PostgreSQL full-text)
  - Graph search (traverse edges)
- [ ] Frontend: search bar with filters
- [ ] Results ranked by relevance

### Verification
- [ ] Create a chain, add documents
- [ ] Nodes created automatically from documents
- [ ] Edges detected between related nodes
- [ ] Search returns relevant results
- [ ] Graph view shows node connections

---

# PHASE 3: UNIVERSAL CAPTURE (Week 23-30)
## "Capture everything, not just text"

### Goal
Support PDF, audio, video, URLs, and AI conversation platforms.

### Tasks

#### 3.1 — Document Ingestion
- [ ] PDF upload + text extraction (use `marker` or `pymupdf`)
- [ ] Word/PowerPoint support (`python-docx`, `python-pptx`)
- [ ] CSV/Excel support (`pandas`)
- [ ] File storage: Cloudflare R2 or S3
- [ ] Upload progress UI
- [ ] Batch upload (up to 10 files)

#### 3.2 — URL Capture
- [ ] Paste URL → fetch → extract content (use `trafilatura`)
- [ ] Metadata extraction (title, author, date)
- [ ] Link preview in document list

#### 3.3 — Audio/Video
- [ ] Upload audio → transcribe (Whisper API)
- [ ] Upload video → extract audio → transcribe
- [ ] Timestamped transcription
- [ ] Speaker diarization (optional)

#### 3.4 — Extension Expansion
- [ ] Add Cursor content script
- [ ] Add Perplexity content script
- [ ] Improve ChatGPT/Claude capture reliability
- [ ] Auto-capture on conversation end

#### 3.5 — Templates
- [ ] Pre-built templates (Meeting Notes, Book Notes, Research, etc.)
- [ ] User can create custom templates
- [ ] Template-driven capture form
- [ ] AI auto-matches template to content

### Verification
- [ ] Upload PDF → chat with its content
- [ ] Paste URL → capture article
- [ ] Upload audio → transcribe → searchable
- [ ] Extension captures from 4+ AI platforms

---

# PHASE 4: POLISH & PWA (Week 31-38)
## "Production-ready experience"

### Goal
Polish UI, add mobile PWA, implement auth properly, prepare for launch.

### Tasks

#### 4.1 — Auth & Security
- [ ] Email verification flow
- [ ] Password reset flow
- [ ] OAuth (Google, GitHub)
- [ ] Rate limiting (Redis)
- [ ] CORS configuration
- [ ] Input sanitization

#### 4.2 — UI Polish
- [ ] Dark mode (system + manual toggle)
- [ ] Keyboard shortcuts (Cmd+K, Cmd+/, etc.)
- [ ] Onboarding flow for new users
- [ ] Loading states and skeleton screens
- [ ] Error boundaries and retry logic
- [ ] Responsive design (mobile-first)

#### 4.3 — Mobile PWA
- [ ] Service worker for offline support
- [ ] App manifest for install
- [ ] Touch-optimized capture
- [ ] Mobile chat interface

#### 4.4 — Performance
- [ ] API response caching (Redis)
- [ ] Database query optimization
- [ ] Image/asset optimization
- [ ] Lighthouse score >90

#### 4.5 — Monitoring
- [ ] Error tracking (Sentry)
- [ ] Analytics (PostHog or Plausible)
- [ ] API health monitoring
- [ ] Database performance monitoring

### Verification
- [ ] Lighthouse score >90
- [ ] Works offline (basic caching)
- [ ] Mobile installable as PWA
- [ ] Auth flow complete (register → verify → login → reset)

---

# PHASE 5: AGENT LAYER (Week 39-50)
## "AI agents that remember"

### Goal
Enable AI agents to use Lumen as their memory layer.

### Tasks

#### 5.1 — Agent API
- [ ] API key management (per-agent keys)
- [ ] Agent-specific endpoints:
  - `POST /agent/memory/store` — Store memory
  - `POST /agent/memory/search` — Search memories
  - `POST /agent/context` — Get context for task
- [ ] Rate limiting per agent
- [ ] Usage tracking and billing

#### 5.2 — Agent Integrations
- [ ] LangChain integration
- [ ] LlamaIndex integration
- [ ] CrewAI integration
- [ ] AutoGen integration

#### 5.3 — Advanced Features
- [ ] Temporal queries ("What did I discuss last week?")
- [ ] Cross-chain search
- [ ] Automated edge detection (AI finds connections)
- [ ] Knowledge graph analytics

#### 5.4 — Enterprise
- [ ] Team workspaces
- [ ] RBAC (role-based access)
- [ ] SSO (SAML, OIDC)
- [ ] Audit logging
- [ ] Data export (GDPR compliance)

### Verification
- [ ] Agent can store and retrieve memories
- [ ] LangChain integration works
- [ ] Team workspace with multiple users
- [ ] SSO authentication works

---

# PHASE 6: SCALE & MONETIZE (Week 51+)
## "From product to business"

### Goal
Scale infrastructure, implement pricing, grow user base.

### Tasks

#### 6.1 — Infrastructure
- [ ] Kubernetes deployment (or Railway/Render)
- [ ] Auto-scaling policies
- [ ] CDN for static assets
- [ ] Database replication
- [ ] Disaster recovery plan

#### 6.2 — Monetization
- [ ] Stripe integration
- [ ] Free tier (limited captures, storage)
- [ ] Pro tier ($19/mo — unlimited)
- [ ] Team tier ($49/mo per seat)
- [ ] Enterprise tier (custom pricing)

#### 6.3 — Growth
- [ ] Landing page optimization
- [ ] SEO for AI memory keywords
- [ ] Content marketing (blog, tutorials)
- [ ] Product Hunt launch
- [ ] Hacker News launch

#### 6.4 — Rust Performance Layer
- [ ] High-performance chunking service
- [ ] Graph traversal optimization
- [ ] Vector search acceleration
- [ ] gRPC protocol between services

### Verification
- [ ] Handles 1000+ concurrent users
- [ ] Payment flow works
- [ ] Can upgrade/downgrade plans
- [ ] Infrastructure auto-scales

---

# APPENDIX A: TECH STACK SUMMARY

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Chrome Extension** | Manifest V3, Vanilla JS | Capture AI conversations |
| **Frontend** | Next.js 14, React 18, Tailwind, shadcn/ui | Web app UI |
| **Backend** | NestJS, TypeScript, Prisma | API orchestration |
| **Database** | PostgreSQL 16 + pgvector | Primary data store |
| **Cache** | Redis 7, BullMQ | Caching, queues, sessions |
| **Vector DB** | Pinecone (or pgvector) | Semantic search |
| **AI** | OpenAI (embeddings), Groq (chat) | AI processing |
| **File Storage** | Cloudflare R2 | PDFs, audio, video |
| **Auth** | Passport.js, JWT | Authentication |
| **Monitoring** | Sentry, PostHog | Error tracking, analytics |
| **Deployment** | Docker, Vercel, Railway | Hosting |

---

# APPENDIX B: DATABASE SCHEMA (Quick Reference)

See `ARCHITECTURE.md` lines 276-500 for full schema. Key tables:

- **users** — User accounts
- **chains** — Isolated workspaces
- **documents** — Source material
- **nodes** — Knowledge units (AI-generated summaries)
- **edges** — Relationships between nodes
- **chat_messages** — Conversation history
- **captures** — Raw ingested content
- **templates** — Capture templates

---

# APPENDIX C: API ENDPOINTS

| Method | Endpoint | Phase | Description |
|--------|----------|-------|-------------|
| POST | /auth/register | 1 | Create account |
| POST | /auth/login | 1 | Get JWT |
| POST | /api/capture | 1 | Ingest text |
| GET | /api/documents | 1 | List documents |
| DELETE | /api/documents/:id | 1 | Delete document |
| POST | /api/chat | 1 | RAG chat |
| GET | /api/health | 1 | Health check |
| CRUD | /api/chains | 2 | Chain management |
| CRUD | /api/nodes | 2 | Node management |
| CRUD | /api/edges | 2 | Edge management |
| POST | /api/search | 2 | Hybrid search |
| POST | /api/upload | 3 | File upload |
| POST | /api/url | 3 | URL capture |
| POST | /api/audio | 3 | Audio transcription |
| POST | /agent/memory/store | 5 | Agent memory |
| POST | /agent/memory/search | 5 | Agent search |

---

# APPENDIX D: FOLDER STRUCTURE (Final)

```
lumen/
├── BUILDING_GUIDE.md              # This file
├── ARCHITECTURE.md                # Full architecture
├── MEMORY_ENGINE.md               # API product spec
├── Lumen_Build_Roadmap_V0.1_to_V2.0.md  # Detailed roadmap
│
├── extension/                     # Chrome Extension
│   ├── manifest.json
│   ├── package.json
│   ├── icons/
│   └── src/
│       ├── background/
│       ├── content/
│       └── sidepanel/
│
├── frontend/                      # Next.js Web App
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── app/                   # App Router pages
│       ├── components/            # React components
│       ├── lib/                   # Utilities
│       └── styles/                # CSS
│
├── backend/                       # NestJS API
│   ├── package.json
│   ├── nest-cli.json
│   └── src/
│       ├── auth/
│       ├── chains/
│       ├── nodes/
│       ├── edges/
│       ├── documents/
│       ├── chat/
│       ├── search/
│       └── common/
│
├── ai-service/                    # Python FastAPI (Phase 3+)
│   ├── requirements.txt
│   └── src/
│
├── shared/                        # Shared TypeScript types
│   └── types/
│
├── docker/                        # Docker Compose
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   └── Dockerfile.*
│
├── docs/                          # Documentation
│   ├── api/
│   ├── deployment/
│   └── user-guides/
│
└── .github/                       # CI/CD
    └── workflows/
```

---

# APPENDIX E: WEEKLY cadence

| Week | Phase | Focus | Deliverable |
|------|-------|-------|-------------|
| 1-2 | 0 | Fix extension | Working Chrome extension |
| 3-4 | 0 | Add metrics | Track installs, saves, returns |
| 5-6 | 0 | Deploy & measure | 10-20 beta users, metrics collected |
| 7-8 | 1 | Scaffolding | Monorepo, Next.js, NestJS running |
| 9-10 | 1 | Database + Auth | Users can register/login |
| 11-12 | 1 | Capture + Chat | Text capture, RAG chat works |
| 13-14 | 1 | Extension sync | Extension → backend → web app |
| 15-16 | 2 | Chains | Isolated workspaces |
| 17-18 | 2 | Nodes | AI-generated summaries |
| 19-20 | 2 | Edges | Knowledge graph |
| 21-22 | 2 | Search | Hybrid search works |
| 23-24 | 3 | Documents | PDF, Word, Excel upload |
| 25-26 | 3 | URL + Audio | URL capture, transcription |
| 27-28 | 3 | Extension expand | Cursor, Perplexity support |
| 29-30 | 3 | Templates | Pre-built capture templates |
| 31-32 | 4 | Auth security | OAuth, rate limiting |
| 33-34 | 4 | UI polish | Dark mode, shortcuts, onboarding |
| 35-36 | 4 | PWA | Mobile installable |
| 37-38 | 4 | Performance + Monitoring | Lighthouse >90, Sentry |
| 39-42 | 5 | Agent API | API keys, agent endpoints |
| 43-46 | 5 | Integrations | LangChain, LlamaIndex |
| 47-50 | 5 | Enterprise | Teams, RBAC, SSO |
| 51+ | 6 | Scale | Infrastructure, pricing, growth |

---

# APPENDIX F: DECISION LOG

Record major decisions here:

| Date | Decision | Rationale | Alternatives Considered |
|------|----------|-----------|------------------------|
| | | | |
| | | | |
| | | | |

---

# QUICK START (If You're Starting Today)

1. **Week 1**: Read this guide + ARCHITECTURE.md
2. **Week 2**: Set up monorepo, install dependencies
3. **Week 3**: Create database schema
4. **Week 4**: Build auth endpoints
5. **Week 5**: Build capture endpoint
6. **Week 6**: Build chat endpoint
7. **Week 7**: Build frontend
8. **Week 8**: Connect everything

**You should have a working MVP by Week 8.**

---

*Last updated: July 2026*
*This is a living document. Update as decisions are made.*
