import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PollStore {
  aiSummaries: Record<string, string>;
  setAISummary: (pollId: string, summary: string) => void;
  isAnalyzing: Record<string, boolean>;
  setIsAnalyzing: (pollId: string, analyzing: boolean) => void;
}

export const usePollStore = create<PollStore>()(
  persist(
    (set) => ({
      aiSummaries: {},
      setAISummary: (pollId, summary) =>
        set((state) => ({
          aiSummaries: { ...state.aiSummaries, [pollId]: summary },
        })),
      isAnalyzing: {},
      setIsAnalyzing: (pollId, analyzing) =>
        set((state) => ({
          isAnalyzing: { ...state.isAnalyzing, [pollId]: analyzing },
        })),
    }),
    {
      name: "poll-ai-summaries",
      partialize: (state) => ({ aiSummaries: state.aiSummaries }),
    }
  )
);
