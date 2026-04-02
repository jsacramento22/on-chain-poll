import { type Address } from "viem";
import { onChainPollAbi } from "./abi";

export const POLL_CONTRACT = {
  address: (process.env.NEXT_PUBLIC_POLL_CONTRACT_ADDRESS ?? "0x") as Address,
  abi: onChainPollAbi,
} as const;
