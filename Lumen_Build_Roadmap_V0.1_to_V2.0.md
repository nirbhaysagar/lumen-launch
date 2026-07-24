# LUMEN — COMPLETE VERSION-BY-VERSION BUILD DOCUMENT
## V0.1 Through V2.0: Features, Functions, Iterations & Architecture
### Integrating Context Graph Platform Insights & Competitive Intelligence

---

# TABLE OF CONTENTS

1. [Product Identity & Positioning](#product-identity--positioning)
2. [V0.1 — The Core Loop](#v01--the-core-loop)
3. [V0.2 — Universal Capture](#v02--universal-capture)
4. [V0.3 — The Brain](#v03--the-brain)
5. [V0.4 — Action Layer](#v04--action-layer)
6. [V1.0 — Enterprise Ready](#v10--enterprise-ready)
7. [V2.0 — Agent Infrastructure](#v20--agent-infrastructure)
8. [Cross-Cutting Concerns](#cross-cutting-concerns)
9. [Iteration Philosophy](#iteration-philosophy)
10. [Appendix: Context Graph Integration](#appendix-context-graph-integration)

---

# PRODUCT IDENTITY & POSITIONING

## Name: LUMEN
**Tagline:** *"Your memory. Your context. Your Lumen."*

## Core Narrative (From Context Graph Analysis)
**"AI platforms own the model. You own your context."**

Lumen is the memory layer AI platforms should have built but didn't. It sits above all AI tools — not replacing any of them, but owning the persistent context that flows between them. When ChatGPT forgets, Claude loses track, and Cursor starts fresh — Lumen remembers everything.

## The Problem (Documented, Real, Urgent)

| Evidence | Source | What It Means for Lumen |
|----------|--------|------------------------|
| ChatGPT memory catastrophic failure — users lost years of context overnight | Feb 2025 incident | **Marketing ammunition:** "ChatGPT lost your memories. Lumen won't." |
| ChatGPT memory limited to ~1,200–1,400 words of compressed summaries | OpenAI documentation | **Differentiation:** Lumen has no artificial limit |
| "Context collapse" — personal data spills into professional queries | Simon Willison documented | **Product insight:** Chain isolation prevents cross-contamination |
| 57% of employees use personal GenAI accounts for work | Enterprise research | **B2B opportunity:** Shadow AI governance |
| High shadow AI usage = $670,000 higher breach costs | Security research | **Enterprise value:** Compliance and audit trail |
| AI-driven knowledge management: $9.6B (2025) → $251B (2034) at 43.7% CAGR | Market research | **Market validation:** Massive TAM |
| AI agent memory layer: $6.27B (2026) → $28.45B (2030) | Market research | **Technical validation:** Memory is infrastructure, not a feature |

## Competitive Positioning (From Context Graph Quadrant Analysis)

Lumen occupies the **top-right quadrant**: Cross-Platform Breadth + Deep Context Retention.

| Competitor | Position | Lumen's Advantage |
|------------|----------|-------------------|
| **ChatGPT Memory** | Broad but Shallow | Lumen is deeper, user-owned, model-agnostic |
| **Claude Projects** | Deep but Narrow (one tool) | Lumen works across ALL tools |
| **Mem.ai** | Deep but Narrow (workspace only) | Lumen captures from everywhere, not just one workspace |
| **Granola** | Deep but Narrow (meetings only) | Lumen captures everything, not just meetings |
| **Mem0** | Infrastructure only | Lumen is the end-user product on top of memory infrastructure |
| **Notion AI** | Deep but Narrow (Notion only) | Lumen captures external AI tools, not just Notion content |
| **Reflect** | Deep but Narrow (manual capture) | Lumen auto-captures, no manual work |
| **Obsidian** | Deep but Narrow (manual, local) | Lumen auto-captures and auto-connects |

## The Three-Layer Model (Adapted from Context Graph)

| Layer | What the User Sees | Technical Function | Value Proposition |
|-------|-------------------|-------------------|-------------------|
| **Front Side** | Chrome side panel floating over any AI tool | Content scripts capture DOM mutations in real-time; background worker queues context for summarization | Never lose context when switching tools |
| **Chain Layer** | Isolated workspaces per task (research, coding, planning) | Each conversation runs in an isolated chain; raw chat is compressed into structured summary nodes | Each task stays contained; no cross-contamination |
| **Back Side** | Full node editor for power users | TipTap editor with template fields, confidence indicators, AI-assist for gap filling; enhancement levels track user curation | Your graph gets better the more you curate it |

**Lumen's addition:** A fourth layer — **The Action Layer** — where knowledge becomes execution (workflows, integrations, agent commands).

---

# V0.1 — THE CORE LOOP

## Version Philosophy
**"One person, one chat, one source of truth."**

Before building anything else, prove that a single user can capture information and have a meaningful conversation with it. This is the atomic unit of Lumen. Everything else is an extension of this loop.

**Phase 0 Validation (From Context Graph):** Build one thing: a Chrome extension that, after any ChatGPT or Claude conversation exceeds 10 messages, shows a side panel with a 3-sentence summary and a 'Save to workspace' button. No backend. No auth. Just measure: do they click Save?

**Validation Metrics (Hard Kill Criteria):**
| Metric | Target | Validates |
|--------|--------|-----------|
| Install-to-active rate | >40% | Extension captures attention |
| "Save" click rate | >30% of conversations | Users value persistence |
| Return rate (7-day) | >25% | Habit formation begins |
| NPS | >40 | Users would recommend it |

**If all four are NOT hit within 6 weeks:** Iterate on capture UX or summary quality. Do NOT proceed to V0.1 backend until validated.

---

## V0.1.0 — Basic Ingestion & Chat

### Features

#### Feature 1: Text Capture
**What it does:** Accepts text input through multiple channels and stores it for later retrieval.

**Functions:**
- Manual text entry via web form (textarea with rich text support)
- Copy-paste capture (preserves formatting)
- Bulk text import (paste large blocks, auto-chunked)
- Auto-save drafts (localStorage backup before submission)
- Character count and chunk preview (shows how text will be split)

**User Flow:**
1. User opens Lumen web app
2. Sees a clean capture box (Notion-like simplicity)
3. Types or pastes text
4. Clicks "Capture" or presses Cmd+Enter
5. Sees confirmation: "Captured. 3 chunks created."
6. Can immediately ask questions in the chat panel

#### Feature 2: Intelligent Chunking
**What it does:** Breaks long text into semantically meaningful pieces for better retrieval.

**Functions:**
- Recursive character splitting (default: 1000 chars, 200 overlap)
- Semantic boundary detection (splits at paragraph/sentence boundaries when possible)
- Metadata preservation (each chunk retains source document ID, position index, total chunks)
- Chunk preview UI (user sees how their text was split)
- Configurable chunk size (advanced setting)

**Technical Details:**
- Uses LangChain's RecursiveCharacterTextSplitter
- Chunk metadata: `{source_id, chunk_index, total_chunks, created_at, text_preview}`
- Overlap ensures context continuity between chunks

#### Feature 3: Embedding & Vector Storage
**What it does:** Converts text chunks into numerical vectors and stores them for semantic search.

**Functions:**
- Async embedding generation via OpenAI API
- Batch processing (up to 100 chunks per API call)
- Duplicate detection (skip re-embedding identical content)
- Vector upsert with metadata
- Index health monitoring (count of vectors, index status)

**Technical Details:**
- Model: `text-embedding-3-small` (1536 dimensions, cost-effective)
- Vector DB: Pinecone Serverless or Weaviate Cloud
- Metadata stored with each vector: `{source_id, chunk_index, text_preview, created_at}`
- Namespace: single namespace per user (multi-tenancy comes later)

#### Feature 4: Conversational Retrieval
**What it does:** Answers user questions using captured content as context.

**Functions:**
- Single-turn Q&A (question -> retrieve -> generate answer)
- Source attribution (answer includes which document/chunk was used)
- Confidence scoring (low confidence triggers "I don't have enough information")
- Conversation history (last 10 messages retained for context)
- Regenerate answer (if user is unsatisfied)

**User Flow:**
1. User types: "What did I capture about pricing?"
2. System embeds the query
3. Performs similarity search (top-k=5 chunks)
4. Feeds chunks + query to LLM with RAG prompt
5. Returns: "Based on your notes from June 20th, you mentioned three pricing tiers..."
6. Shows source chips: "Source: Pricing Notes (Chunk 2/5)"

#### Feature 5: Simple Document Management
**What it does:** Basic CRUD for captured content.

**Functions:**
- List all captured documents (title, date, chunk count)
- Delete document (cascading delete of chunks)
- Edit document (re-chunk and re-embed on save)
- Search documents by title (simple keyword search)
- Document detail view (see all chunks, preview text)

### UI/UX Specifications

**Layout:**
```
+-----------------------------------------+
|  Logo    Capture    Chat    Settings    |  <- Top Nav
+-----------------------------------------+
|                                         |
|  +--------------+  +-----------------+  |
|  |              |  |                 |  |
|  |   CAPTURE    |  |     CHAT        |  |
|  |   (Left)     |  |    (Right)      |  |
|  |              |  |                 |  |
|  |  [Text Area] |  |  [Messages]     |  |
|  |              |  |                 |  |
|  |  [Capture v] |  |  [Input____]    |  |
|  |              |  |                 |  |
|  +--------------+  +-----------------+  |
|                                         |
+-----------------------------------------+
```

**Design Principles:**
- Minimal chrome. Content is the interface.
- No folders, no tags, no manual organization.
- Capture box is always one keystroke away (Cmd+K shortcut).
- Chat feels like iMessage, not a terminal.

### Technical Architecture

```
+-----------------+
|   Next.js 14    |  (App Router, Server Actions)
|   React + TS    |
|   Tailwind CSS  |
|   shadcn/ui     |
+--------+--------+
         |
    +----+----+
    |         |
+---v---+  +--v----+
|FastAPI|  |Supabase|
|Python |  |(Auth + |
|API    |  |SQLite) |
+---+---++  +-------+
    |
    | HTTP
    |
+---v-------------+
|  OpenAI API     |
|  - Embeddings   |
|  - Chat (GPT)   |
+-----------------+
    |
    |
+---v-------------+
|  Pinecone       |
|  Serverless     |
|  (Vector DB)    |
+-----------------+
```

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/capture | Ingest text, chunk, embed, store |
| GET | /api/documents | List all documents for user |
| DELETE | /api/documents/{id} | Delete document and chunks |
| POST | /api/chat | Send message, retrieve, generate answer |
| GET | /api/health | System status |

**Database Schema (SQLite/Supabase):**

```sql
-- Documents table
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    title TEXT,
    content TEXT,
    chunk_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Chunks table (for reference, vectors stored in Pinecone)
CREATE TABLE chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    chunk_index INTEGER,
    text_content TEXT,
    pinecone_id TEXT, -- reference to vector DB
    created_at TIMESTAMP DEFAULT NOW()
);

-- Chat history
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    role TEXT CHECK (role IN ('user', 'assistant')),
    content TEXT,
    sources JSONB, -- array of source references
    created_at TIMESTAMP DEFAULT NOW()
);
```

**RAG Prompt Template:**

```
You are Lumen, a helpful assistant that answers questions based on the user's captured notes and documents.

INSTRUCTIONS:
- Answer based ONLY on the provided context
- If the context doesn't contain the answer, say "I don't have information about that in your captured content."
- Cite sources using [Source: Title] format
- Be concise but complete
- If multiple sources conflict, mention the discrepancy

CONTEXT:
{retrieved_chunks}

USER QUESTION:
{user_question}

ANSWER:
```

---

## V0.1.1 — Chat Improvements

### New Features

#### Feature 1: Streaming Responses
**What it does:** LLM responses stream token-by-token instead of waiting for full generation.

**Functions:**
- Server-Sent Events (SSE) for streaming
- Typing indicator animation
- Cancel generation (stop button)
- Retry failed generation

**User Impact:** Feels instant. Perceived speed improves 10x.

#### Feature 2: Follow-up Questions
**What it does:** Suggests logical next questions based on the conversation.

**Functions:**
- AI-generated follow-ups ("Would you like to know about X?")
- One-click follow-up buttons
- Follow-up history (click to see previous suggestions)

#### Feature 3: Message Editing
**What it does:** Edit previous messages and regenerate the conversation from that point.

**Functions:**
- Edit any user message
- Branching conversations (keep original + new branch)
- Delete single messages
- Clear entire chat history

#### Feature 4: Export Chat
**What it does:** Export conversation as markdown or PDF.

**Functions:**
- Export as .md (with source links)
- Export as .pdf (formatted)
- Share link (public or private)

---

## V0.1.2 — Capture Enhancements

### New Features

#### Feature 1: URL Capture
**What it does:** Paste a URL, fetch and extract article content.

**Functions:**
- URL parsing and content extraction
- Article text extraction (bypass paywalls where legal)
- Metadata capture (title, author, publish date)
- Link preview card in document list

**Technical:** Uses `trafilatura` or `readability-lxml` for content extraction.

#### Feature 2: Quick Capture Widget
**What it does:** Floating capture button accessible from any page.

**Functions:**
- Floating action button (FAB) in bottom-right
- Expandable to full capture form
- Keyboard shortcut: Cmd+Shift+L
- Recent captures quick view

#### Feature 3: Capture Templates
**What it does:** Pre-structured capture formats for common use cases.

**Templates (From Context Graph Analysis):**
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

#### Feature 4: Auto-Title Generation
**What it does:** AI generates a meaningful title from content.

**Functions:**
- Extract key topic
- Generate 3 title options
- User can edit or accept
- Fallback to first sentence if generation fails

---

## V0.1.3 — First Polish

### New Features

#### Feature 1: Dark Mode
**What it does:** Toggle between light and dark themes.

**Functions:**
- System preference detection
- Manual toggle
- Persistent preference
- All components themed

#### Feature 2: Keyboard Shortcuts
**What it does:** Power-user keyboard navigation.

**Shortcuts:**
- `Cmd+K` — Open capture
- `Cmd+/` — Focus chat input
- `Cmd+Shift+D` — Toggle dark mode
- `Esc` — Close modals
- `Cmd+Enter` — Submit capture

#### Feature 3: Mobile Responsive
**What it does:** Usable on mobile browsers.

**Functions:**
- Single-column layout on mobile
- Bottom sheet for capture
- Swipe gestures for navigation
- Touch-optimized buttons

#### Feature 4: Onboarding Flow
**What it does:** Guides new users through first capture and first chat.

**Functions:**
- Welcome modal with value proposition
- Demo capture (pre-filled example)
- Guided first chat question
- Progress indicator (3 steps)

---

# V0.2 — UNIVERSAL CAPTURE

## Version Philosophy
**"Capture everything, not just text. Your brain doesn't discriminate by format."**

V0.2 transforms Lumen from a text-only tool into a universal knowledge capture system. Audio, video, documents, web pages, AI conversations — everything becomes queryable.

**From Context Graph:** The Chrome extension becomes the primary capture channel for AI tool conversations. This is the "live where your users already work" strategy — Grammarly reached 30M daily users through their free Chrome extension. Loom grew to 25M users the same way.

---

## V0.2.0 — Document Ingestion

### Features

#### Feature 1: PDF Processing
**What it does:** Upload PDFs, extract text with structure preservation.

**Functions:**
- Drag-and-drop PDF upload
- Multi-file upload (batch up to 10 files)
- Text extraction with layout awareness
- Table detection and structured extraction
- Image extraction (with OCR for text-in-images)
- Progress indicator during processing
- Error handling for corrupted/scanned PDFs

**Technical Details:**
- Primary: `marker` (best quality, handles complex layouts)
- Fallback: `pymupdf` (faster, simpler PDFs)
- For scanned PDFs: OCR via `pytesseract` or API
- Chunking respects document structure (headings, sections)

**User Flow:**
1. User drags 3 PDFs onto capture area
2. Sees upload progress (0% -> 100%)
3. Processing indicator: "Extracting text... 2/3 documents"
4. Completion: "3 documents captured. 47 chunks created."
5. Can immediately chat: "What do these documents say about Q3 revenue?"

#### Feature 2: Word & PowerPoint Support
**What it does:** Upload .docx, .pptx files.

**Functions:**
- .docx text extraction (paragraphs, headings, lists)
- .pptx slide-by-slide extraction
- Speaker notes capture (PPTX)
- Image extraction from slides
- Table extraction from documents

**Technical:** Uses `python-docx` and `python-pptx` libraries.

#### Feature 3: Spreadsheet Ingestion
**What it does:** Upload .csv, .xlsx files.

**Functions:**
- CSV/Excel parsing
- Sheet selection (multi-sheet Excel)
- Header row detection
- Data type inference
- Natural language querying ("What was the revenue in March?")

**Technical:**
- Converts tabular data to structured text format
- Stores original file for download
- Creates summary statistics automatically

#### Feature 4: Image OCR
**What it does:** Upload images, extract text via OCR.

**Functions:**
- JPG, PNG, WebP, HEIC support
- Text extraction via OCR
- Handwriting recognition (basic)
- Screenshot optimization
- EXIF metadata capture (date taken, location)

**Technical:**
- Primary: OpenAI GPT-4o Vision API (best accuracy)
- Fallback: Google Vision API or Tesseract
- Image preprocessing (deskew, contrast enhancement)

---

## V0.2.1 — Audio Capture

### Features

#### Feature 1: Audio Upload & Transcription
**What it does:** Upload audio files, get searchable transcript.

**Functions:**
- MP3, WAV, M4A, FLAC support
- Upload via drag-drop or file picker
- Async transcription (queue-based)
- Progress tracking (uploading -> transcribing -> processing -> done)
- Transcript viewer with timestamp navigation
- Speaker diarization (basic: "Speaker 1", "Speaker 2")

**Technical:**
- OpenAI Whisper API (`whisper-1`)
- Cost: ~$0.006/minute
- Batch processing for multiple files
- Stores original audio + transcript + chunks

#### Feature 2: Voice Memo Recording
**What it does:** Record audio directly in the app.

**Functions:**
- Browser-based recording (MediaRecorder API)
- Mobile app recording (React Native or PWA)
- Pause/resume recording
- Visual waveform during recording
- Auto-transcribe on stop
- Background noise reduction (basic)

**User Flow:**
1. Click microphone icon
2. "Recording..." with waveform visualization
3. Click stop
4. Auto-transcribes in background
5. Notification: "Transcription complete. 12 chunks created."

#### Feature 3: Podcast & Meeting Integration
**What it does:** Import from podcast platforms and meeting tools.

**Functions:**
- RSS feed import (podcasts)
- Apple Podcasts / Spotify link paste
- Zoom cloud recording import (OAuth)
- Google Meet recording import
- Teams meeting recording import

#### Feature 4: Audio Search
**What it does:** Search within audio content.

**Functions:**
- Keyword search in transcripts
- Jump to timestamp from search result
- Play audio from specific timestamp
- Export transcript segments

---

## V0.2.2 — Video Processing

### Features

#### Feature 1: Video Upload & Processing
**What it does:** Upload videos, extract audio for transcription and key frames for visual context.

**Functions:**
- MP4, MOV, AVI, MKV, WebM support
- Large file handling (chunked upload)
- Audio extraction (FFmpeg)
- Transcription of audio track
- Key frame extraction (1 frame per minute, or scene detection)
- Video metadata (duration, resolution, codec)

**Technical:**
- FFmpeg for audio extraction and frame capture
- Whisper API for transcription
- Frame storage in S3/Supabase Storage
- Frame description via GPT-4o Vision (optional, cost-heavy)

#### Feature 2: YouTube Integration
**What it does:** Paste YouTube URL, auto-download and process.

**Functions:**
- URL paste detection
- Video metadata fetch (title, description, channel)
- Auto-download audio track
- Transcription
- Comments extraction (optional)

**Technical:** Uses `yt-dlp` for extraction.

#### Feature 3: Screen Recording Support
**What it does:** Optimized processing for screen recordings.

**Functions:**
- Detect screen recording format
- Optimize frame extraction (fewer frames, higher text density)
- Code detection in frames (syntax highlighting)
- UI element detection (buttons, forms)

#### Feature 4: Video Chapter Detection
**What it does:** Auto-detect chapter boundaries in long videos.

**Functions:**
- Scene change detection
- Topic shift detection (via transcript analysis)
- Auto-generated chapter titles
- Chapter-based navigation in transcript

---

## V0.2.3 — Web Clipper

### Features

#### Feature 1: Browser Extension
**What it does:** Chrome/Firefox/Safari extension for one-click web capture.

**Functions:**
- One-click capture of current page
- Highlight text capture (select text -> right-click -> "Capture to Lumen")
- Screenshot capture (full page, visible area, selection)
- Article mode (clean, readable extraction)
- Bookmark capture (URL + title only, quick)
- Tag suggestion (AI suggests tags based on content)

#### Feature 2: Mobile Share Sheet
**What it does:** iOS/Android share sheet integration.

**Functions:**
- Share any content to Lumen from any app
- Link sharing (auto-fetch and extract)
- Photo sharing (auto-OCR)
- Text sharing (direct capture)

#### Feature 3: Email Forwarding
**What it does:** Forward emails to a unique address for auto-ingestion.

**Functions:**
- Unique email address per user (e.g., `capture+user123@lumen.ai`)
- Email parsing (subject -> title, body -> content, attachments -> files)
- Thread detection (replies linked to original)
- Newsletter auto-tagging

#### Feature 4: RSS Feed Import
**What it does:** Subscribe to RSS feeds for auto-capture.

**Functions:**
- Add RSS/Atom feed URLs
- Auto-fetch new items
- Frequency setting (hourly, daily, weekly)
- Duplicate detection
- Feed health monitoring

---

## V0.2.4 — AI Conversation Capture (From Context Graph)

### Features

#### Feature 1: Chrome Extension for AI Tools
**What it does:** Capture conversations from ChatGPT, Claude, Cursor, Perplexity in real-time.

**Functions:**
- **ChatGPT:** MutationObserver watching for DOM changes; captures data-message-author-role; detects completion via stop-button state
- **Claude:** Captures data-testid attributes; tracks conversation turns
- **Cursor:** Captures IDE-integrated chat; detects code blocks vs. text
- **Perplexity:** Captures search results + AI synthesis; preserves source links
- **Auto-summarize:** After 10+ messages, generates 3-sentence summary
- **One-click save:** "Save to Lumen" button in side panel
- **Live token counter:** Shows current conversation token count vs. context limit

**Technical (From Context Graph):**
- Content scripts per domain (chatgpt.com, claude.ai, cursor.sh, perplexity.ai)
- Background service worker (Manifest V3) with chrome.storage.local persistence
- Side Panel API for 380px floating panel
- Multiple fallback selectors (not single brittle CSS selector)
- Accessibility tree parsing fallback when DOM selectors fail
- User-facing "capture status" indicator (green = capturing, red = failed)
- Rapid-response playbook for when platforms ship UI changes

**Extension Architecture:**
```
+-----------------------------------------+
|  Chrome Side Panel (380px)              |
|  +-----------------------------------+  |
|  |  Lumen Logo    [Settings] [x]     |  |
|  +-----------------------------------+  |
|  |                                     |  |
|  |  Active Chain: "Pricing Research"   |  |
|  |  Tokens: 4,231 / 128K limit        |  |
|  |                                     |  |
|  |  [Capture Status: v Green]          |  |
|  |                                     |  |
|  |  Summary:                           |  |
|  |  "Discussed 3 pricing tiers for     |  |
|  |   enterprise. Leaning toward        |  |
|  |   usage-based model."               |  |
|  |                                     |  |
|  |  [Save to Lumen] [Ignore]           |  |
|  |                                     |  |
|  |  Relevant Past Nodes:               |  |
|  |  - "Q3 Revenue Analysis"            |  |
|  |  - "Competitor Pricing (June)"      |  |
|  |                                     |  |
+-----------------------------------------+
```

#### Feature 2: Chain Isolation (From Context Graph)
**What it does:** Each AI conversation runs in an isolated workspace. No cross-contamination.

**Functions:**
- Auto-create chain when starting new conversation topic
- Chain naming (auto-generated or user-edited)
- Chain switching (sidebar list of active chains)
- Chain archiving (completed projects)
- Chain templates (pre-structured for research, coding, planning, etc.)
- Cross-chain linking (connect related chains via knowledge graph)

**Why This Matters:** Prevents "context collapse" where personal data spills into professional queries. Simon Willison documented this with ChatGPT injecting his location (Half Moon Bay) into unrelated research queries.

#### Feature 3: Summarization Pipeline (From Context Graph)
**What it does:** Raw chat is compressed into structured summary nodes.

**Pipeline:**
```
Raw Chat Messages
       |
       v
Token-Aware Chunking (Python/Rust)
       |
       v
Template Matching (research, coding, decision, etc.)
       |
       v
Structured Extraction Prompt (few-shot examples)
       |
       v
Pydantic Validation
       |
       v
Quality Scoring (0.0 - 1.0)
       |
       v
[If score < 0.7] -> Flag for user review
[If score >= 0.7] -> Auto-save to graph
       |
       v
Embedding Generation -> Vector Store
```

**Node Structure:**
```json
{
  "node_id": "uuid",
  "chain_id": "uuid",
  "template_type": "research",
  "raw_summary": "AI-generated summary",
  "enhanced_summary": "User-curated version",
  "enhancement_level": 0,
  "confidence_scores": {
    "hypothesis": 0.85,
    "sources": 0.92,
    "findings": 0.78,
    "conclusions": 0.81
  },
  "flagged_fields": ["findings"],
  "entities": ["pricing", "enterprise", "usage-based"],
  "created_at": "2026-06-27T10:00:00Z",
  "source_url": "https://chatgpt.com/c/..."
}
```

#### Feature 4: Context Injection (From Context Graph)
**What it does:** Feed accumulated knowledge back into new AI sessions.

**Functions:**
- When starting new ChatGPT/Claude conversation, auto-inject relevant past nodes
- "Prepare me for this conversation" — pre-fetches related knowledge
- Smart context assembly (not everything, just what's relevant)
- Token budget management (stay within AI tool's context limit)
- User control (toggle injection on/off per conversation)

**Technical:**
```
User starts new ChatGPT conversation about "pricing"
       |
       v
Lumen embeds "pricing" query
       |
       v
Vector search + graph traversal for relevant nodes
       |
       v
Assemble context package (top-k most relevant, within token budget)
       |
       v
Inject into ChatGPT system prompt via extension
       |
       v
User sees: "Based on your previous research, here are 3 pricing models you've explored..."
```

---

## V0.2.5 — Mobile PWA

### Features

#### Feature 1: Progressive Web App
**What it does:** Installable mobile app experience without native development.

**Functions:**
- Install prompt ("Add to Home Screen")
- Offline capture (queue for sync)
- Push notifications (transcription complete, daily recap)
- Camera integration (photo -> OCR)
- Voice memo recording
- Biometric auth (Face ID / fingerprint)

#### Feature 2: Quick Capture Widget
**What it does:** Home screen widget for instant capture.

**Functions:**
- iOS Home Screen widget
- Android widget
- One-tap voice memo
- One-tap photo capture
- One-tap text note

#### Feature 3: Background Sync
**What it does:** Capture works even without internet.

**Functions:**
- Offline queue
- Auto-sync when connection returns
- Conflict resolution (last-write-wins)
- Sync status indicator

---

# V0.3 — THE BRAIN

## Version Philosophy
**"Don't just store. Understand. Connect. Reason."**

V0.3 is the inflection point where Lumen stops being a search tool and becomes a reasoning engine. It understands intent, extracts entities, builds relationships, and can answer complex multi-hop questions.

**From Context Graph:** The "enhancement levels" concept (0=auto, 1=user-touched, 2=heavily curated) feeds into graph traversal weighting — heavily curated nodes are prioritized in retrieval.

---

## V0.3.0 — Intent Detection

### Features

#### Feature 1: Automatic Intent Classification
**What it does:** Every captured item is automatically classified by intent — no manual tagging.

**Intent Categories (Initial):**
| Intent | Description | Example |
|--------|-------------|---------|
| **Decision** | A choice was made | "We decided to pivot to B2B" |
| **Task** | Action item | "Follow up with investor by Friday" |
| **Reference** | Information to look up later | "Q3 revenue was $2.3M" |
| **Idea** | Concept or hypothesis | "What if we offered a freemium tier?" |
| **Warning** | Risk or concern | "Competitor launched similar feature" |
| **Question** | Unresolved inquiry | "Why did churn increase in April?" |
| **Goal** | Objective or target | "Reach $10M ARR by EOY" |
| **Learning** | Insight or lesson | "Customers care more about speed than price" |

**Functions:**
- Real-time classification on capture
- Confidence score per intent
- Multi-intent detection (a capture can be both "Idea" and "Task")
- Intent filter in search ("Show me all decisions from last month")
- Intent distribution dashboard (pie chart of your knowledge)

**Technical:**
- Few-shot prompt with GPT-4o-mini
- Structured output (JSON with intent + confidence)
- Cached classifications (don't re-classify on re-ingest)
- User feedback loop (thumbs up/down on classification)

#### Feature 2: Dynamic Ontology Builder
**What it does:** The system discovers and maintains its own taxonomy based on your content.

**Functions:**
- Auto-discovery of recurring topics
- Topic clustering (unsupervised)
- Topic hierarchy detection ("Pricing" -> "Enterprise Pricing" -> "Discount Policy")
- Emerging topic detection (new concepts that appear frequently)
- Topic drift detection (concepts that evolve over time)
- Manual topic curation (merge, split, rename topics)

**Technical:**
- Embedding clustering (K-means, HDBSCAN)
- Topic modeling (BERTopic or similar)
- Graph-based topic hierarchy
- Temporal analysis for drift

#### Feature 3: Contextual Enrichment
**What it does:** Automatically adds metadata to captures based on content analysis.

**Enrichments:**
- **Sentiment:** Positive, negative, neutral
- **Urgency:** High, medium, low (based on language cues)
- **Stakeholders:** People mentioned
- **Projects:** Work items referenced
- **Deadlines:** Dates and timelines extracted
- **Sentiment trajectory:** How sentiment on a topic changes over time

---

## V0.3.1 — Entity Extraction & Knowledge Graph

### Features

#### Feature 1: Named Entity Recognition
**What it does:** Automatically identifies and extracts entities from all content.

**Entity Types:**
| Type | Examples |
|------|----------|
| **Person** | John Smith, Elon Musk, "the CEO" |
| **Organization** | Acme Corp, Y Combinator, "our competitor" |
| **Project** | "Website Redesign", "Q4 Campaign" |
| **Product** | "Lumen v2", "iPhone 16" |
| **Policy** | "Refund Policy", "Remote Work Guidelines" |
| **Decision** | "Pivot to B2B", "Hire 3 engineers" |
| **Metric** | "$2.3M ARR", "15% churn" |
| **Date/Time** | "Next Tuesday", "Q3 2024", "January 15" |
| **Location** | "San Francisco", "EU Office" |
| **Concept** | "AI Safety", "Product-Market Fit" |

**Functions:**
- Entity extraction on every capture
- Entity disambiguation ("John" from meeting A vs. "John" from meeting B)
- Entity resolution ("Acme" = "Acme Corporation" = "Acme Corp.")
- Entity profile pages (all mentions of a person across all content)
- Entity relationship suggestions ("John works on Project X")

#### Feature 2: Relationship Extraction
**What it does:** Discovers how entities relate to each other.

**Relationship Types:**
| Relationship | Example |
|-------------|---------|
| **works_on** | John -> works_on -> Website Redesign |
| **decided** | CEO -> decided -> Pivot to B2B |
| **owns** | Sarah -> owns -> Q4 Campaign |
| **mentioned_in** | Refund Policy -> mentioned_in -> Customer Call |
| **contradicts** | "Price is too high" -> contradicts -> "Price is competitive" |
| **supports** | "User research" -> supports -> "Build mobile app" |
| **precedes** | "Hire engineers" -> precedes -> "Launch v2" |

**Functions:**
- Auto-extraction via LLM
- Confidence scoring per relationship
- Temporal relationships (before/after)
- Causal relationships (because/therefore)
- User confirmation for uncertain relationships

#### Feature 3: Knowledge Graph Visualization
**What it does:** Interactive graph showing entities and their connections.

**Functions:**
- Force-directed graph layout (React Flow)
- Zoom and pan
- Click entity to see profile
- Filter by entity type
- Filter by relationship type
- Time slider (see graph evolve)
- Path finding ("How is John connected to the Pricing project?")
- Graph search (find shortest path between two entities)
- Color-coded nodes (research=blue, build=green, planning=amber)
- Quality indicator dots (enhancement level: 0=gray, 1=amber, 2=green)
- Timeline scrubber

**UI (From Context Graph):**
```
+-----------------------------------------+
|  Knowledge Graph        [Q Search]      |
+-----------------------------------------+
|                                         |
|        +-----+                          |
|        |John |<----works_on----+        |
|        +--+--+                 |        |
|           |                    |        |
|     decided|              +-----v----+   |
|           v              |Website |   |
|      +--------+          |Redesign|   |
|      |Pivot to|          +---+----+   |
|      |  B2B   |              |        |
|      +--------+         mentioned_in   |
|                              |         |
|                         +----+----+    |
|                         |Meeting  |    |
|                         |Notes    |    |
|                         +---------+    |
|                                         |
|  [People v] [Projects v] [Time: All v]  |
|                                         |
+-----------------------------------------+
```

#### Feature 4: Entity Profiles
**What it does:** Dedicated pages for each entity showing everything known about it.

**Profile Contents:**
- Entity summary (AI-generated)
- All mentions (chronological)
- Related entities
- Sentiment over time
- Key decisions involving this entity
- Upcoming deadlines/tasks
- Associated documents

---

## V0.3.2 — Hybrid Search

### Features

#### Feature 1: Multi-Modal Retrieval
**What it does:** Combines multiple search strategies for best results.

**Search Modes:**
| Mode | When to Use | How It Works |
|------|-------------|--------------|
| **Semantic** | "What do I know about pricing?" | Vector similarity on embeddings |
| **Keyword** | "Find the exact phrase '15% discount'" | BM25 sparse retrieval |
| **Graph** | "What decisions led to the pivot?" | Traverse entity relationships |
| **Temporal** | "What happened last week?" | Filter by date range + any mode |
| **Intent** | "Show me all tasks" | Filter by intent classification |
| **Entity** | "Everything about John" | Retrieve by entity ID |

#### Feature 2: Query Understanding
**What it does:** System interprets what the user actually wants, not just keyword matching.

**Functions:**
- Query classification (factual, analytical, comparative, exploratory)
- Query expansion (synonyms, related concepts)
- Query decomposition (break complex queries into sub-queries)
- Temporal understanding ("last month", "before the meeting", "since January")
- Entity resolution in queries ("the CEO" -> resolved to actual person)

#### Feature 3: Multi-Hop Reasoning
**What it does:** Answers questions that require connecting multiple pieces of information.

**Example:**
- User: "What projects is the person who decided to pivot working on?"
- Step 1: Find "decided to pivot" -> identifies "CEO"
- Step 2: Find "CEO works_on" -> identifies projects
- Step 3: Summarize findings

**Functions:**
- Auto-detect multi-hop questions
- Graph traversal for entity connections
- Iterative retrieval (retrieve -> reason -> retrieve more)
- Self-correction (if intermediate step fails, try alternative path)

#### Feature 4: Search Filters & Facets
**What it does:** Refine search results with structured filters.

**Filters:**
- Date range (calendar picker, presets: today, this week, this month)
- Content type (text, audio, video, document, AI conversation)
- Intent (decision, task, idea, etc.)
- Entity (select from known entities)
- Source (which integration: Slack, email, upload, ChatGPT, Claude)
- Confidence (high/medium/low)
- Enhancement level (auto, user-touched, curated)

---

## V0.3.3 — Proactive Memory

### Features

#### Feature 1: Context-Aware Suggestions
**What it does:** Surfaces relevant knowledge before the user asks.

**Triggers:**
- Opening a document -> "Related to your current work: 3 past decisions on this topic"
- Starting a new capture -> "You mentioned this idea before. Here's the link."
- Calendar event upcoming -> "Preparing for your meeting with John? Here's your history."
- Visiting a website -> "You've captured 2 articles from this domain"
- Starting new AI conversation -> "Relevant past nodes: Q3 Revenue Analysis, Competitor Pricing"

#### Feature 2: Daily/Weekly Recaps
**What it does:** Automated summaries of captured content.

**Functions:**
- Daily digest (what you captured today, key themes)
- Weekly review (progress on goals, emerging patterns)
- Monthly insights (trends, sentiment shifts, knowledge gaps)
- Custom recap schedules
- Export as newsletter/shareable link

#### Feature 3: Knowledge Gap Detection
**What it does:** Identifies topics where you have questions but no answers.

**Functions:**
- Track unanswered questions
- Suggest sources to fill gaps
- Highlight contradictions in your knowledge
- Alert when new information resolves an old question

#### Feature 4: Smart Notifications
**What it does:** Notify only when truly relevant, not for everything.

**Notification Types:**
- "New information contradicts your previous decision on X"
- "Deadline approaching for task you captured"
- "Someone mentioned a topic you're tracking"
- "Daily recap ready"
- "ChatGPT conversation captured and summarized"

---

# V0.4 — ACTION LAYER

## Version Philosophy
**"Knowledge without action is just trivia."**

V0.4 transforms Lumen from a passive knowledge repository into an active assistant that can execute workflows, integrate with tools, and proactively help teams get work done.

---

## V0.4.0 — Chat-to-Act

### Features

#### Feature 1: Natural Language Commands
**What it does:** User types commands in natural language, system executes workflows.

**Command Categories:**

| Category | Example Command | Action |
|----------|----------------|--------|
| **Create** | "Create a task to follow up with Sarah" | Creates task in integrated task manager |
| **Draft** | "Draft an email to the team about the delay" | Generates email draft from context |
| **Summarize** | "Summarize the last 3 meetings about pricing" | Creates summary document |
| **Schedule** | "Schedule a meeting with John next Tuesday" | Creates calendar event |
| **Notify** | "Notify the team when the report is ready" | Sets up notification trigger |
| **Extract** | "Extract all action items from this week's captures" | Generates task list |
| **Compare** | "Compare our Q3 and Q4 strategies" | Side-by-side analysis |
| **Update** | "Update the project status to 'at risk'" | Modifies tracked entity |

#### Feature 2: Workflow Templates
**What it does:** Pre-built, configurable workflows for common patterns.

**Templates:**

| Template | Steps |
|----------|-------|
| **Meeting Follow-Up** | 1. Extract action items -> 2. Draft follow-up email -> 3. Create tasks -> 4. Schedule next meeting |
| **Decision Documentation** | 1. Capture decision context -> 2. Identify stakeholders -> 3. Log in decision register -> 4. Notify affected parties |
| **Research Synthesis** | 1. Gather sources -> 2. Extract key findings -> 3. Identify conflicts -> 4. Generate summary -> 5. Suggest next steps |
| **Weekly Report** | 1. Collect week's captures -> 2. Categorize by project -> 3. Summarize progress -> 4. Identify blockers -> 5. Format and share |
| **Onboarding** | 1. Gather relevant docs -> 2. Extract key policies -> 3. Create checklist -> 4. Schedule training sessions |

**Functions:**
- One-click workflow execution
- Custom workflow builder (visual or code)
- Workflow scheduling (run daily/weekly/monthly)
- Workflow sharing (team templates)
- Execution history and audit log

#### Feature 3: Confirmation & Safety
**What it does:** AI doesn't act blindly — it asks for confirmation on impactful actions.

**Functions:**
- Preview before execution ("I will send this email to 5 people. Confirm?")
- Undo capability (within 30 seconds)
- Impact assessment ("This will modify 3 documents")
- Graduated trust (more confirmation for new actions, less for repeated ones)
- Admin override settings (require approval for certain actions)

#### Feature 4: Action History
**What it does:** Complete log of every action taken by the system.

**Functions:**
- Chronological action feed
- Filter by type, date, user, status
- Rollback capability (reverse actions)
- Export action reports
- Integration with audit trail (V1.0)

---

## V0.4.1 — Integrations

### Features

#### Feature 1: Slack Integration
**What it does:** Two-way sync with Slack workspaces.

**Functions:**
- **Ingest:** Auto-capture Slack messages, threads, files
  - Channel selection (which channels to monitor)
  - Thread depth (how many replies to capture)
  - DM capture (optional, with consent)
  - File attachment processing
- **Act:** Execute commands from Slack
  - `/lumen ask [question]` — query knowledge base
  - `/lumen capture [text]` — manual capture
  - `/lumen summarize [channel] [timeframe]` — generate summary
- **Notify:** Push notifications to Slack
  - Daily recap to designated channel
  - Urgent alerts (@mentions)
  - Workflow completion notifications

#### Feature 2: Notion Integration
**What it does:** Two-way sync with Notion workspaces.

**Functions:**
- **Ingest:** Import Notion pages, databases, wikis
  - Selective page import (by database, tag, or search)
  - Database sync (bidirectional)
  - Comment capture
  - Page hierarchy preservation
- **Act:** Write to Notion
  - Create pages from captures
  - Update database entries
  - Append to existing pages
  - Create meeting notes template
- **Sync:** Real-time or scheduled sync
  - Conflict resolution (last-write-wins or manual)
  - Sync status dashboard
  - Error handling and retry

#### Feature 3: Gmail/Outlook Integration
**What it does:** Email capture and action.

**Functions:**
- **Ingest:**
  - Label/folder-based capture rules
  - Attachment processing
  - Thread grouping
  - Contact extraction
- **Act:**
  - Draft emails from knowledge
  - Send emails (with confirmation)
  - Schedule emails
  - Auto-respond templates
- **Smart Features:**
  - Email summarization
  - Priority inbox (based on your knowledge graph)
  - Follow-up reminders
  - Unsubscribe suggestions

#### Feature 4: Calendar Integration (Google/Outlook)
**What it does:** Calendar-aware knowledge and proactive preparation.

**Functions:**
- **Ingest:**
  - Meeting titles, attendees, descriptions
  - Recurring meeting patterns
  - Meeting notes association
- **Act:**
  - Create events from captures ("Schedule follow-up")
  - Block time for tasks
  - Send calendar invites
- **Proactive:**
  - Pre-meeting briefs (auto-generated from knowledge)
  - Post-meeting action item extraction
  - Conflict detection ("You have a deadline same day as this meeting")

#### Feature 5: GitHub/GitLab Integration
**What it does:** Capture development context.

**Functions:**
- **Ingest:**
  - PR descriptions and comments
  - Issue discussions
  - Commit messages (optional)
  - Wiki pages
- **Act:**
  - Create issues from captures
  - Draft PR descriptions
  - Update project boards
- **Dev Context:**
  - Link commits to decisions
  - Track technical debt mentions
  - Code review context ("Why did we choose this approach?")

#### Feature 6: Jira/Linear/Asana Integration
**What it does:** Project management sync.

**Functions:**
- **Ingest:**
  - Ticket descriptions and comments
  - Sprint retrospectives
  - Project updates
- **Act:**
  - Create tickets from captures
  - Update ticket status
  - Add comments
  - Link captures to tickets
- **Smart Features:**
  - Extract requirements from meeting notes
  - Auto-create subtasks
  - Sprint planning assistance

---

## V0.4.2 — Team Spaces

### Features

#### Feature 1: Shared Knowledge Spaces
**What it does:** Teams can share and collaborate on knowledge.

**Functions:**
- Create team spaces (by project, department, or custom)
- Invite members (email, link, domain-based auto-join)
- Shared capture (team members' captures auto-linked to space)
- Space-specific knowledge graph
- Cross-space linking ("This decision in Space A affects Space B")

#### Feature 2: Team Chat
**What it does:** Conversational interface for team knowledge.

**Functions:**
- Team chat threads (ask questions about team knowledge)
- @mentions for notifications
- Shared answers (one person's question benefits everyone)
- Expert identification ("Who knows most about X?")
- Knowledge gaps ("No one has captured info about Y")

#### Feature 3: Permissions & Access Control
**What it does:** Granular control over who sees what.

**Permission Levels:**
| Level | Can Do |
|-------|--------|
| **Owner** | Everything, including delete space |
| **Admin** | Manage members, settings, integrations |
| **Editor** | Capture, edit, chat, run workflows |
| **Viewer** | Search, chat, view only |
| **Guest** | Access specific documents only |

**Functions:**
- Document-level permissions
- Folder/space-level permissions
- Inheritance and overrides
- Permission audit log
- Temporary access (time-bound)

#### Feature 4: Team Analytics
**What it does:** Insights into team knowledge health.

**Metrics:**
- Knowledge coverage (topics with/without content)
- Capture velocity (items per day/week)
- Query success rate (are people finding answers?)
- Knowledge gaps (frequently asked but unanswered questions)
- Expertise map (who knows what)
- Decision velocity (time from question to decision)

---

## V0.4.3 — Workflow Engine

### Features

#### Feature 1: Visual Workflow Builder
**What it does:** Drag-and-drop interface for creating custom workflows.

**Components:**
| Component | Description |
|-----------|-------------|
| **Trigger** | When workflow starts (schedule, event, manual) |
| **Retrieve** | Get data from knowledge base |
| **Filter** | Conditional logic (if/then/else) |
| **Transform** | Modify data (summarize, extract, format) |
| **Action** | Execute external action (send email, create ticket) |
| **Wait** | Pause for time or event |
| **Loop** | Iterate over collection |
| **Notify** | Send notification |

#### Feature 2: Workflow Scheduling
**What it does:** Run workflows automatically on a schedule.

**Functions:**
- Cron expression support
- Natural language scheduling ("every Monday at 9am")
- Timezone handling
- Execution history
- Failure alerts and retry logic

#### Feature 3: Workflow Marketplace
**What it does:** Community-contributed workflow templates.

**Functions:**
- Browse workflows by category
- One-click install
- Fork and customize
- Rate and review
- Submit your own

#### Feature 4: Workflow Debugging
**What it does:** Understand why a workflow failed or behaved unexpectedly.

**Functions:**
- Step-by-step execution trace
- Variable inspection at each step
- Test mode (run without side effects)
- Execution logs
- Error highlighting and suggestions

---

# V1.0 — ENTERPRISE READY

## Version Philosophy
**"Secure, compliant, scalable. The Fortune 500 can adopt without hesitation."**

V1.0 is about removing every objection an enterprise buyer might have. Security, compliance, scale, and administrative control.

**From Context Graph:** The enterprise market demands BYOK (Bring Your Own Key) encryption, SOC 2 Type II, GDPR compliance, and audit trails. Shadow AI governance is a $670K-per-breach problem.

---

## V1.0.0 — Security Foundation

### Features

#### Feature 1: End-to-End Encryption
**What it does:** Data encrypted in transit and at rest.

**Functions:**
- TLS 1.3 for all connections
- AES-256 encryption at rest (database, files, vectors)
- Client-side encryption option (B2C, zero-knowledge)
- Key management (AWS KMS, HashiCorp Vault)
- Encryption key rotation
- **BYOK (Bring Your Own Key)** — Enterprise customers manage their own cryptographic keys

#### Feature 2: Permission-Aware Vector Retrieval
**What it does:** Users can only retrieve vectors they're authorized to see.

**Functions:**
- Metadata filtering at query time (Pinecone namespace + filter)
- Document-level access control
- Chunk-level access control (fine-grained)
- Inheritance rules (space permissions -> document permissions)
- Real-time permission sync (changes reflect immediately)

**Technical:**
```python
# Every vector query includes permission filter
query_filter = {
    "user_id": current_user.id,
    "space_id": {"$in": user.accessible_spaces},
    "document_id": {"$in": user.accessible_documents}
}
results = index.query(
    vector=embedding,
    filter=query_filter,
    top_k=10
)
```

#### Feature 3: Audit Trail
**What it does:** Immutable log of every system action.

**Logged Events:**
| Event Type | What's Logged |
|------------|---------------|
| **Data Access** | Who queried what, when, what results |
| **Data Modification** | Who created/edited/deleted what |
| **Permission Changes** | Who granted/revoked what access |
| **AI Decisions** | What prompt was used, what sources, what output |
| **Workflow Execution** | What ran, inputs, outputs, errors |
| **Login/Auth** | Authentication events, failures, MFA |
| **Export** | What data was exported, by whom, to where |

**Functions:**
- Tamper-evident logging (append-only, signed)
- Retention policies (1 year, 7 years, indefinite)
- Export for compliance audits
- Real-time alerting on suspicious activity
- SIEM integration (Splunk, Datadog)

#### Feature 4: Data Residency
**What it does:** Control where data is stored and processed.

**Regions:**
- US East, US West
- EU (Frankfurt, Ireland)
- UK (London)
- Asia Pacific (Singapore, Tokyo, Sydney)

**Functions:**
- Region selection at signup
- Multi-region for global teams
- Data transfer controls (GDPR Article 49)
- Cross-border data handling policies

---

## V1.0.1 — Enterprise Authentication

### Features

#### Feature 1: Single Sign-On (SSO)
**What it does:** Enterprise identity provider integration.

**Supported Providers:**
- SAML 2.0 (Okta, Azure AD, OneLogin, Ping Identity)
- OIDC (Google Workspace, Auth0)
- SCIM 2.0 (user provisioning)
- Just-in-Time (JIT) provisioning

**Functions:**
- Auto-create accounts on first login
- Group/role mapping from IdP
- Session management
- Force SSO (disable password login)
- SSO-only admin access

#### Feature 2: Multi-Factor Authentication (MFA)
**What it does:** Additional authentication factors.

**Methods:**
- TOTP (Google Authenticator, Authy)
- SMS (fallback only)
- WebAuthn / FIDO2 (YubiKey, Touch ID)
- Push notifications (Auth0 Guardian)

**Functions:**
- Required for all users (admin setting)
- Required for admin roles only
- Remember device (30 days)
- Recovery codes

#### Feature 3: Advanced User Management
**What it does:** Enterprise-grade user administration.

**Functions:**
- Bulk user import (CSV)
- Bulk user export
- User lifecycle automation (deactivate on IdP disable)
- Custom user attributes
- User activity reports
- Suspicious login detection
- Session management (revoke all sessions)

---

## V1.0.2 — Compliance Suite

### Features

#### Feature 1: SOC 2 Type II
**What it does:** Industry-standard security certification.

**Deliverables:**
- SOC 2 Type II report (audited)
- Security policies (25+ templates)
- Evidence collection automation
- Penetration testing (annual)
- Vulnerability management program

#### Feature 2: GDPR Compliance
**What it does:** EU data protection regulation compliance.

**Functions:**
- Data Processing Agreement (DPA)
- Right to access (export all user data)
- Right to erasure (complete deletion)
- Right to portability (machine-readable export)
- Consent management (capture, withdraw)
- Data breach notification (72-hour SLA)
- Privacy by design (default minimal data collection)

#### Feature 3: EU AI Act Compliance
**What it does:** Compliance with EU AI regulation.

**Functions:**
- Risk classification (Lumen = limited risk)
- Transparency obligations (disclose AI-generated content)
- Human oversight (always possible to override AI)
- Accuracy monitoring (regular testing)
- Bias detection and mitigation
- Conformity assessment documentation

#### Feature 4: HIPAA (Healthcare Add-On)
**What it does:** For healthcare customers.

**Functions:**
- Business Associate Agreement (BAA)
- PHI access controls
- Audit logs for PHI access
- Encryption at rest and in transit
- Minimum necessary access
- Training documentation

#### Feature 5: Industry-Specific Compliance
**What it does:** Additional frameworks as needed.

**Potential:**
- ISO 27001
- PCI DSS (if handling payments)
- FedRAMP (US government)
- FERPA (education)
- CCPA/CPRA (California privacy)

---

## V1.0.3 — Advanced Connectors

### Features

#### Feature 1: Salesforce Integration
**What it does:** CRM knowledge sync.

**Functions:**
- Account/Contact/Opportunity ingestion
- Email capture (Einstein Activity Capture alternative)
- Call transcription sync
- Report and dashboard capture
- AI-generated opportunity summaries
- Competitive intelligence from captures

#### Feature 2: Confluence/SharePoint Integration
**What it does:** Enterprise wiki/knowledge base sync.

**Functions:**
- Page tree ingestion
- Attachment processing
- Comment and version history
- Space-level sync
- Bidirectional updates
- Migration assistance (from legacy to Lumen)

#### Feature 3: ServiceNow/Zendesk Integration
**What it does:** Support knowledge capture.

**Functions:**
- Ticket ingestion
- Knowledge base article sync
- Resolution pattern extraction
- Agent assistance (suggest solutions from past tickets)
- Escalation pattern analysis

#### Feature 4: Custom API Connector
**What it does:** Build connectors for any REST/GraphQL API.

**Functions:**
- Visual API connector builder
- Authentication setup (API key, OAuth, basic auth)
- Data mapping (API response -> Lumen schema)
- Webhook support
- Rate limit handling
- Error retry logic
- Connector marketplace (community contributions)

---

## V1.0.4 — Admin & Governance

### Features

#### Feature 1: Admin Dashboard
**What it does:** Centralized administration for enterprise IT.

**Sections:**
| Section | Features |
|---------|----------|
| **Overview** | User count, captures, queries, storage |
| **Users** | List, invite, deactivate, roles |
| **Spaces** | Create, archive, permissions |
| **Integrations** | Connected apps, status, health |
| **Security** | Audit logs, failed logins, MFA status |
| **Billing** | Usage, invoices, upgrade/downgrade |
| **Settings** | Org-wide defaults, retention, compliance |

#### Feature 2: Content Governance
**What it does:** Manage organizational knowledge quality.

**Functions:**
- Content retention policies (auto-delete after X years)
- Sensitive data detection (PII, PCI, PHI)
- Content classification (public, internal, confidential)
- Duplicate detection and merging
- Stale content alerts ("This hasn't been updated in 2 years")
- Knowledge gap reports

#### Feature 3: AI Governance
**What it does:** Control and monitor AI behavior.

**Functions:**
- Prompt audit (review what prompts are sent to LLMs)
- Model selection (GPT-4, Claude, local models)
- Temperature/max tokens controls
- Hallucination monitoring (detect low-confidence answers)
- Bias detection in outputs
- Human review queue (flagged responses)
- AI usage quotas (per user, per team)

#### Feature 4: Backup & Disaster Recovery
**What it does:** Business continuity assurance.

**Functions:**
- Automated daily backups
- Point-in-time recovery
- Cross-region replication
- Backup encryption
- Recovery testing (quarterly)
- RTO/RSLA guarantees

---

# V2.0 — AGENT INFRASTRUCTURE

## Version Philosophy
**"Lumen is not just for humans. It's the memory layer that makes AI agents useful in the real world."**

V2.0 transforms Lumen from a product into a platform. Other AI agents, tools, and services can read from and write to your company's knowledge graph.

---

## V2.0.0 — MCP (Model Context Protocol)

### Features

#### Feature 1: MCP Server Implementation
**What it does:** Exposes Lumen knowledge via the Model Context Protocol.

**MCP Resources:**
| Resource | Description |
|----------|-------------|
| `knowledge://query` | Query the knowledge graph |
| `knowledge://entities/{id}` | Get entity profile |
| `knowledge://documents/{id}` | Get document content |
| `knowledge://spaces/{id}` | Get space overview |
| `knowledge://recent` | Recent captures |
| `knowledge://search` | Semantic search endpoint |

**MCP Tools:**
| Tool | Description |
|------|-------------|
| `capture` | Add new knowledge |
| `update_entity` | Modify entity information |
| `create_relationship` | Link entities |
| `run_workflow` | Execute named workflow |
| `subscribe` | Get notified of changes |

**MCP Prompts:**
| Prompt | Description |
|--------|-------------|
| `summarize_space` | Generate space summary |
| `prepare_brief` | Pre-meeting brief generation |
| `extract_decisions` | Decision extraction from content |

#### Feature 2: Agent Authentication
**What it does:** Secure, scoped access for AI agents.

**Functions:**
- API keys for agents (separate from user auth)
- Scoped permissions (agent can only read, not write)
- Rate limiting per agent
- Usage quotas
- Agent identity verification
- Revocation (instant kill switch)

#### Feature 3: Agent Discovery
**What it does:** Agents can discover what knowledge is available.

**Functions:**
- Schema introspection (what entities, relationships exist)
- Capability advertisement ("I can answer questions about X")
- Knowledge freshness indicators
- Confidence scores for data quality

---

## V2.0.1 — Agent-to-Agent (A2A)

### Features

#### Feature 1: A2A Protocol Support
**What it does:** Agents can communicate with each other through Lumen.

**Functions:**
- Agent registration (publish capabilities)
- Agent directory (discover available agents)
- Inter-agent messaging (structured communication)
- Task delegation (Agent A asks Agent B to do something)
- Result sharing (Agent B returns findings to Agent A via Lumen)
- Conflict resolution (when agents disagree)

#### Feature 2: Multi-Agent Workflows
**What it does:** Orchestrate multiple agents working together.

**Example:**
```
User: "Prepare the board deck"
+-- Research Agent: Gathers market data
+-- Finance Agent: Pulls financial metrics
+-- Design Agent: Creates visualizations
+-- Writing Agent: Drafts narrative
+-- Review Agent: Checks for consistency
-> All agents read/write to Lumen as shared memory
-> Final deck assembled and presented
```

#### Feature 3: Agent Sandbox
**What it does:** Safe environment for untrusted agents.

**Functions:**
- Isolated knowledge access (subset of data)
- Action restrictions (read-only, no external calls)
- Execution limits (time, memory, API calls)
- Behavior monitoring (anomaly detection)
- Automatic suspension (if suspicious activity)

---

## V2.0.2 — Real-Time & Streaming

### Features

#### Feature 1: Live Ingestion
**What it does:** Process data as it's created, not in batches.

**Sources:**
- WebSocket connections (Slack, Discord)
- Webhook endpoints (GitHub, Jira)
- Kafka streams (enterprise data pipelines)
- Database CDC (change data capture)
- Log tailing (application logs)

**Functions:**
- Sub-second ingestion latency
- Stream processing (Apache Kafka or AWS Kinesis)
- Real-time entity extraction
- Live knowledge graph updates
- Instant notification triggers

#### Feature 2: Real-Time Collaboration
**What it does:** Multiple users/agents interacting with knowledge simultaneously.

**Functions:**
- Live cursors (see who's viewing what)
- Concurrent editing (CRDT-based)
- Real-time chat in context
- Presence indicators
- Conflict resolution (operational transforms)

#### Feature 3: Streaming Responses
**What it does:** Continuous, real-time AI responses.

**Functions:**
- Server-Sent Events (SSE) for streaming
- WebSocket for bidirectional
- Progressive disclosure (show partial results, refine)
- Live reasoning (see the AI's thought process)
- Cancellation and modification mid-stream

---

## V2.0.3 — Predictive Intelligence

### Features

#### Feature 1: Predictive Knowledge Surfacing
**What it does:** Anticipate what knowledge will be needed before it's asked.

**Triggers:**
- Calendar event upcoming -> pre-fetch relevant knowledge
- Email received -> suggest related past decisions
- New team member joins -> suggest onboarding materials
- Project deadline approaching -> surface blockers and risks
- Competitor news detected -> alert relevant stakeholders

#### Feature 2: Anomaly Detection
**What it does:** Detect unusual patterns in knowledge and behavior.

**Detections:**
- Sudden spike in captures about a topic (emerging issue)
- Unusual query patterns (possible security concern)
- Knowledge gaps appearing (team losing expertise)
- Decision contradictions (new decision conflicts with old)
- Sentiment shifts (morale changes)

#### Feature 3: Trend Forecasting
**What it does:** Predict future trends based on knowledge patterns.

**Functions:**
- Topic emergence prediction (what will be important next month)
- Resource allocation suggestions (based on capture patterns)
- Risk prediction ("Based on past projects, this timeline is unrealistic")
- Opportunity identification ("No one is capturing info about X — potential gap")

#### Feature 4: Knowledge Health Score
**What it does:** Quantify the health of organizational knowledge.

**Metrics:**
- Coverage (what % of topics have adequate documentation)
- Freshness (average age of knowledge)
- Accessibility (can people find what they need?)
- Actionability (knowledge leading to decisions)
- Connectivity (how well-linked is the knowledge graph)
- Overall score: 0-100

---

## V2.0.4 — Agent Marketplace

### Features

#### Feature 1: Pre-Built Agents
**What it does:** Ready-to-use agents for common enterprise functions.

**Agents:**
| Agent | Function |
|-------|----------|
| **Compliance Auditor** | Monitors captures for compliance violations, generates audit reports |
| **Sales Researcher** | Prepares briefs on prospects, tracks competitive intelligence |
| **Meeting Summarizer** | Attends meetings (via integration), captures, summarizes, extracts actions |
| **Knowledge Curator** | Identifies stale content, suggests updates, merges duplicates |
| **Decision Tracker** | Monitors decisions, alerts on contradictions, tracks outcomes |
| **Onboarding Assistant** | Guides new hires through company knowledge, answers questions |
| **Risk Monitor** | Scans for emerging risks, correlates with past incidents |
| **Innovation Scout** | Identifies emerging ideas, connects related concepts, suggests experiments |

#### Feature 2: Custom Agent Builder
**What it does:** Build your own agents without code.

**Functions:**
- Visual agent designer
- Trigger configuration (when agent activates)
- Knowledge scope (what the agent can access)
- Action set (what the agent can do)
- Personality/tone settings
- Testing environment
- Deployment controls

#### Feature 3: Agent Performance Monitoring
**What it does:** Track how agents are performing.

**Metrics:**
- Tasks completed
- Accuracy rate
- User satisfaction
- Cost per task
- Error rate
- Improvement over time

#### Feature 4: Agent Economics
**What it does:** Manage the cost of running agents.

**Functions:**
- Usage-based billing
- Cost allocation (chargeback to departments)
- Budget alerts
- Optimization suggestions ("This agent could use a cheaper model with same accuracy")
- ROI calculation ("This agent saved 40 hours this month")

---

# CROSS-CUTTING CONCERNS

## Performance & Scalability

### V0.1-V0.3 (Personal Scale)
- Single user, thousands of documents
- SQLite + Pinecone free tier sufficient
- No caching needed
- Synchronous processing acceptable

### V0.4-V1.0 (Team Scale)
- Hundreds of users, millions of documents
- PostgreSQL + connection pooling
- Redis for caching (frequent queries, session data)
- Async processing (Celery + Redis/RabbitMQ)
- CDN for static assets

### V2.0 (Enterprise/Platform Scale)
- Thousands of users, billions of documents
- Read replicas, sharding
- Elasticsearch for full-text search
- Kafka for event streaming
- Multi-region deployment
- Edge caching (Cloudflare/Vercel Edge)

## Observability

### Logging
- Structured logging (JSON)
- Log levels: DEBUG, INFO, WARN, ERROR, FATAL
- Correlation IDs across services
- Sensitive data redaction

### Metrics
- Capture latency (P50, P95, P99)
- Query latency
- Embedding generation time
- Vector search latency
- LLM token usage and cost
- Error rates by endpoint
- Active users (DAU/MAU)

### Tracing
- Distributed tracing (OpenTelemetry)
- Request flow visualization
- Bottleneck identification
- Performance regression detection

### Alerting
- PagerDuty/Opsgenie integration
- Slack alerts
- Threshold-based alerts
- Anomaly-based alerts

## Testing Strategy

### Unit Tests
- Every API endpoint
- Every utility function
- Prompt templates
- Chunking strategies

### Integration Tests
- End-to-end capture -> embed -> retrieve -> generate
- Integration with each external service
- Authentication flows
- Permission enforcement

### Load Tests
- Concurrent user simulation
- Bulk ingestion stress test
- Query throughput
- LLM rate limit handling

### Security Tests
- Penetration testing (annual)
- Dependency vulnerability scanning
- SAST/DAST (SonarQube, Snyk)
- Secrets detection

---

# ITERATION PHILOSOPHY

## Core Principles

1. **Ship the loop first.** V0.1 must work end-to-end before adding features.
2. **One user, one use case.** Don't build for teams until one person loves it.
3. **AI accelerates, doesn't replace thinking.** You must understand every architectural decision.
4. **Measure before optimizing.** Don't build caching until you have performance data.
5. **Compliance is a feature, not an afterthought.** Start security thinking in V0.3.

## When to Move to Next Version

| Version | Exit Criteria |
|---------|---------------|
| V0.1 | 10 beta users, 100+ captures, positive qualitative feedback |
| V0.2 | Users asking for more capture types, 1000+ total captures |
| V0.3 | Users saying "it understands me," 50+ daily active users |
| V0.4 | Teams requesting access, first integration requests |
| V1.0 | First enterprise pilot, security questionnaire received |
| V2.0 | Customers asking for API access, agent integration requests |

## Anti-Patterns to Avoid

| Anti-Pattern | Why It's Bad | What to Do Instead |
|-------------|-------------|-------------------|
| **Building auth first** | Wastes time before product-market fit | Use Supabase Auth/Clerk, focus on core loop |
| **Self-hosting LLMs early** | Costs more, worse quality than APIs | Use OpenAI/Anthropic until 10M+ requests/month |
| **Microservices from day one** | Distributed systems complexity kills speed | Monolith + good module boundaries |
| **Perfecting the UI** | Pretty but unused is worthless | Ship ugly but functional, polish later |
| **Building for scale you don't have** | Premature optimization | Render/Railway until 10K users |
| **Ignoring mobile** | 60% of captures will be mobile | PWA from V0.2, native only if needed |
| **Feature creep** | More features != more value | Ruthlessly cut, focus on core loop |

---

# APPENDIX: CONTEXT GRAPH INTEGRATION

## What Was Stolen From the Context Graph Document

| Context Graph Concept | How It Fits Into Lumen |
|----------------------|------------------------|
| **Phase 0 validation** | V0.1 pre-work: Chrome extension only, no backend, measure Save rate |
| **Chain isolation model** | V0.2.4: Each AI conversation runs in isolated workspace |
| **Summarization pipeline** | V0.2.4: Raw chat -> chunk -> template match -> structured extraction -> quality score -> embed |
| **Enhancement levels** | V0.3.1: 0=auto, 1=user-touched, 2=heavily curated; feeds into graph traversal |
| **Template marketplace** | V0.1.2: Pre-built templates + UGC flywheel for structured capture |
| **Context injection** | V0.2.4: Feed accumulated knowledge back into new AI sessions |
| **Model-agnostic architecture** | V0.4: LiteLLM router; switch models without losing graph |
| **"ChatGPT lost your memories" positioning** | Marketing core: "AI platforms own the model. You own your context." |
| **Chrome extension as distribution** | V0.2.4: Grammarly/Loom playbook — free extension, viral loops |
| **Competitive quadrant analysis** | Positioning: Top-right (Cross-Platform + Deep) vs. all competitors |
| **B2C freemium funnel** | Pricing: Free (3 chains, 50 nodes) -> Pro ($12/mo) -> Team ($29/user) -> Enterprise |
| **B2B land-and-expand** | GTM: Individual install -> team detection -> sales engagement -> enterprise |
| **Shadow AI governance** | V1.0 enterprise value prop: $670K breach cost reduction |
| **BYOK encryption** | V1.0.0: Enterprise customers manage their own keys |
| **Extension maintenance burden** | Acknowledged: 20% of engineering time permanently; mitigation strategies included |

## What Lumen Adds Beyond Context Graph

| Lumen Feature | Why It's Better |
|--------------|-----------------|
| **Universal capture** | Not just AI conversations — docs, audio, video, email, Slack, meetings |
| **Intent-aware auto-classification** | No manual templates needed; AI understands WHY you captured |
| **Knowledge graph with entity extraction** | Not just nodes, but connected entities with relationships |
| **Chat-to-Act** | Natural language commands that execute workflows |
| **Agent infrastructure (MCP/A2A)** | Platform play, not just product |
| **Full compliance suite** | SOC 2, GDPR, EU AI Act, HIPAA from day one architecture |
| **Workflow engine + marketplace** | Community-contributed automation |
| **Predictive intelligence** | Anticipate needs before asking |

## Pricing (From Context Graph + Lumen Enhancements)

| Tier | Price | Target | Features |
|------|-------|--------|----------|
| **Free** | $0 | Casual AI users | 3 chains, 50 nodes, ChatGPT+Claude capture, default template, local storage |
| **Pro** | $12/mo | Individual power users | Unlimited chains/nodes, all tools, graph view, all templates, back side editor, model router |
| **Team** | $29/user/mo | Small teams (2-20) | Everything in Pro + shared workspaces, template sharing, admin controls |
| **Enterprise** | Custom | Organizations (50+) | SSO, SCIM, audit logs, BYOK, on-prem option, SLA |

**Revenue model:** Hybrid subscription + usage-based. Base subscription covers platform; overage billing for heavy summarization users (beyond 1,000 calls/month).

## GTM Strategy (From Context Graph)

### B2C: Product-Led Growth
- **Distribution:** Chrome Web Store (free, zero marketing cost)
- **Viral loops:** Workspace sharing, template sharing, "Powered by Lumen" branding
- **Content marketing:** "Why ChatGPT's Memory Keeps Failing You", "The $200/month AI Stack Problem"
- **Conversion target:** 3-5% free-to-paid

### B2B: Land & Expand
| Phase | Trigger | Action | Timeline |
|-------|---------|--------|----------|
| **Land** | Individual employee installs free extension | Self-serve activation; personal graph builds | Week 0 |
| **Expand** | 3+ users from same company detected | Auto-email team collaboration features; offer Team trial | Week 2-4 |
| **Convert** | Team trial shows 60%+ weekly active usage | Sales engages; demo Team/Enterprise features | Week 4-8 |
| **Grow** | Enterprise security review initiated | Provide SOC 2, GDPR docs; offer BYOK pilot | Week 8-16 |

## Final Word

**Build Phase 0 immediately.** Ship a Chrome extension that captures ChatGPT/Claude conversations and shows a "Save to Lumen" button. No backend. Measure the Save rate. If >30% of conversations are saved within 6 weeks, you have product-market fit. Then build the rest.

**The opportunity is real. The timing is now. The market is $251B by 2034. The incumbents have proven they can't solve this. Lumen can.**

---

# END OF DOCUMENT

**Product Name:** Lumen
**Tagline:** "Your memory. Your context. Your Lumen."
**Core Narrative:** "AI platforms own the model. You own your context."
**Document Version:** 1.0
**Last Updated:** June 2026
**Purpose:** Comprehensive build specification for Lumen V0.1 through V2.0
**Audience:** Founders, technical leads, AI-assisted builders

---

# PROGRESS AUDIT

## Build Status Summary

| Version | Status | Completion Date |
|---------|--------|-----------------|
| V0.1.0 - Basic Ingestion & Chat | ✅ Complete | June 2026 |
| V0.1.1 - Chat Improvements | ✅ Complete | July 2026 |
| V0.1.2 - Capture Enhancements | ✅ Complete | July 2026 |
| V0.1.3 - First Polish | ✅ Complete | July 2026 |
| V0.2.0 - Document Ingestion | ✅ Complete | July 2026 |
| V0.2.1 - Audio Capture | ⏳ Pending | - |
| V0.2.2 - Video Processing | ⏳ Pending | - |
| V0.2.3 - Web Clipper | ⏳ Pending | - |
| V0.2.4 - AI Conversation Capture | ⏳ Pending | - |
| V0.2.5 - Mobile PWA | ⏳ Pending | - |

---

## V0.1.0 — Basic Ingestion & Chat ✅

### Completed Features

#### Text Capture
- [x] Manual text entry via web form
- [x] Auto-save drafts (localStorage backup)
- [x] Character count and chunk preview
- [x] Bucket assignment for organization

#### Intelligent Chunking
- [x] Recursive character splitting (1000 chars, 200 overlap)
- [x] Metadata preservation (source_id, chunk_index, created_at)
- [x] Chunk preview UI

#### Embedding & Vector Storage
- [x] Embedding generation via OpenAI API
- [x] Vector storage with ChromaDB
- [x] Metadata stored with each vector
- [x] Namespace per bucket (multi-tenancy)

#### Conversational Retrieval
- [x] Single-turn Q&A with RAG
- [x] Source attribution with document titles
- [x] Confidence scoring
- [x] Conversation history (last 20 messages)
- [x] Regenerate answer

#### Simple Document Management
- [x] List all captured documents
- [x] Delete document (cascading delete)
- [x] Document detail view

### Technical Stack
- **Frontend:** Next.js 14, React, TypeScript, Tailwind CSS
- **Backend:** FastAPI, Python
- **Database:** SQLite
- **Vector DB:** ChromaDB
- **LLM:** Groq API
- **Embeddings:** Sentence Transformers

---

## V0.1.1 — Chat Improvements ✅

### Completed Features

#### Streaming Responses
- [x] Server-Sent Events (SSE) for streaming
- [x] Typing indicator animation
- [x] Cancel generation (stop button)

#### Follow-up Questions
- [x] AI-generated follow-ups after each response
- [x] One-click follow-up buttons
- [x] Auto-generates 3 relevant questions

#### Message Editing
- [x] Edit any user message
- [x] Branching conversations (keep original + new branch)
- [x] Delete single messages
- [x] Clear entire chat history

#### Export Chat
- [x] Export as .md (with source links)
- [ ] Export as .pdf (formatted)

### New Backend Endpoints
- `POST /api/chat/followup` - Generate follow-up questions
- `POST /api/chat/edit` - Edit message and regenerate
- `POST /api/chat/export` - Export chat history

---

## V0.1.2 — Capture Enhancements ✅

### Completed Features

#### URL Capture
- [x] URL parsing and content extraction
- [x] Article text extraction (trafilatura)
- [x] Metadata capture (title, author)
- [x] Link preview in document list

#### Quick Capture Widget
- [x] Floating action button (FAB) in bottom-right
- [x] Expandable to full capture form
- [x] Keyboard shortcut: Cmd+Shift+L
- [x] Recent captures quick view

#### Capture Templates
- [x] Meeting Notes template
- [x] Book Notes template
- [x] Idea template
- [x] Daily Journal template
- [x] Research template
- [x] Engineering Decision template
- [x] Planning template
- [x] Client Work template

#### Auto-Title Generation
- [x] AI generates meaningful title from content
- [x] Generate 3 title options
- [x] User can edit or accept
- [x] Fallback to first sentence

### New Backend Endpoints
- `POST /api/capture/url` - Capture content from URL
- `POST /api/capture/template` - Capture using template
- `GET /api/templates` - List all templates
- `POST /api/generate-titles` - Get AI title suggestions

---

## V0.1.3 — First Polish ✅

### Completed Features

#### Dark Mode
- [x] System preference detection
- [x] Manual toggle
- [x] Persistent preference (localStorage)
- [x] All components themed

#### Keyboard Shortcuts
- [x] `Cmd+K` — Open capture
- [x] `Cmd+/` — Focus chat input
- [x] `Cmd+Shift+D` — Toggle dark mode
- [x] `Esc` — Close modals
- [x] `Cmd+Enter` — Submit capture

#### Mobile Responsive
- [x] Single-column layout on mobile
- [x] Touch-optimized buttons
- [x] Safe area padding for notched devices
- [x] Responsive navigation

#### Onboarding Flow
- [x] Welcome modal with value proposition
- [x] 3-step guided tour
- [x] Skip option
- [x] Progress indicator
- [x] Persistent completion state

### New Components
- `ThemeProvider` - Dark mode context
- `ThemeToggle` - Theme switch button
- `KeyboardShortcuts` - Shortcut provider
- `OnboardingFlow` - Welcome wizard

---

## V0.2.0 — Document Ingestion ✅

### Completed Features

#### PDF Processing
- [x] Drag-and-drop PDF upload
- [x] Text extraction with layout awareness
- [x] Page-by-page extraction
- [ ] Table detection and structured extraction
- [ ] Image extraction with OCR

#### Word & PowerPoint Support
- [x] .docx text extraction (paragraphs, headings, lists)
- [x] .pptx slide-by-slide extraction
- [x] Speaker notes capture (PPTX)
- [ ] Image extraction from slides

#### Spreadsheet Ingestion
- [x] CSV parsing with header detection
- [x] Excel parsing (.xlsx, .xls)
- [x] Multi-sheet support
- [ ] Natural language querying

#### Image OCR
- [x] JPG, PNG, WebP, GIF, BMP, TIFF support
- [x] Text extraction via pytesseract
- [ ] Handwriting recognition
- [ ] EXIF metadata capture

### New Backend Endpoints
- `POST /api/upload` - Single file upload
- `POST /api/upload/batch` - Multi-file upload (up to 10)

### New Components
- `DocumentUploader` - Drag-and-drop upload UI

### New Dependencies
- pymupdf (PDF extraction)
- python-docx (Word documents)
- python-pptx (PowerPoint)
- openpyxl (Excel)
- Pillow (Image processing)
- pytesseract (OCR)

---

## File Structure Changes

```
lumen/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat.py          (V0.1.1: +followup, edit, export)
│   │   │   ├── capture.py       (V0.1.2: +url, template, titles)
│   │   │   └── upload.py        (V0.2.0: new file)
│   │   ├── services/
│   │   │   ├── rag.py           (V0.1.1: +followup, edit)
│   │   │   ├── url_extractor.py (V0.1.2: new file)
│   │   │   ├── title_generator.py (V0.1.2: new file)
│   │   │   ├── templates.py     (V0.1.2: new file)
│   │   │   └── document_extractor.py (V0.2.0: new file)
│   │   ├── models/
│   │   │   └── schemas.py       (Updated: +15 new models)
│   │   └── core/
│   │       └── database.py      (Updated: +3 new functions)
│   └── requirements.txt         (Updated: +7 new dependencies)
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ThemeProvider.tsx    (V0.1.3: new file)
    │   │   ├── ThemeToggle.tsx      (V0.1.3: new file)
    │   │   ├── KeyboardShortcuts.tsx (V0.1.3: new file)
    │   │   ├── OnboardingFlow.tsx   (V0.1.3: new file)
    │   │   ├── QuickCaptureWidget.tsx (V0.1.2: new file)
    │   │   └── DocumentUploader.tsx (V0.2.0: new file)
    │   ├── app/
    │   │   ├── capture/
    │   │   │   └── page.tsx     (V0.1.2: +URL, templates, titles)
    │   │   ├── chat/
    │   │   │   └── page.tsx     (V0.1.1: +followup, edit, export)
    │   │   └── layout.tsx       (Updated: +providers)
    │   ├── lib/
    │   │   └── api.ts           (Updated: +10 new functions)
    │   └── types/
    │       └── index.ts         (Updated: +12 new types)
    └── tailwind.config.ts       (Configured: dark mode)
```

---

## Metrics & Statistics

### Code Changes
- **Backend Files Added:** 6 new files
- **Backend Files Modified:** 5 files
- **Frontend Files Added:** 6 new files
- **Frontend Files Modified:** 7 files
- **New API Endpoints:** 12
- **New React Components:** 6
- **New TypeScript Types:** 12
- **New Python Functions:** ~25

### Features Implemented
- **V0.1.0:** 15 features
- **V0.1.1:** 8 features
- **V0.1.2:** 12 features
- **V0.1.3:** 10 features
- **V0.2.0:** 8 features
- **Total:** 53 features

### Dependencies Added
- **Python:** 7 new packages
- **Frontend:** No new packages (using existing stack)

---

## Next Steps (Pending)

### V0.2.1 — Audio Capture
- [ ] Audio upload & transcription (Whisper API)
- [ ] Voice memo recording (MediaRecorder API)
- [ ] Podcast & meeting integration
- [ ] Audio search

### V0.2.2 — Video Processing
- [ ] Video upload & processing
- [ ] YouTube integration
- [ ] Screen recording support
- [ ] Video chapter detection

### V0.2.3 — Web Clipper
- [ ] Browser extension
- [ ] Mobile share sheet
- [ ] Email forwarding
- [ ] RSS feed import

### V0.2.4 — AI Conversation Capture
- [ ] Chrome extension for ChatGPT/Claude/Cursor
- [ ] Chain isolation
- [ ] Summarization pipeline
- [ ] Context injection

### V0.2.5 — Mobile PWA
- [ ] Progressive Web App
- [ ] Quick capture widget
- [ ] Background sync

---

## Last Updated
**Date:** July 3, 2026
**Updated By:** AI Assistant
**Session:** V0.1.1 through V0.2.0 Implementation
**Sources Integrated:** Context Graph Platform Analysis, YC Summer 26 Ideas, Competitive Intelligence, Market Research
