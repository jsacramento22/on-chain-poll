"use client";

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { POLL_CONTRACT } from "@/lib/contracts";

export function useCreatePoll() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
  } = useWaitForTransactionReceipt({ hash });

  function createPoll(
    question: string,
    options: string[],
    closingTime: number
  ) {
    writeContract({
      ...POLL_CONTRACT,
      functionName: "createPoll",
      args: [question, options, closingTime],
    });
  }

  return { createPoll, isPending, isConfirming, isSuccess, hash, error };
}
