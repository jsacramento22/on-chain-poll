"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MyVote } from "@/lib/hooks/useMyVotes";

export function VoteHistoryCard({ vote }: { vote: MyVote }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const now = Date.now() / 1000;
  const isExpired = now >= vote.closingTime;
  const isActive = !vote.isClosed && !isExpired;

  const myOption = vote.options[vote.optionIndex];
  const myPct =
    vote.totalVotes > 0
      ? ((myOption.voteCount / vote.totalVotes) * 100).toFixed(1)
      : "0";

  // Find winning option
  const maxVotes = Math.max(...vote.options.map((o) => o.voteCount));
  const winnerIndex = vote.options.findIndex((o) => o.voteCount === maxVotes);
  const iWon = vote.optionIndex === winnerIndex && vote.totalVotes > 0;

  return (
    <div onClick={() => router.push(`/polls/${vote.pollId}`)} className="cursor-pointer">
      <Card className="border-zinc-800 bg-zinc-900 transition-colors hover:border-zinc-700">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg leading-tight text-zinc-100">
              {vote.question}
            </CardTitle>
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
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Your vote */}
          <div className="rounded-lg border border-indigo-800/50 bg-indigo-950/30 p-3">
            <div className="mb-1 text-xs font-medium uppercase text-indigo-400">
              Your Vote
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-zinc-100">
                {myOption.text}
              </span>
              <span className="text-sm text-zinc-400">
                {myOption.voteCount} votes ({myPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                style={{
                  width: `${vote.totalVotes > 0 ? (myOption.voteCount / vote.totalVotes) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          {/* Result summary + tx link */}
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>
              {vote.totalVotes} total vote{vote.totalVotes !== 1 ? "s" : ""}
            </span>
            {!isActive && vote.totalVotes > 0 && (
              <span className={iWon ? "text-emerald-400" : "text-zinc-500"}>
                {iWon ? "Your pick won!" : `Winner: ${vote.options[winnerIndex].text}`}
              </span>
            )}
          </div>

          {/* Blockchain proof */}
          <div className="flex items-center gap-2">
            <a
              href={`https://sepolia.basescan.org/tx/${vote.transactionHash}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
            >
              View on-chain proof &rarr;
              <span className="text-zinc-600">
                {vote.transactionHash.slice(0, 10)}...{vote.transactionHash.slice(-6)}
              </span>
            </a>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigator.clipboard.writeText(vote.transactionHash);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="text-xs text-zinc-500 hover:text-zinc-300"
              title="Copy transaction hash"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
