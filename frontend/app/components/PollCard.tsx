"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PollCardProps {
  pollId: number;
  question: string;
  creator: string;
  closingTime: number;
  isClosed: boolean;
  totalVotes: number;
  optionCount: number;
}

export function PollCard({
  pollId,
  question,
  creator,
  closingTime,
  isClosed,
  totalVotes,
  optionCount,
}: PollCardProps) {
  const now = Date.now() / 1000;
  const isExpired = now >= closingTime;
  const isActive = !isClosed && !isExpired;

  const timeLeft = closingTime - now;
  const formatTimeLeft = () => {
    if (isExpired || isClosed) return "Ended";
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    if (hours > 24) return `${Math.floor(hours / 24)}d left`;
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  return (
    <Link href={`/polls/${pollId}`} className="h-full">
      <Card className="flex h-full flex-col border-zinc-800 bg-zinc-900 transition-colors hover:border-zinc-700">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg leading-tight text-zinc-100">
              {question}
            </CardTitle>
            <Badge
              variant={isActive ? "default" : "secondary"}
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
        <CardContent className="mt-auto">
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>
              {totalVotes} vote{totalVotes !== 1 ? "s" : ""} &middot;{" "}
              {optionCount} options
            </span>
            <span>{formatTimeLeft()}</span>
          </div>
          <div className="mt-2 text-xs text-zinc-500">
            by {creator.slice(0, 6)}...{creator.slice(-4)}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
