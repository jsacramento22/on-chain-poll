"use client";

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { POLL_CONTRACT } from "@/lib/contracts";

export function useVote() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
  } = useWaitForTransactionReceipt({ hash });

  function vote(pollId: bigint, optionIndex: bigint) {
    writeContract({
      ...POLL_CONTRACT,
      functionName: "vote",
      args: [pollId, optionIndex],
    });
  }

  return { vote, isPending, isConfirming, isSuccess, hash, error };
}
