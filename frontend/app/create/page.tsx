"use client";

import { useAccount } from "wagmi";
import { CreatePollForm } from "../components/CreatePollForm";

export default function CreatePollPage() {
  const { isConnected } = useAccount();

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-lg text-zinc-400">
          Connect your wallet to create a poll
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <CreatePollForm />
    </div>
  );
}
