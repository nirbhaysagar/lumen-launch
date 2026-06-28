import chromadb
from app.core.config import settings
from pathlib import Path
import threading

_client = None
_collections = {}
_lock = threading.Lock()

DEFAULT_COLLECTION = "lumen_chunks"


def _get_client() -> chromadb.PersistentClient:
    global _client
    if _client is None:
        with _lock:
            if _client is None:
                Path(settings.CHROMA_PERSIST_DIR).mkdir(parents=True, exist_ok=True)
                _client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIR)
    return _client


def _get_collection(collection_name: str = None):
    name = collection_name or DEFAULT_COLLECTION
    if name not in _collections:
        with _lock:
            if name not in _collections:
                client = _get_client()
                _collections[name] = client.get_or_create_collection(
                    name=name,
                    metadata={"hnsw:space": "cosine"},
                )
    return _collections[name]


def get_bucket_collection_name(bucket_id: str) -> str:
    return f"lumen_bucket_{bucket_id}"


def upsert_chunks(
    chunk_ids: list[str],
    embeddings: list[list[float]],
    texts: list[str],
    metadatas: list[dict],
    bucket_id: str = None,
):
    collection_name = get_bucket_collection_name(bucket_id) if bucket_id else DEFAULT_COLLECTION
    collection = _get_collection(collection_name)
    collection.upsert(
        ids=chunk_ids,
        embeddings=embeddings,
        documents=texts,
        metadatas=metadatas,
    )


def query_chunks(
    query_embedding: list[float],
    top_k: int = None,
    bucket_id: str = None,
) -> dict:
    k = top_k or settings.TOP_K

    if bucket_id:
        collection_name = get_bucket_collection_name(bucket_id)
        collection = _get_collection(collection_name)
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=k,
        )
    else:
        results = {"documents": [[]], "metadatas": [[]], "distances": [[]]}
        client = _get_client()
        collections_to_search = []

        for coll in client.list_collections():
            if coll.name.startswith("lumen_bucket_") or coll.name == DEFAULT_COLLECTION:
                collections_to_search.append(coll.name)

        for coll_name in collections_to_search:
            collection = _get_collection(coll_name)
            try:
                batch_results = collection.query(
                    query_embeddings=[query_embedding],
                    n_results=k,
                )
                if batch_results and batch_results.get("documents") and batch_results["documents"][0]:
                    results["documents"][0].extend(batch_results["documents"][0])
                    if batch_results.get("metadatas"):
                        results["metadatas"][0].extend(batch_results["metadatas"][0])
                    if batch_results.get("distances"):
                        results["distances"][0].extend(batch_results["distances"][0])
            except Exception:
                continue

        if results["documents"][0]:
            paired = list(zip(results["distances"][0], range(len(results["distances"][0]))))
            paired.sort(key=lambda x: x[0])
            indices = [idx for _, idx in paired[:k]]
            results["documents"][0] = [results["documents"][0][i] for i in indices]
            results["metadatas"][0] = [results["metadatas"][0][i] for i in indices]
            results["distances"][0] = [results["distances"][0][i] for i in indices]

    return results


def delete_document_chunks(document_id: str, bucket_id: str = None):
    if bucket_id:
        collection_name = get_bucket_collection_name(bucket_id)
        collection = _get_collection(collection_name)
        try:
            collection.delete(where={"document_id": document_id})
        except Exception:
            pass
    else:
        client = _get_client()
        for coll in client.list_collections():
            if coll.name.startswith("lumen_bucket_") or coll.name == DEFAULT_COLLECTION:
                collection = _get_collection(coll.name)
                try:
                    collection.delete(where={"document_id": document_id})
                except Exception:
                    pass


def delete_bucket_collection(bucket_id: str):
    collection_name = get_bucket_collection_name(bucket_id)
    try:
        client = _get_client()
        client.delete_collection(collection_name)
        _collections.pop(collection_name, None)
    except Exception:
        pass


def get_stats(bucket_id: str = None) -> dict:
    if bucket_id:
        collection_name = get_bucket_collection_name(bucket_id)
        collection = _get_collection(collection_name)
        return {"vector_count": collection.count()}

    total = 0
    client = _get_client()
    for coll in client.list_collections():
        if coll.name.startswith("lumen_bucket_") or coll.name == DEFAULT_COLLECTION:
            collection = _get_collection(coll.name)
            total += collection.count()
    return {"vector_count": total}
