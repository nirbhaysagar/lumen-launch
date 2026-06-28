from fastapi import APIRouter
from app.models.schemas import HealthResponse
from app.core.config import settings
from app.core.database import get_document_stats

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    stats = get_document_stats()
    return HealthResponse(
        status="ok",
        version=settings.APP_VERSION,
        embedding_model=settings.EMBEDDING_MODEL,
        llm_model=settings.GROQ_MODEL,
        document_count=stats["document_count"],
        chunk_count=stats["chunk_count"],
        bucket_count=stats["bucket_count"],
    )
