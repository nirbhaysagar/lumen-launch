from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class CaptureRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Text content to capture")
    title: Optional[str] = Field(None, description="Optional title for the document")
    bucket_id: Optional[str] = Field(None, description="Optional bucket ID to assign document to")


class ChunkInfo(BaseModel):
    chunk_index: int
    text_preview: str
    char_count: int


class CaptureResponse(BaseModel):
    document_id: str
    title: str
    bucket_id: Optional[str] = None
    chunk_count: int
    chunks: list[ChunkInfo]


class DocumentResponse(BaseModel):
    id: str
    title: str
    content: str
    bucket_id: Optional[str] = None
    chunk_count: int
    created_at: str
    updated_at: str


class BucketCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Bucket name")
    description: Optional[str] = Field(None, max_length=500, description="Optional description")
    color: Optional[str] = Field("#6366f1", description="Color hex code")


class BucketResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    color: str = "#6366f1"
    created_at: str
    updated_at: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="User message")
    bucket_id: Optional[str] = Field(None, description="Optional bucket ID to scope chat to")


class SourceReference(BaseModel):
    document_id: str
    document_title: str
    chunk_index: int
    text_preview: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceReference]
    model: str


class HealthResponse(BaseModel):
    status: str
    version: str
    embedding_model: str
    llm_model: str
    document_count: int
    chunk_count: int
    bucket_count: int
