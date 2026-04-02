"use client";

import { useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePollCount, usePolls } from "@/lib/hooks/usePollData";
import { PollCard } from "./components/PollCard";

const PAGE_SIZE = 9;
type Filter = "all" | "active" | "closed" | "mine";

export default function HomePage() {
  const { isConnected, address } = useAccount();
  const { data: pollCount, isLoading: isLoadingCount } = usePollCount();
  const count = pollCount ? Number(pollCount) : 0;
  const { data: pollsData, isLoading: isLoadingPolls } = usePolls(count);
  const [filter, setFilter] = useState<Filter>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const isLoading = isLoadingCount || isLoadingPolls;
  const now = Date.now() / 1000;

  const allPolls = (pollsData ?? [])
    .slice()
    .reverse()
    .flatMap((result, reverseIndex) => {
      const pollId = count - 1 - reverseIndex;
      if (result.status !== "success") return [];
      const [poll] = result.result as unknown as [
        {
          creator: string;
          question: string;
          closingTime: bigint;
          isClosed: boolean;
          totalVotes: number;
          optionCount: number;
        },
        unknown[],
      ];
      const closingTime = Number(poll.closingTime);
      const isExpired = now >= closingTime;
      const isActive = !poll.isClosed && !isExpired;
      return [
        {
          pollId,
          question: poll.question,
          creator: poll.creator,
          closingTime,
          isClosed: poll.isClosed,
          totalVotes: Number(poll.totalVotes),
          optionCount: Number(poll.optionCount),
          isActive,
        },
      ];
    });

  const filtered = allPolls.filter((p) => {
    if (filter === "active") return p.isActive;
    if (filter === "closed") return !p.isActive;
    if (filter === "mine") return p.creator.toLowerCase() === address?.toLowerCase();
    return true;
  });

  const paginated = filtered.slice(0, visible);
  const hasMore = filtered.length > visible;

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "closed", label: "Closed" },
    ...(isConnected ? [{ key: "mine" as Filter, label: "Created by me" }] : []),
  ];

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Polls</h1>
          <p className="mt-1 text-zinc-400">
            Vote on-chain, get AI-powered insights
          </p>
        </div>
        {isConnected && (
          <Link href="/create">
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              Create Poll
            </Button>
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl bg-zinc-800" />
          ))}
        </div>
      ) : count === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 py-16">
          <p className="mb-4 text-lg text-zinc-400">No polls yet</p>
          {isConnected ? (
            <Link href="/create">
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                Create your first poll
              </Button>
            </Link>
          ) : (
            <p className="text-sm text-zinc-500">
              Connect your wallet to create a poll
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            {filters.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => {
                  setFilter(key);
                  setVisible(PAGE_SIZE);
                }}
                className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                  filter === key
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 py-16">
              <p className="text-zinc-400">No polls match this filter</p>
            </div>
          ) : (
            <>
              <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {paginated.map((p) => (
                  <PollCard
                    key={p.pollId}
                    pollId={p.pollId}
                    question={p.question}
                    creator={p.creator}
                    closingTime={p.closingTime}
                    isClosed={p.isClosed}
                    totalVotes={p.totalVotes}
                    optionCount={p.optionCount}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="mt-8 flex justify-center">
                  <Button
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    variant="outline"
                    className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                  >
                    Load more ({filtered.length - visible} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
