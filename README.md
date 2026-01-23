# Arbitrum Stylus Voting Demo

A decentralized voting application built on Arbitrum Stylus, demonstrating how to write smart contracts in TypeScript using the Stylus framework. This project showcases a weighted voting system where users can create proposals and cast votes with different weights.

## Project Overview

This is a demo voting dApp that leverages Arbitrum Stylus's ability to write smart contracts in languages other than Solidity. The contract is written in TypeScript using the `@wakeuplabs/as-stylus` framework, compiled to WebAssembly, and deployed on Arbitrum.

### Key Features

- **Weighted Voting System**: Users are assigned voting power (weight) by the contract owner
- **Proposal Creation**: Owner can create proposals with custom descriptions and voting windows
- **Three-Choice Voting**: Users can vote For, Against, or Abstain on proposals
- **Time-Limited Voting**: Each proposal has a start and end timestamp for voting
- **One Vote Per User**: Prevents double-voting on the same proposal
- **Modern Web UI**: React-based frontend with TailwindCSS and DaisyUI

## Architecture

### Smart Contract (`contracts/`)

The voting contract is written in TypeScript and includes:

- **Proposal Management**: Create and track proposals with voting windows
- **Voting Power**: Owner-controlled assignment of voting weights to users
- **Vote Tracking**: Records votes and prevents duplicate voting
- **Event Emissions**: Emits events for proposal creation, voting, and power assignment

**Key Contract Functions:**
- `createProposal(startTs, endTs, description)`: Create a new voting proposal (owner only)
- `vote(proposalId, choice)`: Cast a vote on a proposal (For=1, Against=0, Abstain=2)
- `setPower(user, weight)`: Assign voting power to a user (owner only)
- `getProposal(proposalId)`: Retrieve proposal details and vote counts

### Frontend (`ui/`)

A React application built with:

- **TanStack Router**: For routing and navigation
- **TanStack Query**: For data fetching and state management
- **Viem**: For Ethereum/Arbitrum interactions
- **TailwindCSS + DaisyUI**: For modern, responsive UI components

**Key UI Components:**
- `CreateProposal`: Form to create new voting proposals
- `Vote`: Interface to vote on existing proposals
- `ProposalDetails`: Display proposal information and current vote counts
- `SetPower`: Admin interface to assign voting power (owner only)

## Technology Stack

### Smart Contract
- **Language**: TypeScript
- **Framework**: `@wakeuplabs/as-stylus` (v0.2.12)
- **Compilation**: AssemblyScript → WebAssembly
- **Testing**: Jest

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Routing**: TanStack Router
- **State Management**: TanStack Query
- **Blockchain Interaction**: Viem
- **Styling**: TailwindCSS + DaisyUI
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js and npm
- Access to Arbitrum network (testnet or mainnet)

### Installation

1. **Install contract dependencies:**
   ```bash
   cd contracts
   npm install
   ```

2. **Install UI dependencies:**
   ```bash
   cd ui
   npm install
   ```

### Running Tests

```bash
cd contracts
npm test
```

### Running the Frontend

```bash
cd ui
npm run dev
```

## How It Works

1. **Setup**: The contract owner assigns voting power to users using `setPower()`
2. **Proposal Creation**: Owner creates proposals with descriptions and voting windows
3. **Voting**: Users with voting power can cast votes during the proposal's voting window
4. **Results**: Vote counts are tracked separately for For, Against, and Abstain choices

## Project Structure

```
as-stylus-demo-voting/
├── contracts/           # Smart contract code
│   ├── src/
│   │   ├── contracts/   # Voting contract implementation
│   │   └── tests/       # Contract tests
│   └── artifacts/       # Build outputs and ABIs
└── ui/                  # Frontend application
    ├── src/
    │   ├── components/  # React components
    │   ├── hooks/       # Custom React hooks
    │   └── routes/      # Application routes
    └── public/          # Static assets
```
