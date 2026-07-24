# Lumen

**Your memory. Your context. Your Lumen.**

Lumen is an AI memory engine that captures conversations from ChatGPT, Claude, and other AI tools, automatically summarizes them into structured knowledge, and feeds that context back into new sessions.

> AI platforms own the model. You own your context.

---

## What It Does

- **Captures** conversations from ChatGPT and Claude in real-time
- **Summarizes** conversations automatically using AI (Groq/Llama 3.3)
- **Stores** captures locally in Chrome storage
- **Lets you chat** with your captured content (coming soon)

## Current Status

Phase 0 — Chrome extension prototype for validation.

### What's Built

- Chrome Extension (Manifest V3)
- ChatGPT content script
- Claude content script
- Background service worker
- Side panel UI with dark theme
- Auto-summarization via Groq API

### What's Coming

- Web app (Next.js) for capture + chat
- Backend API (NestJS) for persistence
- Knowledge graph (nodes + edges)
- PDF/audio/video capture
- Agent integrations

## Quick Start

### Prerequisites

- Google Chrome browser
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Install Extension

1. Clone this repo
2. Open Chrome → `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the `extension/` folder
6. Click the Lumen icon in your toolbar
7. Enter your Groq API key when prompted

### Use

1. Open [chatgpt.com](https://chatgpt.com) or [claude.ai](https://claude.ai)
2. Start a conversation (4+ messages triggers auto-summary)
3. Open Lumen side panel to see captured conversation
4. Review the AI-generated summary
5. Click "Save to Lumen" to store it

## Project Structure

```
lumen/
├── extension/              # Chrome Extension
│   ├── manifest.json
│   ├── src/
│   │   ├── background/
│   │   │   └── service-worker.js
│   │   ├── content/
│   │   │   ├── chatgpt.js
│   │   │   └── claude.js
│   │   └── sidepanel/
│   │       ├── index.html
│   │       └── sidepanel.js
│   └── icons/
├── BUILDING_GUIDE.md       # Step-by-step building roadmap
├── ARCHITECTURE.md         # Full system architecture
├── MEMORY_ENGINE.md        # API product spec
└── Lumen_Build_Roadmap_V0.1_to_V2.0.md
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Chrome Extension | Manifest V3, Vanilla JS |
| AI Summarization | Groq API (Llama 3.3 70B) |
| Storage | Chrome Local Storage |
| UI | Dark theme, custom CSS |

## Building

See [BUILDING_GUIDE.md](BUILDING_GUIDE.md) for the full step-by-step roadmap.

## License

Private — All rights reserved.
