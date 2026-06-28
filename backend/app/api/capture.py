from fastapi import APIRouter, HTTPException
from app.models.schemas import CaptureRequest, CaptureResponse, ChunkInfo
from app.services.chunker import chunk_text
from app.services.embedder import embed_texts
from app.services.vector_store import upsert_chunks
from app.core.database import create_document, create_chunks

router = APIRouter()


@router.post("/capture", response_model=CaptureResponse)
async def capture_text(req: CaptureRequest):
    try:
        chunks_data = chunk_text(req.text)

        if not chunks_data:
            raise HTTPException(status_code=400, detail="No content to capture")

        title = req.title
        if not title:
            first_line = req.text.strip().split("\n")[0][:100]
            title = first_line if first_line else "Untitled Capture"

        doc = create_document(
            title=title,
            content=req.text,
            chunk_count=len(chunks_data),
            bucket_id=req.bucket_id,
        )

        texts = [c["text"] for c in chunks_data]
        embeddings = embed_texts(texts)

        chunk_ids = [f"{doc['id']}_chunk_{c['chunk_index']}" for c in chunks_data]
        metadatas = [
            {
                "document_id": doc["id"],
                "document_title": title,
                "chunk_index": c["chunk_index"],
            }
            for c in chunks_data
        ]

        upsert_chunks(
            chunk_ids,
            embeddings,
            texts,
            metadatas,
            bucket_id=req.bucket_id,
        )

        db_chunks = create_chunks(doc["id"], chunks_data)

        return CaptureResponse(
            document_id=doc["id"],
            title=title,
            bucket_id=req.bucket_id,
            chunk_count=len(chunks_data),
            chunks=[
                ChunkInfo(
                    chunk_index=c["chunk_index"],
                    text_preview=c["text_preview"],
                    char_count=c["char_count"],
                )
                for c in chunks_data
            ],
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
