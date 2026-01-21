import { useState } from "react";
import { Address } from "viem";
import { useCreateProposal, useNextProposalId } from "@/hooks/useContract";

interface CreateProposalProps {
  account: Address;
}

export default function CreateProposal({ account }: CreateProposalProps) {
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState<"1week" | "1month">("1week");
  const createProposal = useCreateProposal();
  const { data: nextProposalId } = useNextProposalId();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      alert("Please enter a description");
      return;
    }

    try {
      await createProposal.mutateAsync({ description, duration, account });
      alert(`Proposal created! ID: ${nextProposalId || "N/A"}`);
      setDescription("");
    } catch (error: any) {
      console.error("Failed to create proposal:", error);
      alert(`Failed to create proposal: ${error.message || "Unknown error"}`);
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Create Proposal</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Description</span>
            </label>
            <textarea
              className="textarea textarea-bordered"
              placeholder="Enter proposal description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Duration</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={duration}
              onChange={(e) => setDuration(e.target.value as "1week" | "1month")}
            >
              <option value="1week">1 Week</option>
              <option value="1month">1 Month</option>
            </select>
          </div>

          <div className="card-actions justify-end">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createProposal.isPending}
            >
              {createProposal.isPending ? "Creating..." : "Create Proposal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
