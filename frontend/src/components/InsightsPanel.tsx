"use client";

import { SearchCode } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { semanticSearch } from "@/services/api";
import { useAssistantStore } from "@/store/useAssistantStore";

export function InsightsPanel() {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Array<{ text: string; score: number; docId: string }>>([]);
  const [loading, setLoading] = useState(false);
  const selectedDocIds = useAssistantStore((state) => state.selectedDocIds);

  const runSearch = async () => {
    if (!query.trim()) {
      return;
    }
    if (selectedDocIds.length === 0) {
      toast.error("Select at least one document for semantic search.");
      return;
    }

    try {
      setLoading(true);
      const result = await semanticSearch(query.trim(), selectedDocIds);
      setHits(result.hits || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Search failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="panel flex h-full flex-col gap-3 p-4">
      <h2 className="text-lg font-semibold">Insights</h2>

      <div className="rounded-xl border border-border p-3">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">
          Semantic Search
        </label>
        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find key topics"
            className="w-full rounded-lg border border-border bg-panel px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand"
          />
          <button
            onClick={runSearch}
            className="rounded-lg bg-brand px-3 py-2 text-white transition hover:brightness-110"
            aria-label="Semantic search"
          >
            <SearchCode size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto space-y-2">
        {loading ? (
          <>
            <div className="skeleton h-16 rounded-xl" />
            <div className="skeleton h-16 rounded-xl" />
          </>
        ) : hits.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-3 text-sm text-muted">
            Run semantic search to surface relevant passages.
          </p>
        ) : (
          hits.map((hit, index) => (
            <article key={`${hit.docId}-${index}`} className="rounded-xl border border-border p-3">
              <p className="text-xs text-muted">Score: {hit.score.toFixed(3)}</p>
              <p className="mt-1 text-sm">{hit.text}</p>
            </article>
          ))
        )}
      </div>
    </aside>
  );
}
