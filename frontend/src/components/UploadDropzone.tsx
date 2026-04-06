"use client";

import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { uploadDocument } from "@/services/api";
import { useAssistantStore } from "@/store/useAssistantStore";

const MAX_SIZE_MB = 15;
const ACCEPTED_TYPES = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"];

export function UploadDropzone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const addDocument = useAssistantStore((state) => state.addDocument);

  const validateFile = (file: File) => {
    const sizeMb = file.size / (1024 * 1024);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      throw new Error("Invalid file type. Please upload PDF, DOCX, or TXT.");
    }
    if (sizeMb > MAX_SIZE_MB) {
      throw new Error(`File is too large. Max allowed size is ${MAX_SIZE_MB}MB.`);
    }
  };

  const handleFile = async (file?: File) => {
    if (!file) {
      return;
    }

    try {
      validateFile(file);
      setIsUploading(true);
      setProgress(15);

      const timer = setInterval(() => {
        setProgress((prev) => (prev < 85 ? prev + 10 : prev));
      }, 200);

      const doc = await uploadDocument(file);
      clearInterval(timer);
      setProgress(100);
      addDocument(doc);
      toast.success("Document uploaded successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setProgress(0);
      }, 500);
    }
  };

  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        handleFile(event.dataTransfer.files?.[0]);
      }}
      className="rounded-2xl border border-dashed border-border bg-panel p-4 text-center"
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".pdf,.docx,.txt"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mx-auto inline-flex items-center gap-2 rounded-xl bg-brand px-3 py-2 text-sm font-medium text-white transition hover:brightness-110"
      >
        <UploadCloud size={16} />
        Upload Document
      </button>
      <p className="mt-2 text-xs text-muted">Drag and drop PDF, DOCX, TXT up to 15MB</p>
      {isUploading && (
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-brand transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
