import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Address, parseUnits } from "viem";
import { getPublicClient, getWalletClient, CONTRACT_ADDRESS, votingABI } from "@/lib/contract";

export type Proposal = {
  id: string;
  startTs: string;
  endTs: string;
  forVotes: string;
  againstVotes: string;
  abstainVotes: string;
};

// Helper to convert BigInt values to strings for serialization
const serializeBigInt = (value: any): any => {
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (Array.isArray(value)) {
    return value.map(serializeBigInt);
  }
  if (value && typeof value === "object") {
    const result: any = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = serializeBigInt(val);
    }
    return result;
  }
  return value;
};

// Helper to convert args to serializable format for queryKey
const serializeArgs = (args: any[]): any[] => {
  return args.map((arg) => {
    if (typeof arg === "bigint") {
      return arg.toString();
    }
    return arg;
  });
};

export const useContractRead = <T = any>(functionName: string, args: any[] = []) => {
  return useQuery({
    queryKey: ["contract", functionName, ...serializeArgs(args)],
    queryFn: async () => {
      const publicClient = getPublicClient();
      const result = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: votingABI,
        functionName: functionName as any,
        args,
      });
      return serializeBigInt(result) as T;
    },
    enabled: CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000",
  });
};

export const useContractWrite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      functionName,
      args,
      account,
    }: {
      functionName: string;
      args: any[];
      account: Address;
    }) => {
      const walletClient = await getWalletClient();
      if (!walletClient) {
        throw new Error("Wallet not connected");
      }

      const publicClient = getPublicClient();
      const hash = await walletClient.writeContract({
        account,
        address: CONTRACT_ADDRESS,
        abi: votingABI,
        functionName: functionName as any,
        args,
      });

      await publicClient.waitForTransactionReceipt({ hash });
      return hash;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract"] });
    },
  });
};

export const useCreateProposal = () => {
  const write = useContractWrite();
  const { data: nextProposalId } = useContractRead<string>("getNextProposalId");

  return useMutation({
    mutationFn: async ({
      description,
      duration,
      account,
    }: {
      description: string;
      duration: "1week" | "1month";
      account: Address;
    }) => {
      const now = BigInt(Math.floor(Date.now() / 1000));
      const durationSeconds = duration === "1week" ? 7n * 24n * 60n * 60n : 30n * 24n * 60n * 60n;
      const startTs = now;
      const endTs = now + durationSeconds;

      return write.mutateAsync({
        functionName: "createProposal",
        args: [startTs, endTs, description],
        account,
      });
    },
  });
};

export const useSetPower = () => {
  const write = useContractWrite();

  return useMutation({
    mutationFn: async ({
      user,
      weight,
      account,
    }: {
      user: Address;
      weight: string;
      account: Address;
    }) => {
      return write.mutateAsync({
        functionName: "setPower",
        args: [user, BigInt(weight)],
        account,
      });
    },
  });
};

export const useVote = () => {
  const write = useContractWrite();

  return useMutation({
    mutationFn: async ({
      proposalId,
      choice,
      account,
    }: {
      proposalId: string;
      choice: 0 | 1 | 2; // 0 = Against, 1 = For, 2 = Abstain
      account: Address;
    }) => {
      return write.mutateAsync({
        functionName: "vote",
        args: [BigInt(proposalId), BigInt(choice)],
        account,
      });
    },
  });
};

export const useProposal = (proposalId: string | null) => {
  return useContractRead<Proposal>(
    "getProposal",
    proposalId !== null ? [BigInt(proposalId)] : []
  );
};

export const useProposalDescription = (proposalId: string | null) => {
  return useContractRead<string>(
    "getProposalDescription",
    proposalId !== null ? [BigInt(proposalId)] : []
  );
};

export const useNextProposalId = () => {
  return useContractRead<string>("getNextProposalId");
};
