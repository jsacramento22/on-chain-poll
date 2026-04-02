"use client";

import { useQuery } from "@tanstack/react-query";
import { useAccount, usePublicClient, useReadContracts } from "wagmi";
import { POLL_CONTRACT } from "@/lib/contracts";

// Contract deployed at this block — no events exist before it
const DEPLOY_BLOCK = BigInt(39635602);
// Base Sepolia RPC limits eth_getLogs to 10,000 blocks per request
const CHUNK_SIZE = BigInt(9999);

interface VoteEvent {
  pollId: bigint;
  optionIndex: bigint;
  blockNumber: bigint;
  transactionHash: string;
}

export interface MyVote {
  pollId: number;
  optionIndex: number;
  transactionHash: string;
  question: string;
  options: { text: string; voteCount: number }[];
  totalVotes: number;
  isClosed: boolean;
  closingTime: number;
  creator: string;
}

export function useMyVotes() {
  const { address } = useAccount();
  const publicClient = usePublicClient();

  // Step 1: Fetch VoteCast events for the connected wallet (chunked)
  const {
    data: voteEvents,
    isLoading: isLoadingEvents,
  } = useQuery<VoteEvent[]>({
    queryKey: ["myVoteEvents", address],
    queryFn: async () => {
      if (!publicClient || !address) return [];

      const latestBlock = await publicClient.getBlockNumber();
      const allEvents: VoteEvent[] = [];

      // Query in chunks of CHUNK_SIZE blocks to stay within RPC limits
      let from = DEPLOY_BLOCK;
      while (from <= latestBlock) {
        const to = from + CHUNK_SIZE > latestBlock ? latestBlock : from + CHUNK_SIZE;

        const logs = await publicClient.getContractEvents({
          ...POLL_CONTRACT,
          eventName: "VoteCast",
          args: { voter: address },
          fromBlock: from,
          toBlock: to,
        });

        for (const log of logs) {
          allEvents.push({
            pollId: log.args.pollId!,
            optionIndex: log.args.optionIndex!,
            blockNumber: log.blockNumber,
            transactionHash: log.transactionHash,
          });
        }

        from = to + BigInt(1);
      }

      return allEvents;
    },
    enabled: !!address && !!publicClient,
  });

  // Step 2: Batch-fetch poll details for each vote
  const pollIds = voteEvents?.map((e) => e.pollId) ?? [];

  const contracts = pollIds.map((pollId) => ({
    ...POLL_CONTRACT,
    functionName: "getPoll" as const,
    args: [pollId] as const,
  }));

  const {
    data: pollsData,
    isLoading: isLoadingPolls,
  } = useReadContracts({
    contracts,
    query: { enabled: pollIds.length > 0 },
  });

  // Step 3: Combine events + poll data
  const votes: MyVote[] = [];
  if (voteEvents && pollsData) {
    for (let i = 0; i < voteEvents.length; i++) {
      const event = voteEvents[i];
      const result = pollsData[i];
      if (result?.status !== "success") continue;

      const [poll, options] = result.result as unknown as [
        {
          creator: string;
          question: string;
          closingTime: bigint;
          isClosed: boolean;
          totalVotes: number;
          optionCount: number;
        },
        { text: string; voteCount: number }[],
      ];

      votes.push({
        pollId: Number(event.pollId),
        optionIndex: Number(event.optionIndex),
        transactionHash: event.transactionHash,
        question: poll.question,
        options: options.map((o) => ({
          text: o.text,
          voteCount: Number(o.voteCount),
        })),
        totalVotes: Number(poll.totalVotes),
        isClosed: poll.isClosed,
        closingTime: Number(poll.closingTime),
        creator: poll.creator,
      });
    }
  }

  // Reverse so newest votes are first
  votes.reverse();

  return {
    votes,
    isLoading: isLoadingEvents || isLoadingPolls,
    voteCount: votes.length,
  };
}
