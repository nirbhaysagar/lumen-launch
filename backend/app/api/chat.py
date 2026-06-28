from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from app.models.schemas import ChatRequest, ChatResponse, SourceReference
from app.services.rag import chat, chat_stream
from app.core.database import save_chat_message, get_chat_history
import json

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    try:
        save_chat_message("user", req.message, bucket_id=req.bucket_id)

        result = chat(req.message, bucket_id=req.bucket_id)

        save_chat_message(
            "assistant",
            result["answer"],
            json.dumps(result["sources"]),
            bucket_id=req.bucket_id,
        )

        return ChatResponse(
            answer=result["answer"],
            sources=[
                SourceReference(**s) for s in result["sources"]
            ],
            model=result["model"],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/chat/stream")
async def chat_stream_endpoint(req: ChatRequest):
    try:
        save_chat_message("user", req.message, bucket_id=req.bucket_id)

        def generate():
            full_answer = ""
            for chunk in chat_stream(req.message, bucket_id=req.bucket_id):
                data = json.loads(chunk.strip())
                if data["type"] == "content":
                    full_answer += data["content"]
                yield chunk
            save_chat_message("assistant", full_answer, bucket_id=req.bucket_id)

        return StreamingResponse(generate(), media_type="application/x-ndjson")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/chat/history")
async def chat_history(limit: int = 20, bucket_id: str = None):
    messages = get_chat_history(limit, bucket_id=bucket_id)
    return {"messages": messages}
