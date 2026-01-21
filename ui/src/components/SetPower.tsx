import { useState } from "react";
import { Address, isAddress } from "viem";
import { useSetPower } from "@/hooks/useContract";

interface SetPowerProps {
  account: Address;
}

export default function SetPower({ account }: SetPowerProps) {
  const [userAddress, setUserAddress] = useState("");
  const [weight, setWeight] = useState("");
  const setPower = useSetPower();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAddress(userAddress)) {
      alert("Please enter a valid address");
      return;
    }
    if (!weight || isNaN(Number(weight)) || Number(weight) <= 0) {
      alert("Please enter a valid weight (positive number)");
      return;
    }

    try {
      await setPower.mutateAsync({
        user: userAddress as Address,
        weight,
        account,
      });
      alert(`Power set successfully! ${weight} votes assigned to ${userAddress}`);
      setUserAddress("");
      setWeight("");
    } catch (error: any) {
      console.error("Failed to set power:", error);
      alert(`Failed to set power: ${error.message || "Unknown error"}`);
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Assign Voting Power</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">User Address</span>
            </label>
            <input
              type="text"
              className="input input-bordered"
              placeholder="0x..."
              value={userAddress}
              onChange={(e) => setUserAddress(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Voting Weight</span>
            </label>
            <input
              type="number"
              className="input input-bordered"
              placeholder="100"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              min="1"
            />
          </div>

          <div className="card-actions justify-end">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={setPower.isPending}
            >
              {setPower.isPending ? "Setting..." : "Set Power"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
