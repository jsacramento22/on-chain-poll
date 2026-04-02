"use client";

import { useReadContract, useReadContracts } from "wagmi";
import { POLL_CONTRACT } from "@/lib/contracts";

export function usePollCount() {
  return useReadContract({
    ...POLL_CONTRACT,
    functionName: "pollCount",
  });
}

export function usePolls(count: number) {
  const contracts = Array.from({ length: count }, (_, i) => ({
    ...POLL_CONTRACT,
    functionName: "getPoll" as const,
    args: [BigInt(i)] as const,
  }));

  return useReadContracts({
    contracts,
    query: { enabled: count > 0 },
  });
}

export function usePoll(pollId: bigint) {
  return useReadContract({
    ...POLL_CONTRACT,
    functionName: "getPoll",
    args: [pollId],
  });
}

export function usePollResults(pollId: bigint) {
  return useReadContract({
    ...POLL_CONTRACT,
    functionName: "getPollResults",
    args: [pollId],
  });
}

export function useHasVoted(pollId: bigint, address?: `0x${string}`) {
  return useReadContract({
    ...POLL_CONTRACT,
    functionName: "hasVoted",
    args: [pollId, address!],
    query: { enabled: !!address },
  });
}
