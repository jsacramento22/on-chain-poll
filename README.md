# On-Chain Poll - Decentralized Voting with AI Analysis

A dapp where anyone can create polls, vote on-chain (Base Sepolia), and get AI-powered analysis of results when voting closes.

## Features

- **Create Polls** - Question + 2-10 options, stored on-chain
- **Vote On-Chain** - One wallet = one vote, enforced by smart contract
- **AI Analysis** - AI summarizes results, detects patterns, suggests follow-ups (via OpenRouter)
- **Vote History** - See all your past votes with on-chain transaction proof
- **Wallet Connection** - MetaMask, Coinbase Wallet, WalletConnect via RainbowKit

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Solidity 0.8.27 + Foundry |
| Chain | Base Sepolia (testnet, Chain ID 84532) |
| Frontend | Next.js 16 (App Router) |
| Wallet | wagmi v2 + viem + RainbowKit |
| UI | Tailwind CSS v4 + shadcn/ui |
| AI | OpenRouter (@openrouter/ai-sdk-provider + Vercel AI SDK) |
| State | Zustand (persisted) + wagmi hooks |
| Charts | recharts |

## Project Structure

```
on-chain-poll/
├── contracts/                          # Foundry (Solidity)
│   ├── src/OnChainPoll.sol             # Poll contract
│   ├── test/OnChainPoll.t.sol          # 21 tests (unit + fuzz)
│   ├── script/Deploy.s.sol             # Deployment script
│   └── foundry.toml
├── frontend/                           # Next.js 16 (App Router)
│   ├── app/
│   │   ├── layout.tsx                  # Root layout + providers
│   │   ├── page.tsx                    # Home - poll grid
│   │   ├── providers.tsx               # wagmi + RainbowKit + React Query
│   │   ├── create/page.tsx             # Create poll form
│   │   ├── polls/[id]/page.tsx         # Poll detail + vote + results + AI
│   │   ├── history/page.tsx            # My votes history
│   │   ├── api/analyze-poll/route.ts   # AI analysis endpoint
│   │   └── components/
│   │       ├── Header.tsx              # Nav + wallet connect
│   │       ├── PollCard.tsx            # Poll list card
│   │       ├── CreatePollForm.tsx      # Poll creation form
│   │       ├── VotingSection.tsx       # Vote radio + submit
│   │       ├── ResultsChart.tsx        # Bar chart + progress bars
│   │       ├── AISummary.tsx           # AI analysis display
│   │       └── VoteHistoryCard.tsx     # Vote history card
│   └── lib/
│       ├── wagmi.ts                    # RainbowKit + Base Sepolia config
│       ├── contracts.ts                # Contract address + ABI
│       ├── abi.ts                      # ABI (auto-generated from Foundry)
│       ├── anthropic.ts                # AI client (server-side)
│       ├── store.ts                    # Zustand (persisted AI summaries)
│       └── hooks/
│           ├── usePollData.ts          # Read polls, results, vote status
│           ├── useCreatePoll.ts        # Create poll transaction
│           ├── useVote.ts              # Vote transaction
│           ├── useClosePoll.ts         # Close poll transaction
│           └── useMyVotes.ts           # Read VoteCast events for history
├── .gitignore
└── .env.example
```

## Smart Contract

**Address:** `0xBb223c1feeCb807081983445Feb3190D93D442A6` (Base Sepolia)

### Functions

| Function | Description | Gas? |
|----------|-------------|------|
| `createPoll(question, options, closingTime)` | Create a new poll (2-10 options) | Yes |
| `vote(pollId, optionIndex)` | Cast a vote (one per wallet) | Yes |
| `closePoll(pollId)` | Close a poll (creator only) | Yes |
| `getPoll(pollId)` | Get poll details + options | No (view) |
| `getPollResults(pollId)` | Get vote counts | No (view) |
| `hasVoted(pollId, address)` | Check if address voted | No (view) |

### Events

- `PollCreated(pollId, creator, question, options, closingTime)`
- `VoteCast(pollId, voter, optionIndex)`
- `PollClosed(pollId, totalVotes)`

## Setup

### Prerequisites

- Node.js 22+
- Foundry (`curl -L https://foundry.paradigm.xyz | bash`)
- MetaMask or compatible wallet

### External Accounts Needed

1. **WalletConnect Project ID** - https://cloud.reown.com (free)
2. **OpenRouter API Key** - https://openrouter.ai (free tier available)
3. **Base Sepolia ETH** - Faucets:
   - https://faucets.chain.link/base-sepolia
   - https://www.alchemy.com/faucets/base-sepolia
   - https://faucet.quicknode.com/base/sepolia

### Installation

```bash
# Clone and enter project
cd on-chain-poll

# Install frontend dependencies
cd frontend
npm install

# Install Foundry dependencies (if not already)
cd ../contracts
forge install
```

### Environment Variables

```bash
# contracts/.env
PRIVATE_KEY=0xyour_private_key_here
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org

# frontend/.env.local
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_POLL_CONTRACT_ADDRESS=0xBb223c1feeCb807081983445Feb3190D93D442A6
OPENROUTER_API_KEY=your_openrouter_key
AI_ASSISTANT_MODEL=meta-llama/llama-3.3-70b-instruct:free
```

### Run Tests

```bash
cd contracts
forge test -vvv
```

### Deploy Contract (if redeploying)

```bash
cd contracts
source .env
forge script script/Deploy.s.sol:DeployScript \
  --rpc-url $BASE_SEPOLIA_RPC_URL \
  --broadcast
```

### Run Frontend

```bash
cd frontend
npm run dev
```

Open http://localhost:3000

## How It Works

1. **Connect wallet** (Base Sepolia network)
2. **Create a poll** - question + options + closing time -> stored on-chain
3. **Vote** - select an option -> transaction signed by your wallet
4. **View results** - live bar chart + vote counts
5. **Close poll** (creator only) -> triggers AI analysis availability
6. **AI Analysis** - summarizes results, detects patterns, suggests follow-ups
7. **Vote History** - see all your past votes with blockchain transaction proof

Every vote is a blockchain transaction - transparent, tamper-proof, and verifiable on [BaseScan](https://sepolia.basescan.org/address/0xBb223c1feeCb807081983445Feb3190D93D442A6).
