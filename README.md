# Document Assistant

Production-grade multi-service Document Assistant with enterprise-style UI.

## Features

- Upload documents: PDF, DOCX, TXT
- Chat-based Q&A over documents
- Summarization and key insights
- Semantic search
- Multi-document querying
- Persistent chat/document state on frontend
- Drag-and-drop upload with progress
- Loading skeletons, toasts, dark mode, keyboard shortcuts
- Dockerized stack

## Architecture

```text
/project-root
  /frontend   (Next.js + Tailwind + Zustand + Framer Motion)
  /backend    (Express API gateway)
  /ml-service (FastAPI + embeddings + Chroma + RAG)
```

## Tech Stack

- Frontend: Next.js (React), Tailwind CSS, Zustand, Framer Motion, Sonner
- Backend: Node.js, Express, Multer, Axios, Pino
- ML Service: FastAPI, sentence-transformers, ChromaDB, optional OpenAI

## Quick Start (Local)

### 1. Prerequisites

- Node.js 20+
- Python 3.11+
- npm

### 2. Setup frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### 3. Setup backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 4. Setup ML service

```powershell
Set-Location ml-service
python -m venv .venv
# Windows PowerShell
. .\.venv\Scripts\Activate.ps1
python -m pip install -r .\requirements.txt
Copy-Item .env.example .env
python .\main.py
```

If you are at project root and do not want to change directory, use:

```powershell
python -m pip install -r .\ml-service\requirements.txt
```

### 5. Open app

- Frontend: http://localhost:3000
- Backend: http://localhost:4000/health
- ML service: http://localhost:8000/health

## Quick Start (Docker)

```bash
docker compose up --build
```

Then open http://localhost:3000.

## Environment Variables

### frontend/.env

- `NEXT_PUBLIC_BACKEND_URL` - backend API URL

### backend/.env

- `PORT` - backend port
- `ML_SERVICE_URL` - URL of ML service
- `MAX_FILE_SIZE_MB` - upload limit
- `LOG_LEVEL` - logger level

### ml-service/.env

- `HOST`
- `PORT`
- `OPENAI_API_KEY` - optional
- `OPENAI_MODEL`
- `CHROMA_DIR`

## API

See [API.md](API.md) for full endpoint documentation.

## UI/UX Notes

- Three-panel enterprise layout:
  - Left: Upload, document list, recent chats
  - Center: Chat with streaming response effect
  - Right: Semantic insights/search
- Responsive grid from mobile to desktop
- Dark mode toggle with persisted preference
- Keyboard shortcut: Enter sends, Shift+Enter newline

## Security & Reliability

- File type and size validation on backend
- Centralized backend error handling and logging
- No hardcoded secrets
- Service boundaries support independent deployment/scaling

## Future Enhancements

- Authentication (JWT + OAuth)
- Server-side chat persistence in database
- Redis cache for hot retrievals
- WebSocket real streaming from backend to frontend
- CI/CD and integration test suites
