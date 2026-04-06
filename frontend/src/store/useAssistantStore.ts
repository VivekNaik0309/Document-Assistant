import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DocItem, Message } from "@/types";

interface AssistantState {
  documents: DocItem[];
  messages: Message[];
  recentChats: string[];
  selectedDocIds: string[];
  darkMode: boolean;
  addDocument: (doc: DocItem) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, content: string, isStreaming?: boolean) => void;
  setSelectedDocIds: (ids: string[]) => void;
  setDarkMode: (value: boolean) => void;
  clearChat: () => void;
}

export const useAssistantStore = create<AssistantState>()(
  persist(
    (set) => ({
      documents: [],
      messages: [],
      recentChats: [],
      selectedDocIds: [],
      darkMode: false,
      addDocument: (doc: DocItem) =>
        set((state: AssistantState) => ({
          documents: [doc, ...state.documents],
          selectedDocIds: state.selectedDocIds.includes(doc.id)
            ? state.selectedDocIds
            : [doc.id, ...state.selectedDocIds]
        })),
      addMessage: (message: Message) =>
        set((state: AssistantState) => ({
          messages: [...state.messages, message],
          recentChats:
            message.role === "user"
              ? [message.content.slice(0, 100), ...state.recentChats].slice(0, 8)
              : state.recentChats
        })),
      updateMessage: (id: string, content: string, isStreaming = false) =>
        set((state: AssistantState) => ({
          messages: state.messages.map((msg: Message) =>
            msg.id === id ? { ...msg, content, isStreaming } : msg
          )
        })),
      setSelectedDocIds: (ids: string[]) => set({ selectedDocIds: ids }),
      setDarkMode: (value: boolean) => set({ darkMode: value }),
      clearChat: () => set({ messages: [] })
    }),
    {
      name: "document-assistant-store"
    }
  )
);
