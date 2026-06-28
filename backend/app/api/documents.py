from fastapi import APIRouter, HTTPException
from app.core.database import get_all_documents, get_document, delete_document, get_documents_by_bucket
from app.services.vector_store import delete_document_chunks

router = APIRouter()


@router.get("/documents")
async def list_documents(bucket_id: str = None):
    if bucket_id:
        docs = get_documents_by_bucket(bucket_id)
    else:
        docs = get_all_documents()
    return {"documents": docs}


@router.get("/documents/{doc_id}")
async def get_document_detail(doc_id: str):
    doc = get_document(doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.delete("/documents/{doc_id}")
async def delete_document_endpoint(doc_id: str, bucket_id: str = None):
    delete_document_chunks(doc_id, bucket_id=bucket_id)
    deleted = delete_document(doc_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"deleted": True, "id": doc_id}
