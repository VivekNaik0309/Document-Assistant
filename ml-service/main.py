import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from rag_pipeline import RagPipeline

load_dotenv()

pipeline: RagPipeline | None = None


class IngestRequest(BaseModel):
    file_name: str = Field(min_length=1)
    mime_type: str = Field(min_length=1)
    file_bytes_base64: str = Field(min_length=1)


class QueryRequest(BaseModel):
    question: str = Field(min_length=1)
    document_ids: list[str] = []


class SearchRequest(BaseModel):
    query: str = Field(min_length=1)
    document_ids: list[str] = []


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global pipeline
    chroma_dir = os.getenv("CHROMA_DIR", "./.chroma")
    pipeline = RagPipeline(chroma_dir=chroma_dir)
    yield


app = FastAPI(title="Document Assistant ML Service", lifespan=lifespan)


@app.get("/health")
def health() -> dict[str, bool]:
    return {"ok": True}


@app.post("/ingest")
def ingest(request: IngestRequest):
    try:
        if pipeline is None:
            raise RuntimeError("Pipeline is not initialized")
        return pipeline.ingest_document(
            file_name=request.file_name,
            mime_type=request.mime_type,
            file_bytes_base64=request.file_bytes_base64
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/query")
def query(request: QueryRequest):
    try:
        if pipeline is None:
            raise RuntimeError("Pipeline is not initialized")
        return pipeline.answer(request.question, request.document_ids)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/summary")
def summary(document_id: str):
    try:
        if pipeline is None:
            raise RuntimeError("Pipeline is not initialized")
        return {"summary": pipeline.summarize(document_id)}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/search")
def search(request: SearchRequest):
    try:
        if pipeline is None:
            raise RuntimeError("Pipeline is not initialized")
        return pipeline.semantic_search(request.query, request.document_ids)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


if __name__ == "__main__":
    import uvicorn

    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host=host, port=port, reload=False)
