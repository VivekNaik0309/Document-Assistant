# API Documentation

## Backend Base URL

`http://localhost:4000`

## Endpoints

### `POST /upload`

Uploads a document and indexes it in the ML service.

- Content-Type: `multipart/form-data`
- Body:
  - `file`: PDF, DOCX, TXT (max 15MB)
- Response:

```json
{
  "id": "153628346162",
  "name": "proposal.pdf",
  "size": 532101,
  "uploadedAt": "2026-04-06T15:05:02.521Z",
  "summary": "..."
}
```

### `POST /query`

Ask questions over selected documents.

- Content-Type: `application/json`
- Body:

```json
{
  "question": "What are the key risks?",
  "documentIds": ["153628346162"]
}
```

- Response:

```json
{
  "answer": "...",
  "sources": ["153628346162#chunk-0"]
}
```

### `GET /summary?documentId=<id>`

Returns summary for a document.

- Response:

```json
{
  "summary": "..."
}
```

### `POST /search`

Semantic search over selected documents.

- Body:

```json
{
  "query": "budget planning",
  "documentIds": ["153628346162"]
}
```

- Response:

```json
{
  "hits": [
    {
      "text": "...",
      "score": 0.84,
      "docId": "153628346162"
    }
  ]
}
```

## ML Service Endpoints

ML service runs at `http://localhost:8000` and exposes:
- `GET /health`
- `POST /ingest`
- `POST /query`
- `GET /summary`
- `POST /search`
