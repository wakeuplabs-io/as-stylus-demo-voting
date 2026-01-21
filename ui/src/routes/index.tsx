import { createFileRoute } from "@tanstack/react-router";
import { useWallet } from "@/hooks/useWallet";
import CreateProposal from "@/components/CreateProposal";
import ProposalDetails from "@/components/ProposalDetails";
import SetPower from "@/components/SetPower";
import Vote from "@/components/Vote";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { account, connect, isConnecting } = useWallet();

  return (
    <div className="w-full min-h-full bg-base-200 p-4 md:p-8 pb-8">
      <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
        <div className="navbar bg-base-100 rounded-lg shadow-lg">
          <div className="flex-1">
            <h1 className="text-xl md:text-2xl font-bold">Voting Contract UI</h1>
          </div>
          <div className="flex-none">
            {account ? (
              <div className="flex items-center gap-2 md:gap-4">
                <span className="text-xs md:text-sm">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </span>
                <div className="badge badge-success">Connected</div>
              </div>
            ) : (
              <button
                className="btn btn-primary btn-sm md:btn-md"
                onClick={connect}
                disabled={isConnecting}
              >
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
          </div>
        </div>

        {!account ? (
          <div className="alert alert-warning">
            <span>Please connect your wallet to interact with the contract</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            <div className="space-y-6 md:space-y-8">
              <CreateProposal account={account} />
              <SetPower account={account} />
            </div>
            <div className="space-y-6 md:space-y-8">
              <ProposalDetails />
              <Vote account={account} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
