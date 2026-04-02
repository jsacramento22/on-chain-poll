"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useVote } from "@/lib/hooks/useVote";

interface VotingSectionProps {
  pollId: bigint;
  options: { text: string; voteCount: number }[];
  hasVoted: boolean;
  isClosed: boolean;
  isExpired: boolean;
}

export function VotingSection({
  pollId,
  options,
  hasVoted,
  isClosed,
  isExpired,
}: VotingSectionProps) {
  const { isConnected } = useAccount();
  const { vote, isPending, isConfirming, isSuccess, error } = useVote();
  const [selected, setSelected] = useState<string>("");

  const canVote = isConnected && !hasVoted && !isClosed && !isExpired && !isSuccess;

  const handleVote = () => {
    if (selected === "") return;
    vote(pollId, BigInt(selected));
  };

  if (isSuccess || hasVoted) {
    return (
      <Card className="border-zinc-800 bg-zinc-900">
        <CardContent className="pt-6">
          <p className="text-center text-emerald-400">
            Your vote has been recorded on-chain!
          </p>
        </CardContent>
      </Card>
    );
  }

  if (isClosed || isExpired) return null;

  if (!isConnected) {
    return (
      <Card className="border-zinc-800 bg-zinc-900">
        <CardContent className="pt-6">
          <p className="text-center text-zinc-400">
            Connect your wallet to vote
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900">
      <CardHeader>
        <CardTitle className="text-zinc-100">Cast Your Vote</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <RadioGroup value={selected} onValueChange={setSelected}>
          {options.map((opt, i) => (
            <div key={i} className="flex items-center space-x-3 rounded-lg border border-zinc-700 p-3 hover:border-zinc-600">
              <RadioGroupItem value={String(i)} id={`option-${i}`} />
              <Label
                htmlFor={`option-${i}`}
                className="flex-1 cursor-pointer text-zinc-200"
              >
                {opt.text}
              </Label>
            </div>
          ))}
        </RadioGroup>

        <Button
          onClick={handleVote}
          disabled={!canVote || selected === "" || isPending || isConfirming}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
        >
          {isPending
            ? "Confirm in wallet..."
            : isConfirming
              ? "Confirming..."
              : "Vote"}
        </Button>

        {error && (
          <p className="text-sm text-red-400">
            {(error as { shortMessage?: string }).shortMessage ?? error.message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
