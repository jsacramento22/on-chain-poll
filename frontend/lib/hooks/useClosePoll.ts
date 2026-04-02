"use client";

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { POLL_CONTRACT } from "@/lib/contracts";

export function useClosePoll() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
  } = useWaitForTransactionReceipt({ hash });

  function closePoll(pollId: bigint) {
    writeContract({
      ...POLL_CONTRACT,
      functionName: "closePoll",
      args: [pollId],
    });
  }

  return { closePoll, isPending, isConfirming, isSuccess, hash, error };
}
