from fastapi import APIRouter, HTTPException
from app.models.schemas import BucketCreate, BucketResponse
from app.core.database import (
    create_bucket,
    get_all_buckets,
    get_bucket,
    update_bucket,
    delete_bucket,
    get_documents_by_bucket,
)
from app.services.vector_store import delete_bucket_collection, get_stats

router = APIRouter()


@router.get("/buckets", response_model=list[BucketResponse])
async def list_buckets():
    try:
        buckets = get_all_buckets()
        return [BucketResponse(**b) for b in buckets]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/buckets", response_model=BucketResponse)
async def create_bucket_endpoint(req: BucketCreate):
    try:
        bucket = create_bucket(
            name=req.name,
            description=req.description,
            color=req.color,
        )
        return BucketResponse(**bucket)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/buckets/{bucket_id}", response_model=BucketResponse)
async def get_bucket_endpoint(bucket_id: str):
    try:
        bucket = get_bucket(bucket_id)
        if not bucket:
            raise HTTPException(status_code=404, detail="Bucket not found")
        return BucketResponse(**bucket)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/buckets/{bucket_id}", response_model=BucketResponse)
async def update_bucket_endpoint(bucket_id: str, req: BucketCreate):
    try:
        bucket = update_bucket(
            bucket_id=bucket_id,
            name=req.name,
            description=req.description,
            color=req.color,
        )
        if not bucket:
            raise HTTPException(status_code=404, detail="Bucket not found")
        return BucketResponse(**bucket)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/buckets/{bucket_id}")
async def delete_bucket_endpoint(bucket_id: str):
    try:
        bucket = get_bucket(bucket_id)
        if not bucket:
            raise HTTPException(status_code=404, detail="Bucket not found")

        delete_bucket_collection(bucket_id)
        delete_bucket(bucket_id)

        return {"success": True, "message": f"Bucket '{bucket['name']}' deleted"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/buckets/{bucket_id}/documents")
async def list_bucket_documents(bucket_id: str):
    try:
        bucket = get_bucket(bucket_id)
        if not bucket:
            raise HTTPException(status_code=404, detail="Bucket not found")

        documents = get_documents_by_bucket(bucket_id)
        stats = get_stats(bucket_id=bucket_id)

        return {
            "bucket": BucketResponse(**bucket),
            "documents": documents,
            "vector_count": stats["vector_count"],
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
