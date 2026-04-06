export type Role = "user" | "assistant";

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: string;
  isStreaming?: boolean;
}

export interface DocItem {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
  summary?: string;
}
