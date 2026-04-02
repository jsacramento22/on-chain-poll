"use client";

import { use, useState } from "react";
import { useAccount } from "wagmi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePoll, useHasVoted } from "@/lib/hooks/usePollData";
import { useClosePoll } from "@/lib/hooks/useClosePoll";
import { VotingSection } from "../../components/VotingSection";
import { ResultsChart } from "../../components/ResultsChart";
import { AISummary } from "../../components/AISummary";
import Link from "next/link";

export default function PollDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  let pollId: bigint;
  try {
    pollId = BigInt(id);
  } catch {
    return (
      <div className="py-16 text-center text-zinc-400">Invalid poll ID</div>
    );
  }
  const { address } = useAccount();

  const { data, isLoading, refetch } = usePoll(pollId);
  const { data: voted } = useHasVoted(pollId, address);
  const {
    closePoll,
    isPending: isClosing,
    isConfirming: isCloseConfirming,
    isSuccess: isClosed,
  } = useClosePoll();
  const [shareCopied, setShareCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-12 bg-zinc-800" />
        <Skeleton className="h-64 bg-zinc-800" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-16 text-center text-zinc-400">Poll not found</div>
    );
  }

  const [poll, options] = data as unknown as [
    {
      creator: `0x${string}`;
      question: string;
      closingTime: bigint;
      isClosed: boolean;
      totalVotes: number;
      optionCount: number;
    },
    { text: string; voteCount: number }[],
  ];

  const now = Date.now() / 1000;
  const closingTime = Number(poll.closingTime);
  const isExpired = now >= closingTime;
  const isActive = !poll.isClosed && !isExpired && !isClosed;
  const pollIsClosed = poll.isClosed || isClosed;
  const isCreator = address?.toLowerCase() === poll.creator.toLowerCase();
  const totalVotes = Number(poll.totalVotes);

  const optionsArray = options.map((o) => ({
    text: o.text,
    voteCount: Number(o.voteCount),
  }));

  const handleClose = () => {
    closePoll(pollId);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-200">
          &larr; Back to polls
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{poll.question}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            by {poll.creator.slice(0, 6)}...{poll.creator.slice(-4)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="text-zinc-400 hover:text-zinc-200"
          >
            {shareCopied ? "Copied!" : "Share"}
          </Button>
          <Badge
            className={
              isActive
                ? "bg-emerald-600 text-white"
                : "bg-zinc-700 text-zinc-300"
            }
          >
            {isActive ? "Active" : "Closed"}
          </Badge>
        </div>
      </div>

      {!isExpired && !pollIsClosed && (
        <p className="text-sm text-zinc-400">
          Closes{" "}
          {new Date(closingTime * 1000).toLocaleString()}
        </p>
      )}

      <VotingSection
        pollId={pollId}
        options={optionsArray}
        hasVoted={!!voted}
        isClosed={pollIsClosed}
        isExpired={isExpired}
      />

      <ResultsChart options={optionsArray} totalVotes={totalVotes} />

      {isCreator && !pollIsClosed && (
        <Button
          onClick={handleClose}
          disabled={isClosing || isCloseConfirming}
          variant="outline"
          className="w-full border-red-800 text-red-400 hover:bg-red-950"
        >
          {isClosing
            ? "Confirm in wallet..."
            : isCloseConfirming
              ? "Closing..."
              : "Close Poll"}
        </Button>
      )}

      <AISummary
        pollId={id}
        isClosed={pollIsClosed || isExpired}
        question={poll.question}
        options={optionsArray}
        totalVotes={totalVotes}
      />

      <Button
        onClick={() => refetch()}
        variant="ghost"
        className="w-full text-zinc-500 hover:text-zinc-300"
      >
        Refresh results
      </Button>
    </div>
  );
}
