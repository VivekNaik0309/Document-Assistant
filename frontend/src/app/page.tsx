"use client";

import { motion } from "framer-motion";
import { Toaster } from "sonner";
import { ChatPanel } from "@/components/ChatPanel";
import { InsightsPanel } from "@/components/InsightsPanel";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function HomePage() {
  return (
    <main className="min-h-screen p-4 md:p-6">
      <Toaster richColors position="top-right" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto mb-4 flex max-w-[1600px] items-center justify-between"
      >
        <div>
          <h1 className="text-xl font-semibold md:text-2xl">Document Assistant</h1>
          <p className="text-sm text-muted">AI-powered document understanding and semantic insights</p>
        </div>
        <ThemeToggle />
      </motion.div>

      <section className="mx-auto grid h-[calc(100vh-7.5rem)] max-w-[1600px] grid-cols-1 gap-4 md:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-3"
        >
          <Sidebar />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="md:col-span-6"
        >
          <ChatPanel />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-3"
        >
          <InsightsPanel />
        </motion.div>
      </section>
    </main>
  );
}
