"use client";

import { Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { UploadDropzone } from "@/components/UploadDropzone";
import { useAssistantStore } from "@/store/useAssistantStore";

export function Sidebar() {
  const [search, setSearch] = useState("");
  const documents = useAssistantStore((state) => state.documents);
  const selectedDocIds = useAssistantStore((state) => state.selectedDocIds);
  const setSelectedDocIds = useAssistantStore((state) => state.setSelectedDocIds);
  const recentChats = useAssistantStore((state) => state.recentChats);
  const clearChat = useAssistantStore((state) => state.clearChat);

  const filteredDocuments = useMemo(
    () => documents.filter((doc) => doc.name.toLowerCase().includes(search.toLowerCase())),
    [documents, search]
  );

  const toggleDocSelection = (docId: string) => {
    const updated = selectedDocIds.includes(docId)
      ? selectedDocIds.filter((id) => id !== docId)
      : [...selectedDocIds, docId];
    setSelectedDocIds(updated);
  };

  return (
    <aside className="panel flex h-full flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Workspace</h2>
        <button
          type="button"
          onClick={clearChat}
          className="rounded-md p-2 text-muted transition hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Clear chat"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <UploadDropzone />

      <label className="relative block">
        <Search size={16} className="absolute left-3 top-2.5 text-muted" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full rounded-xl border border-border bg-panel py-2 pl-9 pr-3 text-sm outline-none ring-brand transition focus:ring-2"
          placeholder="Search documents"
        />
      </label>

      <div className="flex-1 overflow-auto">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Documents</h3>
        <div className="space-y-2">
          {filteredDocuments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-3 text-xs text-muted">
              No documents found.
            </p>
          ) : (
            filteredDocuments.map((doc) => (
              <label key={doc.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border p-3">
                <input
                  type="checkbox"
                  checked={selectedDocIds.includes(doc.id)}
                  onChange={() => toggleDocSelection(doc.id)}
                  className="h-4 w-4"
                />
                <span className="truncate text-sm">{doc.name}</span>
              </label>
            ))
          )}
        </div>

        <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-muted">Recent chats</h3>
        <div className="space-y-2">
          {recentChats.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-3 text-xs text-muted">
              Ask your first question.
            </p>
          ) : (
            recentChats.map((chat, index) => (
              <p key={`${chat}-${index}`} className="line-clamp-2 rounded-xl border border-border px-3 py-2 text-xs text-muted">
                {chat}
              </p>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
