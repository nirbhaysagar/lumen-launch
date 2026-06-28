from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import init_db
from app.api import capture, documents, chat, health, buckets


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    print(f"  Lumen v{settings.APP_VERSION} starting...")
    print(f"  Embedding model: {settings.EMBEDDING_MODEL}")
    print(f"  LLM model: {settings.GROQ_MODEL}")
    yield
    print("  Lumen shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(capture.router, prefix="/api", tags=["capture"])
app.include_router(documents.router, prefix="/api", tags=["documents"])
app.include_router(chat.router, prefix="/api", tags=["chat"])
app.include_router(buckets.router, prefix="/api", tags=["buckets"])


@app.get("/")
async def root():
    return {"name": settings.APP_NAME, "version": settings.APP_VERSION}
