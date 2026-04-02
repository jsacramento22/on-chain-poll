"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePollStore } from "@/lib/store";

interface AISummaryProps {
  pollId: string;
  isClosed: boolean;
  question: string;
  options: { text: string; voteCount: number }[];
  totalVotes: number;
}

export function AISummary({
  pollId,
  isClosed,
  question,
  options,
  totalVotes,
}: AISummaryProps) {
  const { aiSummaries, setAISummary, isAnalyzing, setIsAnalyzing } =
    usePollStore();
  const summary = aiSummaries[pollId];
  const analyzing = isAnalyzing[pollId];

  async function analyze() {
    setIsAnalyzing(pollId, true);
    try {
      const res = await fetch("/api/analyze-poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options, totalVotes }),
      });
      const data = await res.json();
      if (data.summary) {
        setAISummary(pollId, data.summary);
      } else {
        setAISummary(pollId, "Failed to generate analysis. Please try again.");
      }
    } catch {
      setAISummary(pollId, "Failed to generate analysis. Please try again.");
    } finally {
      setIsAnalyzing(pollId, false);
    }
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-zinc-100">
          <span>AI Analysis</span>
          <span className="text-xs font-normal text-zinc-500">
            powered by Claude
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {summary ? (
          <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-zinc-300">
            {summary}
          </div>
        ) : analyzing ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full bg-zinc-800" />
            <Skeleton className="h-4 w-3/4 bg-zinc-800" />
            <Skeleton className="h-4 w-1/2 bg-zinc-800" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2">
            {!isClosed && (
              <p className="rounded-md border border-amber-800/50 bg-amber-950/30 px-3 py-2 text-xs text-amber-400">
                Voting is still open — results may change before the poll closes.
              </p>
            )}
            <p className="text-sm text-zinc-400">
              Get AI-powered insights on this poll&apos;s results
            </p>
            <Button
              onClick={analyze}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Analyze with AI
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
