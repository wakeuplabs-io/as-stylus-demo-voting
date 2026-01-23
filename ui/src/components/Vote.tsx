import { useState } from "react";
import { Address } from "viem";
import { useVote, useProposal } from "@/hooks/useContract";

interface VoteProps {
  account: Address;
}

export default function Vote({ account }: VoteProps) {
  const [proposalId, setProposalId] = useState<string>("");
  const [choice, setChoice] = useState<0 | 1 | 2>(1);
  const vote = useVote();
  const { data: proposal } = useProposal(proposalId || null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalId) {
      alert("Please enter a proposal ID");
      return;
    }

    try {
      await vote.mutateAsync({
        proposalId,
        choice,
        account,
      });
      alert(`Vote submitted successfully!`);
      setProposalId("");
    } catch (error: any) {
      console.error("Failed to vote:", error);
      alert(`Failed to vote: ${error.message || "Unknown error"}`);
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Vote on Proposal</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="form-control">
            <label className="label">
              <span className="label-text">Vote Choice</span>
            </label>
            <div className="flex gap-4">
              <label className="label cursor-pointer">
                <input
                  type="radio"
                  name="choice"
                  className="radio radio-error"
                  checked={choice === 0}
                  onChange={() => setChoice(0)}
                />
                <span className="label-text ml-2">Against</span>
              </label>
              <label className="label cursor-pointer">
                <input
                  type="radio"
                  name="choice"
                  className="radio radio-success"
                  checked={choice === 1}
                  onChange={() => setChoice(1)}
                />
                <span className="label-text ml-2">For</span>
              </label>
              <label className="label cursor-pointer">
                <input
                  type="radio"
                  name="choice"
                  className="radio radio-warning"
                  checked={choice === 2}
                  onChange={() => setChoice(2)}
                />
                <span className="label-text ml-2">Abstain</span>
              </label>
            </div>
          </div>

          {proposal && (
            <div className="alert alert-info">
              <div>
                <p className="font-semibold">Current Votes:</p>
                <p>For: {proposal.forVotes} | Against: {proposal.againstVotes} | Abstain: {proposal.againstVotes}</p>
              </div>
            </div>
          )}

          <div className="card-actions justify-end">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={vote.isPending}
            >
              {vote.isPending ? "Voting..." : "Submit Vote"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
