# Lumen V0.1 — Setup Guide

## Prerequisites

- Python 3.10+
- Node.js 18+
- A free Groq API key

## Step 1: Get a Groq API Key (Free)

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up / log in
3. Go to **API Keys** → **Create API Key**
4. Copy the key

## Step 2: Set Up Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate    # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env
# Edit .env and paste your Groq API key

# Run the server
python -m uvicorn main:app --reload --port 8000
```

The backend will start at http://localhost:8000. First run downloads the embedding model (~90MB).

## Step 3: Set Up Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run the dev server
npm run dev
```

The frontend will start at http://localhost:3000.

## Step 4: Test the Loop

1. Open http://localhost:3000/capture
2. Paste some text and click "Capture"
3. Go to http://localhost:3000/chat
4. Ask a question about what you captured
5. Get an answer with sources

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | System status |
| POST | /api/capture | Capture text content |
| GET | /api/documents | List all documents |
| DELETE | /api/documents/{id} | Delete a document |
| POST | /api/chat | Chat with your knowledge |
| POST | /api/chat/stream | Streaming chat |
| GET | /api/chat/history | Recent chat messages |

## Architecture

```
Frontend (Next.js:3000) → Backend (FastAPI:8000) → ChromaDB (local)
                                               → Groq API (Llama 3 70B)
                                               → sentence-transformers (local)
```
