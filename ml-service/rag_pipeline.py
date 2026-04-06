import io
import os
import re
import base64
from dataclasses import dataclass
from typing import Any

from docx import Document as DocxDocument
from openai import OpenAI
from pypdf import PdfReader

from embeddings import embed_query, embed_texts
from vector_store import VectorStore


@dataclass
class DocumentRecord:
    document_id: str
    file_name: str
    text: str


class RagPipeline:
    def __init__(self, chroma_dir: str = "./.chroma") -> None:
        self.vector_store = VectorStore(chroma_dir)
        self.documents: dict[str, DocumentRecord] = {}
        self.openai_key = os.getenv("OPENAI_API_KEY", "").strip()
        self.openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        self.openai_client = OpenAI(api_key=self.openai_key) if self.openai_key else None

    def parse_document(self, file_name: str, mime_type: str, file_bytes_base64: str) -> str:
        data = base64.b64decode(file_bytes_base64)

        if mime_type == "text/plain" or file_name.lower().endswith(".txt"):
            return data.decode("utf-8", errors="ignore")

        if mime_type == "application/pdf" or file_name.lower().endswith(".pdf"):
            reader = PdfReader(io.BytesIO(data))
            pages = [page.extract_text() or "" for page in reader.pages]
            return "\n".join(pages)

        if (
            mime_type
            == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            or file_name.lower().endswith(".docx")
        ):
            doc = DocxDocument(io.BytesIO(data))
            return "\n".join([paragraph.text for paragraph in doc.paragraphs])

        raise ValueError("Unsupported document type")

    def chunk_text(self, text: str, chunk_size: int = 700, overlap: int = 120) -> list[str]:
        cleaned = re.sub(r"\s+", " ", text).strip()
        if not cleaned:
            return []

        chunks: list[str] = []
        start = 0
        while start < len(cleaned):
            end = min(start + chunk_size, len(cleaned))
            chunks.append(cleaned[start:end])
            if end == len(cleaned):
                break
            start = max(end - overlap, 0)

        return chunks

    def ingest_document(self, file_name: str, mime_type: str, file_bytes_base64: str) -> dict[str, Any]:
        text = self.parse_document(file_name, mime_type, file_bytes_base64)
        chunks = self.chunk_text(text)

        if not chunks:
            raise ValueError("Could not extract usable text from document")

        doc_id = str(abs(hash(f"{file_name}:{len(text)}:{text[:80]}")))
        vectors = embed_texts(chunks)

        self.vector_store.add_chunks(doc_id, chunks, vectors)
        self.documents[doc_id] = DocumentRecord(document_id=doc_id, file_name=file_name, text=text)

        return {
            "document_id": doc_id,
            "summary": self.summarize(doc_id)
        }

    def summarize(self, doc_id: str) -> str:
        record = self.documents.get(doc_id)
        if not record:
            return "Document not found"

        text = record.text.strip()
        if not text:
            return "No content available"

        if self.openai_client:
            prompt = (
                "Summarize the following document in 5 concise bullet points focused on business insights:\n\n"
                + text[:12000]
            )
            response = self.openai_client.chat.completions.create(
                model=self.openai_model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.2
            )
            return response.choices[0].message.content or "No summary generated"

        sentences = re.split(r"(?<=[.!?])\s+", text)
        return " ".join(sentences[:4])[:900]

    def _extract_sentences(self, text: str, limit: int = 3) -> list[str]:
        sentences = [
            sentence.strip()
            for sentence in re.split(r"(?<=[.!?])\s+", text)
            if sentence.strip()
        ]
        return sentences[:limit]

    def _format_source_entry(self, metadata: dict[str, Any], chunk: str, score: float) -> dict[str, Any]:
        return {
            "docId": metadata.get("doc_id", "unknown"),
            "chunkIndex": metadata.get("chunk_index", -1),
            "score": max(0.0, min(1.0, score)),
            "snippet": chunk[:220]
        }

    def answer(self, question: str, document_ids: list[str]) -> dict[str, Any]:
        q_vector = embed_query(question)
        result = self.vector_store.query(q_vector, document_ids, top_k=6)

        docs = result.get("documents", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]
        distances = result.get("distances", [[]])[0]

        if not docs:
            return {
                "answer": "I could not find relevant context in the selected documents.",
                "summary": "No relevant context found.",
                "key_points": [],
                "confidence": 0.0,
                "sources": []
            }

        context = "\n\n".join([f"Chunk {idx + 1}: {chunk}" for idx, chunk in enumerate(docs)])

        if self.openai_client:
            system = "You are a reliable enterprise document assistant. Answer only using given context."
            user_prompt = f"Question: {question}\n\nContext:\n{context}\n\nAnswer clearly and concisely."
            response = self.openai_client.chat.completions.create(
                model=self.openai_model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.1
            )
            answer = response.choices[0].message.content or "No answer generated"
        else:
            answer = f"Based on the document context, here is the most relevant information:\n\n{docs[0][:900]}"

        source_entries: list[dict[str, Any]] = []
        source_refs: list[str] = []
        confidence_scores: list[float] = []

        for idx, chunk in enumerate(docs):
            metadata = metadatas[idx] if idx < len(metadatas) else {}
            distance = float(distances[idx]) if idx < len(distances) else 1.0
            score = max(0.0, 1.0 - distance)
            source_entries.append(self._format_source_entry(metadata, chunk, score))
            source_refs.append(f"{metadata.get('doc_id', 'unknown')}#chunk-{metadata.get('chunk_index', -1)}")
            confidence_scores.append(score)

        answer_sentences = self._extract_sentences(answer, limit=4)
        summary = answer_sentences[0] if answer_sentences else answer[:180]
        key_points = answer_sentences[1:4] if len(answer_sentences) > 1 else self._extract_sentences(docs[0], limit=3)
        confidence = sum(confidence_scores) / len(confidence_scores) if confidence_scores else 0.0

        return {
            "answer": answer,
            "summary": summary,
            "key_points": key_points,
            "confidence": round(confidence, 3),
            "sources": source_refs,
            "source_details": source_entries
        }

    def semantic_search(self, query: str, document_ids: list[str]) -> dict[str, Any]:
        q_vector = embed_query(query)
        result = self.vector_store.query(q_vector, document_ids, top_k=8)

        docs = result.get("documents", [[]])[0]
        distances = result.get("distances", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]

        hits = []
        for idx, text in enumerate(docs):
            distance = distances[idx] if idx < len(distances) else 1.0
            metadata = metadatas[idx] if idx < len(metadatas) else {}
            score = max(0.0, 1.0 - float(distance))
            hits.append(
                {
                    "text": text,
                    "score": score,
                    "docId": metadata.get("doc_id", "unknown")
                }
            )

        return {"hits": hits}
