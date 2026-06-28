from groq import Groq
from app.core.config import settings
from app.services.embedder import embed_query
from app.services.vector_store import query_chunks
from app.core.database import get_all_documents
import json

_client = None


def _get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=settings.GROQ_API_KEY)
    return _client


RAG_PROMPT = """You are Lumen, a helpful assistant that answers questions based on the user's captured notes and documents.

INSTRUCTIONS:
- Answer based ONLY on the provided context
- If the context doesn't contain the answer, say "I don't have information about that in your captured content."
- Cite sources using [Source: Title] format
- Be concise but complete
- If multiple sources conflict, mention the discrepancy

CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:"""


def _build_context(retrieved: dict) -> tuple[str, list[dict]]:
    sources = []
    context_parts = []

    if not retrieved or not retrieved.get("documents"):
        return "", []

    docs = retrieved["documents"][0]
    metadatas = retrieved["metadatas"][0] if retrieved.get("metadatas") else [{}] * len(docs)
    distances = retrieved["distances"][0] if retrieved.get("distances") else [0.0] * len(docs)

    for i, (doc, meta, dist) in enumerate(zip(docs, metadatas, distances)):
        score = max(0.0, 1.0 - dist)
        context_parts.append(f"[Source {i + 1}] {doc}")
        sources.append({
            "document_id": meta.get("document_id", ""),
            "document_title": meta.get("document_title", "Unknown"),
            "chunk_index": meta.get("chunk_index", 0),
            "text_preview": doc[:200] + "..." if len(doc) > 200 else doc,
            "score": round(score, 3),
        })

    return "\n\n".join(context_parts), sources


def chat(message: str, bucket_id: str = None) -> dict:
    query_embedding = embed_query(message)
    retrieved = query_chunks(query_embedding, bucket_id=bucket_id)
    context, sources = _build_context(retrieved)

    if not context:
        return {
            "answer": "I don't have any captured content to reference. Try capturing some notes or documents first!",
            "sources": [],
            "model": settings.GROQ_MODEL,
        }

    prompt = RAG_PROMPT.format(context=context, question=message)

    client = _get_client()
    response = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=1024,
    )

    return {
        "answer": response.choices[0].message.content,
        "sources": sources,
        "model": settings.GROQ_MODEL,
    }


def chat_stream(message: str, bucket_id: str = None):
    query_embedding = embed_query(message)
    retrieved = query_chunks(query_embedding, bucket_id=bucket_id)
    context, sources = _build_context(retrieved)

    if not context:
        yield json.dumps({
            "type": "sources",
            "sources": [],
        }) + "\n"
        yield json.dumps({
            "type": "content",
            "content": "I don't have any captured content to reference. Try capturing some notes or documents first!",
        }) + "\n"
        yield json.dumps({"type": "done"}) + "\n"
        return

    yield json.dumps({
        "type": "sources",
        "sources": sources,
    }) + "\n"

    prompt = RAG_PROMPT.format(context=context, question=message)
    client = _get_client()

    stream = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=1024,
        stream=True,
    )

    for chunk in stream:
        if chunk.choices[0].delta.content:
            yield json.dumps({
                "type": "content",
                "content": chunk.choices[0].delta.content,
            }) + "\n"

    yield json.dumps({"type": "done"}) + "\n"
