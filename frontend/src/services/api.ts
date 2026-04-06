import { DocItem } from "@/types";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {})
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body?.error || "Unexpected error");
  }

  return response.json();
}

export async function uploadDocument(file: File): Promise<DocItem> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${BACKEND_URL}/upload`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body?.error || "Upload failed");
  }

  return response.json();
}

export async function askDocument(question: string, documentIds: string[]) {
  return request<{
    answer: string;
    summary: string;
    keyPoints: string[];
    confidence: number;
    sources: string[];
    sourceDetails: Array<{ docId: string; chunkIndex: number; score: number; snippet: string }>;
  }>("/query", {
    method: "POST",
    body: JSON.stringify({ question, documentIds })
  });
}

export async function getSummary(documentId: string) {
  return request<{ summary: string }>(`/summary?documentId=${encodeURIComponent(documentId)}`);
}

export async function semanticSearch(query: string, documentIds: string[]) {
  return request<{ hits: Array<{ text: string; score: number; docId: string }> }>("/search", {
    method: "POST",
    body: JSON.stringify({ query, documentIds })
  });
}
