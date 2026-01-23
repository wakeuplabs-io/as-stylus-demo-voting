import { useState } from "react";
import { useProposal, useProposalDescription } from "@/hooks/useContract";

export default function ProposalDetails() {
  const [proposalId, setProposalId] = useState<string>("");
  const { data: proposal, isLoading: isLoadingProposal } = useProposal(proposalId || null);
  const { data: description, isLoading: isLoadingDescription } = useProposalDescription(proposalId || null);

  const formatDate = (timestamp: string) => {
    return new Date(Number(BigInt(timestamp)) * 1000).toLocaleString();
  };

  const isActive = () => {
    if (!proposal) return false;
    const now = BigInt(Math.floor(Date.now() / 1000));
    return now >= BigInt(proposal.startTs) && now <= BigInt(proposal.endTs);
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Proposal Details</h2>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Proposal ID</span>
          </label>
          <input
            type="number"
            className="input input-bordered"
            placeholder="Enter proposal ID"
            value={proposalId}
            onChange={(e) => setProposalId(e.target.value)}
            min="1"
          />
        </div>

        {proposalId && (
          <div className="mt-4">
            {isLoadingProposal || isLoadingDescription ? (
              <div className="flex justify-center">
                <span className="loading loading-spinner loading-md"></span>
              </div>
            ) : proposal ? (
              <div className="space-y-4">
                <div className="badge badge-lg badge-primary">ID: {proposal.id}</div>
                <div>
                  <p className="font-semibold">Description:</p>
                  <p className="text-sm">{description || "No description"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-semibold">Start Time:</p>
                    <p className="text-sm">{formatDate(proposal.startTs)}</p>
                  </div>
                  <div>
                    <p className="font-semibold">End Time:</p>
                    <p className="text-sm">{formatDate(proposal.endTs)}</p>
                  </div>
                </div>
                <div>
                  <p className="font-semibold">Status:</p>
                  <span className={`badge ${isActive() ? "badge-success" : "badge-error"}`}>
                    {isActive() ? "Active" : "Closed"}
                  </span>
                </div>
                <div className="divider">Votes</div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="stat bg-base-200 rounded-lg p-4">
                    <div className="stat-title">For</div>
                    <div className="stat-value text-green-600">{proposal.forVotes}</div>
                  </div>
                  <div className="stat bg-base-200 rounded-lg p-4">
                    <div className="stat-title">Against</div>
                    <div className="stat-value text-red-600">{proposal.againstVotes}</div>
                  </div>
                  <div className="stat bg-base-200 rounded-lg p-4">
                    <div className="stat-title">Abstain</div>
                    <div className="stat-value text-gray-600">{proposal.againstVotes}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="alert alert-warning">
                <span>Proposal not found</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
