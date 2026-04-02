"use client";

import { useAccount } from "wagmi";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyVotes } from "@/lib/hooks/useMyVotes";
import { VoteHistoryCard } from "../components/VoteHistoryCard";

export default function HistoryPage() {
  const { isConnected } = useAccount();
  const { votes, isLoading } = useMyVotes();

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-lg text-zinc-400">
          Connect your wallet to see your vote history
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">My Votes</h1>
        <p className="mt-1 text-zinc-400">
          All the polls you&apos;ve voted on
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl bg-zinc-800" />
          ))}
        </div>
      ) : votes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 py-16">
          <p className="text-lg text-zinc-400">No votes yet</p>
          <p className="mt-2 text-sm text-zinc-500">
            Vote on a poll and it will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {votes.map((vote) => (
            <VoteHistoryCard key={vote.pollId} vote={vote} />
          ))}
        </div>
      )}
    </div>
  );
}
