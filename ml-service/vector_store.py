import os
import chromadb
from chromadb.api.models.Collection import Collection


class VectorStore:
    def __init__(self, persist_dir: str = "./.chroma") -> None:
        os.makedirs(persist_dir, exist_ok=True)
        self.client = chromadb.PersistentClient(path=persist_dir)
        self.collection: Collection = self.client.get_or_create_collection(
            name="documents"
        )

    def add_chunks(self, doc_id: str, chunks: list[str], vectors: list[list[float]]) -> None:
        ids = [f"{doc_id}-{idx}" for idx in range(len(chunks))]
        metadata = [{"doc_id": doc_id, "chunk_index": idx} for idx in range(len(chunks))]
        self.collection.add(ids=ids, embeddings=vectors, documents=chunks, metadatas=metadata)

    def query(self, vector: list[float], doc_ids: list[str], top_k: int = 5) -> dict:
        where_filter = {"doc_id": {"$in": doc_ids}} if doc_ids else None
        result = self.collection.query(
            query_embeddings=[vector],
            n_results=top_k,
            where=where_filter
        )
        return result
