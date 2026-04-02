"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import Link from "next/link";

export function Header() {
  const { isConnected } = useAccount();

  return (
    <header className="border-b border-zinc-800 bg-zinc-950">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold text-white">
            On-Chain Poll
          </Link>
          {isConnected && (
            <nav className="flex items-center gap-4">
              <Link
                href="/"
                className="text-sm text-zinc-400 transition-colors hover:text-white"
              >
                Polls
              </Link>
              <Link
                href="/history"
                className="text-sm text-zinc-400 transition-colors hover:text-white"
              >
                My Votes
              </Link>
            </nav>
          )}
        </div>
        <ConnectButton />
      </div>
    </header>
  );
}
